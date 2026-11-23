import "server-only";
import { createAdminClient } from "@/app/lib/supabase/server";
import type { CoinActivity, GiftRow, Person, PurchaseRow } from "./coin-activity";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Most recent rows shown per tab. The 30-day figures use the same rows. */
const LIMIT = 1000;

type LedgerRow = {
  id: string;
  user_id: string | null;
  delta: number;
  kind: string;
  ref: string | null;
  store: string | null;
  sandbox: boolean | null;
  created_at: string;
  incident_id: string | null;
  platform_fee: number | null;
  gift_id: string | null;
};

export async function getCoinActivity(): Promise<CoinActivity> {
  const supabase = createAdminClient();
  const cols = "id, user_id, delta, kind, ref, store, sandbox, created_at, incident_id, platform_fee, gift_id";
  const [{ data: bought, error: e1 }, { data: sent, error: e2 }, { data: packs }, { data: giftTypes }] =
    await Promise.all([
      supabase
        .from("token_ledger")
        .select(cols)
        .in("kind", ["purchase", "refund"])
        .order("created_at", { ascending: false })
        .limit(LIMIT),
      supabase
        .from("token_ledger")
        .select(cols)
        .eq("kind", "tip_sent")
        .order("created_at", { ascending: false })
        .limit(LIMIT),
      supabase.from("token_packs").select("product_id, tokens, active"),
      supabase.from("gift_types").select("id, emoji, names"),
    ]);
  if (e1 || e2) throw new Error(`Failed to load coin activity: ${(e1 ?? e2)!.message}`);

  const purchaseRows = (bought ?? []) as LedgerRow[];
  const sentRows = (sent ?? []) as LedgerRow[];

  // The reporter's side of each gift shares the sender's ref.
  const refs = sentRows.map((r) => r.ref).filter((v): v is string => !!v);
  const { data: received } = refs.length
    ? await supabase.from("token_ledger").select("user_id, delta, ref").eq("kind", "tip_received").in("ref", refs)
    : { data: [] as { user_id: string | null; delta: number; ref: string }[] };
  const receivedBy = new Map((received ?? []).map((r) => [r.ref as string, r]));

  const userIds = new Set<string>();
  for (const r of [...purchaseRows, ...sentRows]) if (r.user_id) userIds.add(r.user_id);
  for (const r of received ?? []) if (r.user_id) userIds.add(r.user_id as string);
  const incidentIds = [...new Set(sentRows.map((r) => r.incident_id).filter((v): v is string => !!v))];

  const [{ data: users }, { data: incidents }] = await Promise.all([
    userIds.size
      ? supabase.from("users").select("id, name, email").in("id", [...userIds])
      : Promise.resolve({ data: [] as { id: string; name: string; email: string | null }[] }),
    incidentIds.length
      ? supabase.from("incidents").select("id, title").in("id", incidentIds)
      : Promise.resolve({ data: [] as { id: string; title: string }[] }),
  ]);
  const people = new Map((users ?? []).map((u) => [u.id as string, u]));
  const person = (id: string | null): Person => {
    const u = id ? people.get(id) : undefined;
    return u ? { id: u.id as string, name: u.name as string, email: (u.email as string | null) ?? null } : null;
  };
  const titles = new Map((incidents ?? []).map((i) => [i.id as string, i.title as string]));
  // Packs are matched on coin amount; prefer the one on sale if two match.
  const productFor = new Map<number, string>();
  for (const p of [...(packs ?? [])].sort((a, b) => Number(a.active) - Number(b.active))) {
    productFor.set(Number(p.tokens), p.product_id as string);
  }
  const giftInfo = new Map(
    (giftTypes ?? []).map((g) => [
      g.id as string,
      { id: g.id as string, emoji: g.emoji as string, name: ((g.names as Record<string, string>)?.en ?? g.id) as string },
    ]),
  );

  const purchases: PurchaseRow[] = purchaseRows.map((r) => ({
    id: r.id,
    at: r.created_at,
    person: person(r.user_id),
    coins: Number(r.delta),
    kind: r.kind === "refund" ? "refund" : "purchase",
    store: r.store,
    sandbox: r.sandbox === true,
    product: productFor.get(Math.abs(Number(r.delta))) ?? null,
    ref: r.ref,
  }));

  const gifts: GiftRow[] = sentRows.map((r) => {
    const other = r.ref ? receivedBy.get(r.ref) : undefined;
    const coins = -Number(r.delta);
    const kept = Number(r.platform_fee ?? 0);
    return {
      id: r.id,
      at: r.created_at,
      sender: person(r.user_id),
      recipient: person((other?.user_id as string | null) ?? null),
      gift: r.gift_id ? (giftInfo.get(r.gift_id) ?? { id: r.gift_id, emoji: "🎁", name: r.gift_id }) : null,
      coins,
      points: other ? Number(other.delta) : coins - kept,
      kept,
      incident: r.incident_id ? { id: r.incident_id, title: titles.get(r.incident_id) ?? "Incident" } : null,
    };
  });

  const since = Date.now() - 30 * DAY_MS;
  const recentPurchases = purchases.filter((p) => !p.sandbox && Date.parse(p.at) >= since);
  const recentGifts = gifts.filter((g) => Date.parse(g.at) >= since);

  return {
    purchases,
    gifts,
    stats: {
      coinsBought30: recentPurchases.filter((p) => p.kind === "purchase").reduce((s, p) => s + p.coins, 0),
      purchases30: recentPurchases.filter((p) => p.kind === "purchase").length,
      buyers30: new Set(recentPurchases.filter((p) => p.kind === "purchase").map((p) => p.person?.id)).size,
      refunds30: recentPurchases.filter((p) => p.kind === "refund").length,
      gifts30: recentGifts.length,
      coinsSpent30: recentGifts.reduce((s, g) => s + g.coins, 0),
      pointsToReporters30: recentGifts.reduce((s, g) => s + g.points, 0),
      senders30: new Set(recentGifts.map((g) => g.sender?.id)).size,
    },
  };
}

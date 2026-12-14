import "server-only";
import { createAdminClient } from "@/app/lib/supabase/server";
import type { GiftType, GrantRow, Recipient } from "./gifts";

export async function getRecipient(userId: string): Promise<Recipient | null> {
  const supabase = createAdminClient();
  const [{ data: u }, { data: w }, { data: p }] = await Promise.all([
    supabase
      .from("users")
      .select("id, name, email, phone, status, deletion_scheduled_for")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("token_wallets")
      .select("balance, bought_balance, earned_balance")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("pro_subscriptions")
      .select("expires_at, store, will_renew")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  if (!u) return null;
  const active = p && Date.parse(p.expires_at) > Date.now();
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    suspended: u.status === "suspended",
    deleting: u.deletion_scheduled_for != null,
    coins: {
      total: Number(w?.balance ?? 0),
      bought: Number(w?.bought_balance ?? 0),
      earned: Number(w?.earned_balance ?? 0),
    },
    pro: active ? { until: p.expires_at, store: p.store, willRenew: p.will_renew } : null,
  };
}

type Row = {
  id: string;
  kind: GrantRow["kind"];
  coins: number | null;
  pro_days: number | null;
  pro_until: string | null;
  gift_id: string | null;
  gift_count: number | null;
  points: number | null;
  note: string | null;
  created_at: string;
  user_id: string | null;
  granted_by: string | null;
};

export async function getGrantHistory(userId?: string, limit = 100): Promise<GrantRow[]> {
  const supabase = createAdminClient();
  let q = supabase
    .from("staff_grants")
    .select(
      "id, kind, coins, pro_days, pro_until, gift_id, gift_count, points, note, created_at, user_id, granted_by",
    )
    .order("created_at", { ascending: false })
    .limit(limit);
  if (userId) q = q.eq("user_id", userId);
  const [{ data }, gifts] = await Promise.all([q, getGiftTypes(true)]);
  const rows = (data ?? []) as Row[];
  const giftById = new Map(gifts.map((g) => [g.id, g]));
  const ids = [
    ...new Set(rows.flatMap((r) => [r.user_id, r.granted_by]).filter((v): v is string => !!v)),
  ];
  const names = new Map<string, string>();
  if (ids.length) {
    const { data: users } = await supabase.from("users").select("id, name").in("id", ids);
    for (const u of users ?? []) names.set(u.id, u.name);
  }
  return rows.map((r) => ({
    id: r.id,
    kind: r.kind,
    coins: r.coins,
    proDays: r.pro_days,
    proUntil: r.pro_until,
    gift:
      r.kind === "gift" && r.gift_id
        ? {
            name: giftById.get(r.gift_id)?.name ?? r.gift_id,
            emoji: giftById.get(r.gift_id)?.emoji ?? "🎁",
            count: r.gift_count ?? 1,
            points: r.points ?? 0,
          }
        : null,
    note: r.note,
    createdAt: r.created_at,
    userId: r.user_id,
    userName: (r.user_id && names.get(r.user_id)) || "Deleted account",
    byName: (r.granted_by && names.get(r.granted_by)) || "—",
  }));
}

/** This month's totals, for the header. */
export async function getGiftTotals() {
  const supabase = createAdminClient();
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const [{ data: month }, { count: giftedPro }] = await Promise.all([
    supabase
      .from("staff_grants")
      .select("kind, coins, points")
      .gte("created_at", start.toISOString()),
    supabase
      .from("pro_subscriptions")
      .select("user_id", { count: "exact", head: true })
      .eq("store", "kasala")
      .gt("expires_at", new Date().toISOString()),
  ]);
  const rows = (month ?? []) as { kind: string; coins: number | null; points: number | null }[];
  return {
    coinsThisMonth: rows.reduce((a, r) => a + (r.kind === "coins" ? (r.coins ?? 0) : 0), 0),
    pointsThisMonth: rows.reduce((a, r) => a + (r.kind === "gift" ? (r.points ?? 0) : 0), 0),
    proGiftsThisMonth: rows.filter((r) => r.kind === "pro").length,
    giftedProActive: giftedPro ?? 0,
  };
}

/**
 * The gift catalogue, cheapest first. A gift from Kasala is worth its full
 * price in points (public.staff_grant_gift), unlike one from a user, which
 * passes on only the reporter's share.
 */
export async function getGiftTypes(includeRetired = false): Promise<GiftType[]> {
  const supabase = createAdminClient();
  let q = supabase.from("gift_types").select("id, emoji, names, coins, active").order("sort");
  if (!includeRetired) q = q.eq("active", true);
  const { data } = await q;
  return (data ?? []).map((g) => ({
    id: g.id,
    emoji: g.emoji,
    name: (g.names as Record<string, string>)?.en ?? g.id,
    coins: g.coins,
    points: g.coins,
  }));
}

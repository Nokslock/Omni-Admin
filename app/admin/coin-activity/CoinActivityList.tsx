"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { STORE_LABEL, type GiftRow, type Person, type PurchaseRow } from "../_lib/coin-activity";
import { relTime } from "../_lib/moderation";
import { EmptyState, GUTTER, Panel, PanelHeader, SearchField, Segmented, StatusPill, TD, TH, TR } from "../_components/ui";

type Tab = "purchases" | "gifts";
type Mode = "real" | "test" | "all";

const fullDate = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

function matches(p: Person, q: string): boolean {
  if (!p) return "erased account".includes(q);
  return p.name.toLowerCase().includes(q) || (p.email ?? "").toLowerCase().includes(q);
}

export function CoinActivityList({
  tab,
  purchases,
  gifts,
}: {
  tab: Tab;
  purchases: PurchaseRow[];
  gifts: GiftRow[];
}) {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<Mode>("real");
  const q = query.trim().toLowerCase();

  const shownPurchases = useMemo(
    () =>
      purchases.filter(
        (p) =>
          (mode === "all" || (mode === "test") === p.sandbox) &&
          (!q || matches(p.person, q) || (p.ref ?? "").toLowerCase().includes(q)),
      ),
    [purchases, mode, q],
  );
  const shownGifts = useMemo(
    () =>
      gifts.filter(
        (g) =>
          !q ||
          matches(g.sender, q) ||
          matches(g.recipient, q) ||
          (g.gift?.name ?? "").toLowerCase().includes(q) ||
          (g.incident?.title ?? "").toLowerCase().includes(q),
      ),
    [gifts, q],
  );

  return (
    <main className={`flex flex-1 flex-col gap-5 pb-8 ${GUTTER}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented<Tab>
          label="Activity"
          value={tab}
          items={[
            { id: "purchases", label: "Coin purchases", count: purchases.filter((p) => !p.sandbox).length, href: "/admin/coin-activity?tab=purchases" },
            { id: "gifts", label: "Gifts between users", count: gifts.length, href: "/admin/coin-activity?tab=gifts" },
          ]}
        />
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {tab === "purchases" && (
            <Segmented<Mode>
              label="Purchase type"
              value={mode}
              onChange={setMode}
              items={[
                { id: "real", label: "Real" },
                { id: "test", label: "Test", count: purchases.filter((p) => p.sandbox).length },
                { id: "all", label: "All" },
              ]}
            />
          )}
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder={tab === "purchases" ? "Search name, email or reference" : "Search people, gift or incident"}
          />
        </div>
      </div>

      {tab === "purchases" ? (
        <Panel className="overflow-hidden">
          <PanelHeader title="Purchases and refunds" hint={`${shownPurchases.length.toLocaleString()} shown · newest first`} />
          {shownPurchases.length === 0 ? (
            <EmptyState
              title={purchases.length === 0 ? "No coin purchases yet" : "Nothing matches"}
              hint={
                purchases.length === 0
                  ? "When someone buys a coin pack in the app, it shows up here."
                  : mode === "real"
                    ? "Only test purchases so far, or none match your search. Try the Test or All filter."
                    : "Try another filter or search."
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr>
                    <th className={TH}>When</th>
                    <th className={TH}>Buyer</th>
                    <th className={TH}>Pack</th>
                    <th className={`${TH} text-right`}>Coins</th>
                    <th className={TH}>Store</th>
                    <th className={TH}>Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {shownPurchases.map((p) => (
                    <tr key={p.id} className={TR}>
                      <td className={`${TD} whitespace-nowrap`} title={fullDate(p.at)}>
                        <div className="text-fg">{relTime(p.at)}</div>
                        <div className="text-xs text-fg-muted">{fullDate(p.at)}</div>
                      </td>
                      <td className={TD}><PersonCell p={p.person} /></td>
                      <td className={TD}>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-fg-muted">{p.product ?? "—"}</span>
                          {p.kind === "refund" && <StatusPill color="var(--danger)" label="Refund" />}
                          {p.sandbox && <StatusPill color="var(--fg-subtle)" label="Test" />}
                        </div>
                      </td>
                      <td
                        className={`${TD} text-right font-semibold tabular-nums ${p.coins < 0 ? "text-danger" : "text-fg"}`}
                      >
                        {p.coins > 0 ? "+" : "−"}
                        {Math.abs(p.coins).toLocaleString()}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-fg-muted`}>
                        {p.store ? (STORE_LABEL[p.store] ?? p.store) : "—"}
                      </td>
                      <td className={`${TD} max-w-[220px] truncate font-mono text-xs text-fg-muted`} title={p.ref ?? undefined}>
                        {p.ref ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      ) : (
        <Panel className="overflow-hidden">
          <PanelHeader title="Gifts sent" hint={`${shownGifts.length.toLocaleString()} shown · newest first`} />
          {shownGifts.length === 0 ? (
            <EmptyState
              title={gifts.length === 0 ? "No gifts sent yet" : "Nothing matches"}
              hint={
                gifts.length === 0
                  ? "When someone sends a gift to a reporter, it shows up here."
                  : "Try another search."
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-sm">
                <thead>
                  <tr>
                    <th className={TH}>When</th>
                    <th className={TH}>From</th>
                    <th className={TH}>To</th>
                    <th className={TH}>Gift</th>
                    <th className={`${TH} text-right`}>Coins</th>
                    <th className={`${TH} text-right`}>Reporter got</th>
                    <th className={TH}>Report</th>
                  </tr>
                </thead>
                <tbody>
                  {shownGifts.map((g) => (
                    <tr key={g.id} className={TR}>
                      <td className={`${TD} whitespace-nowrap`} title={fullDate(g.at)}>
                        <div className="text-fg">{relTime(g.at)}</div>
                        <div className="text-xs text-fg-muted">{fullDate(g.at)}</div>
                      </td>
                      <td className={TD}><PersonCell p={g.sender} /></td>
                      <td className={TD}><PersonCell p={g.recipient} /></td>
                      <td className={`${TD} whitespace-nowrap`}>
                        {g.gift ? (
                          <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden className="text-lg leading-none">{g.gift.emoji}</span>
                            <span className="font-medium text-fg">{g.gift.name}</span>
                          </span>
                        ) : (
                          <span className="text-fg-muted">Coins (before gifts)</span>
                        )}
                      </td>
                      <td className={`${TD} text-right tabular-nums text-fg`}>{g.coins.toLocaleString()}</td>
                      <td className={`${TD} text-right tabular-nums`}>
                        <div className="text-fg">{g.points.toLocaleString()} points</div>
                        <div className="text-xs text-fg-muted">Kasala kept {g.kept.toLocaleString()}</div>
                      </td>
                      <td className={`${TD} max-w-[220px]`}>
                        {g.incident ? (
                          <Link
                            href={`/admin/incidents/${g.incident.id}`}
                            className="block truncate text-fg underline-offset-2 hover:underline"
                            title={g.incident.title}
                          >
                            {g.incident.title}
                          </Link>
                        ) : (
                          <span className="text-fg-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      )}
    </main>
  );
}

function PersonCell({ p }: { p: Person }) {
  if (!p) return <span className="text-fg-muted">Erased account</span>;
  return (
    <div className="min-w-0">
      <div className="truncate font-medium text-fg">{p.name}</div>
      {p.email && <div className="truncate text-xs text-fg-muted">{p.email}</div>}
    </div>
  );
}

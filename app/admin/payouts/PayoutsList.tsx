"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  bankStatusMeta,
  formatMoney,
  payoutStatusMeta,
  type BankAccount,
  type GiftCut,
  type Payout,
  type PayoutOverview,
} from "../_lib/payouts";
import { toast } from "../_components/toast";
import {
  EmptyState,
  GUTTER,
  PageHeader,
  Panel,
  PanelHeader,
  SearchField,
  Segmented,
  StatGrid,
  StatTile,
  StatusPill,
  TD,
  TH,
  TR,
  btn,
  btnSm,
} from "../_components/ui";
import { cancelPayout, markBankPaid, resendPayout, retryPayout, unlockBankAccount } from "./actions";

type Tab = "attention" | "progress" | "delivered" | "cancelled" | "all";

const isBank = (p: Payout) => p.provider === "bank";

/** Needs an admin: a bank transfer to send, bounced, blocked, or queued after Tremendous refused it. */
const needsAttention = (p: Payout) =>
  p.status === "delivery_failed" ||
  p.status === "blocked" ||
  (p.status === "pending" && (p.attempts > 0 || isBank(p)));

const statusMeta = (p: Payout) => (isBank(p) && bankStatusMeta[p.status]) || payoutStatusMeta[p.status];

const TABS: { id: Tab; label: string; match: (p: Payout) => boolean }[] = [
  { id: "attention", label: "Needs attention", match: needsAttention },
  {
    id: "progress",
    label: "In progress",
    match: (p) => ["pending", "sent", "in_review"].includes(p.status) && !needsAttention(p),
  },
  { id: "delivered", label: "Delivered", match: (p) => p.status === "paid" },
  { id: "cancelled", label: "Cancelled", match: (p) => p.status === "rejected" },
  { id: "all", label: "All", match: () => true },
];

const DAY_MS = 86_400_000;

/** Fixed locale and time zone, so the server and the browser print the same text. */
function fmtDate(iso: string, withYear = false): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

function ago(iso: string, nowMs: number): string {
  const m = Math.max(0, Math.floor((nowMs - Date.parse(iso)) / 60_000));
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

type Ask = { kind: "cancel" | "resend" | "paid"; payout: Payout };

export function PayoutsList({
  overview: o,
  canAct,
}: {
  overview: PayoutOverview;
  /** Admins only. Moderators can look but not pay, reject or verify. */
  canAct: boolean;
}) {
  const nowMs = o.loadedAtMs;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(() =>
    o.payouts.some(needsAttention) ? "attention" : "progress",
  );
  const [query, setQuery] = useState("");
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c = {} as Record<Tab, number>;
    for (const t of TABS) c[t.id] = o.payouts.filter(t.match).length;
    return c;
  }, [o.payouts]);

  const money = (n: number) => formatMoney(n, o.currency);
  const queuedAmount = o.payouts
    .filter((p) => p.status === "pending")
    .reduce((s, p) => s + p.amount, 0);
  const monthStart = new Date(nowMs).toISOString().slice(0, 7);
  // Money leaves the Tremendous balance when the order is sent; a bank
  // transfer when staff mark it paid.
  const paidThisMonth = o.payouts
    .filter((p) =>
      isBank(p)
        ? p.status === "paid" && (p.deliveredAt ?? "").startsWith(monthStart)
        : ["sent", "paid", "in_review"].includes(p.status) && (p.sentAt ?? "").startsWith(monthStart),
    )
    .reduce((s, p) => s + p.amount, 0);
  const heldCoins = o.schedule.reduce((s, d) => s + d.coins, 0);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = TABS.find((t) => t.id === tab)!.match;
    return o.payouts.filter((p) => {
      if (!match(p)) return false;
      if (!q) return true;
      return `${p.userName} ${p.userEmail ?? ""} ${p.recipientName ?? ""} ${p.recipientEmail ?? ""} ${p.orderId ?? ""} ${p.accountName ?? ""} ${p.accountNumber ?? ""}`
        .toLowerCase()
        .includes(q);
    });
  }, [o.payouts, tab, query]);

  async function retry(p: Payout) {
    setBusyId(p.id);
    const res = await retryPayout(p.id);
    setBusyId(null);
    if ("error" in res) toast(res.error, "error");
    else {
      toast(
        res.status === "sent"
          ? `Sent ${formatMoney(p.amount, p.currency)} to ${p.recipientEmail}.`
          : res.status === "rejected"
            ? "Tremendous refused it, so the points went back."
            : "Tremendous still can't take it. It stays queued; check the error and your balance.",
        res.status === "sent" ? "success" : "info",
      );
      router.refresh();
    }
  }


  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <PageHeader
        title="Payouts"
        description={
          <>
            When a Kasala Pro member cashes out the earnings (points) from gifts, the payout is
            sent through Tremendous straight away: they get an email at their account address and
            choose how to take the money. Members verified in Nigeria are paid by bank transfer
            instead, into their saved account (its name must match their ID): send each transfer
            yourself, check the name your bank shows, then mark it paid. One point is worth{" "}
            <span className="font-semibold text-fg">{money(o.coinValue)}</span>; the smallest
            cash-out is {o.minWithdrawal} points.
          </>
        }
      >
        <StatGrid>
          <StatTile
            label="Needs attention"
            value={counts.attention}
            sub={queuedAmount > 0 ? `${money(queuedAmount)} queued` : undefined}
            color="var(--warn)"
            active={tab === "attention"}
            onClick={() => setTab("attention")}
          />
          <StatTile
            label="Paid out this month"
            value={money(paidThisMonth)}
            sub="Tremendous and bank transfers"
            color="var(--ok)"
            active={tab === "delivered"}
            onClick={() => setTab("delivered")}
          />
          <StatTile
            label={`On hold (${o.holdDays} days)`}
            value={heldCoins.toLocaleString()}
            sub={`points · up to ${money(heldCoins * o.coinValue)}`}
            color="var(--info)"
          />
          <StatTile
            label="Earned, not cashed out"
            value={o.earnedOutstanding.toLocaleString()}
            sub={`points · ${money(o.earnedOutstanding * o.coinValue)}`}
          />
        </StatGrid>
      </PageHeader>

      <div className={`flex flex-1 flex-col gap-5 pb-8 ${GUTTER}`}>
        {!canAct && (
          <p className="rounded-xl border border-border bg-bg-card px-4 py-3 text-sm text-fg-muted">
            You can see payouts, but only admins can retry, resend or cancel them.
          </p>
        )}

        <GiftCutPanel gifts={o.gifts} money={money} coinValue={o.coinValue} />

        <Panel className="flex min-h-[380px] flex-col overflow-hidden">
          <div className="flex flex-wrap items-center gap-2.5 border-b border-border px-4 py-3">
            <Segmented
              label="Status"
              value={tab}
              onChange={setTab}
              items={TABS.map((t) => ({
                id: t.id,
                label: t.label,
                count: counts[t.id],
              }))}
            />
            <SearchField
              value={query}
              onChange={setQuery}
              placeholder="Search name, email or order…"
              className="ml-auto w-full sm:w-72"
            />
          </div>

          <div className="min-h-0 flex-1 overflow-auto">
            {shown.length === 0 ? (
              <EmptyState
                title={
                  o.payouts.length === 0
                    ? "No cash-out requests yet"
                    : tab === "attention" && !query
                      ? "Nothing needs attention"
                      : "No requests match"
                }
                hint={
                  o.payouts.length === 0
                    ? "When someone cashes out their earnings in the app, the request shows up here."
                    : "Try another tab or search."
                }
              />
            ) : (
              <table className="w-full min-w-[960px] text-sm">
                <thead className="sticky top-0 z-10">
                  <tr>
                    <th className={TH}>Person</th>
                    <th className={`${TH} text-right`}>Amount</th>
                    <th className={TH}>Sent to</th>
                    <th className={TH}>Requested</th>
                    <th className={TH}>Status</th>
                    <th className={`${TH} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((p) => {
                    const meta = statusMeta(p);
                    const busy = busyId === p.id;
                    return (
                      <tr key={p.id} className={TR}>
                        <td className={TD}>
                          <div className="flex items-center gap-1.5 font-medium text-fg">
                            {p.userName}
                            {p.userSuspended && (
                              <span className="rounded-full bg-danger/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-danger">
                                Suspended
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-fg-muted">
                            {[p.userEmail, p.userPhone].filter(Boolean).join(" · ") || "No contact details"}
                          </div>
                        </td>
                        <td className={`${TD} whitespace-nowrap text-right`}>
                          <div className="text-base font-semibold tabular-nums text-fg">
                            {formatMoney(p.amount, p.currency)}
                          </div>
                          <div className="mt-0.5 text-xs tabular-nums text-fg-muted">
                            {p.coins.toLocaleString()} points × {formatMoney(p.coinValue, p.currency)}
                          </div>
                        </td>
                        {isBank(p) ? (
                          <td className={TD}>
                            <div className="font-medium text-fg">{p.accountName ?? "—"}</div>
                            <div className="mt-0.5 text-xs text-fg-muted">
                              {p.bankName ?? "Bank"} ·{" "}
                              <span className="select-all font-mono text-fg">{p.accountNumber ?? "—"}</span>
                            </div>
                            {p.reference && (
                              <div className="mt-0.5 font-mono text-[11px] text-fg-subtle" title="Transfer reference">
                                Ref {p.reference}
                              </div>
                            )}
                          </td>
                        ) : (
                        <td className={TD}>
                          <div className="font-medium text-fg">{p.recipientName ?? "—"}</div>
                          <div className="mt-0.5 select-all text-xs text-fg-muted">
                            {p.recipientEmail ?? (p.provider === "manual" ? "Bank transfer (before Tremendous)" : "—")}
                          </div>
                          {p.orderId && (
                            <div className="mt-0.5 font-mono text-[11px] text-fg-subtle" title="Tremendous order">
                              {p.orderId}
                            </div>
                          )}
                        </td>
                        )}
                        <td className={`${TD} whitespace-nowrap`}>
                          <div className="text-fg">{fmtDate(p.createdAt, true)}</div>
                          <div className="mt-0.5 text-xs text-fg-muted">{ago(p.createdAt, nowMs)}</div>
                        </td>
                        <td className={TD}>
                          <span title={meta.hint}>
                            <StatusPill color={meta.color} label={meta.label} />
                          </span>
                          {(() => {
                            const note =
                              p.status === "rejected"
                                ? p.reason
                                : p.status === "delivery_failed" || p.status === "blocked"
                                  ? p.failureReason
                                  : p.status === "pending" && p.lastError
                                    ? `${p.attempts} ${p.attempts === 1 ? "try" : "tries"}: ${p.lastError}`
                                    : null;
                            return note ? (
                              <div className="mt-1 max-w-[240px] truncate text-xs text-fg-muted" title={note}>
                                {note}
                              </div>
                            ) : null;
                          })()}
                        </td>
                        <td className={`${TD} text-right`}>
                          {!["pending", "delivery_failed", "blocked"].includes(p.status) ? (
                            <span className="text-xs text-fg-subtle">
                              {p.deliveredAt
                                ? fmtDate(p.deliveredAt, true)
                                : p.sentAt
                                  ? fmtDate(p.sentAt, true)
                                  : p.decidedAt
                                    ? fmtDate(p.decidedAt, true)
                                    : "—"}
                            </span>
                          ) : !canAct ? (
                            <span className="text-xs text-fg-subtle">Admins only</span>
                          ) : (
                            <div className="inline-flex items-center gap-2">
                              {p.status === "pending" && isBank(p) && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => setAsk({ kind: "paid", payout: p })}
                                  className={btnSm.info}
                                >
                                  Mark paid
                                </button>
                              )}
                              {p.status === "pending" && !isBank(p) && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => retry(p)}
                                  className={btnSm.info}
                                >
                                  {busy ? "Sending…" : "Retry now"}
                                </button>
                              )}
                              {p.status === "delivery_failed" && (
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => setAsk({ kind: "resend", payout: p })}
                                  className={btnSm.info}
                                >
                                  Resend
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setAsk({ kind: "cancel", payout: p })}
                                className={btnSm.danger}
                              >
                                {p.status === "blocked" ? "Return points" : "Cancel"}
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </Panel>

        <BankAccountsPanel accounts={o.bankAccounts} canAct={canAct} />

        <Schedule overview={o} nowMs={nowMs} />
      </div>

      {ask && (
        <DecisionDialog
          key={`${ask.kind}-${ask.payout.id}`}
          ask={ask}
          onClose={() => setAsk(null)}
          onDone={() => {
            setAsk(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

/** What comes out of the hold period over the next days. */
function Schedule({ overview: o, nowMs }: { overview: PayoutOverview; nowMs: number }) {
  const today = new Date(nowMs).toISOString().slice(0, 10);
  const peak = Math.max(1, ...o.schedule.map((d) => d.coins));

  return (
    <Panel className="overflow-hidden">
      <PanelHeader
        title="Coming out of hold"
        hint={`Earnings from gifts are held for ${o.holdDays} days before they can be cashed out`}
      />
      {o.schedule.length === 0 ? (
        <EmptyState
          title="Nothing on hold"
          hint={`No gifts were received in the last ${o.holdDays} days, so no new earnings are about to become cash-out-able.`}
        />
      ) : (
        <>
          <ul>
            {o.schedule.map((d) => {
              const days = Math.round((Date.parse(d.date) - Date.parse(today)) / DAY_MS);
              return (
                <li
                  key={d.date}
                  className="grid grid-cols-[120px_minmax(0,1fr)_auto] items-center gap-4 border-t border-border px-5 py-3 text-sm first:border-t-0"
                >
                  <div>
                    <div className="font-medium text-fg">{fmtDate(d.date)}</div>
                    <div className="text-xs text-fg-muted">
                      {days <= 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`}
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-bg-elev">
                    <div className="h-full rounded-full bg-info" style={{ width: `${(d.coins / peak) * 100}%` }} />
                  </div>
                  <div className="text-right">
                    <div className="font-semibold tabular-nums text-fg">
                      {formatMoney(d.coins * o.coinValue, o.currency)}
                    </div>
                    <div className="text-xs tabular-nums text-fg-muted">
                      {d.coins.toLocaleString()} points · {d.people} {d.people === 1 ? "person" : "people"}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-border px-5 py-3 text-xs text-fg-muted">
            These are upper limits: earnings can only be cashed out with Kasala Pro, and
            nothing is paid until someone sends a request.
          </p>
        </>
      )}
    </Panel>
  );
}

function DecisionDialog({
  ask,
  onClose,
  onDone,
}: {
  ask: Ask;
  onClose: () => void;
  onDone: () => void;
}) {
  const { kind, payout: p } = ask;
  const resend = kind === "resend";
  const paid = kind === "paid";
  const [text, setText] = useState(resend ? (p.recipientEmail ?? "") : "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Before marking a bank transfer paid, staff confirm the name their bank
  // showed for the account matches the saved (ID-matched) account name.
  const [nameChecked, setNameChecked] = useState(false);
  const ready = paid ? nameChecked : resend ? true : text.trim().length >= 3;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onClose]);

  async function submit() {
    setBusy(true);
    setError(null);
    const changed = text.trim() !== (p.recipientEmail ?? "");
    const res = paid
      ? await markBankPaid(p.id, text)
      : resend
        ? await resendPayout(p.id, changed ? text : "")
        : await cancelPayout(p.id, text);
    setBusy(false);
    if ("error" in res) {
      setError(res.error);
      return;
    }
    toast(
      paid
        ? `Marked paid. ${p.userName} gets a notification.`
        : resend
        ? `Payout email resent to ${changed ? text.trim() : p.recipientEmail}.`
        : `Cancelled. ${p.coins.toLocaleString()} points went back to ${p.userName}.`,
      "success",
    );
    onDone();
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={paid ? "Mark bank transfer paid" : resend ? "Resend payout" : "Cancel payout"}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="w-full max-w-md animate-swap-in rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl shadow-black/50">
        <h2 className="text-lg font-semibold tracking-tight">
          {paid
            ? "Mark this transfer as paid?"
            : resend
              ? "Resend this payout?"
              : p.status === "blocked"
                ? "Return these points?"
                : "Cancel this payout?"}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
          {paid
            ? "Only do this after the transfer has left your bank. The person is told it's been paid into their account."
            : resend
            ? `The email bounced${p.failureReason ? ` (${p.failureReason.replaceAll("_", " ")})` : ""}. Tremendous sends it again, to a new address if you change it. No new money is spent.`
            : p.status === "blocked"
              ? `Tremendous's fraud review blocked this payout and refunded the money to Kasala. Only return the points if you're sure the person is genuine: ${p.coins.toLocaleString()} points go back to ${p.userName}'s earnings.`
              : `${p.coins.toLocaleString()} points go back to ${p.userName}'s earnings.${p.status === "delivery_failed" ? " The payout is cancelled in Tremendous and the money returns to the Kasala balance." : ""} This can't be undone here.`}
        </p>

        <dl className="mt-4 space-y-2 rounded-xl border border-border bg-bg-elev/50 px-4 py-3.5 text-sm">
          <Line label="Amount" value={formatMoney(p.amount, p.currency)} strong />
          {isBank(p) ? (
            <>
              <Line label="Account name" value={p.accountName ?? "—"} />
              <Line label="Bank" value={p.bankName ?? "—"} />
              <Line label="Account number" value={p.accountNumber ?? "—"} mono />
            </>
          ) : (
            <>
              <Line label="Name" value={p.recipientName ?? "—"} />
              <Line label="Email" value={p.recipientEmail ?? "—"} />
            </>
          )}
          {p.orderId && <Line label="Tremendous order" value={p.orderId} mono />}
        </dl>

        <label className="mt-4 block text-sm">
          <span className="font-medium text-fg">{paid ? "Transfer reference" : resend ? "Send to" : "Reason"}</span>
          <span className="ml-1.5 text-xs text-fg-muted">
            {paid ? "optional, from your bank" : resend ? "change it to send to a different address" : "the person is shown this"}
          </span>
          <input
            autoFocus
            type={resend ? "email" : "text"}
            value={text}
            maxLength={paid ? 120 : resend ? 200 : 300}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && ready && !busy) submit();
            }}
            placeholder={paid ? "e.g. session ID from the transfer receipt" : resend ? "name@example.com" : "e.g. Email address no longer works"}
            className="mt-1.5 h-11 w-full rounded-xl border border-border bg-bg px-3.5 text-fg placeholder:text-fg-subtle focus:border-fg-muted focus:outline-none focus:ring-2 focus:ring-fg-muted/15"
          />
        </label>

        {paid && (
          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-border px-3.5 py-3 text-sm">
            <input
              type="checkbox"
              checked={nameChecked}
              onChange={(e) => setNameChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-current"
            />
            <span className="leading-relaxed text-fg">
              When I set up the transfer, my bank showed the account name as{" "}
              <span className="font-semibold">{p.accountName ?? "—"}</span>. If it showed a different name, don&apos;t
              send: cancel this payout and unlock the account instead.
            </span>
          </label>
        )}

        {error && (
          <p role="alert" className="mt-3 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}

        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={busy} className={btn.ghost}>
            Close
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy || !ready}
            className={
              resend || paid
                ? `${btn.primary} px-5`
                : "inline-flex h-9 items-center justify-center rounded-lg bg-danger px-5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            }
          >
            {busy
              ? "Working…"
              : paid
                ? "Mark paid"
                : resend
                  ? "Resend"
                  : p.status === "blocked"
                    ? "Return points"
                    : "Cancel payout"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Line({ label, value, mono, strong }: { label: string; value: string; mono?: boolean; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-fg-muted">{label}</dt>
      <dd
        className={`min-w-0 truncate text-right text-fg ${mono ? "select-all font-mono" : ""} ${
          strong ? "text-base font-semibold tabular-nums" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

/**
 * Gifts and Kasala's cut. The sender pays the gift's price in coins; the
 * reporter gets their share (60%) as earnings, in points, and Kasala keeps the
 * rest.
 */
function GiftCutPanel({
  gifts,
  money,
  coinValue,
}: {
  gifts: GiftCut;
  money: (n: number) => string;
  coinValue: number;
}) {
  const [range, setRange] = useState<"last30" | "allTime">("last30");
  const w = gifts[range];
  const keptShare = 100 - gifts.sharePercent;
  const since = gifts.cutSince
    ? new Date(gifts.cutSince).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : null;

  return (
    <Panel className="overflow-hidden">
      <PanelHeader
        title="Gifts and Kasala's cut"
        hint={
          <>
            Reporters get {gifts.sharePercent}% of every gift, Kasala keeps {keptShare}%.
            {since ? ` Gifts before ${since} paid reporters in full.` : ""}
          </>
        }
        right={
          <Segmented
            label="Period"
            value={range}
            onChange={setRange}
            items={[
              { id: "last30", label: "Last 30 days" },
              { id: "allTime", label: "All time" },
            ]}
          />
        }
      />
      <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
        <CutFigure
          label="Gifts sent"
          value={w.sent.toLocaleString()}
          sub={`coins · ${w.gifts.toLocaleString()} ${w.gifts === 1 ? "gift" : "gifts"}`}
        />
        <CutFigure
          label={`To reporters (${gifts.sharePercent}%)`}
          value={w.toReporters.toLocaleString()}
          sub={`points · up to ${money(w.toReporters * coinValue)} if cashed out`}
          color="var(--info)"
        />
        <CutFigure
          label={`Kasala kept (${keptShare}%)`}
          value={w.kept.toLocaleString()}
          sub={`coins · ${money(w.kept * coinValue)} at today's coin value`}
          color="var(--ok)"
          strong
        />
        <CutFigure
          label="Share of gifts kept"
          value={w.sent > 0 ? `${Math.round((w.kept / w.sent) * 100)}%` : "—"}
          sub={
            w.sent > 0
              ? "rounding down small gifts nudges this above the set share"
              : "no gifts in this period"
          }
        />
      </div>
      <CutBar sent={w.sent} kept={w.kept} />
      {w.byGift.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border px-5 py-3.5">
          {w.byGift.map((g) => (
            <span
              key={g.id}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elev px-3 py-1 text-sm"
            >
              <span aria-hidden>{g.emoji}</span>
              <span className="text-fg">{g.name}</span>
              <span className="tabular-nums text-fg-muted">×{g.count.toLocaleString()}</span>
            </span>
          ))}
        </div>
      )}
    </Panel>
  );
}

function CutFigure({
  label,
  value,
  sub,
  color,
  strong,
}: {
  label: string;
  value: string;
  sub: string;
  color?: string;
  strong?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1 bg-bg-card px-5 py-4">
      <span className="flex items-center gap-2 text-[13px] text-fg-muted">
        <span
          className="h-2 w-2 shrink-0 rounded-full"
          style={{ background: color ?? "var(--fg-subtle)" }}
          aria-hidden
        />
        {label}
      </span>
      <span className={`text-2xl tabular-nums ${strong ? "font-bold" : "font-semibold"}`}>{value}</span>
      <span className="text-xs text-fg-muted">{sub}</span>
    </div>
  );
}

/** One bar split into the reporters' part and Kasala's part. */
function CutBar({ sent, kept }: { sent: number; kept: number }) {
  if (sent <= 0) return null;
  const keptPct = (kept / sent) * 100;
  return (
    <div className="border-t border-border px-5 py-3.5">
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-bg-elev"
        role="img"
        aria-label={`${Math.round(100 - keptPct)}% to reporters, ${Math.round(keptPct)}% kept by Kasala`}
      >
        <div style={{ width: `${100 - keptPct}%`, background: "var(--info)" }} />
        <div style={{ width: `${keptPct}%`, background: "var(--ok)" }} />
      </div>
    </div>
  );
}


/**
 * Saved bank accounts. Members can't change or remove theirs; an admin can
 * unlock one (with a reason, kept in the history) so they can add another,
 * which must match their verified name too.
 */
function BankAccountsPanel({ accounts, canAct }: { accounts: BankAccount[]; canAct: boolean }) {
  const router = useRouter();
  const [unlocking, setUnlocking] = useState<BankAccount | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!unlocking) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) setUnlocking(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [unlocking, busy]);

  async function unlock() {
    if (!unlocking) return;
    setBusy(true);
    setError(null);
    const res = await unlockBankAccount(unlocking.userId, reason);
    setBusy(false);
    if ("error" in res) {
      setError(res.error);
      return;
    }
    toast(`Unlocked. ${unlocking.userName} can add a new bank account.`, "success");
    setUnlocking(null);
    setReason("");
    router.refresh();
  }

  return (
    <Panel className="overflow-hidden">
      <PanelHeader
        title="Bank accounts"
        hint="Where bank-transfer payouts go. Members type the account name and it must match their verified ID name; check the name your bank shows before sending. Members can't change or remove these."
      />
      {accounts.length === 0 ? (
        <EmptyState
          title="No bank accounts yet"
          hint="When a member verified in Nigeria adds their bank account in the app, it shows up here."
        />
      ) : (
        <div className="overflow-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr>
                <th className={TH}>Person</th>
                <th className={TH}>Account</th>
                <th className={TH}>Verified ID name</th>
                <th className={TH}>Added</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.userId} className={TR}>
                  <td className={TD}>
                    <div className="font-medium text-fg">{a.userName}</div>
                  </td>
                  <td className={TD}>
                    <div className="font-medium text-fg">{a.accountName}</div>
                    <div className="mt-0.5 text-xs text-fg-muted">
                      {a.bankName} · <span className="select-all font-mono text-fg">{a.accountNumber}</span>
                    </div>
                  </td>
                  <td className={TD}>
                    <div className="text-fg">{a.verifiedName ?? "—"}</div>
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>
                    <div className="text-fg">{fmtDate(a.addedAt, true)}</div>
                    <div className="mt-0.5 text-xs text-fg-muted">
                      {a.confirmedAt ? `Name confirmed ${fmtDate(a.confirmedAt, true)}` : "Not paid yet"}
                    </div>
                  </td>
                  <td className={`${TD} text-right`}>
                    {canAct ? (
                      <button
                        type="button"
                        onClick={() => {
                          setUnlocking(a);
                          setReason("");
                          setError(null);
                        }}
                        className={btnSm.danger}
                      >
                        Unlock
                      </button>
                    ) : (
                      <span className="text-xs text-fg-subtle">Admins only</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {unlocking && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock bank account"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !busy) setUnlocking(null);
          }}
        >
          <div className="w-full max-w-md animate-swap-in rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl shadow-black/50">
            <h2 className="text-lg font-semibold tracking-tight">Unlock this bank account?</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
              The account is removed from {unlocking.userName}&apos;s profile (it stays in the history) and they can
              add a new one, which must also be in their verified name. Only do this when they&apos;ve asked, for
              example because the account was closed.
            </p>
            <dl className="mt-4 space-y-2 rounded-xl border border-border bg-bg-elev/50 px-4 py-3.5 text-sm">
              <Line label="Account name" value={unlocking.accountName} />
              <Line label="Bank" value={unlocking.bankName} />
              <Line label="Account number" value={unlocking.accountNumber} mono />
            </dl>
            <label className="mt-4 block text-sm">
              <span className="font-medium text-fg">Reason</span>
              <span className="ml-1.5 text-xs text-fg-muted">kept in the history</span>
              <input
                autoFocus
                type="text"
                value={reason}
                maxLength={300}
                onChange={(e) => setReason(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && reason.trim().length >= 3 && !busy) unlock();
                }}
                placeholder="e.g. Account closed, member asked by email"
                className="mt-1.5 h-11 w-full rounded-xl border border-border bg-bg px-3.5 text-fg placeholder:text-fg-subtle focus:border-fg-muted focus:outline-none focus:ring-2 focus:ring-fg-muted/15"
              />
            </label>
            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
                {error}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setUnlocking(null)} disabled={busy} className={btn.ghost}>
                Close
              </button>
              <button
                type="button"
                onClick={unlock}
                disabled={busy || reason.trim().length < 3}
                className="inline-flex h-9 items-center justify-center rounded-lg bg-danger px-5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
              >
                {busy ? "Working…" : "Unlock"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Panel>
  );
}

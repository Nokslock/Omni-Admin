export type PayoutStatus =
  | "pending"
  | "sent"
  | "paid"
  | "delivery_failed"
  | "in_review"
  | "blocked"
  | "rejected";

export const payoutStatusMeta: Record<PayoutStatus, { label: string; color: string; hint: string }> = {
  pending: {
    label: "Queued",
    color: "#f59e0b",
    hint: "Not yet accepted by Tremendous. Retried every 15 minutes.",
  },
  sent: {
    label: "Sent",
    color: "#38bdf8",
    hint: "Paid from the Tremendous balance; the email is on its way.",
  },
  paid: {
    label: "Delivered",
    color: "#22c55e",
    hint: "The email reached them. They choose how to take the money.",
  },
  delivery_failed: {
    label: "Email bounced",
    color: "#f97316",
    hint: "Resend it, to a new address if needed, or cancel to return the points.",
  },
  in_review: {
    label: "Fraud review",
    color: "#a855f7",
    hint: "Held by Tremendous's fraud review. Decide in the Tremendous dashboard.",
  },
  blocked: {
    label: "Blocked",
    color: "#ef4444",
    hint: "Blocked by fraud review and refunded to Kasala. The points stay out unless you return them.",
  },
  rejected: {
    label: "Cancelled",
    color: "#94a3b8",
    hint: "Cancelled; the points went back to their earnings.",
  },
};

/** How a bank-transfer payout (provider "bank") reads; staff send these by hand. */
export const bankStatusMeta: Partial<Record<PayoutStatus, { label: string; color: string; hint: string }>> = {
  pending: {
    label: "Awaiting transfer",
    color: "#f59e0b",
    hint: "Send the bank transfer yourself, then mark it paid.",
  },
  paid: {
    label: "Paid",
    color: "#22c55e",
    hint: "Staff sent the bank transfer.",
  },
};

/** A saved bank account. People can't change or remove it; admins can unlock it. */
export type BankAccount = {
  userId: string;
  userName: string;
  /** Name from the identity check the account name was matched against. */
  verifiedName: string | null;
  bankName: string;
  accountNumber: string;
  accountName: string;
  /** ISO alpha-3, e.g. NGA. */
  country: string | null;
  addedAt: string;
  /** First paid transfer, when staff confirmed the name with the bank. */
  confirmedAt: string | null;
};

/** One cash-out request from the mobile app, paid through Tremendous or by bank transfer. */
export type Payout = {
  id: string;
  /** Null when the account has since been erased. */
  userId: string | null;
  userName: string;
  userEmail: string | null;
  userPhone: string | null;
  userSuspended: boolean;
  /** Points cashed out. */
  coins: number;
  /** Money value of one point when the request was made. */
  coinValue: number;
  /** coins × coinValue. */
  amount: number;
  currency: string;
  /** Name (from the identity check) and email the payout was sent to. */
  recipientName: string | null;
  recipientEmail: string | null;
  status: PayoutStatus;
  /** "tremendous", "bank" (staff transfer to a saved, name-matched account), or
   *  "manual" for bank transfers from before Tremendous. */
  provider: string;
  /** Bank-transfer payouts: where to send it. */
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  /** Transfer reference staff entered when marking it paid. */
  reference: string | null;
  orderId: string | null;
  rewardId: string | null;
  /** Why delivery failed (e.g. invalid_email). */
  failureReason: string | null;
  /** Last error from Tremendous while queued. */
  lastError: string | null;
  attempts: number;
  /** Why it was cancelled. */
  reason: string | null;
  createdAt: string;
  sentAt: string | null;
  deliveredAt: string | null;
  decidedAt: string | null;
};

/** Gift earnings still inside the hold period, grouped by the day they come out
 *  of it. `coins` is in points (1 point is worth one coin's value). */
export type HoldDay = {
  /** ISO date (UTC), e.g. 2026-11-20. */
  date: string;
  coins: number;
  people: number;
};

/** Gifts between members over one window, and what Kasala kept. */
export type GiftWindow = {
  /** Number of gifts sent. */
  gifts: number;
  /** Coins the senders paid. */
  sent: number;
  /** Coins that reached the reporters. */
  toReporters: number;
  /** Coins Kasala kept (sent − toReporters). */
  kept: number;
  /** How many of each gift were sent, most sent first. */
  byGift: { id: string; emoji: string; name: string; count: number }[];
};

export type GiftCut = {
  /** The reporter's share, in percent (60). */
  sharePercent: number;
  last30: GiftWindow;
  allTime: GiftWindow;
  /** When the first gift with a cut was sent; earlier gifts paid 100%. */
  cutSince: string | null;
};

export type PayoutOverview = {
  payouts: Payout[];
  bankAccounts: BankAccount[];
  gifts: GiftCut;
  currency: string;
  coinValue: number;
  /** Smallest cash-out the app allows, in coins. */
  minWithdrawal: number;
  /** Days a tip is held before it can be cashed out. */
  holdDays: number;
  /** Earned coins sitting in wallets, not yet requested. */
  earnedOutstanding: number;
  schedule: HoldDay[];
  /** When this was loaded on the server, so ages read the same on both sides. */
  loadedAtMs: number;
};

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

/** Database errors, in words. */
export const PAYOUT_ERRORS: Record<string, string> = {
  admins_only: "Only admins can handle payouts.",
  not_found: "That request no longer exists. Reload the page.",
  not_pending: "It's no longer queued. Reload the page.",
  not_bounced: "Only a payout whose email bounced can be resent.",
  not_cancellable:
    "This payout can't be cancelled here: it has been sent, delivered, or is under Tremendous fraud review.",
  already_sent:
    "Tremendous already has this payout, so it can't be cancelled. Use Retry to sync it instead.",
  tremendous: "Tremendous refused that",
  reason_required: "Add a reason (at least 3 characters).",
  no_bank_account: "This person has no saved bank account any more. Reload the page.",
  not_bank_action: "That action isn't available for bank transfers.",
};

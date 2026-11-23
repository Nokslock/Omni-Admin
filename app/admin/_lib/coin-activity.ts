/** Coin purchases and member-to-member gifts, for the Coin activity page. */

export type Person = { id: string; name: string; email: string | null } | null;

export type PurchaseRow = {
  id: string;
  at: string;
  /** Who bought (null once the account is erased). */
  person: Person;
  /** Coins added (purchase) or taken back (refund, negative). */
  coins: number;
  kind: "purchase" | "refund";
  /** app_store, play_store, … */
  store: string | null;
  /** Test purchase made with a sandbox / tester account. */
  sandbox: boolean;
  /** The pack, matched by its coin amount (e.g. kasala_coins_120). */
  product: string | null;
  /** Store transaction reference. */
  ref: string | null;
};

export type GiftRow = {
  id: string;
  at: string;
  sender: Person;
  recipient: Person;
  gift: { id: string; emoji: string; name: string } | null;
  /** Coins the sender spent. */
  coins: number;
  /** Points added to the reporter's earnings. */
  points: number;
  /** Coins Kasala kept. */
  kept: number;
  incident: { id: string; title: string } | null;
};

export type CoinActivity = {
  purchases: PurchaseRow[];
  gifts: GiftRow[];
  stats: {
    coinsBought30: number;
    purchases30: number;
    buyers30: number;
    refunds30: number;
    gifts30: number;
    coinsSpent30: number;
    pointsToReporters30: number;
    senders30: number;
  };
};

export const STORE_LABEL: Record<string, string> = {
  app_store: "App Store",
  play_store: "Google Play",
  mac_app_store: "Mac App Store",
  stripe: "Stripe",
  promotional: "Promotional",
};

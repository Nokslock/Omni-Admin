import type { Metadata } from "next";
import { connection } from "next/server";
import { getCoinActivity } from "../_lib/coin-activity.data";
import { PageHeader, StatGrid, StatTile } from "../_components/ui";
import { CoinActivityList } from "./CoinActivityList";

export const metadata: Metadata = {
  title: "Coin activity — Kasala Admin",
  description: "Kasala Coin purchases, and gifts sent from one member to another.",
};

type Props = { searchParams: Promise<{ tab?: string }> };

export default async function CoinActivityPage({ searchParams }: Props) {
  await connection();
  const { tab: raw } = await searchParams;
  const tab = raw === "gifts" ? "gifts" : "purchases";
  const o = await getCoinActivity();
  const s = o.stats;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-bg text-fg">
      <PageHeader
        title={tab === "gifts" ? "Gifts between users" : "Coin purchases"}
        description={
          tab === "gifts"
            ? "Every gift one member sent to another's verified report: who sent it, who received it, which gift, the coins it cost and the points the reporter's earnings went up by. Reporters never see who sent a gift; only staff can."
            : "Every Kasala Coin pack bought in the App Store or Google Play, and every store refund (which takes the coins back). Prices are set and charged by the stores, so they aren't shown here. Test purchases from sandbox accounts are marked and left out of the figures."
        }
      >
        {tab === "gifts" ? (
          <StatGrid cols={4}>
            <StatTile label="Gifts sent, 30 days" value={s.gifts30.toLocaleString()} color="var(--danger)" />
            <StatTile label="Coins spent on gifts" value={s.coinsSpent30.toLocaleString()} sub="last 30 days" color="var(--warn)" />
            <StatTile label="Points to reporters" value={s.pointsToReporters30.toLocaleString()} sub="last 30 days" color="var(--info)" />
            <StatTile label="People who sent gifts" value={s.senders30.toLocaleString()} sub="last 30 days" color="var(--ok)" />
          </StatGrid>
        ) : (
          <StatGrid cols={4}>
            <StatTile label="Coins bought, 30 days" value={s.coinsBought30.toLocaleString()} color="var(--warn)" />
            <StatTile label="Purchases" value={s.purchases30.toLocaleString()} sub="last 30 days" color="var(--ok)" />
            <StatTile label="Buyers" value={s.buyers30.toLocaleString()} sub="last 30 days" color="var(--info)" />
            <StatTile label="Refunds" value={s.refunds30.toLocaleString()} sub="last 30 days" color="var(--danger)" />
          </StatGrid>
        )}
      </PageHeader>

      <CoinActivityList
        tab={tab}
        purchases={o.purchases}
        gifts={o.gifts}
      />
    </div>
  );
}

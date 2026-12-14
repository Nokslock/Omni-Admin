import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentAdmin } from "../_lib/admin";
import { getPayoutOverview } from "../_lib/payouts.data";
import { PayoutsList } from "./PayoutsList";

export const metadata: Metadata = {
  title: "Payouts — Kasala Admin",
  description: "Cash-out requests from the mobile app, and what is coming up.",
};

export default async function PayoutsPage() {
  await connection();
  // Bank details: admins only, checked before anything is loaded.
  const admin = await getCurrentAdmin();
  if (admin?.role !== "admin") redirect("/admin/dashboard");
  const overview = await getPayoutOverview();

  return (
    <div className="flex h-full flex-col bg-bg text-fg">
      <main className="flex min-h-0 flex-1 flex-col">
        <PayoutsList overview={overview} canAct />
      </main>
    </div>
  );
}

"use server";

import { revalidatePath } from "next/cache";
import { createSessionClient } from "@/app/lib/supabase/session";
import { getCurrentAdmin } from "../_lib/admin";
import { PAYOUT_ERRORS } from "../_lib/payouts";

export type PayoutResult = { ok: true; status?: string } | { error: string };

/**
 * Payout actions run in the tremendous-payout Edge Function, which holds the
 * Tremendous API key. It's called with the signed-in admin's own session and
 * checks their role itself.
 */
async function call(body: Record<string, string>): Promise<PayoutResult> {
  const admin = await getCurrentAdmin();
  if (admin?.role !== "admin") return { error: PAYOUT_ERRORS.admins_only };

  const session = await createSessionClient();
  const {
    data: { session: current },
  } = await session.auth.getSession();
  if (!current?.access_token) return { error: "You're not signed in." };

  const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/tremendous-payout`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${current.access_token}`,
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string; status?: string };
  if (!res.ok) {
    const known = data.error ? PAYOUT_ERRORS[data.error] : undefined;
    if (data.error === "tremendous") return { error: `${known}: ${data.message ?? "unknown error"}` };
    return { error: known ?? data.error ?? `That didn't go through (HTTP ${res.status}).` };
  }
  revalidatePath("/admin/payouts");
  revalidatePath("/admin", "layout");
  return { ok: true, status: data.status };
}

/** Tries a queued payout again now, instead of waiting for the 15-minute retry. */
export async function retryPayout(id: string): Promise<PayoutResult> {
  if (!id) return { error: "No request specified." };
  return call({ action: "retry", withdrawal_id: id });
}

/** Resends a bounced payout email, optionally to a new address. */
export async function resendPayout(id: string, email: string): Promise<PayoutResult> {
  const to = email.trim();
  if (!id) return { error: "No request specified." };
  if (to && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return { error: "That email doesn't look right." };
  return call({ action: "resend", withdrawal_id: id, ...(to ? { email: to } : {}) });
}

/** Records that staff sent a bank transfer by hand. */
export async function markBankPaid(id: string, reference: string): Promise<PayoutResult> {
  if (!id) return { error: "No request specified." };
  return call({ action: "bank_paid", withdrawal_id: id, reference: reference.trim().slice(0, 120) });
}

/** Removes someone's saved bank account (kept in the history) so they can add another. */
export async function unlockBankAccount(userId: string, reason: string): Promise<PayoutResult> {
  const why = reason.trim();
  if (!userId) return { error: "No person specified." };
  if (why.length < 3) return { error: "Add a reason so there's a record of why." };
  if (why.length > 300) return { error: "Keep the reason under 300 characters." };
  const res = await call({ action: "unlock_bank_account", user_id: userId, reason: why });
  return res;
}

/** Cancels a payout that hasn't reached the person and returns their points. */
export async function cancelPayout(id: string, reason: string): Promise<PayoutResult> {
  const why = reason.trim();
  if (!id) return { error: "No request specified." };
  if (why.length < 3) return { error: "Add a reason so the person knows why." };
  if (why.length > 300) return { error: "Keep the reason under 300 characters." };
  return call({ action: "cancel", withdrawal_id: id, reason: why });
}

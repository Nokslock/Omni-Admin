/**
 * App store listings + device detection for the smart /download link.
 */

export const APP_STORE_URL =
  "https://apps.apple.com/app/kasala-community-alerts/id6777521404";
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.kasalaalert.nokslock";

export type StorePlatform = "ios" | "android" | "other";

export function detectPlatform(userAgent: string | null | undefined): StorePlatform {
  const ua = userAgent ?? "";
  // Android first: some Android UAs mention "like iPhone" in embedded browsers.
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  // iPadOS 13+ Safari reports "Macintosh"; that case is handled client-side
  // (navigator.maxTouchPoints) on the fallback page.
  return "other";
}

/**
 * Forward campaign params (utm_*, etc.) to Google Play as the install
 * `referrer`, so Play Console / Install Referrer API can attribute installs.
 */
export function playStoreUrl(params?: URLSearchParams): string {
  if (!params || [...params.keys()].length === 0) return PLAY_STORE_URL;
  const url = new URL(PLAY_STORE_URL);
  url.searchParams.set("referrer", params.toString());
  return url.toString();
}

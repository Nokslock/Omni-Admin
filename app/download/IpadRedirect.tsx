"use client";

import { useEffect } from "react";

/**
 * iPadOS 13+ Safari sends a desktop "Macintosh" User-Agent, so the server
 * can't tell it apart from a Mac. A Mac-reporting browser with multi-touch
 * is an iPad: send it on to the App Store.
 */
export function IpadRedirect({ href }: { href: string }) {
  useEffect(() => {
    const isIpad =
      /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    if (isIpad) window.location.replace(href);
  }, [href]);
  return null;
}

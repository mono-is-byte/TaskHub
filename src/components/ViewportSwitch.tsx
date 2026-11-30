"use client";

import { useSyncExternalStore, type ReactNode } from "react";

/**
 * The ONE viewport switch for the app shell.
 *
 * Desktop and mobile layouts are completely separate trees: only one of them is
 * mounted at a time, selected here by a JS media-query subscription (never by
 * CSS). The breakpoint is the app's existing `lg` cutoff — the same one the old
 * sidebar drawer used.
 *
 * Printing is a special case. Chrome/Edge evaluate responsive media queries at
 * the paper width, so a narrow browser window would otherwise mount the mobile
 * tree in Print Preview. During print we force the desktop tree; print.css then
 * hides app chrome and lets all content flow across pages.
 */
const MOBILE_QUERY = "(max-width: 1023.98px)";
const PRINT_QUERY = "print";

let printing = false;

function subscribe(callback: () => void) {
  const mobileMq = window.matchMedia(MOBILE_QUERY);
  const printMq = window.matchMedia(PRINT_QUERY);

  const onMobileChange = () => callback();
  const onPrintChange = () => {
    printing = printMq.matches;
    callback();
  };
  const onBeforePrint = () => {
    printing = true;
    callback();
  };
  const onAfterPrint = () => {
    printing = printMq.matches;
    callback();
  };

  mobileMq.addEventListener("change", onMobileChange);
  printMq.addEventListener("change", onPrintChange);
  window.addEventListener("beforeprint", onBeforePrint);
  window.addEventListener("afterprint", onAfterPrint);

  return () => {
    mobileMq.removeEventListener("change", onMobileChange);
    printMq.removeEventListener("change", onPrintChange);
    window.removeEventListener("beforeprint", onBeforePrint);
    window.removeEventListener("afterprint", onAfterPrint);
  };
}

function getSnapshot(): boolean {
  // Desktop is the canonical print layout regardless of window width.
  if (printing || window.matchMedia(PRINT_QUERY).matches) return false;
  return window.matchMedia(MOBILE_QUERY).matches;
}

/**
 * The server cannot know the viewport, so the first render (and hydration)
 * assumes desktop — the default shell — and the client corrects immediately
 * after hydration. This keeps desktop server-rendered exactly as before.
 */
function getServerSnapshot(): boolean {
  return false;
}

/** True below the `lg` breakpoint, except while printing. */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** Renders exactly one of the two shells. The other never mounts. */
export default function ViewportSwitch({
  desktop,
  mobile,
}: {
  desktop: ReactNode;
  mobile: ReactNode;
}) {
  return <>{useIsMobile() ? mobile : desktop}</>;
}

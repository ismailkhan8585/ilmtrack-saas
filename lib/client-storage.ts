"use client";

import { useSyncExternalStore } from "react";

const EVENT = "ilm-storage";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

/** A localStorage value as React state (null on the server and before hydration). */
export function useStoredValue(key: string): string | null {
  return useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null
  );
}

export function setStoredValue(key: string, value: string) {
  localStorage.setItem(key, value);
  window.dispatchEvent(new Event(EVENT));
}

const noopSubscribe = () => () => {};

/** True once rendering on the client (avoids hydration mismatches). */
export function useIsClient(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Remember which child a parent last viewed (read server-side as a cookie). */
export function rememberChild(id: string) {
  document.cookie = `ilm_child=${encodeURIComponent(id)}; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
}

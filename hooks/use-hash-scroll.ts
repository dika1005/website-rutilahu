"use client";

import { useEffect } from "react";

export function useHashScroll(contentKey: string | number | undefined) {
  useEffect(() => {
    if (contentKey === undefined) return;
    const scrollToTarget = () => {
      try {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (id) document.getElementById(id)?.scrollIntoView({ block: "start" });
      } catch { return; }
    };
    scrollToTarget();
    window.addEventListener("hashchange", scrollToTarget);
    return () => window.removeEventListener("hashchange", scrollToTarget);
  }, [contentKey]);
}

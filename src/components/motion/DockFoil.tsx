"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function DockFoil() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname !== "/") return;

    let cancelled = false;
    let dispose: (() => void) | undefined;

    function markReady() {
      document.documentElement.dataset.foilReady = "1";
      document.dispatchEvent(new Event("xerv:foil-ready"));
    }

    async function run() {
      try {
        const { mountDockFoil } = await import("@/components/motion/dock-foil");
        if (cancelled) return;
        dispose = await mountDockFoil();
      } finally {
        if (!cancelled) markReady();
      }
    }

    void run();

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [pathname]);

  return null;
}

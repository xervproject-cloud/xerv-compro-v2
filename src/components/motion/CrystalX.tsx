"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function CrystalX() {
  const pathname = usePathname();

  useEffect(() => {
    let cancelled = false;
    const cleanups: Array<() => void> = [];
    const mounted = new WeakSet<HTMLElement>();
    let mountModule: Promise<typeof import("@/components/motion/crystal-mount")> | null = null;

    function loadModule() {
      if (!mountModule) {
        mountModule = import("@/components/motion/crystal-mount");
      }
      return mountModule;
    }

    function markHeroReady(host: HTMLElement) {
      if (!host.classList.contains("is-hero")) return;
      host.dataset.crystalReady = "1";
      document.dispatchEvent(new Event("xerv:crystal-ready"));
    }

    async function mountHost(host: HTMLElement) {
      if (cancelled || mounted.has(host) || host.querySelector("canvas")) {
        if (host.querySelector("canvas")) markHeroReady(host);
        return;
      }
      mounted.add(host);
      try {
        const { mountCrystal } = await loadModule();
        if (cancelled) return;
        const dispose = await mountCrystal(host);
        if (cancelled) {
          dispose?.();
          return;
        }
        if (typeof dispose === "function") cleanups.push(dispose);
        markHeroReady(host);
      } catch (err) {
        mounted.delete(host);
        markHeroReady(host);
        console.error("crystal-x", err);
      }
    }

    const hosts = Array.from(document.querySelectorAll<HTMLElement>(".crystal-x"));
    if (!hosts.length) return;

    const lazyObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const host = entry.target as HTMLElement;
          lazyObserver.unobserve(host);
          void mountHost(host);
        }
      },
      { rootMargin: "400px 0px" }
    );

    // Mount hero crystal immediately during the splash so its first frame is
    // already painted before fadeout; keep off-screen footer crystals lazy.
    for (const host of hosts) {
      if (host.classList.contains("is-hero")) {
        void mountHost(host);
      } else {
        lazyObserver.observe(host);
      }
    }

    return () => {
      cancelled = true;
      lazyObserver.disconnect();
      for (const dispose of cleanups) dispose();
    };
  }, [pathname]);

  return null;
}

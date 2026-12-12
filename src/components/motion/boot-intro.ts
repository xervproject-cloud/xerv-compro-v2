// @ts-nocheck
/**
 * Splash / boot intro — glassy X docks into the wordmark.
 * Module guard survives React Strict Mode remounts within the same page load.
 */

let bootHandled = false;
let bootCompleted = false;
let playStarted = false;
let pendingPlayRaf = 0;

export function isBootComplete() {
  return bootCompleted;
}

export function releaseBootIfNotStarted() {
  if (playStarted || bootCompleted) return;
  if (pendingPlayRaf) {
    cancelAnimationFrame(pendingPlayRaf);
    pendingPlayRaf = 0;
  }
  bootHandled = false;
}

function waitForMark(timeoutMs) {
  return new Promise((resolve) => {
    const started = Date.now();
    const tick = () => {
      const found = document.querySelector(".logo .mark-x");
      if (found) {
        resolve(found);
        return;
      }
      if (Date.now() - started >= timeoutMs) {
        resolve(null);
        return;
      }
      window.setTimeout(tick, 50);
    };
    tick();
  });
}

export function runBootIntro() {
  // Already finished this page load.
  if (bootCompleted) return "done";
  // Animation already in flight (Strict Mode remount) — keep it going.
  if (bootHandled) return "done";

  const html = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const boot = document.getElementById("boot");
  const bootX = document.querySelector(".boot-x");

  // The page logo can stream in after layout hydration. Do not block the
  // spin on it — only the later dock needs `.logo .mark-x`.
  if (!boot || !bootX) {
    return "retry";
  }

  bootHandled = true;

  const fromNav = sessionStorage.getItem("xerv-nav") === "1";

  const skip =
    reduceMotion.matches ||
    fromNav ||
    (window.location.hash &&
      !/^#intro$/.test(window.location.hash) &&
      window.location.hash !== "#top");

  const bootClasses = ["is-docking", "is-letters", "is-nav", "is-hero", "is-end"];
  const INTRO_SPEED = 1.25;
  const beat = (ms) => ms / INTRO_SPEED;

  function removeBoot() {
    document.getElementById("boot")?.remove();
  }

  function finish() {
    bootCompleted = true;
    html.classList.remove("is-booting");
    html.classList.add("is-revealed");
    document.dispatchEvent(new Event("xerv:booted"));
    window.setTimeout(() => {
      html.classList.remove(...bootClasses);
      removeBoot();
    }, beat(900));
  }

  if (skip) {
    bootCompleted = true;
    html.classList.remove("is-booting");
    html.classList.add("is-revealed");
    removeBoot();
    document.dispatchEvent(new Event("xerv:booted"));
    return "done";
  }

  html.classList.add("is-booting");

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

  function run(duration, ease, render) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      let settled = false;
      const frame = (now) => {
        if (settled) return;
        const u = Math.min(1, (now - t0) / duration);
        render(ease(u), u);
        if (u < 1) {
          requestAnimationFrame(frame);
          return;
        }
        settled = true;
        resolve();
      };
      requestAnimationFrame(frame);
      window.setTimeout(() => frame(t0 + duration), duration + 32);
    });
  }

  const VIOLET = [91, 47, 244];
  const TEAL = [66, 139, 149];
  const MAGENTA = [169, 5, 214];
  const ROSE = [168, 18, 96];
  const WINE = [72, 16, 64];
  const INDIGO = [36, 26, 94];
  const BLACK = [5, 5, 5];
  const DOCK_BG = [8, 4, 9];
  const HERO_TOP = [10, 7, 24];

  const GLOW_KEYS = [
    { t: 0, color: VIOLET, y: 14, alpha: 0.48, floor: BLACK, washTop: VIOLET, washBot: MAGENTA },
    { t: 0.2, color: MAGENTA, y: 18, alpha: 0.42, floor: BLACK, washTop: MAGENTA, washBot: VIOLET },
    { t: 0.36, color: TEAL, y: 16, alpha: 0.4, floor: BLACK, washTop: TEAL, washBot: BLACK },
    { t: 0.52, color: MAGENTA, y: 16, alpha: 0.4, floor: BLACK, washTop: MAGENTA, washBot: BLACK },
    { t: 0.68, color: ROSE, y: 42, alpha: 0.36, floor: DOCK_BG, washTop: ROSE, washBot: BLACK },
    { t: 0.84, color: WINE, y: 82, alpha: 0.4, floor: DOCK_BG, washTop: WINE, washBot: INDIGO },
    { t: 1, color: INDIGO, y: 108, alpha: 0.55, floor: HERO_TOP, washTop: HERO_TOP, washBot: INDIGO },
  ];

  function glowAt(t) {
    const u = Math.max(0, Math.min(1, t));
    let i = 0;
    while (i < GLOW_KEYS.length - 2 && u >= GLOW_KEYS[i + 1].t) i += 1;
    const a = GLOW_KEYS[i];
    const b = GLOW_KEYS[i + 1];
    const k = (u - a.t) / (b.t - a.t);
    return {
      color: mix3(a.color, b.color, k),
      y: lerp(a.y, b.y, k),
      alpha: lerp(a.alpha, b.alpha, k),
      floor: mix3(a.floor, b.floor, k),
      washTop: mix3(a.washTop, b.washTop, k),
      washBot: mix3(a.washBot, b.washBot, k),
    };
  }

  let cachedBoot = boot;
  let cachedBg = document.querySelector(".boot-bg");
  let cachedWash = document.querySelector(".boot-wash");
  let cachedGlow = document.querySelector(".boot-glow");
  let cachedX = bootX;
  let lastBg = "";
  let lastWash = "";
  let lastGlowColor = "";
  let lastGlowY = "";

  function syncBootRefs() {
    if (!cachedBoot || !cachedBoot.isConnected) {
      cachedBoot = document.getElementById("boot");
      cachedBg = cachedBoot ? cachedBoot.querySelector(".boot-bg") : null;
      cachedWash = cachedBoot ? cachedBoot.querySelector(".boot-wash") : null;
      cachedGlow = cachedBoot ? cachedBoot.querySelector(".boot-glow") : null;
      cachedX = cachedBoot ? cachedBoot.querySelector(".boot-x") : null;
    }
  }

  function paintGlow(t) {
    syncBootRefs();
    if (!cachedBoot) return;

    const g = glowAt(t);
    const rampT = Math.max(0, (t - 0.55) / 0.45);
    const top = mix3(g.floor, HERO_TOP, rampT);
    const bot = mix3(g.floor, INDIGO, Math.max(0, (t - 0.42) / 0.58));

    const glowY = `${g.y.toFixed(1)}%`;
    const glowColor = `rgba(${g.color[0]}, ${g.color[1]}, ${g.color[2]}, ${g.alpha.toFixed(2)})`;
    if (glowY !== lastGlowY) {
      lastGlowY = glowY;
      cachedBoot.style.setProperty("--glow-y", glowY);
      cachedBoot.style.setProperty("--glow-x", "50%");
    }
    if (glowColor !== lastGlowColor) {
      lastGlowColor = glowColor;
      cachedBoot.style.setProperty("--glow", glowColor);
    }
    if (cachedBg) {
      const bg = `linear-gradient(180deg, rgb(${top[0]} ${top[1]} ${top[2]}) 0%, rgb(${bot[0]} ${bot[1]} ${bot[2]}) 100%)`;
      if (bg !== lastBg) {
        lastBg = bg;
        cachedBg.style.background = bg;
      }
    }
    if (cachedWash) {
      cachedWash.style.opacity = (Math.max(0, 1 - t * 1.05) * 0.92).toFixed(3);
      const wash = `linear-gradient(180deg, rgba(${g.washTop[0]}, ${g.washTop[1]}, ${g.washTop[2]}, 0.32) 0%, rgba(${g.washBot[0]}, ${g.washBot[1]}, ${g.washBot[2]}, 0.32) 100%)`;
      if (wash !== lastWash) {
        lastWash = wash;
        cachedWash.style.background = wash;
      }
    }
    if (cachedGlow && cachedGlow.style.opacity !== "1") cachedGlow.style.opacity = "1";
  }

  function markSize() {
    return Math.round(
      Math.min(96, Math.max(72, Math.min(window.innerWidth, window.innerHeight) * 0.09))
    );
  }

  let markBaseSize = 0;

  function initMark(x, y, baseSize, rot) {
    syncBootRefs();
    if (!cachedX) return;
    markBaseSize = baseSize || 1;
    cachedX.classList.add("is-live");
    cachedX.style.left = "0px";
    cachedX.style.top = "0px";
    cachedX.style.width = `${markBaseSize}px`;
    cachedX.style.height = `${markBaseSize}px`;
    cachedX.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(1)`;
  }

  function putMark(x, y, size, rot) {
    if (!cachedX || !cachedX.isConnected) syncBootRefs();
    if (!cachedX) return;
    const scale = size / (markBaseSize || size || 1);
    const offset = (size - markBaseSize) * 0.5;
    cachedX.style.transform = `translate3d(${(x + offset).toFixed(2)}px, ${(y + offset).toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
  }

  function onceEvent(eventName, isAlreadyReady) {
    if (isAlreadyReady()) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        document.removeEventListener(eventName, done);
        resolve();
      };
      document.addEventListener(eventName, done, { once: true });
      if (isAlreadyReady()) done();
    });
  }

  function waitForPageReady(markPromise, timeoutMs) {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const allReady = markPromise.then(() => {
      const tasks = [
        document.fonts && document.fonts.ready
          ? document.fonts.ready.catch(() => {})
          : Promise.resolve(),
        onceEvent("xerv:effects-ready", () => html.dataset.effectsReady === "1"),
        onceEvent("xerv:crystal-ready", () => {
          const hero = document.querySelector(".crystal-x.is-hero");
          return !hero || hero.dataset.crystalReady === "1";
        }),
      ];
      if (finePointer && document.querySelector(".dock-card")) {
        tasks.push(onceEvent("xerv:foil-ready", () => html.dataset.foilReady === "1"));
      }
      return Promise.all(tasks);
    });
    return Promise.race([allReady, wait(timeoutMs)]);
  }

  function waitForSpinUpright(el) {
    return new Promise((resolve) => {
      let done = false;
      const finishWait = () => {
        if (done) return;
        done = true;
        el.removeEventListener("animationiteration", finishWait);
        resolve();
      };
      el.addEventListener("animationiteration", finishWait, { once: true });
      window.setTimeout(finishWait, 1500);
    });
  }

  async function play() {
    if (playStarted || bootCompleted) return;
    playStarted = true;
    pendingPlayRaf = 0;

    const size = markSize();
    const markPromise = waitForMark(8000);
    let pageReady = false;
    const readyPromise = waitForPageReady(markPromise, 8000).then(() => {
      pageReady = true;
    });

    paintGlow(0);

    await run(beat(2000), easeInOutCubic, (e) => {
      paintGlow(e * 0.36);
    });

    await run(beat(1600), easeInOutCubic, (e) => {
      paintGlow(0.36 + e * 0.16);
    });

    if (!pageReady) {
      await readyPromise;
      await waitForSpinUpright(bootX);
    }

    const mark = await markPromise;
    if (!mark) {
      finish();
      return;
    }

    // Match the CSS-centered spin size/position so is-live does not snap.
    const spinBox = bootX.getBoundingClientRect();
    const fromSize = spinBox.width || size;
    const fromX = spinBox.left;
    const fromY = spinBox.top;
    const to = mark.getBoundingClientRect();

    initMark(fromX, fromY, fromSize, 720);
    html.classList.add("is-docking");

    await run(beat(1600), easeInOutCubic, (e) => {
      putMark(
        lerp(fromX, to.left, e),
        lerp(fromY, to.top, e),
        lerp(fromSize, to.width, e),
        720 + e * 360
      );
      paintGlow(0.52 + e * 0.48);
    });

    html.classList.add("is-letters");
    await wait(beat(920));

    html.classList.add("is-nav");
    await wait(beat(1100));

    html.classList.add("is-hero");
    document.dispatchEvent(new Event("xerv:arriving"));
    await wait(beat(980));

    html.classList.add("is-end");
    await wait(beat(900));

    finish();
  }

  const startPlay = () => {
    if (playStarted || bootCompleted) return;
    void play();
  };
  pendingPlayRaf = requestAnimationFrame(() => {
    pendingPlayRaf = requestAnimationFrame(startPlay);
  });
  window.setTimeout(startPlay, 0);
  return "done";
}

/* Hidden candy-cane hunt: reveal, collect, persist, and lightweight source deterrents */
(() => {
  "use strict";

  const TOTAL = 12;
  const STORAGE_KEY = "mq_candy_canes_v2";
  const canes = Array.from(document.querySelectorAll(".candy-cane[data-cane]"));
  const counterText = document.getElementById("candy-counter-text");
  const counterBox = document.getElementById("candy-counter");
  const CANE_IMG = "./Images&Icons/candy_cane_transparent.avif";

  let found = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) found = new Set(saved.map(Number));
  } catch (_) {
    found = new Set();
  }

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(found)));
    } catch (_) {
      /* storage unavailable */
    }
  };

  const congrats = document.getElementById("candy-congrats");
  const congratsClose = document.getElementById("candy-congrats-close");
  const showCongrats = () => {
    if (!congrats) return;
    congrats.classList.remove("hidden");
  };
  const hideCongrats = () => {
    if (!congrats) return;
    congrats.classList.add("hidden");
  };
  if (congratsClose) congratsClose.addEventListener("click", hideCongrats);
  if (congrats) {
    congrats.addEventListener("click", (event) => {
      if (event.target === congrats) hideCongrats();
    });
  }

  const updateCounter = () => {
    if (counterText) counterText.textContent = `${found.size}/${TOTAL}`;
    if (found.size >= TOTAL) showCongrats();
  };

  const getNudgeTarget = (cane) =>
    (cane.dataset.nudge && document.getElementById(cane.dataset.nudge)) || cane.parentElement;

  const reveal = (cane) => {
    if (!cane || cane.classList.contains("is-found")) return;
    cane.classList.add("is-revealed");
    if (cane.dataset.reveal === "hover") {
      const target = getNudgeTarget(cane);
      if (target) target.classList.add("cane-host-nudged");
    }
  };

  const unreveal = (cane) => {
    if (!cane || cane.classList.contains("is-found") || cane.classList.contains("is-pinned")) return;
    cane.classList.remove("is-revealed");
    const target = getNudgeTarget(cane);
    if (target) target.classList.remove("cane-host-nudged");
  };

  const playCounterEffect = () => {
    if (!counterBox) return;

    // A candy cane drops into the jar region
    const drop = document.createElement("span");
    drop.className = "candy-drop";
    drop.innerHTML = `<img src="${CANE_IMG}" alt="">`;
    counterBox.appendChild(drop);
    drop.addEventListener("animationend", () => drop.remove(), { once: true });

    // Red "+1 [candy cane]" flies up from the counter
    const plus = document.createElement("span");
    plus.className = "candy-plus-one";
    plus.innerHTML = `+1<img src="${CANE_IMG}" alt="">`;
    counterBox.appendChild(plus);
    plus.addEventListener("animationend", () => plus.remove(), { once: true });

    // Counter text pops with a glow; container flashes briefly
    if (counterText) {
      counterText.classList.remove("counter-pop");
      void counterText.offsetWidth;
      counterText.classList.add("counter-pop");
      counterText.addEventListener("animationend", () => counterText.classList.remove("counter-pop"), {
        once: true,
      });
    }
    counterBox.classList.remove("counter-flash");
    void counterBox.offsetWidth;
    counterBox.classList.add("counter-flash");
    counterBox.addEventListener("animationend", () => counterBox.classList.remove("counter-flash"), {
      once: true,
    });
  };

  const collect = (cane) => {
    if (!cane) return;
    const num = Number(cane.dataset.cane);
    if (!num) return;
    if (found.has(num)) return;
    found.add(num);
    cane.classList.add("is-revealed", "is-found");
    const target = getNudgeTarget(cane);
    if (target) target.classList.remove("cane-host-nudged");
    save();
    updateCounter();
    playCounterEffect();
  };

  canes.forEach((cane) => {
    const num = Number(cane.dataset.cane);
    if (found.has(num)) cane.classList.add("is-found");

    cane.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      collect(cane);
    });

    cane.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        collect(cane);
      }
    });

    cane.addEventListener("dragstart", (event) => event.preventDefault());
  });
  updateCounter();

  /* Anchor the music-button cane directly behind the button */
  const musicCane = canes.find((cane) => cane.classList.contains("cane-music"));
  const musicBtn = document.getElementById("music-toggle-btn");
  const positionMusicCane = () => {
    if (!musicCane || !musicBtn) return;
    const rect = musicBtn.getBoundingClientRect();
    musicCane.style.left = `${rect.left + rect.width / 2 - musicCane.offsetWidth / 2}px`;
    musicCane.style.top = `${rect.top + rect.height / 2 - musicCane.offsetHeight / 2}px`;
  };
  if (musicCane && musicBtn) {
    positionMusicCane();
    window.addEventListener("resize", positionMusicCane);
    window.addEventListener("load", positionMusicCane);
  }

  /* Hover / touch-triggered reveals (stable: don't unreveal when moving between host and cane) */
  canes
    .filter((cane) => cane.dataset.reveal === "hover")
    .forEach((cane) => {
      const host =
        (cane.dataset.hover && document.getElementById(cane.dataset.hover)) || cane.parentElement;
      if (!host) return;

      const isInside = (node) =>
        node instanceof Node && (host.contains(node) || cane.contains(node));

      const handleHover = () => {
        reveal(cane);
        if (cane.classList.contains("cane-music")) cane.classList.add("is-pinned");
      };
      const handleTouch = () => {
        reveal(cane);
        // Touch generates synthetic mouseleave; pin so the cane stays visible until collected
        cane.classList.add("is-pinned");
      };
      const handleLeave = (event) => {
        if (isInside(event.relatedTarget)) return;
        unreveal(cane);
      };

      host.addEventListener("mouseenter", handleHover);
      host.addEventListener("mouseleave", handleLeave);
      cane.addEventListener("mouseenter", handleHover);
      cane.addEventListener("mouseleave", handleLeave);
      host.addEventListener("touchstart", handleTouch, { passive: true });
      cane.addEventListener("touchstart", handleTouch, { passive: true });
    });

  /* Explicit button triggers so modal & left-side canes always appear */
  [
    ["daycounter-btn", "12"],
    ["music-toggle-btn", "2"],
  ].forEach(([btnId, caneNum]) => {
    const btn = document.getElementById(btnId);
    const cane = canes.find((c) => c.dataset.cane === caneNum);
    if (!btn || !cane) return;
    const pinReveal = () => {
      if (cane.classList.contains("is-found")) return;
      cane.classList.add("is-pinned");
      reveal(cane);
    };
    btn.addEventListener("click", pinReveal);
    btn.addEventListener("touchstart", pinReveal, { passive: true });
  });

  /* Clicking the target bulb suppresses the normal bulb zoom and pops its cane instead */
  const bulb15Cane = canes.find((cane) => cane.dataset.cane === "3");
  const bulb15 = document.getElementById("bulb-15");
  if (bulb15Cane && bulb15) {
    document.addEventListener(
      "click",
      (event) => {
        if (!bulb15.contains(event.target)) return;
        event.preventDefault();
        event.stopPropagation();
        if (bulb15Cane.classList.contains("is-found")) return;
        bulb15Cane.classList.add("is-pinned");
        reveal(bulb15Cane);
      },
      true
    );
  }

  /* Scroll-down gesture on the single viewport reveals the hidden item */
  const gestureCane = canes.find((cane) => cane.dataset.reveal === "gesture");
  if (gestureCane) {
    const revealOnGesture = () => {
      if (gestureCane.classList.contains("is-found")) return;
      gestureCane.classList.add("is-revealed");
    };
    if (!gestureCane.classList.contains("is-found")) {
      let touchStartY = null;
      window.addEventListener(
        "wheel",
        (event) => {
          if (event.deltaY > 12) revealOnGesture();
        },
        { passive: true }
      );
      window.addEventListener(
        "touchstart",
        (event) => {
          touchStartY = event.touches[0]?.clientY ?? null;
        },
        { passive: true }
      );
      window.addEventListener(
        "touchmove",
        (event) => {
          if (touchStartY === null) return;
          const currentY = event.touches[0]?.clientY ?? touchStartY;
          if (touchStartY - currentY > 24) revealOnGesture();
        },
        { passive: true }
      );
      window.addEventListener(
        "keydown",
        (event) => {
          if (["ArrowDown", "PageDown", "Space"].includes(event.key)) revealOnGesture();
        },
        { passive: true }
      );
    }
  }

  /* Hard refresh clears progress; normal refresh keeps it */
  const resetProgress = () => {
    found.clear();
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      /* storage unavailable */
    }
    canes.forEach((cane) => {
      cane.classList.remove("is-found", "is-revealed", "is-pinned");
      const target = getNudgeTarget(cane);
      if (target) target.classList.remove("cane-host-nudged");
    });
    hideCongrats();
    updateCounter();
  };

  document.addEventListener(
    "keydown",
    (event) => {
      const key = (event.key || "").toLowerCase();
      const hardReload =
        ((event.ctrlKey || event.metaKey) && event.shiftKey && key === "r") ||
        (event.ctrlKey && key === "f5");
      if (hardReload) resetProgress();
    },
    true
  );

  /* Deterrents only: these cannot truly hide client-side code on a public static site.
     Exempt localhost / 127.0.0.1 so the organizer can use DevTools and device emulation. */
  const IS_LOCAL = location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (!IS_LOCAL) {
    document.addEventListener("contextmenu", (event) => event.preventDefault());
    document.addEventListener("dragstart", (event) => event.preventDefault());
    document.addEventListener(
      "keydown",
      (event) => {
        const key = (event.key || "").toLowerCase();
        const modifier = event.ctrlKey || event.metaKey;
        if (key === "f12") {
          event.preventDefault();
          return;
        }
        if (!modifier) return;
        if (["u", "s", "p", "o"].includes(key)) {
          event.preventDefault();
          return;
        }
        if ((event.shiftKey || event.altKey) && ["i", "j", "c"].includes(key)) {
          event.preventDefault();
        }
      },
      true
    );
  }
})();

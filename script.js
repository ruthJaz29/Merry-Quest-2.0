/*To update tree and bg acc to the time*/

function updateDayNightTheme() {
  const currentHour = new Date().getHours(); // 0 to 23
  const isDaytime = currentHour >= 6 && currentHour < 18; // 6:00 AM to 5:59 PM

  const frame = document.querySelector(".app-frame");
  const bgLayer = document.querySelector(".background-layer");
  const treeImg = document.getElementById("christmas-tree");
  const themeTarget = frame || document.body;

  if (isDaytime) {
    // Daytime (6 AM - 6 PM)
    themeTarget.classList.add("day-bg");
    themeTarget.classList.remove("night-bg");

    if (bgLayer) {
      bgLayer.style.backgroundImage = 'url("./Images&Icons/MainBG_Day.avif")';
    }
    if (treeImg) {
      treeImg.src = "./Images&Icons/Day_TreeImage.avif";
    }
  } else {
    // Nighttime (6 PM - 6 AM)
    themeTarget.classList.add("night-bg");
    themeTarget.classList.remove("day-bg");

    if (bgLayer) {
      bgLayer.style.backgroundImage = 'url("./Images&Icons/MainBG_Night.avif")';
    }
    if (treeImg) {
      treeImg.src = "./Images&Icons/Night_TreeImage.avif";
    }
  }
}

// Run right when the page loads
updateDayNightTheme();

// Check every minute so it switches automatically if left open past 6 AM or 6 PM
setInterval(updateDayNightTheme, 60000);

/* Background Christmas Music */
const bgMusic = document.getElementById("bg-music");
const musicToggleBtn = document.getElementById("music-toggle-btn");

bgMusic.volume = 0.25; // Soft 25% background volume

// Default state: music is OFF until the user clicks the music button
let isPlaying = false;
bgMusic.pause();
musicToggleBtn.textContent = "🔇 Music Off";

function toggleMusic() {
  if (isPlaying) {
    bgMusic.pause();
    musicToggleBtn.textContent = "🔇 Music Off";
    isPlaying = false;
  } else {
    bgMusic.play().then(() => {
      musicToggleBtn.textContent = "🎵 Music On";
      isPlaying = true;
    }).catch(() => {
      // Browser prevented autoplay before user interaction
    });
  }
}

// Toggle when clicking the header music button
musicToggleBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  toggleMusic();
});

/* Seen-state helpers for notification dots */
function markSeen(key, dotEl) {
  try {
    localStorage.setItem(key, "1");
  } catch (e) {
    // Ignore storage errors (private mode/restricted storage)
  }
  if (dotEl) dotEl.classList.add("hidden");
}

function syncNotifDot(key, dotEl) {
  if (!dotEl) return;
  try {
    if (localStorage.getItem(key) === "1") {
      dotEl.classList.add("hidden");
    }
  } catch (e) {
    // Ignore storage errors
  }
}

const rulebookDot = document.getElementById("rulebook-dot");
const colorcodesDot = document.getElementById("colorcodes-dot");
const announcementDot = document.getElementById("announcement-dot");
const daycounterDot = document.getElementById("daycounter-dot");

syncNotifDot("mq_seen_rulebook_v2", rulebookDot);
syncNotifDot("mq_seen_colorcodes_v1", colorcodesDot);
syncNotifDot("mq_seen_announcements_v10", announcementDot);
syncNotifDot("mq_seen_daycounter_v18", daycounterDot);

/*Announcment Button */
const announcementBtn = document.getElementById("announcement-btn");
const announcementModal = document.getElementById("announcement-modal");
const closeAnnouncementBtn = document.getElementById("close-announcement");

// Open popup when bell/announcement button is clicked
announcementBtn.addEventListener("click", () => {
  announcementModal.classList.remove("hidden");
  markSeen("mq_seen_announcements_v10", announcementDot);
});

// Close popup when clicking the X button
closeAnnouncementBtn.addEventListener("click", () => {
  announcementModal.classList.add("hidden");
});

// Close popup when clicking outside the wooden board
announcementModal.addEventListener("click", (event) => {
  if (event.target === announcementModal) {
    announcementModal.classList.add("hidden");
  }
});

// Close popup when pressing Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !announcementModal.classList.contains("hidden")) {
    announcementModal.classList.add("hidden");
  }
});

//Day Counter//
const dayCounterBtn = document.getElementById("daycounter-btn");
const dayCounterPanel = document.getElementById("daycounter-panel");

// The Day Counter is locked until the contest starts.
// Flip this to true (or remove the `disabled` attribute in index.html) to enable it.
const DAYCOUNTER_ENABLED = true;
dayCounterBtn.disabled = !DAYCOUNTER_ENABLED;

// 1. Toggle panel open/close when clicking the Day Counter clock button
dayCounterBtn.addEventListener("click", (e) => {
  if (dayCounterBtn.disabled) return;
  e.stopPropagation(); // Prevents immediate closing
  dayCounterPanel.classList.toggle("hidden");
  if (!dayCounterPanel.classList.contains("hidden")) {
    markSeen("mq_seen_daycounter_v18", daycounterDot);
  }
});

// Close when clicking anywhere else on the screen
document.addEventListener("click", (e) => {
  if (!dayCounterPanel.contains(e.target) && !dayCounterBtn.contains(e.target)) {
    dayCounterPanel.classList.add("hidden");
  }
});

// 2. Countdown Controller (Set to null for 00:00:00 now; add a date string later!)
// Example for later: const TARGET_CONTEST_TIME = "2026-12-14T10:00:00";
const TARGET_CONTEST_TIME = "2026-12-31T19:00:00+05:30"; // Final Day Task 1 end (7:00 PM IST)
const CURRENT_DAY_TEXT = "FINAL DAY TASK 1<br>ENDS IN"; // Easily change to "DAY 2", "DAY 3", etc."

document.getElementById("day-label").innerHTML = CURRENT_DAY_TEXT;

function getRemainingTime() {
  if (!TARGET_CONTEST_TIME) {
    return { hours: 0, minutes: 0, seconds: 0, text: "00:00:00" };
  }

  const distance = new Date(TARGET_CONTEST_TIME).getTime() - Date.now();
  if (distance <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, text: "00:00:00" };
  }

  const hours = Math.floor(distance / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  return {
    hours,
    minutes,
    seconds,
    text: [hours, minutes, seconds]
      .map((value) => String(value).padStart(2, "0"))
      .join(":"),
  };
}

function updateCountdown() {
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");
  const remaining = getRemainingTime();

  // Pads single digits with a leading zero (e.g., 9 -> "09")
  hoursEl.textContent = String(remaining.hours).padStart(2, "0");
  minsEl.textContent = String(remaining.minutes).padStart(2, "0");
  secsEl.textContent = String(remaining.seconds).padStart(2, "0");

  // Keep the CURRENT EVENT banner in sync while it is visible.
  const banner = document.getElementById("event-banner");
  const bannerMessage = document.getElementById("event-banner-message");
  if (banner && bannerMessage && !banner.classList.contains("hidden")) {
    bannerMessage.textContent = getCurrentEventMessage();
  }
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* Rulebook Button */
const rulebookBtn = document.getElementById("rulebook-btn");
const rulebookModal = document.getElementById("rulebook-modal");
const closeRulebookBtn = document.getElementById("close-rulebook");

// Open Rulebook popup when book button is clicked
rulebookBtn.addEventListener("click", () => {
  rulebookModal.classList.remove("hidden");
  markSeen("mq_seen_rulebook_v2", rulebookDot);
});

// Close Rulebook popup when clicking the X image button
closeRulebookBtn.addEventListener("click", () => {
  rulebookModal.classList.add("hidden");
});

// Close Rulebook popup when clicking outside the parchment scroll
rulebookModal.addEventListener("click", (event) => {
  if (event.target === rulebookModal) {
    rulebookModal.classList.add("hidden");
  }
});

// Close Rulebook popup when pressing Escape key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !rulebookModal.classList.contains("hidden")) {
    rulebookModal.classList.add("hidden");
  }
});

/* Color Codes Button */
const colorcodesBtn = document.getElementById("colorcodes-btn");
const colorcodesModal = document.getElementById("colorcodes-modal");
const closeColorcodesBtn = document.getElementById("close-colorcodes");

// Guard so a missing modal/button can never block the rest of the script
if (colorcodesBtn && colorcodesModal && closeColorcodesBtn) {
  // Open Color Codes popup when button is clicked
  colorcodesBtn.addEventListener("click", () => {
    colorcodesModal.classList.remove("hidden");
    markSeen("mq_seen_colorcodes_v1", colorcodesDot);
  });

  // Close Color Codes popup when clicking the X image button
  closeColorcodesBtn.addEventListener("click", () => {
    colorcodesModal.classList.add("hidden");
  });

  // Close Color Codes popup when clicking outside the board
  colorcodesModal.addEventListener("click", (event) => {
    if (event.target === colorcodesModal) {
      colorcodesModal.classList.add("hidden");
    }
  });

  // Close Color Codes popup when pressing Escape key
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !colorcodesModal.classList.contains("hidden")) {
      colorcodesModal.classList.add("hidden");
    }
  });
}

/* Color Codes list rendering */
const COLOR_CODES_FALLBACK = {
  "Ho-ho biggies": "#FF3030",
  "Codite": "#FF8C00",
  "Questmas crew": "#FF477E",
  "Fourmula": "#55C900",
  "Quardrax": "#008C45",
  "The Sin Archbishops": "#FF5722",
  "Merry Commit": "#00BFEF",
  "while(True)Warriors": "#2455E8",
  "Polaris Cipher": "#6336C9",
  "Code Blooded": "#A020D0",
  "Doomsday": "#E600A9",
  "Quantum hacks": "#F5F7FF"
};

function renderColorCodes(colorCodes) {
  const list = document.getElementById("colorcodes-list");
  if (!list || !colorCodes) return;

  list.textContent = "";

  Object.entries(colorCodes).forEach(([team, hex]) => {
    const row = document.createElement("div");
    row.className = "colorcode-row";

    const name = document.createElement("span");
    name.className = "colorcode-name";
    name.textContent = team.trim();

    const code = document.createElement("span");
    code.className = "colorcode-hex";
    code.textContent = `: ${hex}`;

    const swatch = document.createElement("span");
    swatch.className = "colorcode-swatch";
    swatch.style.backgroundColor = hex;
    swatch.setAttribute("aria-hidden", "true");

    row.append(name, code, swatch);
    list.appendChild(row);
  });
}

async function loadColorCodes() {
  try {
    const response = await fetch("./ColorCodes.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load ColorCodes.json");
    const data = await response.json();
    renderColorCodes(data);
  } catch (error) {
    // Fallback keeps the board working when opened via file:// without a server
    renderColorCodes(COLOR_CODES_FALLBACK);
  }
}

loadColorCodes();

/* Event notification banner */
const eventBanner = document.getElementById("event-banner");
const eventBannerMessage = document.getElementById("event-banner-message");
const eventBannerFill = document.getElementById("event-banner-progress-fill");

// 
function getCurrentEventMessage() {
  return `FINAL DAY TASK 1 ENDS IN ${getRemainingTime().text}`;
}

function showEventBanner() {
  if (!eventBanner || !eventBannerMessage || !eventBannerFill) return;

  eventBannerMessage.textContent = getCurrentEventMessage();
  eventBanner.classList.remove("hidden", "fade-out");
  eventBannerFill.style.transition = "none";
  eventBannerFill.style.width = "0%";

  // Fill bar left-to-right over 7 seconds, then dismiss
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      eventBannerFill.style.transition = "width 7s linear";
      eventBannerFill.style.width = "100%";
    });
  });

  window.setTimeout(() => {
    eventBanner.classList.add("fade-out");
    window.setTimeout(() => {
      eventBanner.classList.add("hidden");
      eventBanner.classList.remove("fade-out");
    }, 350);
  }, 7000);
}

/* Loading Screen */
const loadingScreen = document.getElementById("loading-screen");

if (loadingScreen) {
  const MIN_VISIBLE_MS = 1500; // Keep the loading screen visible for at least 1.5s
  const FADE_MS = 450;         // Matches the CSS fade-out (0.4s) plus a small buffer
  const startedAt = performance.now();
  let hasHidden = false;

  function hideLoadingScreen() {
    if (hasHidden) return;
    hasHidden = true;

    loadingScreen.classList.add("hidden");
    window.setTimeout(() => loadingScreen.remove(), FADE_MS);
    showEventBanner();
  }

  function finishLoading() {
    const elapsed = performance.now() - startedAt;
    const remaining = Math.max(0, MIN_VISIBLE_MS - elapsed);
    window.setTimeout(hideLoadingScreen, remaining);
  }

  // Hide once the page (images, music, etc.) has fully loaded
  if (document.readyState === "complete") {
    finishLoading();
  } else {
    window.addEventListener("load", finishLoading, { once: true });
  }

  // Safety net: never let the splash screen get stuck on screen
  window.setTimeout(hideLoadingScreen, 5000);
} else {
  // If loading screen is missing, still show the banner on load
  window.addEventListener("load", showEventBanner, { once: true });
}

/* Stagger the tree bulbs so they twinkle independently instead of in unison */
document.querySelectorAll(".bulb").forEach((bulb, index) => {
  bulb.style.animationDelay = `-${(index * 0.27).toFixed(2)}s`;
});

/* Hide Netlify-injected HUD/badge ("Powered by Netlify") */
(() => {
  const hideStyle = document.createElement("style");
  hideStyle.textContent = `
    netlify-hud,
    [data-netlify-hud],
    [id^="netlify"],
    [class*="netlify"],
    iframe[src*=".netlify/"] {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
  `;
  document.head.appendChild(hideStyle);

  const isNetlifyNode = (el) => {
    if (!(el instanceof Element)) return false;
    const tag = el.tagName.toLowerCase();
    if (tag.startsWith("netlify")) return true;
    if (tag === "script" && (el.getAttribute("src") || "").includes("/.netlify/scripts/hud")) return true;
    if ((el.id || "").toLowerCase().startsWith("netlify")) return true;
    const cls = typeof el.className === "string" ? el.className.toLowerCase() : "";
    if (cls.includes("netlify")) return true;
    const src = (el.getAttribute("src") || "").toLowerCase();
    if (src.includes("/.netlify/")) return true;
    return false;
  };

  const removeNetlifyNodes = () => {
    document
      .querySelectorAll('script[src*="/.netlify/scripts/hud"], [id^="netlify"], [class*="netlify"], [src*="/.netlify/"]')
      .forEach((el) => el.remove());
    document.querySelectorAll("*").forEach((el) => {
      if (el.tagName.toLowerCase().startsWith("netlify")) el.remove();
    });
  };

  removeNetlifyNodes();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (isNetlifyNode(node)) {
          node.remove();
          continue;
        }
        node.querySelectorAll?.('script[src*="/.netlify/scripts/hud"], [id^="netlify"], [class*="netlify"], [src*="/.netlify/"]')
          .forEach((el) => el.remove());
        node.querySelectorAll?.("*").forEach((el) => {
          if (el.tagName.toLowerCase().startsWith("netlify")) el.remove();
        });
      }
    }
  });

  observer.observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("load", () => window.setTimeout(() => observer.disconnect(), 8000));
})();

/* Day 15 - Active bulbs + zoom focus (all 18 bulbs unlocked) */
const LIT_BULBS = [
  { bulb: 7, day: 1, src: "./Images&Icons/Team_Bulbs/Codite.avif", glow: "#FF8C00", team: "Codite" },
  { bulb: 3, day: 2, src: "./Images&Icons/Team_Bulbs/Code Blooded.avif", glow: "#A020D0", team: "Code Blooded" },
  { bulb: 10, day: 3, src: "./Images&Icons/Team_Bulbs/Questmas Crew.avif", glow: "#FF477E", team: "Questmas Crew" },
  { bulb: 16, day: 4, src: "./Images&Icons/Team_Bulbs/The Sin Archbishops.avif", glow: "#FF5722", team: "The Sin Archbishops" },
  { bulb: 5, day: 5, src: "./Images&Icons/Team_Bulbs/Codite.avif", glow: "#FF8C00", team: "Codite" },
  { bulb: 4, day: 6, src: "./Images&Icons/Team_Bulbs/Codite.avif", glow: "#FF8C00", team: "Codite" },
  { bulb: 9, day: 7, src: "./Images&Icons/Team_Bulbs/Polaris Cipher.avif", glow: "#6336C9", team: "Polaris Cipher" },
  { bulb: 8, day: 8, src: "./Images&Icons/Team_Bulbs/The Sin Archbishops.avif", glow: "#FF5722", team: "The Sin Archbishops" },
  { bulb: 1, day: 9, src: "./Images&Icons/Team_Bulbs/Code Blooded.avif", glow: "#A020D0", team: "Code Blooded" },
  { bulb: 15, day: 10, src: "./Images&Icons/Bulb_Active.avif" }, // Day 10 (winner not set yet)
  { bulb: 18, day: 11, src: "./Images&Icons/Bulb_Active.avif" }, // Day 11 (winner not set yet)
  { bulb: 2, day: 12, src: "./Images&Icons/Bulb_Active.avif" }, // Day 12 (winner not set yet)
  { bulb: 17, day: 13, label: "DAY 13-1", src: "./Images&Icons/Bulb_Active.avif" }, // Day 13 Task 1 (no winner yet)
  { bulb: 6, day: 13, label: "DAY 13-2", src: "./Images&Icons/Bulb_Active.avif" }, // Day 13 Task 2 (no winner yet)
  { bulb: 12, day: 14, label: "DAY 14-1", src: "./Images&Icons/Bulb_Active.avif" }, // Day 14 Task 1 (no winner yet)
  { bulb: 13, day: 14, label: "DAY 14-2", src: "./Images&Icons/Bulb_Active.avif" }, // Day 14 Task 2 (no winner yet)
  { bulb: 11, day: 15, label: "DAY 15-1", src: "./Images&Icons/Bulb_Active.avif" }, // Current day - Task 1 (no winner yet)
  { bulb: 14, day: 15, label: "DAY 15-2", src: "./Images&Icons/Bulb_Active.avif" }, // Current day - Task 2 (no winner yet)
]; // Bulbs unlocked so far (stay lit across days)
const CURRENT_BULBS = [11, 14]; // Today's unlocked bulbs (zoom/tag targets)

const treeWrapper = document.querySelector(".tree-wrapper");
const appFrame = document.querySelector(".app-frame");
const viewBulbBtn = document.getElementById("view-current-bulb-btn");
const bulbDayTag = document.getElementById("bulb-day-tag");

function getBulbEntry(num) {
  return LIT_BULBS.find((entry) => entry.bulb === num) || null;
}

function getBulbLabel(entry) {
  if (!entry) return "";
  return entry.label || `DAY ${entry.day}`;
}

function getTagElements() {
  return Array.from(document.querySelectorAll(".bulb-day-tag"));
}

function getVisibleBulbNums() {
  return new Set(getTagElements().map((el) => el.dataset.bulb).filter(Boolean));
}

function clearBulbTags() {
  getTagElements().forEach((el) => el.remove());
}

function makeBulbTagNode(entry) {
  const tag = document.createElement("span");
  tag.className = "bulb-day-tag is-visible";
  tag.setAttribute("aria-hidden", "true");
  tag.dataset.day = String(entry.day);
  tag.dataset.bulb = String(entry.bulb);

  if (entry.team) {
    tag.textContent = `${getBulbLabel(entry)}\n${entry.team.toUpperCase()}`;
    tag.style.borderColor = entry.glow || "#d4af37";
    tag.style.color = entry.glow || "";
    tag.style.fontSize = entry.team.length > 14 ? "clamp(0.56rem, 1.8vw, 0.68rem)" : "";
    tag.classList.add("bulb-day-tag--team");
  } else {
    tag.textContent = getBulbLabel(entry);
  }
  return tag;
}

function createBulbTag(entry, bulb) {
  if (!treeWrapper || !entry || !bulb) return;

  // Desktop copy: positioned relative to its bulb inside the tree wrapper.
  const desktopTag = makeBulbTagNode(entry);
  desktopTag.style.position = "absolute";
  desktopTag.style.left = bulb.style.left || "50%";
  desktopTag.style.top = bulb.style.top || "50%";
  // Bulb 13 sits close to Bulb 12 on PC; place 12 above and 13 to the right to avoid overlap.
  desktopTag.style.transform = entry.bulb === 13
    ? "translate(12px, -50%) scale(1)"
    : "translate(-50%, calc(-100% - 12px)) scale(1)";
  desktopTag.style.zIndex = "20";
  treeWrapper.appendChild(desktopTag);

  // Mobile copy: always stacked below the "View Current Bulb" button.
  // CSS media queries decide which copy is shown; JS does not branch on viewport width.
  const stack = document.getElementById("mobile-bulb-tags");
  if (stack) stack.appendChild(makeBulbTagNode(entry));
}

function showBulbTags(entries) {
  if (!treeWrapper) return;
  const valid = entries.filter(({ entry, bulb }) => entry && bulb);
  clearBulbTags();
  valid.forEach(({ entry, bulb }) => createBulbTag(entry, bulb));
  treeWrapper.classList.toggle("day-tag-active", valid.length > 0);
}

function hideBulbTag() {
  if (treeWrapper) treeWrapper.classList.remove("day-tag-active");
  activeTagEntries = [];
  clearBulbTags();
}

function setZoomOriginForBulb(bulb) {
  if (!treeWrapper || !bulb) return;
  treeWrapper.style.setProperty("--bulb-origin-x", bulb.style.left || "50%");
  treeWrapper.style.setProperty("--bulb-origin-y", bulb.style.top || "50%");
}

function setZoomOriginForBulbs(bulbs) {
  if (!treeWrapper || !bulbs.length) return;
  const points = bulbs.map((b) => ({
    x: parseFloat(b.style.left) || 50,
    y: parseFloat(b.style.top) || 50,
  }));
  const avgX = points.reduce((s, p) => s + p.x, 0) / points.length;
  const avgY = points.reduce((s, p) => s + p.y, 0) / points.length;
  treeWrapper.style.setProperty("--bulb-origin-x", `${avgX}%`);
  treeWrapper.style.setProperty("--bulb-origin-y", `${avgY}%`);
}

function clearFocusedBulbs() {
  document.querySelectorAll(".bulb--focused").forEach((el) => el.classList.remove("bulb--focused"));
}

function zoomToBulb(bulb, entry, zoomed) {
  if (!treeWrapper) return;
  clearFocusedBulbs();

  if (bulb) {
    setZoomOriginForBulb(bulb);
    if (zoomed) bulb.classList.add("bulb--focused");
  }

  treeWrapper.classList.toggle("tree-zoomed", zoomed);
  if (appFrame) appFrame.classList.toggle("bulb-zoom-active", zoomed);
  if (viewBulbBtn) viewBulbBtn.setAttribute("aria-pressed", String(zoomed));

  if (zoomed && bulb && entry) {
    showBulbTags([{ bulb, entry }]);
  } else {
    hideBulbTag();
  }
}

function zoomToCurrentBulbs(zoomed) {
  if (!treeWrapper) return;
  clearFocusedBulbs();

  const currentEntries = CURRENT_BULBS.map((num) => ({
    num,
    bulb: document.getElementById(`bulb-${num}`),
    entry: getBulbEntry(num),
  })).filter((x) => x.bulb && x.entry);

  if (!currentEntries.length) {
    zoomToBulb(null, null, false);
    return;
  }

  if (zoomed) {
    setZoomOriginForBulbs(currentEntries.map((x) => x.bulb));
    currentEntries.forEach((x) => x.bulb.classList.add("bulb--focused"));
  } else {
    // Keep origin at midpoint for smooth zoom-out
    setZoomOriginForBulbs(currentEntries.map((x) => x.bulb));
  }

  treeWrapper.classList.toggle("tree-zoomed", zoomed);
  if (appFrame) appFrame.classList.toggle("bulb-zoom-active", zoomed);
  if (viewBulbBtn) viewBulbBtn.setAttribute("aria-pressed", String(zoomed));

  if (zoomed) {
    showBulbTags(currentEntries);
  } else {
    hideBulbTag();
  }
}

LIT_BULBS.forEach((entry) => {
  const { bulb: num, src, glow } = entry;
  const bulb = document.getElementById(`bulb-${num}`);
  if (!bulb) return;

  bulb.src = src || "./Images&Icons/Bulb_Active.avif";
  bulb.classList.add("bulb--lit");

  if (glow) {
    bulb.style.setProperty("--bulb-glow", glow);
    bulb.classList.add("bulb--team");
  }

  // Clicking any unlocked bulb zooms to it and reveals its own DAY tag.
  bulb.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!treeWrapper) return;

    const shownBulbs = getVisibleBulbNums();
    const isSameZoomedBulb =
      treeWrapper.classList.contains("tree-zoomed") &&
      shownBulbs.has(String(num)) &&
      shownBulbs.size === 1;

    if (isSameZoomedBulb) {
      zoomToBulb(bulb, entry, false);
      return;
    }

    zoomToBulb(bulb, entry, true);
  });
});

// Mark all current bulbs
CURRENT_BULBS.forEach((num) => {
  const b = document.getElementById(`bulb-${num}`);
  if (b) b.classList.add("bulb--current");
});
if (treeWrapper) {
  const currentBulbEls = CURRENT_BULBS.map((num) => document.getElementById(`bulb-${num}`)).filter(Boolean);
  if (currentBulbEls.length) setZoomOriginForBulbs(currentBulbEls);
}

if (viewBulbBtn) {
  viewBulbBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const zoomed = treeWrapper && treeWrapper.classList.contains("tree-zoomed");
    const shownBulbs = getVisibleBulbNums();
    const showingCurrent =
      zoomed &&
      CURRENT_BULBS.length > 0 &&
      CURRENT_BULBS.every((num) => shownBulbs.has(String(num))) &&
      shownBulbs.size === CURRENT_BULBS.length;
    // Toggle off only when already showing the current bulbs view; otherwise zoom to current bulbs.
    zoomToCurrentBulbs(!showingCurrent);
  });
}

// Clicking anywhere else closes the zoom / bulb-revealed tag; other controls still handle their own click.
document.addEventListener("click", (e) => {
  if (!treeWrapper) return;

  const zoomed = treeWrapper.classList.contains("tree-zoomed");
  const tagActive = treeWrapper.classList.contains("day-tag-active");
  const clickedLitBulb = LIT_BULBS.some(({ bulb }) => {
    const el = document.getElementById(`bulb-${bulb}`);
    return el && el.contains(e.target);
  });
  const clickedTag = e.target instanceof Element && e.target.closest(".bulb-day-tag");

  if (zoomed) {
    if (viewBulbBtn && viewBulbBtn.contains(e.target)) return;
    if (clickedLitBulb) return;
    if (clickedTag) return;
    zoomToBulb(null, null, false);
    return;
  }

  if (
    tagActive &&
    !clickedLitBulb &&
    !clickedTag
  ) {
    hideBulbTag();
  }
});

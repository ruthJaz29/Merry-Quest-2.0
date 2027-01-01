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
const DAYCOUNTER_ENABLED = false;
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
const TARGET_CONTEST_TIME = "2026-12-31T20:00:00+05:30"; // Final Day Task 2 end (8:00 PM IST)
const CURRENT_DAY_TEXT = "FINAL DAY TASK 2<br>ENDS IN"; // Easily change to "DAY 2", "DAY 3", etc."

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
  { bulb: 15, day: 10, src: "./Images&Icons/Team_Bulbs/Code Blooded.avif", glow: "#A020D0", team: "Code Blooded" },
  { bulb: 18, day: 11, src: "./Images&Icons/Team_Bulbs/Code Blooded.avif", glow: "#A020D0", team: "Code Blooded" },
  { bulb: 2, day: 12, src: "./Images&Icons/Team_Bulbs/Quardrax.avif", glow: "#008C45", team: "Quardrax" },
  { bulb: 17, day: 13, label: "DAY 13-1", src: "./Images&Icons/Team_Bulbs/Questmas Crew.avif", glow: "#FF477E", team: "Questmas Crew" },
  { bulb: 6, day: 13, label: "DAY 13-2", src: "./Images&Icons/Team_Bulbs/Merry Commit.avif", glow: "#00BFEF", team: "Merry Commit" },
  { bulb: 12, day: 14, label: "DAY 14-1", src: "./Images&Icons/Team_Bulbs/Code Blooded.avif", glow: "#A020D0", team: "Code Blooded" },
  { bulb: 13, day: 14, label: "DAY 14-2", src: "./Images&Icons/Team_Bulbs/Questmas Crew.avif", glow: "#FF477E", team: "Questmas Crew" },
  { bulb: 11, day: 15, label: "DAY 15-1", src: "./Images&Icons/Team_Bulbs/Codite.avif", glow: "#FF8C00", team: "Codite" },
  { bulb: 14, day: 15, label: "DAY 15-2", src: "./Images&Icons/Team_Bulbs/Codite.avif", glow: "#FF8C00", team: "Codite" }
]; // Bulbs unlocked so far (stay lit across days)
const CURRENT_BULBS = [11, 14]; // Today's unlocked bulbs (zoom/tag targets)

const treeWrapper = document.querySelector(".tree-wrapper");
const appFrame = document.querySelector(".app-frame");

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
  if (entry.day != null) tag.dataset.day = String(entry.day);
  if (entry.bulb != null) tag.dataset.bulb = String(entry.bulb);
  if (entry.caneId) tag.dataset.cane = String(entry.caneId);

  if (entry.caneId && entry.team) {
    tag.textContent = entry.team.toUpperCase();
    tag.style.borderColor = entry.glow || "#d4af37";
    tag.style.color = entry.glow || "";
    tag.style.fontSize = entry.team.length > 14 ? "clamp(0.56rem, 1.8vw, 0.68rem)" : "";
    tag.classList.add("bulb-day-tag--team");
  } else if (entry.team) {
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
  // Place tag to the right of the bulb on desktop.
  desktopTag.style.transform = "translate(12px, -50%) scale(1)";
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
  document.querySelectorAll(".bulb--focused, .candy-cane--focused").forEach((el) => {
    el.classList.remove("bulb--focused");
    el.classList.remove("candy-cane--focused");
  });
}

function zoomToBulb(bulb, entry, zoomed) {
  if (!treeWrapper) return;
  clearFocusedBulbs();

  if (bulb) {
    setZoomOriginForBulb(bulb);
    if (zoomed) bulb.classList.add(bulb.classList.contains("candy-cane") ? "candy-cane--focused" : "bulb--focused");
  }

  treeWrapper.classList.toggle("tree-zoomed", zoomed);
  if (appFrame) appFrame.classList.toggle("bulb-zoom-active", zoomed);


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


/* Team candy canes (one per team) */
const TEAM_CANDY_CANES = [
  { id: "cane-hohobiggies", team: "Ho-ho biggies", glow: "#FF3030", src: "./Images&Icons/Team_Canes/Ho-ho biggies.avif", top: "20%", left: "56%", flip: true },
  { id: "cane-codite", team: "Codite", glow: "#FF8C00", src: "./Images&Icons/Team_Canes/Codite.avif", top: "28%", left: "38%" },
  { id: "cane-questmascrew", team: "Questmas Crew", glow: "#FF477E", src: "./Images&Icons/Team_Canes/Questmas Crew.avif", top: "35%", left: "63%" },
  { id: "cane-fourmula", team: "Fourmula", glow: "#55C900", src: "./Images&Icons/Team_Canes/Fourmula.avif", top: "14%", left: "50%", flip: true },
  { id: "cane-quardrax", team: "Quardrax", glow: "#008C45", src: "./Images&Icons/Team_Canes/Quardrax.avif", top: "49%", left: "30%" },
  { id: "cane-sinarchbishops", team: "The Sin Archbishops", glow: "#FF5722", src: "./Images&Icons/Team_Canes/The Sin Archbishops.avif", top: "56%", left: "70%", flip: true },
  { id: "cane-merrycommit", team: "Merry Commit", glow: "#00BFEF", src: "./Images&Icons/Team_Canes/Merry Commit.avif", top: "60%", left: "44%" },
  { id: "cane-whiletruewarriors", team: "while(True)Warriors", glow: "#2455E8", src: "./Images&Icons/Team_Canes/while(True)Warriors.avif", top: "70%", left: "72%", flip: true },
  { id: "cane-polariscipher", team: "Polaris Cipher", glow: "#6336C9", src: "./Images&Icons/Team_Canes/Polaris Cipher.avif", top: "72%", left: "28%" },
  { id: "cane-codeblooded", team: "Code Blooded", glow: "#A020D0", src: "./Images&Icons/Team_Canes/Code Blooded.avif", top: "75%", left: "50%", flip: true },
  { id: "cane-doomsday", team: "Doomsday", glow: "#E600A9", src: "./Images&Icons/Team_Canes/Doomsday.avif", top: "82%", left: "38%", flip: true },
  { id: "cane-quantumhacks", team: "Quantum hacks", glow: "#F5F7FF", src: "./Images&Icons/Team_Canes/Quantum hacks.avif", top: "84%", left: "66%" }
];

function initTeamCandyCanes() {
  if (!treeWrapper) return;
  TEAM_CANDY_CANES.forEach((cane) => {
    const el = document.createElement("img");
    el.src = cane.src;
    el.alt = `${cane.team} candy cane`;
    el.className = "candy-cane" + (cane.flip ? " candy-cane--flip" : "");
    el.id = cane.id;
    el.style.top = cane.top;
    el.style.left = cane.left;
    el.style.setProperty("--cane-glow", cane.glow);
    el.loading = "lazy";
    el.decoding = "async";

    const entry = { caneId: cane.id, team: cane.team, glow: cane.glow };

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!treeWrapper) return;

      const shownBulbs = getVisibleBulbNums();
      const shownCane = getTagElements().some((t) => t.dataset.cane === cane.id);
      const isSameZoomedCane =
        treeWrapper.classList.contains("tree-zoomed") &&
        shownCane &&
        shownBulbs.size === 0 &&
        getTagElements().length === 1;

      if (isSameZoomedCane) {
        zoomToBulb(el, entry, false);
        return;
      }

      zoomToBulb(el, entry, true);
    });

    treeWrapper.appendChild(el);
  });
}

initTeamCandyCanes();

// Clicking anywhere else closes the zoom / bulb-revealed tag; other controls still handle their own click.
document.addEventListener("click", (e) => {
  if (!treeWrapper) return;

  const zoomed = treeWrapper.classList.contains("tree-zoomed");
  const tagActive = treeWrapper.classList.contains("day-tag-active");
  const clickedLitBulb = LIT_BULBS.some(({ bulb }) => {
    const el = document.getElementById(`bulb-${bulb}`);
    return el && el.contains(e.target);
  });
  const clickedCandyCane = e.target instanceof Element && !!e.target.closest(".candy-cane");
  const clickedTag = e.target instanceof Element && e.target.closest(".bulb-day-tag");

  if (zoomed) {

    if (clickedLitBulb || clickedCandyCane) return;
    if (clickedTag) return;
    zoomToBulb(null, null, false);
    return;
  }

  if (
    tagActive &&
    !clickedLitBulb &&
    !clickedCandyCane &&
    !clickedTag
  ) {
    hideBulbTag();
  }
});

/* Navbar: scroll to section top so the full section is in view */
document.querySelectorAll('.site-nav-link[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    const target = id ? document.querySelector(id) : null;
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });
});

/* ===== Page 2: Team podium popups ===== */
(() => {
  const frame = document.getElementById("page2-frame");
  const overlay = document.getElementById("team-popup-overlay");
  const layout = document.getElementById("team-popup-layout");
  if (!frame || !overlay || !layout) return;

  const TEAMS = {
    codite: {
      name: "CODITE",
      color: "#FF8C00",
      bulbs: 5,
      members: ["NAVIN RAJAA P", "BALA PRAMITHRAN R", "BOOPATHI V", "PALVANNAN A"],
    },
    codeblooded: {
      name: "CODE BLOODED",
      color: "#A020D0",
      bulbs: 5,
      members: ["HEMA CHANDRIKA D", "FATHIMA SAMEEHA A", "BENISHA PROS A", "BHAVA DARSHINI N"],
    },
    questmas: {
      name: "QUESTMAS CREW",
      color: "#FF477E",
      bulbs: 3,
      members: ["MURALIDHARAN J", "ERLINA R", "PRITHIKA R", "PONMAGAL E"],
    },
    sinarch: {
      name: "THE SIN ARCHBISHOPS",
      color: "#FF5722",
      bulbs: 2,
      members: ["JEFFERY RUFUS P", "MADHAVAKUMAR D", "JOHOVIT V", "NAVYA SIYYADULA"],
    },
  };

  const POPUPS = {
    first: { layout: "layout-first", teams: ["codite", "codeblooded"] },
    second: { layout: "layout-first", teams: ["questmas"] },
    third: { layout: "layout-first", teams: ["sinarch"] },
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function teamCard(teamKey) {
    const team = TEAMS[teamKey];
    if (!team) return "";
    const members = team.members
      .map((m) => `<li>${escapeHtml(m)}</li>`)
      .join("");
    return `
      <div class="team-popup-card" style="border-color:${team.color};">
        <button type="button" class="team-popup-close" aria-label="Close popup">×</button>
        <p class="team-popup-title" style="color:${team.color};">TEAM NAME : ${escapeHtml(team.name)}</p>
        <ol class="team-popup-members" style="--team-color:${team.color};">${members}</ol>
        <p class="team-popup-bulbs">NUMBER OF BULBS : ${team.bulbs}</p>
      </div>
    `;
  }

  function openPopup(key) {
    const config = POPUPS[key];
    if (!config) return;
    layout.className = `team-popup-layout ${config.layout}`;
    layout.innerHTML = config.teams.map(teamCard).join("");
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    frame.classList.add("popup-open");
  }

  function closePopup() {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    frame.classList.remove("popup-open");
    layout.innerHTML = "";
    layout.className = "team-popup-layout";
  }

  document.querySelectorAll("[data-popup]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openPopup(btn.getAttribute("data-popup"));
    });
  });

  overlay.addEventListener("click", (e) => {
    const target = e.target;
    if (target instanceof Element && target.closest(".team-popup-close")) {
      closePopup();
      return;
    }
    if (target instanceof Element && !target.closest(".team-popup-card")) {
      closePopup();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) closePopup();
  });
})();

/* ===== Page 3: Gallery ===== */
(() => {
  const slides = Array.from(document.querySelectorAll(".gallery-slide"));
  const prev = document.getElementById("gallery-prev");
  const next = document.getElementById("gallery-next");
  const counter = document.getElementById("gallery-counter");
  if (!slides.length || !prev || !next) return;

  let index = slides.findIndex((s) => s.classList.contains("is-active"));
  if (index < 0) index = 0;

  function render() {
    slides.forEach((slide, i) => slide.classList.toggle("is-active", i === index));
    if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
  }

  prev.addEventListener("click", () => {
    index = (index - 1 + slides.length) % slides.length;
    render();
  });

  next.addEventListener("click", () => {
    index = (index + 1) % slides.length;
    render();
  });

  // Auto-rotate images within a slide (e.g. slide 1 has two images)
  slides.forEach((slide) => {
    const images = Array.from(slide.querySelectorAll(".gallery-image"));
    if (images.length <= 1) return;
    const intervalMs = Number(slide.getAttribute("data-rotate-interval")) || 5000;
    let imgIndex = images.findIndex((img) => img.classList.contains("is-active"));
    if (imgIndex < 0) imgIndex = 0;

    window.setInterval(() => {
      imgIndex = (imgIndex + 1) % images.length;
      images.forEach((img, i) => img.classList.toggle("is-active", i === imgIndex));
    }, intervalMs);
  });

  render();
})();

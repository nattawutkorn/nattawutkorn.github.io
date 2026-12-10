const CAT_LABELS_ADULT = {
  DESIRE: "Desire",
  BOUNDARY: "Boundary",
  TRUST: "Trust",
  REALITY: "Reality",
  FUTURE: "Future",
  UNFILTERED: "Unfiltered",
};

const LEVEL_EMOJI = {
  soft: "🌸",
  medium: "🔥",
  hard: "⚡",
};

/** Static deck files (GitHub Pages + local). */
const ADULT_SET_FILES = {
  soft: "deep_sex_questions_soft.json",
  medium: "deep_sex_questions_medium.json",
  hard: "deep_sex_questions_hard.json",
};

const NORMAL_FILE = "deeptalk_couples_questions.json";

const CAT_ICONS_NORMAL = {
  feelings_and_closeness: "💗",
  communication: "💬",
  past_and_self: "🌱",
  daily_life: "☀️",
  future_and_dreams: "✨",
  values_and_understanding: "🧭",
  _all: "💕",
};

const els = {
  body: document.body,
  mode: document.getElementById("view-mode"),
  home: document.getElementById("view-home"),
  play: document.getElementById("view-play"),
  normal: document.getElementById("view-normal"),
  setGrid: document.getElementById("set-grid"),
  btnHome: document.getElementById("btn-home"),
  btnBackModeAdult: document.getElementById("btn-back-mode-adult"),
  btnBackModeNormal: document.getElementById("btn-back-mode-normal"),
  btnModeNormal: document.getElementById("btn-mode-normal"),
  btnModeAdult: document.getElementById("btn-mode-adult"),
  levelPill: document.getElementById("level-pill"),
  drawnCount: document.getElementById("drawn-count"),
  totalCount: document.getElementById("total-count"),
  filters: document.getElementById("category-filters"),
  cardInner: document.getElementById("card-inner"),
  cardCat: document.getElementById("card-cat"),
  cardIndex: document.getElementById("card-index"),
  cardText: document.getElementById("card-text"),
  btnDraw: document.getElementById("btn-draw"),
  btnShuffle: document.getElementById("btn-shuffle"),
  // normal
  nRemaining: document.getElementById("n-remaining"),
  nCatSelect: document.getElementById("n-cat-select"),
  nCard: document.getElementById("n-card"),
  nCardCat: document.getElementById("n-card-cat"),
  nCardText: document.getElementById("n-card-text"),
  nBtnDraw: document.getElementById("n-btn-draw"),
  nBtnShuffle: document.getElementById("n-btn-shuffle"),
  nBtnRestart: document.getElementById("n-btn-restart"),
};

/** @type {Record<string, object>} */
const deckCache = {};

/** Adult deck state */
/** @type {object | null} */
let deck = null;
/** @type {string[]} */
let activeCategories = [];
/** @type {{ category: string, text: string }[]} */
let pile = [];
let drawn = 0;
let total = 0;
let current = null;

/** Normal deck state */
/** @type {object | null} */
let normalDeck = null;
/** @type {{ id: string, name_th: string, questions: string[] }[]} */
let normalCats = [];
/** @type {string} */
let normalActiveCat = "_all";
/** @type {{ category: string, name_th: string, text: string }[]} */
let normalPile = [];
let normalDrawn = 0;
let normalTotal = 0;

function assetUrl(fileName) {
  return new URL(`./asset/${fileName}`, window.location.href).href;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setTheme(theme) {
  els.body.classList.remove("theme-select", "theme-normal", "theme-adult");
  els.body.classList.add(`theme-${theme}`);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "adult" ? "#1a0b16" : "#faf6f1");
  }
}

function hideAllViews() {
  els.mode.hidden = true;
  els.home.hidden = true;
  els.play.hidden = true;
  els.normal.hidden = true;
}

/* ───────────── Mode select ───────────── */

function showModeSelect() {
  hideAllViews();
  els.mode.hidden = false;
  setTheme("select");
  deck = null;
  normalDeck = null;
}

/* ───────────── Adult (18+) ───────────── */

function buildPile() {
  if (!deck) return [];
  const cards = [];
  for (const cat of activeCategories) {
    const list = deck.categories[cat] || [];
    for (const text of list) {
      cards.push({ category: cat, text });
    }
  }
  return shuffle(cards);
}

function updateStats() {
  els.drawnCount.textContent = String(drawn);
  els.totalCount.textContent = String(total);
}

function showCard(card, indexLabel) {
  els.cardInner.classList.add("flip");
  window.setTimeout(() => {
    if (!card) {
      els.cardCat.textContent = "—";
      els.cardIndex.textContent = "";
      els.cardText.textContent =
        total > 0 && drawn >= total
          ? "หมดกองแล้ว — กด “สับใหม่” เพื่อเริ่มรอบใหม่"
          : "กด “จั่วการ์ด” เพื่อเริ่ม";
    } else {
      els.cardCat.textContent = CAT_LABELS_ADULT[card.category] || card.category;
      els.cardIndex.textContent = indexLabel || "";
      els.cardText.textContent = card.text;
    }
    els.cardInner.classList.remove("flip");
  }, 160);
}

function drawCard() {
  if (!deck) return;
  if (pile.length === 0) {
    current = null;
    showCard(null);
    updateStats();
    return;
  }
  current = pile.pop();
  drawn += 1;
  showCard(current, `${drawn} / ${total}`);
  updateStats();
}

function reshuffle() {
  pile = buildPile();
  total = pile.length;
  drawn = 0;
  current = null;
  updateStats();
  els.cardCat.textContent = "—";
  els.cardIndex.textContent = "";
  els.cardText.textContent =
    total === 0 ? "ไม่มีคำถามในหมวดที่เลือก" : "กองใหม่พร้อมแล้ว — กดจั่วการ์ด";
  els.cardInner.classList.remove("flip");
}

function renderFilters() {
  if (!deck) return;
  const cats = deck.meta?.categories || Object.keys(deck.categories);
  els.filters.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "chip" + (activeCategories.length === cats.length ? " active" : "");
  allBtn.textContent = "ทั้งหมด";
  allBtn.addEventListener("click", () => {
    activeCategories = [...cats];
    renderFilters();
    reshuffle();
  });
  els.filters.appendChild(allBtn);

  for (const cat of cats) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (activeCategories.includes(cat) ? " active" : "");
    btn.textContent = CAT_LABELS_ADULT[cat] || cat;
    btn.addEventListener("click", () => {
      if (activeCategories.includes(cat) && activeCategories.length === 1) {
        return;
      }
      if (activeCategories.includes(cat)) {
        activeCategories = activeCategories.filter((c) => c !== cat);
      } else {
        activeCategories = [...activeCategories, cat];
      }
      activeCategories = cats.filter((c) => activeCategories.includes(c));
      renderFilters();
      reshuffle();
    });
    els.filters.appendChild(btn);
  }
}

function showAdultHome() {
  hideAllViews();
  els.home.hidden = false;
  setTheme("adult");
  deck = null;
}

function summarizeDeck(id, data) {
  return {
    id,
    name_th: data?.meta?.name_th ?? id,
    description: data?.meta?.description ?? "",
    total_cards: data?.meta?.total_cards ?? 0,
    categories: data?.meta?.categories ?? Object.keys(data?.categories ?? {}),
  };
}

async function fetchAdultDeck(id) {
  if (deckCache[`adult:${id}`]) return deckCache[`adult:${id}`];
  const file = ADULT_SET_FILES[id];
  if (!file) throw new Error("Unknown set");
  const res = await fetch(assetUrl(file));
  if (!res.ok) throw new Error("โหลดคำถามไม่สำเร็จ");
  const data = await res.json();
  data.id = id;
  deckCache[`adult:${id}`] = data;
  return data;
}

async function startAdultSet(id, summary) {
  const data = await fetchAdultDeck(id);
  deck = data;

  const cats = deck.meta?.categories || Object.keys(deck.categories || {});
  activeCategories = [...cats];

  els.levelPill.textContent = `${LEVEL_EMOJI[id] || "♥"} ${summary?.name_th || deck.meta?.name_th || id}`;
  hideAllViews();
  els.play.hidden = false;
  setTheme("adult");

  renderFilters();
  reshuffle();
}

async function loadAdultHome() {
  const ids = Object.keys(ADULT_SET_FILES);
  const sets = [];

  for (const id of ids) {
    const data = await fetchAdultDeck(id);
    sets.push(summarizeDeck(id, data));
  }

  els.setGrid.innerHTML = "";

  for (const set of sets) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "set-card";
    btn.dataset.level = set.id;
    btn.setAttribute("role", "listitem");
    btn.innerHTML = `
      <div class="name">
        <span>${LEVEL_EMOJI[set.id] || "♥"} ${escapeHtml(set.name_th || set.id)}</span>
        <span class="badge">${escapeHtml(set.id)}</span>
      </div>
      <p class="desc">${escapeHtml(set.description || "")}</p>
      <div class="meta">${set.total_cards || "—"} การ์ด · ${(set.categories || []).length} หมวด</div>
    `;
    btn.addEventListener("click", () => {
      startAdultSet(set.id, set).catch((err) => {
        window.alert(String(err.message || err));
      });
    });
    els.setGrid.appendChild(btn);
  }
}

/* ───────────── Normal (Deep Talk) ───────────── */

function normalizeNormalDeck(data) {
  const cats = [];
  const raw = data?.categories || {};
  for (const [id, value] of Object.entries(raw)) {
    if (Array.isArray(value)) {
      cats.push({
        id,
        name_th: id,
        questions: value.filter((q) => typeof q === "string" && q.trim()),
      });
    } else if (value && typeof value === "object") {
      const questions = Array.isArray(value.questions)
        ? value.questions.filter((q) => typeof q === "string" && q.trim())
        : [];
      cats.push({
        id,
        name_th: value.name_th || value.name || id,
        questions,
      });
    }
  }
  return cats;
}

async function fetchNormalDeck() {
  if (deckCache.normal) return deckCache.normal;
  const res = await fetch(assetUrl(NORMAL_FILE));
  if (!res.ok) throw new Error("โหลดคำถามทั่วไปไม่สำเร็จ");
  const data = await res.json();
  deckCache.normal = data;
  return data;
}

function buildNormalPile() {
  const cards = [];
  const source =
    normalActiveCat === "_all"
      ? normalCats
      : normalCats.filter((c) => c.id === normalActiveCat);

  for (const cat of source) {
    for (const text of cat.questions) {
      cards.push({ category: cat.id, name_th: cat.name_th, text });
    }
  }
  return shuffle(cards);
}

function updateNormalStats() {
  const remaining = Math.max(normalTotal - normalDrawn, 0);
  els.nRemaining.textContent = String(remaining);
}

function showNormalCard(card) {
  els.nCard.classList.add("is-flip");
  window.setTimeout(() => {
    if (!card) {
      els.nCardCat.textContent = catLabel(normalActiveCat);
      if (normalTotal > 0 && normalDrawn >= normalTotal) {
        els.nCardText.textContent = "หมดกองแล้ว — กด “สับไฟใหม่” เพื่อเริ่มรอบใหม่";
      } else {
        els.nCardText.textContent = "เลือกหมวด แล้วกดสุ่มใบต่อไป";
      }
    } else {
      els.nCardCat.textContent = card.name_th || catLabel(card.category);
      els.nCardText.textContent = card.text;
    }
    els.nCard.classList.remove("is-flip");
  }, 180);
}

function catLabel(id) {
  if (id === "_all") return "ทุกหมวดหมู่";
  const found = normalCats.find((c) => c.id === id);
  return found?.name_th || id;
}

function normalReshuffle() {
  normalPile = buildNormalPile();
  normalTotal = normalPile.length;
  normalDrawn = 0;
  updateNormalStats();
  els.nCardCat.textContent = catLabel(normalActiveCat);
  els.nCardText.textContent =
    normalTotal === 0 ? "ไม่มีคำถามในหมวดนี้" : "พร้อมแล้ว — กดสุ่มใบต่อไป";
  els.nCard.classList.remove("is-flip");
}

function normalDraw() {
  if (normalPile.length === 0) {
    showNormalCard(null);
    updateNormalStats();
    return;
  }
  const card = normalPile.pop();
  normalDrawn += 1;
  showNormalCard(card);
  updateNormalStats();
}

function renderNormalCategories() {
  const options = [
    { id: "_all", name_th: "ทุกหมวดหมู่" },
    ...normalCats.map((c) => ({ id: c.id, name_th: c.name_th })),
  ];

  els.nCatSelect.innerHTML = options
    .map((o) => {
      const icon = CAT_ICONS_NORMAL[o.id] || "♡";
      const selected = o.id === normalActiveCat ? " selected" : "";
      return `<option value="${escapeHtml(o.id)}"${selected}>${icon} ${escapeHtml(o.name_th)}</option>`;
    })
    .join("");
}

async function startNormalMode() {
  const data = await fetchNormalDeck();
  normalDeck = data;
  normalCats = normalizeNormalDeck(data);
  normalActiveCat = "_all";

  hideAllViews();
  els.normal.hidden = false;
  setTheme("normal");

  renderNormalCategories();
  normalReshuffle();
}

/* ───────────── Events ───────────── */

els.btnModeNormal.addEventListener("click", () => {
  startNormalMode().catch((err) => {
    window.alert(String(err.message || err));
  });
});

els.btnModeAdult.addEventListener("click", () => {
  showAdultHome();
  loadAdultHome().catch((err) => {
    els.setGrid.innerHTML = `<p class="hint">${escapeHtml(err.message || String(err))}</p>`;
  });
});

els.btnBackModeAdult.addEventListener("click", showModeSelect);
els.btnBackModeNormal.addEventListener("click", showModeSelect);

els.btnHome.addEventListener("click", showAdultHome);
els.btnDraw.addEventListener("click", drawCard);
els.btnShuffle.addEventListener("click", reshuffle);

els.nBtnDraw.addEventListener("click", normalDraw);
els.nBtnShuffle.addEventListener("click", normalReshuffle);
els.nBtnRestart.addEventListener("click", () => {
  normalActiveCat = "_all";
  renderNormalCategories();
  normalReshuffle();
  els.nCardText.textContent = "พร้อมแล้ว — กดสุ่มใบต่อไป";
});

els.nCatSelect.addEventListener("change", () => {
  normalActiveCat = els.nCatSelect.value || "_all";
  normalReshuffle();
});

/* boot */
showModeSelect();

const CAT_LABELS = {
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
const SET_FILES = {
  soft: "deep_sex_questions_soft.json",
  medium: "deep_sex_questions_medium.json",
  hard: "deep_sex_questions_hard.json",
};

const els = {
  home: document.getElementById("view-home"),
  play: document.getElementById("view-play"),
  setGrid: document.getElementById("set-grid"),
  btnHome: document.getElementById("btn-home"),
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
};

/** @type {Record<string, { id: string, meta: object, categories: Record<string, string[]> }>} */
const deckCache = {};

/** @type {{ id: string, meta: object, categories: Record<string, string[]> } | null} */
let deck = null;
/** @type {string[]} */
let activeCategories = [];
/** @type {{ category: string, text: string }[]} */
let pile = [];
let drawn = 0;
let total = 0;
let current = null;

/** Resolve asset URL relative to the current page (works on /repo/ project Pages). */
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
      els.cardCat.textContent = CAT_LABELS[card.category] || card.category;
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
    btn.textContent = CAT_LABELS[cat] || cat;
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

function showHome() {
  els.home.hidden = false;
  els.play.hidden = true;
  els.btnHome.hidden = true;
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

async function fetchDeck(id) {
  if (deckCache[id]) return deckCache[id];
  const file = SET_FILES[id];
  if (!file) throw new Error("Unknown set");
  const res = await fetch(assetUrl(file));
  if (!res.ok) throw new Error("โหลดคำถามไม่สำเร็จ");
  const data = await res.json();
  data.id = id;
  deckCache[id] = data;
  return data;
}

async function startSet(id, summary) {
  const data = await fetchDeck(id);
  deck = data;

  const cats = deck.meta?.categories || Object.keys(deck.categories || {});
  activeCategories = [...cats];

  els.levelPill.textContent = `${LEVEL_EMOJI[id] || "♥"} ${summary?.name_th || deck.meta?.name_th || id}`;
  els.home.hidden = true;
  els.play.hidden = false;
  els.btnHome.hidden = false;

  renderFilters();
  reshuffle();
}

async function loadHome() {
  const ids = Object.keys(SET_FILES);
  const sets = [];

  for (const id of ids) {
    const data = await fetchDeck(id);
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
      startSet(set.id, set).catch((err) => {
        window.alert(String(err.message || err));
      });
    });
    els.setGrid.appendChild(btn);
  }
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

els.btnDraw.addEventListener("click", drawCard);
els.btnShuffle.addEventListener("click", reshuffle);
els.btnHome.addEventListener("click", showHome);

loadHome().catch((err) => {
  els.setGrid.innerHTML = `<p class="hint">${escapeHtml(err.message || String(err))}</p>`;
});

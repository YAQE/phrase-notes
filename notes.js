const api = chrome;
const T = (key, params) => t("nt." + key, params);
const LEGACY_PROFILE_NAMES = {
  academic: ["🎓 Akademik Araştırma"],
  course: ["📚 Ders & Sınav"]
};
const storage = api.storage.local;

if (typeof window.pdfjsLib !== "undefined" && api?.runtime?.getURL) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = api.runtime.getURL("lib/pdf.worker.min.js");
}

const list = document.querySelector("#list");
const search = document.querySelector("#search");
const status = document.querySelector("#status");
const reviewBanner = document.querySelector("#review-banner");
const template = document.querySelector("#card");

const statTotal = document.querySelector("#stat-total");
const statSources = document.querySelector("#stat-sources");
const statToday = document.querySelector("#stat-today");
const statQuestions = document.querySelector("#stat-questions");
const navCountAll = document.querySelector("#nav-count-all");

const notesView = document.querySelector("#notes-view");
const readerView = document.querySelector("#reader-view");
const navButtons = Array.from(document.querySelectorAll(".nav-btn"));
const categoryButtons = Array.from(document.querySelectorAll("#category-filters .filter-chip"));
const colorButtons = Array.from(document.querySelectorAll("#color-filters .color-filter"));
const sourceFiltersEl = document.querySelector("#source-filters");

// Theme, Layout & Reader Font Controls
const themeButtons = Array.from(document.querySelectorAll("#theme-switcher .theme-pill"));
const layoutButtons = Array.from(document.querySelectorAll(".layout-btn"));
const fontDecBtn = document.querySelector("#font-dec-btn");
const fontIncBtn = document.querySelector("#font-inc-btn");
const fontSizeLabel = document.querySelector("#font-size-label");
const paraBtnToggle = document.querySelector("#para-btn-toggle");

// Profile elements
const profileSelect = document.querySelector("#profile-select");
const addProfileBtn = document.querySelector("#add-profile-btn");
const newProfileBox = document.querySelector("#new-profile-box");
const newProfileInput = document.querySelector("#new-profile-input");
const saveProfileBtn = document.querySelector("#save-profile-btn");

// Toolbar & Share elements
const toggleNewNoteBtn = document.querySelector("#toggle-new-note");
const cancelNewNoteBtn = document.querySelector("#cancel-new-note");
const newNotePanel = document.querySelector("#new-note-panel");
const createForm = document.querySelector("#create-form");
const createLinksList = document.querySelector("#create-links-list");
const createLinkTitle = document.querySelector("#create-link-title");
const createLinkUrl = document.querySelector("#create-link-url");
const createLinkAddBtn = document.querySelector("#create-link-add");
const exportNotesBtn = document.querySelector("#export-notes-btn");
const sortSelect = document.querySelector("#sort-select");
const importNotesFile = document.querySelector("#import-notes-file");

// Reader elements
const fileUpload = document.querySelector("#file-upload");
const pdfUrlInput = document.querySelector("#pdf-url-input");
const loadPdfUrlBtn = document.querySelector("#load-pdf-url");
const togglePasteBtn = document.querySelector("#toggle-paste-box");
const cancelPasteBtn = document.querySelector("#cancel-paste-box");
const clearReaderBtn = document.querySelector("#clear-reader");
const pasteModal = document.querySelector("#paste-modal");
const docTitleInput = document.querySelector("#doc-title-input");
const docTextInput = document.querySelector("#doc-text-input");
const applyDocTextBtn = document.querySelector("#apply-doc-text");
const pdfFrameContainer = document.querySelector("#pdf-frame-container");
const pdfFilenameEl = document.querySelector("#pdf-filename");
const pdfExtractStatusEl = document.querySelector("#pdf-extract-status");
const pdfViewer = document.querySelector("#pdf-viewer");
const readerWorkspace = document.querySelector(".reader-workspace");
const paperTitle = document.querySelector("#paper-title");
const paperBody = document.querySelector("#paper-body");

const VALID_THEMES = new Set(["light", "dark", "sepia", "nord", "sage"]);

const COLOR_LABELS = {
  blue: { bg: "#dbeafe", text: "#1e40af" },
  yellow: { bg: "#fef9c3", text: "#854d0e" },
  green: { bg: "#dcfce7", text: "#166534" },
  pink: { bg: "#fce7f3", text: "#9d174d" }
};

const DEFAULT_PROFILES = [
  { id: "default", name: "👤 Personal / General" },
  { id: "academic", name: "💼 Work & Projects" },
  { id: "course", name: "🎓 School & Courses" },
  { id: "collab", name: "🤝 Shared Work" }
];

const DEFAULT_STUDY_TEXT = {
  get title() {
    return T("sample_title");
  },
  get content() {
    return `Spaced repetition and active recall are two of the most effective techniques for remembering what you read, whether you are studying, working, learning a language or simply reading for pleasure.

Passive reading often creates an illusion of competence. By contrast, selecting key passages, highlighting definitions, and adding your own comments and links forces the brain to encode information more deeply.

${T("sample_try")}`;
  }
};

const reviewedThisSession = new Set();
let reviewOnlyUnknown = false;
let ignoreChangesUntil = 0;
let toastTimer = null;
let activeView = "dashboard"; // "dashboard" | "reader" | "review"
let activeCategory = "all";
let activeColor = "all";
let activeSource = "all";
let activeProfileId = "default";
let activeTheme = "light";
let activeLayout = "grid";
let readerFontSize = 16;
let profilesList = [...DEFAULT_PROFILES];
let currentPdfBlobUrl = null;
let createFormLinks = [];
let allNotesCache = [];

// =========================================================
// TEMA, GÖRÜNÜM DÜZENİ & YAZI BOYUTU TERCİHLERİ
// =========================================================
function applyTheme(theme) {
  const safeTheme = VALID_THEMES.has(theme) ? theme : "light";
  activeTheme = safeTheme;
  document.documentElement.dataset.theme = safeTheme;
  themeButtons.forEach((btn) => {
    const isCurrent = btn.dataset.theme === safeTheme;
    btn.classList.toggle("active", isCurrent);
    btn.setAttribute("aria-checked", String(isCurrent));
  });
}

function applyLayout(layout) {
  const safeLayout = layout === "compact" ? "compact" : "grid";
  activeLayout = safeLayout;
  list.classList.toggle("compact-list", safeLayout === "compact");
  layoutButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.layout === safeLayout);
  });
}

function applyReaderFontSize(sizePx) {
  const clamped = Math.min(24, Math.max(13, Number(sizePx) || 16));
  readerFontSize = clamped;
  if (paperBody) {
    paperBody.style.fontSize = `${clamped}px`;
  }
  if (fontSizeLabel) {
    fontSizeLabel.textContent = `${clamped}px`;
  }
}

function applyParaBtnPref(enabled) {
  const isOn = enabled !== false;
  if (paraBtnToggle) {
    paraBtnToggle.checked = isOn;
  }
}

async function initPreferences() {
  const data = await storage.get(["pnTheme", "pnLayout", "pnFontSize", "pnParaBtn"]);
  applyTheme(data.pnTheme || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  applyLayout(data.pnLayout || "grid");
  applyReaderFontSize(data.pnFontSize || 16);
  applyParaBtnPref(data.pnParaBtn !== false);
}

if (paraBtnToggle) {
  paraBtnToggle.addEventListener("change", async () => {
    const enabled = Boolean(paraBtnToggle.checked);
    applyParaBtnPref(enabled);
    await storage.set({ pnParaBtn: enabled });
  });
}

themeButtons.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const chosen = btn.dataset.theme;
    applyTheme(chosen);
    await storage.set({ pnTheme: activeTheme });
  });
});

layoutButtons.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const chosen = btn.dataset.layout;
    applyLayout(chosen);
    await storage.set({ pnLayout: activeLayout });
  });
});

if (fontDecBtn) {
  fontDecBtn.addEventListener("click", async () => {
    applyReaderFontSize(readerFontSize - 1);
    await storage.set({ pnFontSize: readerFontSize });
  });
}

if (fontIncBtn) {
  fontIncBtn.addEventListener("click", async () => {
    applyReaderFontSize(readerFontSize + 1);
    await storage.set({ pnFontSize: readerFontSize });
  });
}

function sanitizeLinkItem(rawUrl, rawTitle = "") {
  const trimmedUrl = String(rawUrl || "").trim();
  const trimmedTitle = String(rawTitle || "").trim();
  if (!trimmedUrl) return null;

  if (/^(javascript|data|vbscript|file|chrome|chrome-extension|about|blob):/i.test(trimmedUrl)) {
    return null;
  }

  const withProtocol = /^https?:\/\//i.test(trimmedUrl) ? trimmedUrl : "https://" + trimmedUrl;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
      return null;
    }

    let finalTitle = trimmedTitle;
    if (!finalTitle) {
      const host = parsed.hostname.replace(/^www\./i, "");
      const path = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
      const shortPath = path.length > 22 ? path.slice(0, 20) + "…" : path;
      finalTitle = host + shortPath;
    }

    return {
      title: finalTitle.slice(0, 80),
      url: parsed.href
    };
  } catch {
    return null;
  }
}

function sanitizeLinksArray(links) {
  if (!Array.isArray(links)) return [];
  const seen = new Set();
  const result = [];
  for (const item of links) {
    if (!item || typeof item !== "object") continue;
    const clean = sanitizeLinkItem(item.url, item.title);
    if (clean && !seen.has(clean.url)) {
      seen.add(clean.url);
      result.push(clean);
    }
  }
  return result;
}

function renderEditableLinksChips(containerEl, linksArray, onRemove) {
  containerEl.replaceChildren();
  if (!linksArray.length) {
    containerEl.hidden = true;
    return;
  }
  containerEl.hidden = false;
  linksArray.forEach((item, idx) => {
    const chip = document.createElement("span");
    chip.className = "link-badge-chip";

    const linkEl = document.createElement("a");
    linkEl.href = item.url;
    linkEl.target = "_blank";
    linkEl.rel = "noopener noreferrer";
    linkEl.title = item.url;
    linkEl.className = "chip-text";
    linkEl.style.color = "inherit";
    linkEl.style.textDecoration = "none";
    linkEl.textContent = `🔗 ${item.title} ↗`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "chip-remove-btn";
    removeBtn.title = T("remove_link");
    removeBtn.textContent = "×";
    removeBtn.addEventListener("click", () => {
      onRemove(idx);
    });

    chip.append(linkEl, removeBtn);
    containerEl.append(chip);
  });
}

function renderReadonlyLinksChips(containerEl, linksArray) {
  containerEl.replaceChildren();
  const valid = sanitizeLinksArray(linksArray);
  if (!valid.length) {
    containerEl.hidden = true;
    return false;
  }
  containerEl.hidden = false;
  for (const item of valid) {
    const a = document.createElement("a");
    a.className = "link-badge-chip";
    a.href = item.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = item.url;

    const span = document.createElement("span");
    span.className = "chip-text";
    span.textContent = `🔗 ${item.title} ↗`;

    a.append(span);
    containerEl.append(a);
  }
  return true;
}

const CATEGORY_KEYS = {
  "Ders Notu": "cat_note",
  "Yorum": "cat_idea",
  "Önemli Tanım": "cat_important",
  "Kelime / İfade": "cat_concept",
  "Soru / Araştır": "cat_question"
};
function categoryLabel(c) {
  return CATEGORY_KEYS[c] ? T(CATEGORY_KEYS[c]) : c;
}

function displayProfileName(p) {
  const key = "p_" + p.id;
  const known = ["default", "academic", "course", "collab"].includes(p.id);
  if (!known) return p.name;
  const d = i18n.translations;
  const names = [d.en["nt." + key], d.tr["nt." + key], ...(LEGACY_PROFILE_NAMES[p.id] || [])];
  const defaults = DEFAULT_PROFILES.find((x) => x.id === p.id);
  if (defaults) names.push(defaults.name);
  return names.includes(p.name) ? T(key) : p.name;
}

function getProfileName(profileId) {
  const id = profileId || "default";
  const found = profilesList.find((p) => p.id === id);
  return found ? displayProfileName(found) : T("p_default");
}

async function initProfiles() {
  const data = await storage.get(["profiles", "activeProfileId"]);
  if (Array.isArray(data.profiles) && data.profiles.length > 0) {
    const merged = [...DEFAULT_PROFILES];
    for (const custom of data.profiles) {
      if (custom && custom.id && custom.name && !merged.some((p) => p.id === custom.id)) {
        merged.push({ id: String(custom.id), name: String(custom.name) });
      }
    }
    profilesList = merged;
  } else {
    profilesList = [...DEFAULT_PROFILES];
  }

  if (typeof data.activeProfileId === "string" && data.activeProfileId) {
    activeProfileId = data.activeProfileId;
  } else {
    activeProfileId = "default";
  }

  renderProfileSelect();
}

function renderProfileSelect() {
  profileSelect.replaceChildren();

  const allOpt = document.createElement("option");
  allOpt.value = "all";
  allOpt.textContent = T("p_all");
  profileSelect.append(allOpt);

  for (const p of profilesList) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = displayProfileName(p);
    profileSelect.append(opt);
  }

  if (activeProfileId !== "all" && !profilesList.some((p) => p.id === activeProfileId)) {
    activeProfileId = "default";
  }
  profileSelect.value = activeProfileId;
}

profileSelect.addEventListener("change", async () => {
  activeProfileId = profileSelect.value;
  await storage.set({ activeProfileId });
  await refreshAllStatsAndFilters();
});

addProfileBtn.addEventListener("click", () => {
  newProfileBox.hidden = !newProfileBox.hidden;
  if (!newProfileBox.hidden) {
    newProfileInput.focus();
  }
});

async function handleCreateProfile() {
  const rawName = newProfileInput.value.trim();
  if (!rawName) return;
  const id = "prof_" + Date.now().toString(36);
  const name = /^[\p{Emoji}]/u.test(rawName) ? rawName : "🗂️ " + rawName;
  profilesList.push({ id, name });
  activeProfileId = id;
  await storage.set({ profiles: profilesList, activeProfileId });
  newProfileInput.value = "";
  newProfileBox.hidden = true;
  renderProfileSelect();
  await refreshAllStatsAndFilters();
}

saveProfileBtn.addEventListener("click", handleCreateProfile);
newProfileInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleCreateProfile();
  }
});

function getSourceLabel(note) {
  if (note.pageTitle && note.pageTitle.trim()) {
    return note.pageTitle.trim();
  }
  if (!note.source) return T("src_free");
  try {
    const url = new URL(note.source);
    if (url.protocol === "file:" || url.protocol === "pdf:") {
      const parts = decodeURIComponent(url.pathname || url.host).split("/");
      return parts[parts.length - 1] || T("src_local");
    }
    if (url.protocol === "chrome-extension:") {
      return T("src_board");
    }
    return url.hostname.replace(/^www\./, "");
  } catch {
    return note.source;
  }
}

function formatDate(timestamp) {
  if (!timestamp) return "";
  try {
    return new Intl.DateTimeFormat(i18n.getLanguage() === "tr" ? "tr-TR" : "en-US", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(timestamp));
  } catch {
    return "";
  }
}

function filterEntriesByActiveProfile(entries) {
  if (activeProfileId === "all") return entries;
  return entries.filter(([, note]) => (note.profileId || "default") === activeProfileId);
}

function updateStats(entries) {
  const profileFiltered = filterEntriesByActiveProfile(entries);
  const total = profileFiltered.length;
  const sourcesSet = new Set();
  let todayCount = 0;
  let questionCount = 0;

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const todayMs = startOfToday.getTime();

  for (const [, note] of profileFiltered) {
    sourcesSet.add(getSourceLabel(note));
    if ((note.createdAt || 0) >= todayMs) todayCount++;
    if (note.category === "Soru / Araştır") questionCount++;
  }

  statTotal.textContent = total;
  statSources.textContent = sourcesSet.size;
  statToday.textContent = todayCount;
  statQuestions.textContent = questionCount;
  navCountAll.textContent = total;
}

function renderSourceFilters(entries) {
  const profileFiltered = filterEntriesByActiveProfile(entries);
  const counts = new Map();
  for (const [, note] of profileFiltered) {
    const label = getSourceLabel(note);
    counts.set(label, (counts.get(label) || 0) + 1);
  }

  if (activeSource !== "all" && !counts.has(activeSource)) {
    activeSource = "all";
  }

  sourceFiltersEl.replaceChildren();

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "source-item" + (activeSource === "all" ? " active" : "");
  const allName = document.createElement("span");
  allName.className = "source-name";
  allName.textContent = T("all_sources");
  const allPill = document.createElement("span");
  allPill.className = "pill";
  allPill.textContent = String(profileFiltered.length);
  allBtn.append(allName, allPill);
  allBtn.addEventListener("click", () => {
    activeSource = "all";
    renderSourceFilters(entries);
    updateView();
  });
  sourceFiltersEl.append(allBtn);

  for (const [label, count] of counts.entries()) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "source-item" + (activeSource === label ? " active" : "");
    const icon = /\.pdf$/i.test(label) ? "📕 " : "📄 ";

    const nameSpan = document.createElement("span");
    nameSpan.className = "source-name";
    nameSpan.textContent = icon + label;

    const pillSpan = document.createElement("span");
    pillSpan.className = "pill";
    pillSpan.textContent = String(count);

    btn.append(nameSpan, pillSpan);
    btn.addEventListener("click", () => {
      activeSource = label;
      renderSourceFilters(entries);
      updateView();
    });
    sourceFiltersEl.append(btn);
  }
}

function updateView() {
  const isReview = activeView === "review";
  reviewBanner.hidden = !isReview;
  for (const el of document.querySelectorAll(".stats-grid, #toggle-new-note, .layout-switcher, #sort-select")) el.hidden = isReview;
  if (isReview) document.querySelector("#new-note-panel").hidden = true;
  for (const el of list.querySelectorAll(".card-footer")) el.hidden = isReview;

  const query = search.value.trim().toLocaleLowerCase("tr");
  let visible = 0;
  let reviewTotal = 0;
  let reviewDone = 0;

  for (const card of list.children) {
    const matchesProfile =
      activeProfileId === "all" || card.dataset.profileId === activeProfileId;
    const matchesQuery = !query || card.dataset.search.includes(query);
    const matchesCategory = activeCategory === "all" || card.dataset.category === activeCategory;
    const matchesColor = activeColor === "all" || card.dataset.color === activeColor;
    const matchesSource = activeSource === "all" || card.dataset.sourceLabel === activeSource;

    const baseMatch =
      matchesProfile && matchesQuery && matchesCategory && matchesColor && matchesSource;
    if (baseMatch) {
      reviewTotal++;
      if (reviewedThisSession.has(card.id)) reviewDone++;
    }
    const matchesUnknown =
      !isReview || !reviewOnlyUnknown || card.dataset.reviewLast === "unknown";
    card.hidden = !(baseMatch && matchesUnknown);

    const profileBadge = card.querySelector(".profile-badge");
    if (profileBadge) {
      profileBadge.hidden = activeProfileId !== "all";
    }

    const noteContent = card.querySelector(".note-content");
    const answerDetails = card.querySelector(".answer");
    noteContent.hidden = isReview;
    answerDetails.hidden = !isReview;
    if (isReview) answerDetails.open = false;

    if (!card.hidden) visible++;
  }

  renderReviewProgress(isReview, reviewDone, reviewTotal);
  renderEmptyState(list.children.length, visible);

  if (!list.children.length) {
    status.textContent = T("empty_none");
  } else {
    status.textContent = visible
      ? T(visible === 1 ? "showing_one" : "showing_many", { n: visible })
      : T("no_match");
  }
}

function ensureUiBits() {
  if (!document.querySelector("#review-progress")) {
    const box = document.createElement("div");
    box.id = "review-progress";
    box.className = "review-progress";
    box.hidden = true;
    box.innerHTML =
      '<span class="rp-text" role="status"></span>' +
      '<button type="button" class="btn-small rp-unknown"></button>' +
      '<button type="button" class="btn-small rp-reset"></button>';
    reviewBanner.insertAdjacentElement("afterend", box);
    box.querySelector(".rp-unknown").addEventListener("click", () => {
      reviewOnlyUnknown = !reviewOnlyUnknown;
      updateView();
    });
    box.querySelector(".rp-reset").addEventListener("click", () => {
      reviewedThisSession.clear();
      reviewOnlyUnknown = false;
      for (const c of list.children) c.classList.remove("reviewed");
      updateView();
    });
  }
  if (!document.querySelector("#empty-state")) {
    const el = document.createElement("div");
    el.id = "empty-state";
    el.className = "empty-state";
    el.hidden = true;
    list.insertAdjacentElement("afterend", el);
  }
  if (!document.querySelector("#toast")) {
    const t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    t.setAttribute("role", "status");
    t.hidden = true;
    document.body.append(t);
  }
}

function showToast(message, actionLabel, onAction, ms = 8000) {
  ensureUiBits();
  const t = document.querySelector("#toast");
  clearTimeout(toastTimer);
  t.replaceChildren();
  const span = document.createElement("span");
  span.textContent = message;
  t.append(span);
  if (actionLabel) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = actionLabel;
    b.addEventListener("click", () => {
      t.hidden = true;
      onAction();
    });
    t.append(b);
  }
  t.hidden = false;
  toastTimer = setTimeout(() => (t.hidden = true), ms);
}

function renderReviewProgress(isReview, done, total) {
  ensureUiBits();
  const box = document.querySelector("#review-progress");
  box.hidden = !isReview;
  box.querySelector(".rp-reset").textContent = T("rp_reset");
  if (!isReview) return;
  const unknown = [...list.children].filter((c) => c.dataset.reviewLast === "unknown").length;
  box.querySelector(".rp-text").textContent =
    total && done >= total
      ? T("rp_done", { total })
      : T("rp_progress", { done, total });
  const ub = box.querySelector(".rp-unknown");
  ub.textContent = reviewOnlyUnknown ? T("rp_all") : T("rp_unknown", { n: unknown });
  ub.setAttribute("aria-pressed", String(reviewOnlyUnknown));
}

function renderEmptyState(totalCards, visible) {
  ensureUiBits();
  const el = document.querySelector("#empty-state");
  el.replaceChildren();
  el.hidden = visible > 0;
  if (visible > 0) return;
  const h = document.createElement("p");
  h.className = "empty-title";
  const sub = document.createElement("p");
  sub.className = "empty-sub";
  if (!totalCards) {
    h.textContent = T("empty_title");
    sub.textContent = T("empty_sub");
    el.append(h, sub);
    return;
  }
  h.textContent = T("no_match");
  sub.textContent = T("no_match_sub");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn ghost";
  b.textContent = T("clear_filters");
  b.addEventListener("click", clearAllFilters);
  el.append(h, sub, b);
}

function clearAllFilters() {
  search.value = "";
  activeCategory = "all";
  activeColor = "all";
  activeSource = "all";
  reviewOnlyUnknown = false;
  categoryButtons.forEach((b) => b.classList.toggle("active", b.dataset.category === "all"));
  colorButtons.forEach((b) => b.classList.toggle("active", b.dataset.color === "all"));
  renderSourceFilters(allNotesCache);
  updateView();
}

function addCard(key, note) {  const card = template.content.firstElementChild.cloneNode(true);
  const categoryBadge = card.querySelector(".category-badge");
  const colorPill = card.querySelector(".color-pill");
  const profileBadge = card.querySelector(".profile-badge");
  const pageBadge = card.querySelector(".page-badge");
  const dateLabel = card.querySelector(".date-label");
  const scholarLink = card.querySelector(".scholar-link");
  const sourceLink = card.querySelector(".source");
  const phraseText = card.querySelector(".phrase-text");
  const meaningEl = card.querySelector(".meaning");
  const exampleEl = card.querySelector(".example");
  const linksBlock = card.querySelector(".links-block");
  const cardLinksList = card.querySelector(".card-links-list");
  const meaningReview = card.querySelector(".meaning-review");
  const exampleReview = card.querySelector(".example-review");
  const cardLinksReview = card.querySelector(".card-links-review");

  const editToggle = card.querySelector(".edit-toggle");
  const removeBtn = card.querySelector(".remove");
  const editForm = card.querySelector(".edit-form");
  const editLinksList = card.querySelector(".edit-links-list");
  const editLinkTitleInput = editForm.elements.editLinkTitle;
  const editLinkUrlInput = editForm.elements.editLinkUrl;
  const editLinkAddBtn = card.querySelector(".edit-link-add");
  const cancelEditBtn = card.querySelector(".cancel-edit");

  card.id = key;
  let editLinksState = sanitizeLinksArray(note.links);

  function syncEditLinksUI() {
    renderEditableLinksChips(editLinksList, editLinksState, (removeIdx) => {
      editLinksState.splice(removeIdx, 1);
      syncEditLinksUI();
    });
  }

  function tryAddPendingEditLink() {
    const rawUrl = editLinkUrlInput.value.trim();
    const rawTitle = editLinkTitleInput ? editLinkTitleInput.value.trim() : "";
    if (!rawUrl) return { empty: true, ok: true };
    const clean = sanitizeLinkItem(rawUrl, rawTitle);
    if (!clean) {
      status.textContent = T("bad_link");
      return { empty: false, ok: false };
    }
    if (!editLinksState.some((l) => l.url === clean.url)) {
      editLinksState.push(clean);
    }
    if (editLinkTitleInput) editLinkTitleInput.value = "";
    editLinkUrlInput.value = "";
    syncEditLinksUI();
    return { empty: false, ok: true };
  }

  editLinkAddBtn.addEventListener("click", () => {
    tryAddPendingEditLink();
  });

  editLinkUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      tryAddPendingEditLink();
    }
  });

  function populateCard() {
    const color = COLOR_LABELS[note.color] ? note.color : "blue";
    const colorInfo = COLOR_LABELS[color];
    const category = note.category || "Ders Notu";
    const profileId = note.profileId || "default";
    const sourceLabel = getSourceLabel(note);
    const validLinks = sanitizeLinksArray(note.links);
    const linksSearchText = validLinks.map((l) => `${l.title} ${l.url}`).join(" ");

    card.dataset.reviewLast = note.reviewLast || "";
    card.classList.toggle("reviewed", reviewedThisSession.has(card.id));
    card.dataset.color = color;
    card.dataset.category = category;
    card.dataset.profileId = profileId;
    card.dataset.sourceLabel = sourceLabel;
    card.dataset.search = [
      note.phrase,
      note.meaning,
      note.example,
      category,
      sourceLabel,
      linksSearchText
    ]
      .join(" ")
      .toLocaleLowerCase("tr");

    categoryBadge.textContent = categoryLabel(category);
    colorPill.textContent = T("c_" + color);
    colorPill.style.backgroundColor = colorInfo.bg;
    colorPill.style.color = colorInfo.text;

    if (profileBadge) {
      profileBadge.textContent = getProfileName(profileId);
      profileBadge.hidden = activeProfileId !== "all";
    }

    if (pageBadge) {
      if (note.pdfPage) {
        pageBadge.textContent = T("page", { n: note.pdfPage });
        pageBadge.hidden = false;
      } else {
        pageBadge.hidden = true;
      }
    }

    dateLabel.textContent = formatDate(note.updatedAt || note.createdAt);
    scholarLink.href =
      "https://scholar.google.com/scholar?q=" + encodeURIComponent(note.phrase || "");

    const isHttpOrFile = /^(https?|file):\/\//i.test(note.source || "");
    sourceLink.hidden = !isHttpOrFile;
    if (isHttpOrFile) {
      sourceLink.href = note.source;
      sourceLink.textContent = sourceLabel + " ↗";
      sourceLink.title = note.source;
    }

    phraseText.textContent = note.phrase;
    const hasMeaning = Boolean(note.meaning && note.meaning.trim());
    meaningEl.textContent = hasMeaning ? note.meaning : T("no_note_text");
    meaningEl.classList.toggle("muted-empty", !hasMeaning && !validLinks.length && !note.example);
    meaningEl.hidden = !hasMeaning && (validLinks.length > 0 || Boolean(note.example));

    if (exampleEl) {
      exampleEl.textContent = note.example || "";
      exampleEl.hidden = !note.example;
    }

    const hasLinks = renderReadonlyLinksChips(cardLinksList, validLinks);
    linksBlock.hidden = !hasLinks;

    meaningReview.textContent = note.meaning || T("no_desc");
    if (exampleReview) {
      exampleReview.textContent = note.example || "";
      exampleReview.hidden = !note.example;
    }
    renderReadonlyLinksChips(cardLinksReview, validLinks);

    editForm.elements.category.value = category;
    editForm.elements.color.value = color;
    editForm.elements.meaning.value = note.meaning || "";
    if (editForm.elements.example) {
      editForm.elements.example.value = note.example || "";
    }
    editLinksState = [...validLinks];
    syncEditLinksUI();
  }

  populateCard();

  const answerEl = card.querySelector(".answer");
  if (answerEl) {
    const rv = document.createElement("div");
    rv.className = "review-actions";
    for (const result of ["known", "unknown"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn-small review-" + result;
      b.dataset.i18n = "nt.review_" + result;
      b.textContent = T("review_" + result);
      b.addEventListener("click", async () => {
        const updated = {
          ...note,
          reviewLast: result,
          reviewCount: (Number(note.reviewCount) || 0) + 1,
          lastReviewedAt: Date.now()
        };
        ignoreChangesUntil = Date.now() + 1000;
        try {
          await storage.set({ [key]: updated });
        } catch {
          status.textContent = T("review_save_fail");
          return;
        }
        note = updated;
        card.dataset.reviewLast = result;
        reviewedThisSession.add(key);
        card.classList.add("reviewed");
        answerEl.open = false;
        updateView();
        const next = [...list.children].find(
          (c) => !c.hidden && !reviewedThisSession.has(c.id)
        );
        if (next) next.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      rv.append(b);
    }
    answerEl.append(rv);
  }

  editToggle.addEventListener("click", () => {
    editForm.hidden = !editForm.hidden;
    if (!editForm.hidden) {
      editForm.elements.meaning.focus();
    }
  });

  cancelEditBtn.addEventListener("click", () => {
    editForm.hidden = true;
  });

  editForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const pendingRes = tryAddPendingEditLink();
    if (!pendingRes.ok) return;

    const submitBtn = editForm.querySelector("[type=submit]");
    submitBtn.disabled = removeBtn.disabled = true;
    try {
      const updated = {
        ...note,
        category: editForm.elements.category.value,
        color: editForm.elements.color.value,
        meaning: editForm.elements.meaning.value.trim(),
        example: editForm.elements.example ? editForm.elements.example.value.trim() : "",
        links: sanitizeLinksArray(editLinksState),
        updatedAt: Date.now()
      };
      await storage.set({ [key]: updated });
      note = updated;
      populateCard();
      editForm.hidden = true;
      await refreshAllStatsAndFilters();
      status.textContent = T("updated_ok");
    } catch {
      status.textContent = T("update_fail");
    } finally {
      submitBtn.disabled = removeBtn.disabled = false;
    }
  });

  removeBtn.addEventListener("click", async () => {
    removeBtn.disabled = true;
    try {
      const backup = note;
      ignoreChangesUntil = Date.now() + 1000;
      await storage.remove(key);
      card.remove();
      await refreshAllStatsAndFilters();
      window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
      showToast(T("deleted"), T("undo"), async () => {
        await storage.set({ [key]: backup });
        await loadNotes();
        window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
        status.textContent = T("restored");
      });
    } catch {
      status.textContent = T("delete_fail");
      removeBtn.disabled = false;
    }
  });

  list.append(card);
}

async function getAllNotesEntries() {
  const raw = await storage.get(null);
  const entries = Object.entries(raw)
    .filter(([key, val]) => key.startsWith("note:") && val && typeof val.phrase === "string")
    .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
  allNotesCache = entries;
  return entries;
}

async function refreshAllStatsAndFilters() {
  const entries = await getAllNotesEntries();
  updateStats(entries);
  renderSourceFilters(entries);
  updateView();
}

let loadChain = Promise.resolve();
function loadNotes() {
  loadChain = loadChain.then(loadNotesNow, loadNotesNow);
  return loadChain;
}

async function loadNotesNow() {
  list.replaceChildren();
  const entries = await getAllNotesEntries();
  const mode = sortSelect ? sortSelect.value : "newest";
  if (mode === "oldest") entries.sort(([, a], [, b]) => (a.createdAt || 0) - (b.createdAt || 0));
  else if (mode === "updated") entries.sort(([, a], [, b]) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
  else if (mode === "alpha") entries.sort(([, a], [, b]) => String(a.phrase || "").localeCompare(String(b.phrase || ""), "tr"));
  for (const [key, note] of entries) {
    addCard(key, note);
  }
  updateStats(entries);
  renderSourceFilters(entries);
  updateView();

  const selectedId = decodeURIComponent(location.hash.slice(1));
  if (selectedId && selectedId !== "reader" && selectedId.startsWith("note:")) {
    const selected = document.getElementById(selectedId);
    if (selected) {
      selected.focus();
      selected.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}

function setActiveView(viewName, focusNoteKey = null) {
  activeView = viewName;
  navButtons.forEach((b) => b.classList.toggle("active", b.dataset.view === viewName));

  if (activeView === "reader") {
    notesView.hidden = true;
    readerView.hidden = false;
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
    }, 30);
  } else {
    notesView.hidden = false;
    readerView.hidden = true;
    updateView();
    if (focusNoteKey) {
      const cardEl = document.getElementById(focusNoteKey);
      if (cardEl) {
        cardEl.focus();
        cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }
}

// Sidebar View Navigation
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveView(btn.dataset.view);
  });
});

window.addEventListener("phrase-notes:switch-view", (event) => {
  const targetView = event.detail?.view || "dashboard";
  const targetKey = event.detail?.key || null;
  setActiveView(targetView, targetKey);
});

// Category Filter Chips
categoryButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    categoryButtons.forEach((b) => b.classList.toggle("active", b === btn));
    if (activeView === "reader") {
      setActiveView("dashboard");
    } else {
      updateView();
    }
  });
});

// Color Filter Buttons
colorButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeColor = btn.dataset.color;
    colorButtons.forEach((b) => b.classList.toggle("active", b === btn));
    if (activeView === "reader") {
      setActiveView("dashboard");
    } else {
      updateView();
    }
  });
});

// New Note Creation Panel & Research Links
function syncCreateLinksUI() {
  renderEditableLinksChips(createLinksList, createFormLinks, (removeIdx) => {
    createFormLinks.splice(removeIdx, 1);
    syncCreateLinksUI();
  });
}

function tryAddPendingCreateLink() {
  const rawUrl = createLinkUrl.value.trim();
  const rawTitle = createLinkTitle ? createLinkTitle.value.trim() : "";
  if (!rawUrl) return { empty: true, ok: true };
  const clean = sanitizeLinkItem(rawUrl, rawTitle);
  if (!clean) {
    status.textContent = T("bad_link");
    return { empty: false, ok: false };
  }
  if (!createFormLinks.some((l) => l.url === clean.url)) {
    createFormLinks.push(clean);
  }
  if (createLinkTitle) createLinkTitle.value = "";
  createLinkUrl.value = "";
  syncCreateLinksUI();
  return { empty: false, ok: true };
}

createLinkAddBtn.addEventListener("click", () => {
  tryAddPendingCreateLink();
});

createLinkUrl.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    tryAddPendingCreateLink();
  }
});

toggleNewNoteBtn.addEventListener("click", () => {
  newNotePanel.hidden = !newNotePanel.hidden;
  if (!newNotePanel.hidden) {
    createForm.elements.phrase.focus();
  }
});

cancelNewNoteBtn.addEventListener("click", () => {
  newNotePanel.hidden = true;
});

createForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const phrase = createForm.elements.phrase.value.trim();
  if (!phrase) return;

  const pendingLinkRes = tryAddPendingCreateLink();
  if (!pendingLinkRes.ok) return;

  const key = "note:" + crypto.randomUUID();
  const sourceInput = createForm.elements.sourceTitle.value.trim();
  const isUrl = /^https?:\/\//i.test(sourceInput);
  const effectiveProfile = activeProfileId && activeProfileId !== "all" ? activeProfileId : "default";

  const newNote = {
    phrase,
    source: isUrl ? sourceInput : "",
    pageTitle: !isUrl && sourceInput ? sourceInput : T("board_added_title"),
    category: createForm.elements.category.value,
    color: createForm.elements.color.value,
    meaning: createForm.elements.meaning.value.trim(),
    example: createForm.elements.example ? createForm.elements.example.value.trim() : "",
    links: sanitizeLinksArray(createFormLinks),
    profileId: effectiveProfile,
    createdAt: Date.now()
  };

  try {
    await storage.set({ [key]: newNote });
    createForm.reset();
    createFormLinks = [];
    syncCreateLinksUI();
    newNotePanel.hidden = true;
    await loadNotes();
    status.textContent = T("created_ok");
  } catch {
    status.textContent = T("create_fail");
  }
});

// =========================================================
// PAYLAŞIM: JSON DIŞA / İÇE AKTAR & MARKDOWN ÖZET KOPYALA
// =========================================================
function getCurrentlyVisibleNotes() {
  const visibleIds = new Set();
  for (const card of list.children) {
    if (!card.hidden && card.id) {
      visibleIds.add(card.id);
    }
  }
  return allNotesCache
    .filter(([key]) => visibleIds.has(key))
    .map(([key, note]) => ({ key, ...note, links: sanitizeLinksArray(note.links) }));
}

function buildMarkdownSummary(notesList) {
  const lines = [
    T("md_title"),
    T("md_meta", {
      date: new Date().toLocaleDateString(i18n.getLanguage() === "tr" ? "tr-TR" : "en-US"),
      n: notesList.length
    }),
    ""
  ];
  for (const n of notesList) {
    lines.push(`### 📌 "${n.phrase}"`);
    lines.push(`- ${T("md_cat")} ${categoryLabel(n.category || "Ders Notu")} | ${T("md_src")} ${getSourceLabel(n)}`);
    if (n.meaning) lines.push(`- ${T("md_note")} ${n.meaning}`);
    if (n.example) lines.push(`- ${T("md_extra")} _${n.example}_`);
    const validLinks = sanitizeLinksArray(n.links);
    if (validLinks.length) {
      const formattedLinks = validLinks.map((l) => `[${l.title}](${l.url})`).join(" , ");
      lines.push(`- ${T("md_links")} ${formattedLinks}`);
    }
    lines.push("");
  }
  return lines.join("\n");
}

exportNotesBtn.addEventListener("click", async () => {
  const exportedNotes = getCurrentlyVisibleNotes();
  if (!exportedNotes.length) {
    status.textContent = T("export_none");
    return;
  }

  const payload = {
    app: "Phrase Notes",
    version: "0.2.0",
    exportedAt: new Date().toISOString(),
    profileId: activeProfileId,
    notes: exportedNotes
  };

  const jsonBlob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8"
  });
  const downloadUrl = URL.createObjectURL(jsonBlob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = downloadUrl;
  a.download = `phrase-notes-export-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);

  try {
    const md = buildMarkdownSummary(exportedNotes);
    await navigator.clipboard.writeText(md);
    status.textContent = T("export_md", { n: exportedNotes.length });
  } catch {
    status.textContent = T("export_ok", { n: exportedNotes.length });
  }
});

importNotesFile.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    let rawItems = [];
    if (Array.isArray(parsed)) {
      rawItems = parsed;
    } else if (parsed && Array.isArray(parsed.notes)) {
      rawItems = parsed.notes;
    } else if (parsed && typeof parsed === "object") {
      rawItems = Object.entries(parsed)
        .filter(([k, v]) => k.startsWith("note:") && v && typeof v === "object")
        .map(([k, v]) => ({ key: k, ...v }));
    }

    const toSave = {};
    let importedCount = 0;
    const defaultTargetProfile =
      activeProfileId && activeProfileId !== "all" ? activeProfileId : "default";

    for (const item of rawItems) {
      if (!item || typeof item.phrase !== "string") continue;
      const phrase = item.phrase.trim().slice(0, 4000);
      if (!phrase) continue;

      const color = COLOR_LABELS[item.color] ? item.color : "blue";
      const category =
        typeof item.category === "string" && item.category.trim()
          ? item.category.trim().slice(0, 60)
          : "Ders Notu";

      let safeSource = "";
      if (typeof item.source === "string" && /^(https?|file|pdf):\/\//i.test(item.source.trim())) {
        safeSource = item.source.trim();
      }

      const key =
        typeof item.key === "string" && item.key.startsWith("note:")
          ? item.key
          : "note:" + crypto.randomUUID();

      toSave[key] = {
        phrase,
        source: safeSource,
        pageTitle:
          typeof item.pageTitle === "string" && item.pageTitle.trim()
            ? item.pageTitle.trim().slice(0, 180)
            : T("imported_title"),
        meaning: typeof item.meaning === "string" ? item.meaning.trim().slice(0, 4000) : "",
        example: typeof item.example === "string" ? item.example.trim().slice(0, 4000) : "",
        links: sanitizeLinksArray(item.links),
        profileId:
          typeof item.profileId === "string" && item.profileId.trim() && item.profileId !== "all"
            ? item.profileId.trim()
            : defaultTargetProfile,
        color,
        category,
        createdAt: Number(item.createdAt) || Date.now(),
        updatedAt: Number(item.updatedAt) || Number(item.createdAt) || Date.now()
      };
      if (item.reviewLast === "known" || item.reviewLast === "unknown") {
        toSave[key].reviewLast = item.reviewLast;
      }
      if (Number.isFinite(Number(item.reviewCount)) && Number(item.reviewCount) > 0) {
        toSave[key].reviewCount = Math.floor(Number(item.reviewCount));
      }
      if (Number.isFinite(Number(item.lastReviewedAt)) && Number(item.lastReviewedAt) > 0) {
        toSave[key].lastReviewedAt = Number(item.lastReviewedAt);
      }
      importedCount++;
    }

    if (!importedCount) {
      status.textContent = T("import_none");
      return;
    }

    const existing = await storage.get(Object.keys(toSave));
    let skipped = 0;
    for (const k of Object.keys(toSave)) {
      const old = existing[k];
      if (old && (Number(old.updatedAt) || 0) >= toSave[k].updatedAt) {
        delete toSave[k];
        skipped++;
      } else if (old && old.createdAt) {
        toSave[k].createdAt = old.createdAt;
      }
    }
    importedCount -= skipped;
    if (Object.keys(toSave).length) await storage.set(toSave);
    await loadNotes();
    window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
    if (!importedCount) {
      status.textContent = T("import_uptodate", { n: skipped });
      return;
    }
    status.textContent = T("import_ok", { n: importedCount });
  } catch {
    status.textContent = T("import_fail");
  }
});

// =========================================================
// PDF.JS & METİN ÇALIŞMA TAHTASI (STUDY READER)
// =========================================================
// Accepts the current marker and the legacy one saved by older versions.
const PAGE_HEADER_RE = new RegExp("^---\\s*(?:Page|Say" + "fa)\\s+(\\d+)[^-]*\\s*---$", "i");

function renderStudyPaper(title, text) {
  paperTitle.textContent = title || T("paper_default");
  paperBody.replaceChildren();

  const blocks = (text || "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  for (const block of blocks) {
    const pageHeaderMatch = PAGE_HEADER_RE.exec(block);
    if (pageHeaderMatch) {
      const div = document.createElement("div");
      div.className = "paper-page-divider";
      div.textContent = "📄 " + T("page", { n: pageHeaderMatch[1] });
      paperBody.append(div);
    } else {
      const p = document.createElement("p");
      p.textContent = block;
      paperBody.append(p);
    }
  }

  setTimeout(() => {
    window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
  }, 40);
}

async function initStudyReader() {
  const saved = await storage.get("studyDoc");
  const doc = saved.studyDoc || DEFAULT_STUDY_TEXT;
  docTitleInput.value = doc.title;
  docTextInput.value = doc.content;
  renderStudyPaper(doc.title, doc.content);
}

togglePasteBtn.addEventListener("click", () => {
  pasteModal.hidden = !pasteModal.hidden;
  if (!pasteModal.hidden) {
    docTextInput.focus();
  }
});

if (cancelPasteBtn) {
  cancelPasteBtn.addEventListener("click", () => {
    pasteModal.hidden = true;
  });
}

applyDocTextBtn.addEventListener("click", async () => {
  const title = docTitleInput.value.trim() || T("paper_default");
  const content = docTextInput.value.trim();
  if (!content) return;

  await storage.set({ studyDoc: { title, content } });
  pasteModal.hidden = true;
  renderStudyPaper(title, content);
});

clearReaderBtn.addEventListener("click", async () => {
  if (!confirm(T("reset_confirm"))) return;
  if (currentPdfBlobUrl) {
    URL.revokeObjectURL(currentPdfBlobUrl);
    currentPdfBlobUrl = null;
  }
  pdfFrameContainer.hidden = true;
  readerWorkspace.classList.remove("split-pdf");
  await storage.set({ studyDoc: DEFAULT_STUDY_TEXT });
  docTitleInput.value = DEFAULT_STUDY_TEXT.title;
  docTextInput.value = DEFAULT_STUDY_TEXT.content;
  renderStudyPaper(DEFAULT_STUDY_TEXT.title, DEFAULT_STUDY_TEXT.content);
});

// Fallback basic PDF text extractor for non-standard/minimal buffers
async function extractBasicTextFromPdfBuffer(buffer) {
  try {
    const bytes = new Uint8Array(buffer);
    const raw = new TextDecoder("latin1").decode(bytes);
    const chunks = [];
    const regex = /\(([^()\\]{3,})\)/g;
    let match;
    while ((match = regex.exec(raw)) !== null) {
      const cleaned = match[1].replace(/[\x00-\x1F]/g, " ").trim();
      if (/[a-zA-ZğüşöçıİĞÜŞÖÇ]{3,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
      if (chunks.length > 600) break;
    }
    return chunks.join(" ");
  } catch {
    return "";
  }
}

// Primary PDF.js full-text extractor with page numbers and accurate UTF-8/Turkish characters
async function extractTextFromPdfBuffer(buffer) {
  if (typeof window.pdfjsLib !== "undefined") {
    try {
      const loadingTask = window.pdfjsLib.getDocument({ data: buffer });
      const pdf = await loadingTask.promise;
      const pagesText = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const lines = [];
        let currentLine = [];
        let lastY = null;

        for (const item of textContent.items) {
          if (typeof item.str !== "string") continue;
          const y = Array.isArray(item.transform) ? item.transform[5] : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
            const joined = currentLine.join(" ").replace(/\s+/g, " ").trim();
            if (joined) lines.push(joined);
            currentLine = [];
          }
          if (item.str.trim()) {
            currentLine.push(item.str.trim());
          }
          if (item.hasEOL) {
            const joined = currentLine.join(" ").replace(/\s+/g, " ").trim();
            if (joined) lines.push(joined);
            currentLine = [];
            lastY = null;
          } else if (y !== null) {
            lastY = y;
          }
        }

        if (currentLine.length) {
          const joined = currentLine.join(" ").replace(/\s+/g, " ").trim();
          if (joined) lines.push(joined);
        }

        const pageParagraphs = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
        if (pageParagraphs) {
          pagesText.push(`--- Page ${pageNum} ---\n\n${pageParagraphs}`);
        }
      }

      const fullExtracted = pagesText.join("\n\n");
      if (fullExtracted.trim().length > 10) {
        return { text: fullExtracted, pageCount: pdf.numPages, viaPdfJs: true };
      }
    } catch {
      // Fallback to basic extractor below
    }
  }

  const basic = await extractBasicTextFromPdfBuffer(buffer);
  return { text: basic, pageCount: 1, viaPdfJs: false };
}

async function openPdfBufferInReader(buffer, filename, previewUrl) {
  pdfFilenameEl.textContent = "📕 " + filename;
  pdfViewer.src = previewUrl;
  pdfFrameContainer.hidden = false;
  readerWorkspace.classList.add("split-pdf");

  const { text: extracted, pageCount, viaPdfJs } = await extractTextFromPdfBuffer(buffer);
  if (pdfExtractStatusEl) {
    pdfExtractStatusEl.textContent =
      extracted.length > 20
        ? viaPdfJs
          ? T("pdf_pages_ok", { n: pageCount })
          : T("pdf_text_ok")
        : T("pdf_visual");
  }

  const content =
    extracted.length > 20
      ? extracted
      : T("pdf_scanned", { file: filename });

  docTitleInput.value = filename;
  docTextInput.value = content;
  await storage.set({ studyDoc: { title: filename, content } });
  renderStudyPaper(filename, content);
}

fileUpload.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    if (currentPdfBlobUrl) URL.revokeObjectURL(currentPdfBlobUrl);
    currentPdfBlobUrl = URL.createObjectURL(file);
    const buffer = await file.arrayBuffer();
    await openPdfBufferInReader(buffer, file.name, currentPdfBlobUrl);
  } else {
    const text = await file.text();
    const title = file.name;
    docTitleInput.value = title;
    docTextInput.value = text;
    await storage.set({ studyDoc: { title, content: text } });
    renderStudyPaper(title, text);
  }
});

async function loadPdfFromUrl(rawUrl) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed || /^(javascript|data|vbscript|about):/i.test(trimmed)) return;
  const clean = sanitizeLinkItem(trimmed, "");
  const targetUrl = clean ? clean.url : (/^(https?|file):\/\//i.test(trimmed) ? trimmed : "");
  if (!targetUrl) return;

  let filename = T("pdf_default_file");
  try {
    const u = new URL(targetUrl);
    const lastSeg = decodeURIComponent(u.pathname.split("/").pop() || "");
    if (lastSeg) filename = lastSeg.endsWith(".pdf") ? lastSeg : lastSeg + ".pdf";
  } catch {
    // Varsayılan dosya adını koru
  }

  pdfFilenameEl.textContent = "📕 " + filename;
  pdfViewer.src = targetUrl;
  pdfFrameContainer.hidden = false;
  readerWorkspace.classList.add("split-pdf");

  try {
    if (pdfExtractStatusEl) pdfExtractStatusEl.textContent = T("pdf_extracting");
    const response = await fetch(targetUrl);
    const buffer = await response.arrayBuffer();
    await openPdfBufferInReader(buffer, filename, targetUrl);
  } catch {
    if (pdfExtractStatusEl) pdfExtractStatusEl.textContent = T("pdf_preview_open");
    const fallbackText = T("pdf_fallback", { file: filename, url: targetUrl });
    docTitleInput.value = filename;
    docTextInput.value = fallbackText;
    renderStudyPaper(filename, fallbackText);
  }
}

if (loadPdfUrlBtn && pdfUrlInput) {
  loadPdfUrlBtn.addEventListener("click", () => {
    const url = pdfUrlInput.value.trim();
    if (url) loadPdfFromUrl(url);
  });
  pdfUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const url = pdfUrlInput.value.trim();
      if (url) loadPdfFromUrl(url);
    }
  });
}

api.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;

  if (changes.pnTheme) {
    applyTheme(changes.pnTheme.newValue || "light");
  }
  if (changes.pnLayout) {
    applyLayout(changes.pnLayout.newValue || "grid");
  }
  if (changes.pnFontSize) {
    applyReaderFontSize(changes.pnFontSize.newValue || 16);
  }
  if (changes.pnParaBtn) {
    applyParaBtnPref(changes.pnParaBtn.newValue !== false);
  }

  const hasNoteChange = Object.keys(changes).some(
    (k) => k.startsWith("note:") || k === "activeProfileId" || k === "profiles"
  );
  if (!hasNoteChange || Date.now() < ignoreChangesUntil) return;

  const activeForm = document.activeElement?.closest(".edit-form");
  if (!activeForm) {
    initProfiles()
      .then(() => loadNotes())
      .catch(() => {});
  }
});

search.addEventListener("input", updateView);
importNotesFile.parentElement.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); importNotesFile.click(); }
});
if (sortSelect) sortSelect.addEventListener("change", () => loadNotes().catch(() => {}));
document.addEventListener("keydown", (e) => {
  const tag = (e.target.tagName || "").toLowerCase();
  if (e.key === "/" && !["input", "textarea", "select"].includes(tag)) {
    e.preventDefault();
    search.focus();
  } else if (e.key === "Escape" && e.target === search && search.value) {
    search.value = "";
    updateView();
  }
});

const I18N_SKIP_IDS = new Set(["pdf-filename", "pdf-extract-status", "paper-title"]);

function applyStaticI18n(root) {
  const skip = (el) => el.id && I18N_SKIP_IDS.has(el.id);
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    if (!skip(el)) el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  root.querySelectorAll("[data-i18n-title]").forEach((el) => {
    if (!skip(el)) el.title = t(el.dataset.i18nTitle);
  });
  root.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
}

function applyLanguageToPage() {
  const lang = i18n.getLanguage();
  document.documentElement.lang = lang;
  applyStaticI18n(document);
  applyStaticI18n(template.content);
  const sel = document.querySelector("#lang-select");
  if (sel) sel.value = lang;
}

async function onLanguageChange() {
  applyLanguageToPage();
  activeSource = "all";
  renderProfileSelect();
  await loadNotes();
  const saved = await storage.get("studyDoc");
  if (!saved.studyDoc) {
    docTitleInput.value = DEFAULT_STUDY_TEXT.title;
    docTextInput.value = DEFAULT_STUDY_TEXT.content;
    renderStudyPaper(DEFAULT_STUDY_TEXT.title, DEFAULT_STUDY_TEXT.content);
  }
}

i18n.onLanguageChanged(() => {
  onLanguageChange().catch(() => {});
});

document.querySelector("#lang-select")?.addEventListener("change", (e) => {
  i18n.setLanguage(e.target.value);
});

async function bootstrap() {
  applyLanguageToPage();
  await initPreferences();
  await initProfiles();
  await loadNotes();
  await initStudyReader();
  applyLanguageToPage();

  const params = new URLSearchParams(location.search);
  const pdfUrlParam = params.get("pdf");
  if (location.hash === "#reader" || pdfUrlParam) {
    setActiveView("reader");
    if (pdfUrlParam) {
      if (pdfUrlInput) pdfUrlInput.value = pdfUrlParam;
      await loadPdfFromUrl(pdfUrlParam);
    }
  }
}

bootstrap().catch(() => {
  status.textContent = T("load_fail");
});

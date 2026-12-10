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
const categoryFiltersEl = document.querySelector("#category-filters");
const manageCategoriesBtn = document.querySelector("#manage-categories-btn");
const categoryManagerEl = document.querySelector("#category-manager");
const catManagerListEl = document.querySelector("#cat-manager-list");
const catIconInput = document.querySelector("#cat-icon-input");
const catNameInput = document.querySelector("#cat-name-input");
const catAddBtn = document.querySelector("#cat-add-btn");
const catResetBtn = document.querySelector("#cat-reset-btn");
const activeFiltersBar = document.querySelector("#active-filters-bar");
const colorButtons = Array.from(document.querySelectorAll("#color-filters .color-filter"));
const sourceFiltersEl = document.querySelector("#source-filters");

// Theme, Layout & Reader Font Controls
const themeButtons = Array.from(document.querySelectorAll("#theme-switcher .theme-pill"));
const layoutButtons = Array.from(document.querySelectorAll(".layout-btn"));
const fontDecBtn = document.querySelector("#font-dec-btn");
const fontIncBtn = document.querySelector("#font-inc-btn");
const fontSizeLabel = document.querySelector("#font-size-label");
const paraBtnToggle = document.querySelector("#para-btn-toggle");
const crossPageToggle = document.querySelector("#cross-page-toggle");
const autoTranslateToggle = document.querySelector("#auto-translate-toggle");
const targetLangSelect = document.querySelector("#target-lang-select");

// Quick Research Sites settings elements
const seListEl = document.querySelector("#se-list");
const seIconInput = document.querySelector("#se-icon-input");
const seLabelInput = document.querySelector("#se-label-input");
const seUrlInput = document.querySelector("#se-url-input");
const seAddBtn = document.querySelector("#se-add-btn");
const seResetBtn = document.querySelector("#se-reset-btn");

// Profile elements
const profileSelect = document.querySelector("#profile-select");
const addProfileBtn = document.querySelector("#add-profile-btn");
const renameProfileBtn = document.querySelector("#rename-profile-btn");
const deleteProfileBtn = document.querySelector("#delete-profile-btn");
const newProfileBox = document.querySelector("#new-profile-box");
const newProfileInput = document.querySelector("#new-profile-input");
const saveProfileBtn = document.querySelector("#save-profile-btn");
const renameProfileBox = document.querySelector("#rename-profile-box");
const renameProfileInput = document.querySelector("#rename-profile-input");
const saveRenameProfileBtn = document.querySelector("#save-rename-profile-btn");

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
const pdfEmptyState = document.querySelector("#pdf-empty-state");
const pdfEmptyOpenBtn = document.querySelector("#pdf-empty-open-btn");
const pdfViewer = document.querySelector("#pdf-viewer");
const readerWorkspace = document.querySelector(".reader-workspace");
const paperTitle = document.querySelector("#paper-title");
const paperBody = document.querySelector("#paper-body");
const studyPaper = document.querySelector("#study-paper");
const togglePaperFiguresBtn = document.querySelector("#toggle-paper-figures");
const readerModeSplitBtn = document.querySelector("#reader-mode-split");
const readerModeFocusBtn = document.querySelector("#reader-mode-focus");
const readerModeNotesBtn = document.querySelector("#reader-mode-notes");
const readerModeButtons = [readerModeSplitBtn, readerModeFocusBtn, readerModeNotesBtn].filter(Boolean);
const paperMetaBar = document.querySelector("#paper-meta-bar");
const paperMetaPages = document.querySelector("#paper-meta-pages");
const paperMetaWords = document.querySelector("#paper-meta-words");
const paperMetaTime = document.querySelector("#paper-meta-time");
const paperMetaHeadings = document.querySelector("#paper-meta-headings");
const paperMetaFigures = document.querySelector("#paper-meta-figures");
const paperMetaNotes = document.querySelector("#paper-meta-notes");
const paperToc = document.querySelector("#paper-toc");
const paperTocSummary = document.querySelector("#paper-toc-summary");
const paperTocBody = document.querySelector("#paper-toc-body");
const paperTocHeadings = document.querySelector("#paper-toc-headings");
const paperTocPages = document.querySelector("#paper-toc-pages");
const paperTocFigures = document.querySelector("#paper-toc-figures");
const readerDocNotes = document.querySelector("#reader-doc-notes");
const readerDocNotesCount = document.querySelector("#reader-doc-notes-count");
const readerDocNotesList = document.querySelector("#reader-doc-notes-list");
const paperFigureModal = document.querySelector("#paper-figure-modal");
const paperFigureModalBackdrop = document.querySelector("#paper-figure-modal-backdrop");
const paperFigureModalClose = document.querySelector("#paper-figure-modal-close");
const paperFigureModalImg = document.querySelector("#paper-figure-modal-img");
const paperFigureModalCaption = document.querySelector("#paper-figure-modal-caption");

const VALID_THEMES = new Set(["light", "dark", "sepia", "nord", "sage"]);
const VALID_READER_MODES = new Set(["split", "focus", "notes"]);

const DEFAULT_SEARCH_ENGINES = [
  { id: "scholar", icon: "🎓", label: "Scholar", url: "https://scholar.google.com/scholar?q={q}" },
  { id: "wiki", icon: "📖", label: "Wiki", url: "https://en.wikipedia.org/w/index.php?search={q}" },
  { id: "web", icon: "🌐", label: "Web", url: "https://www.google.com/search?q={q}" },
  { id: "tureng", icon: "📚", label: "Tureng", url: "https://tureng.com/tr/turkce-ingilizce/{q}" },
  { id: "context", icon: "💬", label: "Context", url: "https://context.reverso.net/translation/english-turkish/{q}" }
];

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

const DEFAULT_CATEGORIES = [
  { id: "Ders Notu", icon: "📌", label: "", builtin: true },
  { id: "Yorum", icon: "💭", label: "", builtin: true },
  { id: "Önemli Tanım", icon: "⭐", label: "", builtin: true },
  { id: "Kelime / İfade", icon: "🔤", label: "", builtin: true },
  { id: "Soru / Araştır", icon: "❓", label: "", builtin: true }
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
let readerShowFigures = true;
let readerMode = "split";
let searchEnginesList = DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));
let profilesList = [...DEFAULT_PROFILES];
let categoriesList = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
let currentPdfBlobUrl = null;
let currentPdfDocument = null;
let hasActivePdfPreview = false;
let lastExtractedPdfStructure = null;
let currentPaperMeta = { pageCount: 1, wordCount: 0, readMinutes: 1, headingCount: 0, figureCount: 0 };
const MOCK_TRANSPARENT_GIF =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
const pageSnapshotCache = new Map();
let createFormLinks = [];
let allNotesCache = [];

function openPdfCacheDb() {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open("pn_pdf_store", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("pdf_cache")) {
          db.createObjectStore("pdf_cache");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveLastPdfToDb(filename, buffer) {
  if (!buffer) return;
  let copy;
  try {
    copy =
      buffer instanceof ArrayBuffer
        ? buffer.slice(0)
        : ArrayBuffer.isView(buffer)
        ? buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
        : null;
  } catch {
    return;
  }
  if (!copy || !copy.byteLength) return;
  const db = await openPdfCacheDb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction("pdf_cache", "readwrite");
      tx.objectStore("pdf_cache").put({ filename, buffer: copy, savedAt: Date.now() }, "last_pdf");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cache write errors
  }
}

async function loadLastPdfFromDb() {
  const db = await openPdfCacheDb();
  if (!db) return null;
  try {
    return await new Promise((resolve) => {
      const tx = db.transaction("pdf_cache", "readonly");
      const req = tx.objectStore("pdf_cache").get("last_pdf");
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function clearLastPdfFromDb() {
  const db = await openPdfCacheDb();
  if (!db) return;
  try {
    await new Promise((resolve) => {
      const tx = db.transaction("pdf_cache", "readwrite");
      tx.objectStore("pdf_cache").delete("last_pdf");
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cache clear errors
  }
}

// =========================================================
// TEMA, GÖRÜNÜM DÜZENİ, YAZI BOYUTU & ARAŞTIRMA SİTELERİ TERCİHLERİ
// =========================================================
function sanitizeSearchEngineItem(item) {
  if (!item || typeof item !== "object") return null;
  const rawUrl = String(item.url || "").trim();
  if (!rawUrl || /^(javascript|data|vbscript|file|chrome|chrome-extension|about|blob):/i.test(rawUrl)) {
    return null;
  }
  const withProtocol = /^https?:\/\//i.test(rawUrl) ? rawUrl : "https://" + rawUrl;
  try {
    const testHref = withProtocol.replace(/\{q\}/gi, "query");
    const parsed = new URL(testHref);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
      return null;
    }
    const icon = String(item.icon || "🔍").trim().slice(0, 6) || "🔍";
    const defaultLabel = parsed.hostname.replace(/^www\./i, "");
    const label = (String(item.label || "").trim() || defaultLabel).slice(0, 32);
    const id = (
      String(item.id || "").trim() ||
      "se_" + label.toLowerCase().replace(/[^a-z0-9]+/g, "_")
    ).slice(0, 40);
    const fullText = Boolean(
      item.fullText ||
        id === "translate" ||
        /(translate\.google\.|deepl\.com|reverso\.net\/text-translation|translate\.yandex\.|chatgpt\.com|claude\.ai|perplexity\.ai)/i.test(withProtocol)
    );
    return { id, icon, label, url: withProtocol, fullText };
  } catch {
    return null;
  }
}

function sanitizeSearchEnginesList(list) {
  if (!Array.isArray(list)) {
    return DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));
  }
  const result = [];
  const seenIds = new Set();
  for (const item of list) {
    const clean = sanitizeSearchEngineItem(item);
    if (clean && !seenIds.has(clean.id)) {
      seenIds.add(clean.id);
      result.push(clean);
    }
  }
  return result.length ? result : DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));
}

function renderSearchEnginesSettings() {
  if (!seListEl) return;
  seListEl.replaceChildren();
  searchEnginesList.forEach((eng, idx) => {
    const row = document.createElement("div");
    row.className = "se-item-row";
    row.dataset.seId = eng.id;

    const iconIn = document.createElement("input");
    iconIn.type = "text";
    iconIn.className = "se-icon-input";
    iconIn.maxLength = 4;
    iconIn.value = eng.icon;
    iconIn.dataset.seField = "icon";

    const labelIn = document.createElement("input");
    labelIn.type = "text";
    labelIn.className = "se-label-input";
    labelIn.value = eng.label;
    labelIn.dataset.seField = "label";

    const urlIn = document.createElement("input");
    urlIn.type = "text";
    urlIn.className = "se-url-input";
    urlIn.value = eng.url;
    urlIn.dataset.seField = "url";

    const commitRowEdit = async () => {
      const updated = sanitizeSearchEngineItem({
        id: eng.id,
        icon: iconIn.value,
        label: labelIn.value,
        url: urlIn.value,
        fullText: eng.fullText
      });
      if (!updated) {
        status.textContent = T("se_invalid_url");
        urlIn.value = eng.url;
        return;
      }
      searchEnginesList[idx] = updated;
      await storage.set({ pnSearchEngines: searchEnginesList });
      status.textContent = T("se_saved");
    };

    iconIn.addEventListener("change", commitRowEdit);
    labelIn.addEventListener("change", commitRowEdit);
    urlIn.addEventListener("change", commitRowEdit);

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "mini-sidebar-btn se-remove-btn";
    removeBtn.dataset.seId = eng.id;
    removeBtn.title = T("se_remove");
    removeBtn.textContent = "✕";
    removeBtn.addEventListener("click", async () => {
      searchEnginesList.splice(idx, 1);
      if (!searchEnginesList.length) {
        searchEnginesList = DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));
      }
      renderSearchEnginesSettings();
      await storage.set({ pnSearchEngines: searchEnginesList });
      status.textContent = T("se_saved");
    });

    row.append(iconIn, labelIn, urlIn, removeBtn);
    seListEl.append(row);
  });
}

async function handleAddSearchEngine() {
  if (!seUrlInput) return false;
  const rawIcon = seIconInput ? seIconInput.value.trim() : "🔍";
  const rawLabel = seLabelInput ? seLabelInput.value.trim() : "";
  const rawUrl = seUrlInput.value.trim();
  const clean = sanitizeSearchEngineItem({
    icon: rawIcon || "🔍",
    label: rawLabel,
    url: rawUrl
  });
  if (!clean) {
    status.textContent = T("se_invalid_url");
    return false;
  }
  const existingIdx = searchEnginesList.findIndex((e) => e.id === clean.id);
  if (existingIdx >= 0) {
    searchEnginesList[existingIdx] = clean;
  } else {
    searchEnginesList.push(clean);
  }
  if (seLabelInput) seLabelInput.value = "";
  seUrlInput.value = "";
  if (seIconInput) seIconInput.value = "🔍";
  renderSearchEnginesSettings();
  await storage.set({ pnSearchEngines: searchEnginesList });
  status.textContent = T("se_saved");
  return true;
}

async function handleResetSearchEngines() {
  searchEnginesList = DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));
  renderSearchEnginesSettings();
  await storage.set({ pnSearchEngines: searchEnginesList });
  status.textContent = T("se_saved");
  return searchEnginesList;
}

if (seAddBtn) {
  seAddBtn.addEventListener("click", () => {
    handleAddSearchEngine();
  });
}
if (seUrlInput) {
  seUrlInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddSearchEngine();
    }
  });
}
if (seResetBtn) {
  seResetBtn.addEventListener("click", () => {
    handleResetSearchEngines();
  });
}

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

function applyCrossPagePref(enabled) {
  const isOn = enabled !== false;
  if (crossPageToggle) {
    crossPageToggle.checked = isOn;
  }
}

function applyAutoTranslatePref(enabled) {
  const isOn = enabled !== false;
  if (autoTranslateToggle) {
    autoTranslateToggle.checked = isOn;
  }
}

const VALID_TARGET_LANGS = new Set(["tr", "en", "de", "fr", "es"]);
function applyTargetLangPref(lang) {
  const clean = typeof lang === "string" ? lang.trim().toLowerCase() : "tr";
  const safe = VALID_TARGET_LANGS.has(clean) ? clean : "tr";
  if (targetLangSelect) {
    targetLangSelect.value = safe;
  }
}

function speakDashboardPhrase(text, langHint = "en") {
  const clean = String(text || "").trim();
  if (!clean) return false;
  try {
    const synth = window.speechSynthesis;
    const Utterance =
      typeof SpeechSynthesisUtterance === "function"
        ? SpeechSynthesisUtterance
        : window.SpeechSynthesisUtterance;
    if (!synth || typeof synth.speak !== "function" || typeof Utterance !== "function") {
      return false;
    }
    const langMap = { en: "en-US", tr: "tr-TR", de: "de-DE", fr: "fr-FR", es: "es-ES" };
    const u = new Utterance(clean);
    u.lang = langMap[String(langHint || "").toLowerCase()] || "en-US";
    if (typeof synth.cancel === "function") synth.cancel();
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}

function applyReaderFiguresPref(showFigures) {
  readerShowFigures = showFigures !== false;
  if (paperBody) {
    paperBody.classList.toggle("hide-figures", !readerShowFigures);
    const bodyChildren = paperBody.children ? Array.from(paperBody.children) : [];
    for (const child of bodyChildren) {
      if (child && child.classList && child.classList.contains("paper-figure")) {
        child.hidden = !readerShowFigures;
      }
    }
  }
  if (studyPaper) {
    studyPaper.classList.toggle("hide-figures", !readerShowFigures);
  }
  if (togglePaperFiguresBtn) {
    togglePaperFiguresBtn.dataset.figuresMode = readerShowFigures ? "all" : "text-only";
    togglePaperFiguresBtn.setAttribute("aria-pressed", String(readerShowFigures));
    togglePaperFiguresBtn.textContent = T(
      readerShowFigures ? "figures_text_only" : "figures_show_all"
    );
  }
}

function syncPdfFrameUI() {
  if (pdfEmptyState) {
    pdfEmptyState.hidden = hasActivePdfPreview;
  }
  if (pdfViewer) {
    pdfViewer.hidden = !hasActivePdfPreview;
  }
}

if (pdfEmptyOpenBtn && fileUpload) {
  pdfEmptyOpenBtn.addEventListener("click", () => {
    fileUpload.click();
  });
}

function applyReaderMode(mode) {
  const safeMode = VALID_READER_MODES.has(mode) ? mode : "split";
  readerMode = safeMode;
  if (readerWorkspace) {
    readerWorkspace.classList.toggle("mode-split", safeMode === "split");
    readerWorkspace.classList.toggle("mode-focus", safeMode === "focus");
    readerWorkspace.classList.toggle("mode-notes", safeMode === "notes");
  }
  for (const btn of readerModeButtons) {
    const isCurrent = btn.dataset.readerMode === safeMode;
    btn.classList.toggle("active", isCurrent);
    btn.setAttribute("aria-pressed", String(isCurrent));
  }
  if (pdfFrameContainer) {
    pdfFrameContainer.hidden = safeMode !== "split";
  }
  if (safeMode === "split") {
    syncPdfFrameUI();
  }
  if (readerDocNotes) {
    readerDocNotes.hidden = safeMode !== "notes";
  }
  if (safeMode === "notes") {
    renderReaderDocNotes();
  }
}

async function initPreferences() {
  const data = await storage.get([
    "pnTheme",
    "pnLayout",
    "pnFontSize",
    "pnParaBtn",
    "pnCrossPageHighlight",
    "pnAutoTranslatePreview",
    "pnTargetLang",
    "pnReaderFigures",
    "pnReaderMode",
    "pnSearchEngines",
    "pnCategories"
  ]);
  applyTheme(data.pnTheme || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  applyLayout(data.pnLayout || "grid");
  applyReaderFontSize(data.pnFontSize || 16);
  applyParaBtnPref(data.pnParaBtn !== false);
  applyCrossPagePref(data.pnCrossPageHighlight !== false);
  applyAutoTranslatePref(data.pnAutoTranslatePreview !== false);
  applyTargetLangPref(data.pnTargetLang || "tr");
  applyReaderFiguresPref(data.pnReaderFigures !== false);
  applyReaderMode(data.pnReaderMode || "split");
  searchEnginesList = sanitizeSearchEnginesList(data.pnSearchEngines);
  renderSearchEnginesSettings();
  categoriesList = sanitizeCategoriesList(data.pnCategories);
  renderCategoryFilters();
  syncCategorySelects();
  renderCategoryManager();
}

if (togglePaperFiguresBtn) {
  togglePaperFiguresBtn.addEventListener("click", async () => {
    applyReaderFiguresPref(!readerShowFigures);
    await storage.set({ pnReaderFigures: readerShowFigures });
  });
}

readerModeButtons.forEach((btn) => {
  btn.addEventListener("click", async () => {
    const chosen = btn.dataset.readerMode || "split";
    applyReaderMode(chosen);
    await storage.set({ pnReaderMode: readerMode });
  });
});

if (paraBtnToggle) {
  paraBtnToggle.addEventListener("change", async () => {
    const enabled = Boolean(paraBtnToggle.checked);
    applyParaBtnPref(enabled);
    await storage.set({ pnParaBtn: enabled });
  });
}

if (crossPageToggle) {
  crossPageToggle.addEventListener("change", async () => {
    const enabled = Boolean(crossPageToggle.checked);
    applyCrossPagePref(enabled);
    await storage.set({ pnCrossPageHighlight: enabled });
  });
}

if (autoTranslateToggle) {
  autoTranslateToggle.addEventListener("change", async () => {
    const enabled = Boolean(autoTranslateToggle.checked);
    applyAutoTranslatePref(enabled);
    await storage.set({ pnAutoTranslatePreview: enabled });
  });
}

if (targetLangSelect) {
  targetLangSelect.addEventListener("change", async () => {
    const val = targetLangSelect.value || "tr";
    applyTargetLangPref(val);
    await storage.set({ pnTargetLang: targetLangSelect.value });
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
const CATEGORY_PLAIN_KEYS = {
  "Ders Notu": "cat.note",
  "Yorum": "cat.idea",
  "Önemli Tanım": "cat.important",
  "Kelime / İfade": "cat.concept",
  "Soru / Araştır": "cat.question"
};

function sanitizeCategoryItem(item) {
  if (!item || typeof item !== "object") return null;
  const id = String(item.id || "").trim().slice(0, 40);
  if (!id || id === "all" || id === "__vocab__") return null;
  const rawIcon = typeof item.icon === "string" ? item.icon.trim() : "";
  const icon = rawIcon ? rawIcon.slice(0, 4) : "🏷️";
  const label = typeof item.label === "string" ? item.label.trim().slice(0, 40) : "";
  const builtin = Boolean(item.builtin || Object.prototype.hasOwnProperty.call(CATEGORY_PLAIN_KEYS, id));
  return { id, icon, label, builtin };
}

function sanitizeCategoriesList(list) {
  if (!Array.isArray(list)) return DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const clean = sanitizeCategoryItem(item);
    if (!clean) continue;
    const key = clean.id.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
  }
  return out.length ? out : DEFAULT_CATEGORIES.map((c) => ({ ...c }));
}

function categoryPlainName(id) {
  const cleanId = id || "Ders Notu";
  const catObj = categoriesList.find((c) => c.id === cleanId);
  if (catObj && catObj.label) return catObj.label;
  if (CATEGORY_PLAIN_KEYS[cleanId] && typeof i18n !== "undefined" && typeof i18n.t === "function") {
    return i18n.t(CATEGORY_PLAIN_KEYS[cleanId]);
  }
  return cleanId;
}

function categoryLabel(c) {
  const cleanId = c || "Ders Notu";
  const catObj = categoriesList.find((item) => item.id === cleanId);
  if (catObj) {
    return `${catObj.icon} ${categoryPlainName(cleanId)}`;
  }
  return CATEGORY_KEYS[cleanId] ? T(CATEGORY_KEYS[cleanId]) : cleanId;
}

function populateCategorySelectEl(sel) {
  if (!sel) return;
  const prevVal = sel.value;
  sel.replaceChildren();
  for (const cat of categoriesList) {
    const opt = document.createElement("option");
    opt.value = cat.id;
    opt.textContent = `${cat.icon} ${categoryPlainName(cat.id)}`;
    sel.append(opt);
  }
  if (prevVal && !categoriesList.some((c) => c.id === prevVal)) {
    const legacyOpt = document.createElement("option");
    legacyOpt.value = prevVal;
    legacyOpt.textContent = categoryLabel(prevVal);
    sel.append(legacyOpt);
    sel.value = prevVal;
  } else if (prevVal && categoriesList.some((c) => c.id === prevVal)) {
    sel.value = prevVal;
  } else if (categoriesList[0]) {
    sel.value = categoriesList[0].id;
  }
}

function syncCategorySelects() {
  populateCategorySelectEl(createForm?.elements?.category);
  const tmplSel = template?.content?.querySelector?.('select[name="category"]');
  if (tmplSel) populateCategorySelectEl(tmplSel);
  for (const sel of document.querySelectorAll('.edit-form select[name="category"]')) {
    populateCategorySelectEl(sel);
  }
}

function renderCategoryFilters() {
  if (!categoryFiltersEl) return;
  if (
    activeCategory !== "all" &&
    activeCategory !== "__vocab__" &&
    !categoriesList.some((c) => c.id === activeCategory)
  ) {
    activeCategory = "all";
  }
  categoryFiltersEl.replaceChildren();

  const makeChip = (catValue, labelText) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter-chip" + (activeCategory === catValue ? " active" : "");
    btn.dataset.category = catValue;
    btn.textContent = labelText;
    btn.addEventListener("click", () => {
      activeCategory = catValue;
      for (const b of categoryFiltersEl.children) {
        b.classList.toggle("active", b.dataset.category === activeCategory);
      }
      if (activeView === "reader") {
        setActiveView("dashboard");
      } else {
        updateView();
      }
    });
    categoryFiltersEl.append(btn);
  };

  makeChip("all", T("all"));
  for (const cat of categoriesList) {
    makeChip(cat.id, `${cat.icon} ${categoryPlainName(cat.id)}`);
  }
  makeChip("__vocab__", T("cat_vocab"));
}

let draggedCategoryIdx = -1;

async function saveCategoriesList() {
  categoriesList = sanitizeCategoriesList(categoriesList);
  await storage.set({ pnCategories: categoriesList });
  renderCategoryFilters();
  syncCategorySelects();
  renderCategoryManager();
  await refreshAllStatsAndFilters();
}

async function moveCategory(fromIdx, delta) {
  const toIdx = fromIdx + delta;
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= categoriesList.length || toIdx >= categoriesList.length) {
    return;
  }
  const [moved] = categoriesList.splice(fromIdx, 1);
  categoriesList.splice(toIdx, 0, moved);
  await saveCategoriesList();
  status.textContent = T("cat_saved");
}

async function handleAddCategory() {
  if (!catNameInput) return;
  const rawName = catNameInput.value.trim().slice(0, 40);
  if (!rawName || rawName === "all" || rawName === "__vocab__") return;
  const rawIcon = catIconInput ? catIconInput.value.trim() : "";
  const icon = rawIcon ? rawIcon.slice(0, 4) : "🏷️";
  const lower = rawName.toLowerCase();
  if (
    categoriesList.some(
      (c) => c.id.toLowerCase() === lower || categoryPlainName(c.id).toLowerCase() === lower
    )
  ) {
    status.textContent = T("cat_exists");
    return;
  }
  categoriesList.push({ id: rawName, icon, label: rawName, builtin: false });
  catNameInput.value = "";
  await saveCategoriesList();
  status.textContent = T("cat_saved");
}

async function handleDeleteCategory(catId) {
  if (categoriesList.length <= 1) {
    status.textContent = T("cat_min_one");
    return;
  }
  const remaining = categoriesList.filter((c) => c.id !== catId);
  if (remaining.length === categoriesList.length || !remaining.length) return;
  const fallbackId = remaining[0].id;
  categoriesList = remaining;

  const entries = await getAllNotesEntries();
  const updates = {};
  for (const [k, note] of entries) {
    if ((note.category || "Ders Notu") === catId) {
      updates[k] = { ...note, category: fallbackId, updatedAt: Date.now() };
    }
  }
  if (Object.keys(updates).length > 0) {
    ignoreChangesUntil = Date.now() + 800;
    await storage.set(updates);
  }
  if (activeCategory === catId) {
    activeCategory = "all";
  }
  await storage.set({ pnCategories: categoriesList });
  renderCategoryFilters();
  syncCategorySelects();
  renderCategoryManager();
  await loadNotes();
  showToast(T("cat_deleted", { target: categoryLabel(fallbackId) }));
}

async function handleResetCategories() {
  categoriesList = DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  await saveCategoriesList();
  status.textContent = T("cat_saved");
}

function renderCategoryManager() {
  if (!catManagerListEl) return;
  catManagerListEl.replaceChildren();
  categoriesList.forEach((cat, idx) => {
    const row = document.createElement("div");
    row.className = "cat-manager-row";
    row.draggable = true;
    row.dataset.catIndex = String(idx);
    row.dataset.categoryId = cat.id;

    const grip = document.createElement("span");
    grip.className = "cat-drag-grip";
    grip.textContent = "⋮⋮";
    grip.setAttribute("aria-hidden", "true");

    const labelEl = document.createElement("span");
    labelEl.className = "cat-row-label";
    labelEl.textContent = `${cat.icon} ${categoryPlainName(cat.id)}`;

    const actions = document.createElement("div");
    actions.className = "cat-row-actions";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "cat-row-btn up";
    upBtn.textContent = "↑";
    upBtn.title = T("cat_move_up");
    upBtn.disabled = idx === 0;
    upBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      moveCategory(idx, -1);
    });

    const downBtn = document.createElement("button");
    downBtn.type = "button";
    downBtn.className = "cat-row-btn down";
    downBtn.textContent = "↓";
    downBtn.title = T("cat_move_down");
    downBtn.disabled = idx === categoriesList.length - 1;
    downBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      moveCategory(idx, 1);
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "cat-row-btn del";
    delBtn.textContent = "×";
    delBtn.title = T("cat_delete");
    delBtn.disabled = categoriesList.length <= 1;
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      handleDeleteCategory(cat.id);
    });

    row.addEventListener("dragstart", (e) => {
      draggedCategoryIdx = idx;
      row.classList.add("is-dragging");
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(idx));
      }
    });
    row.addEventListener("dragover", (e) => {
      e.preventDefault();
      row.classList.add("is-drag-over");
    });
    row.addEventListener("dragleave", () => {
      row.classList.remove("is-drag-over");
    });
    row.addEventListener("drop", (e) => {
      e.preventDefault();
      row.classList.remove("is-drag-over");
      const from = draggedCategoryIdx;
      draggedCategoryIdx = -1;
      if (from >= 0 && from !== idx) {
        moveCategory(from, idx - from);
      }
    });
    row.addEventListener("dragend", () => {
      draggedCategoryIdx = -1;
      row.classList.remove("is-dragging");
      for (const r of catManagerListEl.children) {
        r.classList.remove("is-drag-over");
      }
    });

    actions.append(upBtn, downBtn, delBtn);
    row.append(grip, labelEl, actions);
    catManagerListEl.append(row);
  });
}

if (manageCategoriesBtn && categoryManagerEl) {
  manageCategoriesBtn.addEventListener("click", () => {
    categoryManagerEl.hidden = !categoryManagerEl.hidden;
    manageCategoriesBtn.setAttribute("aria-expanded", String(!categoryManagerEl.hidden));
    if (!categoryManagerEl.hidden) {
      renderCategoryManager();
    }
  });
}
if (catAddBtn) {
  catAddBtn.addEventListener("click", () => {
    handleAddCategory();
  });
}
if (catNameInput) {
  catNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddCategory();
    }
  });
}
if (catResetBtn) {
  catResetBtn.addEventListener("click", () => {
    handleResetCategories();
  });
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
    const cleaned = [];
    const seen = new Set();
    for (const p of data.profiles) {
      if (!p || !p.id || !p.name) continue;
      const pid = String(p.id);
      if (seen.has(pid)) continue;
      seen.add(pid);
      cleaned.push({ id: pid, name: String(p.name) });
    }
    if (!seen.has("default")) {
      cleaned.unshift({ ...DEFAULT_PROFILES[0] });
    }
    profilesList = cleaned;
  } else {
    profilesList = DEFAULT_PROFILES.map((p) => ({ ...p }));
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

  if (renameProfileBtn) {
    renameProfileBtn.hidden = activeProfileId === "all";
  }
  if (deleteProfileBtn) {
    deleteProfileBtn.hidden = activeProfileId === "all" || activeProfileId === "default";
  }
}

profileSelect.addEventListener("change", async () => {
  activeProfileId = profileSelect.value;
  if (renameProfileBox) renameProfileBox.hidden = true;
  if (newProfileBox) newProfileBox.hidden = true;
  renderProfileSelect();
  await storage.set({ activeProfileId });
  await refreshAllStatsAndFilters();
});

addProfileBtn.addEventListener("click", () => {
  if (renameProfileBox) renameProfileBox.hidden = true;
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

async function handleRenameProfile() {
  if (!renameProfileInput || activeProfileId === "all") return false;
  const rawName = renameProfileInput.value.trim().slice(0, 50);
  if (!rawName) return false;
  const target = profilesList.find((p) => p.id === activeProfileId);
  if (!target) return false;
  target.name = rawName;
  await storage.set({ profiles: profilesList });
  renameProfileInput.value = "";
  if (renameProfileBox) renameProfileBox.hidden = true;
  renderProfileSelect();
  await loadNotes();
  showToast(T("profile_renamed"));
  return true;
}

async function handleDeleteProfile(targetId = activeProfileId) {
  if (!targetId || targetId === "all" || targetId === "default") {
    status.textContent = T("profile_cannot_delete_default");
    return false;
  }
  const target = profilesList.find((p) => p.id === targetId);
  if (!target) return false;

  const entries = await getAllNotesEntries();
  const affected = entries.filter(([, n]) => (n.profileId || "default") === targetId);
  const msg = T("profile_delete_confirm", {
    name: displayProfileName(target),
    n: affected.length
  });
  if (typeof confirm === "function" && !confirm(msg)) {
    return false;
  }

  const updates = {};
  for (const [k, n] of affected) {
    updates[k] = { ...n, profileId: "default", updatedAt: Date.now() };
  }
  if (Object.keys(updates).length > 0) {
    ignoreChangesUntil = Date.now() + 800;
    await storage.set(updates);
  }
  profilesList = profilesList.filter((p) => p.id !== targetId);
  if (activeProfileId === targetId) {
    activeProfileId = "default";
  }
  await storage.set({ profiles: profilesList, activeProfileId });
  if (renameProfileBox) renameProfileBox.hidden = true;
  renderProfileSelect();
  await loadNotes();
  showToast(T("profile_deleted"));
  return true;
}

saveProfileBtn.addEventListener("click", handleCreateProfile);
newProfileInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    handleCreateProfile();
  }
});

if (renameProfileBtn && renameProfileBox && renameProfileInput) {
  renameProfileBtn.addEventListener("click", () => {
    if (activeProfileId === "all") return;
    if (newProfileBox) newProfileBox.hidden = true;
    renameProfileBox.hidden = !renameProfileBox.hidden;
    if (!renameProfileBox.hidden) {
      const cur = profilesList.find((p) => p.id === activeProfileId);
      renameProfileInput.value = cur ? displayProfileName(cur) : "";
      renameProfileInput.focus();
      renameProfileInput.select?.();
    }
  });
}
if (saveRenameProfileBtn) {
  saveRenameProfileBtn.addEventListener("click", () => {
    handleRenameProfile();
  });
}
if (renameProfileInput) {
  renameProfileInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleRenameProfile();
    } else if (e.key === "Escape") {
      renameProfileBox.hidden = true;
    }
  });
}
if (deleteProfileBtn) {
  deleteProfileBtn.addEventListener("click", () => {
    handleDeleteProfile(activeProfileId);
  });
}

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
    if (activeView === "reader") {
      setActiveView("dashboard");
    } else {
      updateView();
    }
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
      if (activeView === "reader") {
        setActiveView("dashboard");
      } else {
        updateView();
      }
    });
    sourceFiltersEl.append(btn);
  }
}

function normalizeSearchText(str) {
  return String(str || "")
    .replace(/\u0130/g, "i")
    .replace(/I/g, "i")
    .replace(/\u0131/g, "i")
    .toLocaleLowerCase("tr");
}

function updateView() {
  const isReview = activeView === "review";
  reviewBanner.hidden = !isReview;
  for (const el of document.querySelectorAll(".stats-grid, #toggle-new-note, .layout-switcher, #sort-select")) el.hidden = isReview;
  if (isReview) document.querySelector("#new-note-panel").hidden = true;
  for (const el of list.querySelectorAll(".card-footer")) el.hidden = isReview;

  const query = normalizeSearchText(search.value.trim());
  let visible = 0;
  let reviewTotal = 0;
  let reviewDone = 0;
  let reviewUnknown = 0;

  for (const card of list.children) {
    const matchesProfile =
      activeProfileId === "all" || card.dataset.profileId === activeProfileId;
    const matchesQuery = !query || card.dataset.search.includes(query);
    const matchesCategory =
      activeCategory === "all" ||
      (activeCategory === "__vocab__"
        ? card.dataset.isVocab === "true"
        : card.dataset.category === activeCategory);
    const matchesColor = activeColor === "all" || card.dataset.color === activeColor;
    const matchesSource = activeSource === "all" || card.dataset.sourceLabel === activeSource;

    const baseMatch =
      matchesProfile && matchesQuery && matchesCategory && matchesColor && matchesSource;
    if (baseMatch) {
      reviewTotal++;
      if (reviewedThisSession.has(card.id)) reviewDone++;
      if (card.dataset.reviewLast === "unknown") reviewUnknown++;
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

  renderReviewProgress(isReview, reviewDone, reviewTotal, reviewUnknown);
  renderActiveFiltersBar();
  renderEmptyState(list.children.length, visible);

  if (!list.children.length) {
    status.textContent = T("empty_none");
  } else {
    status.textContent = visible
      ? T(visible === 1 ? "showing_one" : "showing_many", { n: visible })
      : T("no_match");
  }
}

function renderActiveFiltersBar() {
  if (!activeFiltersBar) return;
  activeFiltersBar.replaceChildren();
  const chips = [];

  const q = search.value.trim();
  if (q) {
    chips.push({
      label: `🔍 "${q}" ×`,
      onRemove: () => {
        search.value = "";
        updateView();
      }
    });
  }
  if (activeCategory !== "all") {
    const catText =
      activeCategory === "__vocab__" ? T("cat_vocab") : categoryLabel(activeCategory);
    chips.push({
      label: `${catText} ×`,
      onRemove: () => {
        activeCategory = "all";
        renderCategoryFilters();
        updateView();
      }
    });
  }
  if (activeColor !== "all") {
    chips.push({
      label: `${T("c_" + activeColor)} ×`,
      onRemove: () => {
        activeColor = "all";
        colorButtons.forEach((b) => b.classList.toggle("active", b.dataset.color === "all"));
        updateView();
      }
    });
  }
  if (activeSource !== "all") {
    chips.push({
      label: `📄 ${activeSource} ×`,
      onRemove: () => {
        activeSource = "all";
        renderSourceFilters(allNotesCache);
        updateView();
      }
    });
  }

  activeFiltersBar.hidden = chips.length === 0;
  if (!chips.length) return;

  for (const ch of chips) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "active-filter-pill";
    btn.textContent = ch.label;
    btn.addEventListener("click", ch.onRemove);
    activeFiltersBar.append(btn);
  }

  const clearBtn = document.createElement("button");
  clearBtn.type = "button";
  clearBtn.className = "active-filter-clear";
  clearBtn.textContent = T("filters_clear_all");
  clearBtn.addEventListener("click", clearAllFilters);
  activeFiltersBar.append(clearBtn);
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

function renderReviewProgress(isReview, done, total, unknownCount = null) {
  ensureUiBits();
  const box = document.querySelector("#review-progress");
  box.hidden = !isReview;
  box.querySelector(".rp-reset").textContent = T("rp_reset");
  if (!isReview) return;
  const unknown =
    typeof unknownCount === "number"
      ? unknownCount
      : [...list.children].filter((c) => c.dataset.reviewLast === "unknown").length;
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
  renderCategoryFilters();
  colorButtons.forEach((b) => b.classList.toggle("active", b.dataset.color === "all"));
  renderSourceFilters(allNotesCache);
  updateView();
}

function addCard(key, note) {  const card = template.content.firstElementChild.cloneNode(true);
  const categoryBadge = card.querySelector(".category-badge");
  const colorPill = card.querySelector(".color-pill");
  const vocabBadge = card.querySelector(".vocab-badge");
  const profileBadge = card.querySelector(".profile-badge");
  const pageBadge = card.querySelector(".page-badge");
  const dateLabel = card.querySelector(".date-label");
  const scholarLink = card.querySelector(".scholar-link");
  const sourceLink = card.querySelector(".source");
  const phraseText = card.querySelector(".phrase-text");
  const speakBtn = card.querySelector(".speak-btn");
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
    card.dataset.isVocab = note.isVocab ? "true" : "false";
    card.classList.toggle("reviewed", reviewedThisSession.has(card.id));
    card.dataset.color = color;
    card.dataset.category = category;
    card.dataset.profileId = profileId;
    card.dataset.sourceLabel = sourceLabel;
    card.dataset.search = normalizeSearchText(
      [
        note.title,
        note.phrase,
        note.meaning,
        note.example,
        category,
        sourceLabel,
        linksSearchText
      ].join(" ")
    );

    categoryBadge.textContent = categoryLabel(category);
    colorPill.textContent = T("c_" + color);
    colorPill.style.backgroundColor = colorInfo.bg;
    colorPill.style.color = colorInfo.text;

    if (vocabBadge) {
      if (note.isVocab) {
        const sL = typeof note.sourceLang === "string" && note.sourceLang ? note.sourceLang.toUpperCase() : "";
        const tL = typeof note.targetLang === "string" && note.targetLang ? note.targetLang.toUpperCase() : "";
        vocabBadge.textContent = sL && tL ? `✦ ${sL} → ${tL}` : T("vocab_badge");
        vocabBadge.hidden = false;
      } else {
        vocabBadge.hidden = true;
      }
    }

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
    if (speakBtn) {
      const canSpeak = Boolean(note.isVocab || category === "Kelime / İfade");
      speakBtn.hidden = !canSpeak;
    }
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

    populateCategorySelectEl(editForm.elements.category);
    if (
      category &&
      editForm.elements.category &&
      !categoriesList.some((c) => c.id === category) &&
      typeof document.createElement === "function"
    ) {
      const legacyOpt = document.createElement("option");
      legacyOpt.value = category;
      legacyOpt.textContent = categoryLabel(category);
      editForm.elements.category.append(legacyOpt);
    }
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

  if (speakBtn) {
    speakBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      speakDashboardPhrase(note.phrase, note.sourceLang || "en");
    });
  }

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
  updatePaperSummaryBadges();
  renderReaderDocNotes();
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
  updatePaperSummaryBadges();
  renderReaderDocNotes();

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
    updatePaperSummaryBadges();
    renderReaderDocNotes();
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

window.addEventListener("phrase-notes:render-pdf-highlights", () => {
  getAllNotesEntries()
    .then(() => {
      updatePaperSummaryBadges();
      renderReaderDocNotes();
    })
    .catch(() => {});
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
      if (item.isVocab === true) {
        toSave[key].isVocab = true;
      }
      if (typeof item.sourceLang === "string" && /^[a-z]{2}$/i.test(item.sourceLang.trim())) {
        toSave[key].sourceLang = item.sourceLang.trim().toLowerCase();
      }
      if (typeof item.targetLang === "string" && /^[a-z]{2}$/i.test(item.targetLang.trim())) {
        toSave[key].targetLang = item.targetLang.trim().toLowerCase();
      }
      if (Array.isArray(item.alternatives)) {
        const cleanAlts = item.alternatives
          .filter((a) => typeof a === "string" && a.trim())
          .map((a) => a.trim().slice(0, 80))
          .slice(0, 5);
        if (cleanAlts.length) toSave[key].alternatives = cleanAlts;
      }
      if (typeof item.pos === "string" && item.pos.trim()) {
        toSave[key].pos = item.pos.trim().slice(0, 24);
      }
      if (typeof item.title === "string" && item.title.trim()) {
        toSave[key].title = item.title.trim().slice(0, 80);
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
// PDF.JS & STUDY READER (STRUCTURED PARSER, FIGURES, TOC, MODES)
// =========================================================
const PAGE_HEADER_RE = new RegExp("^---\\s*(?:Page|Say" + "fa)\\s+(\\d+)[^-]*\\s*---$", "i");
const CAPTION_LINE_RE = /^(?:\[CAPTION\]\s*)?((?:Figure|Fig\.|Table|Tab\.|\u015eekil|Sekil|Tablo|Grafik|Diyagram|\u015eema|Chart|Diagram)\s*\d+[\s:.\-\u2013\u2014].*)$/i;
const KNOWN_SECTION_RE = /^(?:(?:\d+(?:\.\d+){0,3}|[IVXLC]+\.?)\s+)?(?:ABSTRACT|\u00d6ZET|G\u0130R\u0130\u015e|GIRIS|INTRODUCTION|BACKGROUND|RELATED\s+WORK|LITERATURE\s+REVIEW|L\u0130TERAT\u00dcR|METHOD|METHODS|METHODOLOGY|Y\u00d6NTEM|MATERYAL\s+VE\s+Y\u00d6NTEM|EXPERIMENTS|RESULTS|BULGULAR|DISCUSSION|TARTI\u015eMA|CONCLUSION|CONCLUSIONS|SONU\u00c7|SONU\u00c7LAR|REFERENCES|KAYNAK\u00c7A|KAYNAKLAR|BIBLIOGRAPHY|APPENDIX|EKLER|ACKNOWLEDGMENTS|ACKNOWLEDGEMENTS|TE\u015eEKK\u00dcR)\b[:.]?$/i;
const MULTI_NUM_HEADING_RE = /^\d+(?:\.\d+)+\.?\s+[A-Z\u00c7\u011e\u0130\u00d6\u015e\u00dca-z\u00e7\u011f\u0131\u00f6\u015f\u00fc][^\n]{1,95}$/;
const SINGLE_NUM_HEADING_RE = /^\d{1,2}\.\s+[A-Z\u00c7\u011e\u0130\u00d6\u015e\u00dc][^\n.!?]{1,60}$/;
const UL_LINE_RE = /^\s*(?:[\u2022\u25e6\u25aa\u25ab\u25b8\u25b9\u25ba\u25bb\u29bf\u29be\u2219\u00b7*]|[-\u2013\u2014](?=\s+\S))\s+(.+)$/;
const OL_LINE_RE = /^\s*(?:\(\d{1,3}\)|\d{1,3}\)|[a-zA-Z]\)|(?:\d{1,3}|[ivxlcIVXLC]{1,4})\.(?=\s+\S))\s+(.+)$/;
const HYPHEN_END_RE = /[a-zA-Z\u00e7\u011f\u0131\u00f6\u015f\u00fc\u00c7\u011e\u0130\u00d6\u015e\u00dc]{2,}-$/;
const LOWER_START_RE = /^[a-z\u00e7\u011f\u0131\u00f6\u015f\u00fc]/;
const PAGE_NOISE_RE = /^(?:(?:page|sayfa|p\.|s\.)\s*)?\d{1,4}(?:\s*\/\s*\d{1,4})?$|^-\s*\d{1,4}\s*-$|^\u2014\s*\d{1,4}\s*\u2014$/i;

function setPdfPageAttr(el, pageNum) {
  if (!el) return;
  const p = String(Number(pageNum) || 1);
  if (el.dataset) el.dataset.pdfPage = p;
  if (typeof el.setAttribute === "function") el.setAttribute("data-pdf-page", p);
}

function matchesSingleToken(el, token) {
  if (!el || !token) return false;
  let rem = token.trim();
  if (!rem) return false;
  if (rem === "*") return true;

  const attrMatches = [...rem.matchAll(/\[([\w-]+)(?:=["']?([^\]"']*)["']?)?\]/g)];
  rem = rem.replace(/\[[\w-]+(?:=["']?[^\]"']*["']?)?\]/g, "");
  for (const m of attrMatches) {
    const attrName = m[1];
    const expected = m[2];
    let actual = typeof el.getAttribute === "function" ? el.getAttribute(attrName) : null;
    if (actual === null && attrName.startsWith("data-") && el.dataset) {
      const camel = attrName.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (el.dataset[camel] !== undefined) actual = String(el.dataset[camel]);
    }
    if (actual === null && attrName === "hidden") {
      actual = el.hidden ? "true" : null;
    }
    if (actual === null) return false;
    if (expected !== undefined && String(actual) !== expected) return false;
  }

  const idMatch = rem.match(/#([\w-]+)/);
  if (idMatch) {
    if (el.id !== idMatch[1]) return false;
    rem = rem.replace(/#[\w-]+/g, "");
  }

  const classMatches = [...rem.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
  rem = rem.replace(/\.[\w-]+/g, "");
  for (const cls of classMatches) {
    const hasCls =
      (el.classList && typeof el.classList.contains === "function" && el.classList.contains(cls)) ||
      String(el.className || "").split(/\s+/).includes(cls);
    if (!hasCls) return false;
  }

  const tag = rem.trim();
  if (tag) {
    if (String(el.tagName || "").toLowerCase() !== tag.toLowerCase()) return false;
  }
  return true;
}

function matchesSelectorOnMock(el, selector) {
  if (!el || !selector) return false;
  const groups = String(selector)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const grp of groups) {
    const parts = grp.split(/\s+/).filter(Boolean);
    if (!parts.length) continue;
    if (!matchesSingleToken(el, parts[parts.length - 1])) continue;
    if (parts.length === 1) return true;
    let cur = el.parentElement;
    let idx = parts.length - 2;
    while (cur && idx >= 0) {
      if (matchesSingleToken(cur, parts[idx])) idx--;
      cur = cur.parentElement && cur.parentElement !== cur ? cur.parentElement : null;
    }
    if (idx < 0) return true;
  }
  return false;
}

function wireMockTreeQueries(rootEl) {
  if (!rootEl || !rootEl.__isMock) return;
  const linkParents = (parent) => {
    if (!parent || !Array.isArray(parent.children)) return;
    for (const child of parent.children) {
      if (!child || typeof child !== "object") continue;
      child.parentElement = parent;
      child.parentNode = parent;
      child.closest = (sel) => {
        let cur = child;
        const seen = new Set();
        while (cur && !seen.has(cur)) {
          seen.add(cur);
          if (matchesSelectorOnMock(cur, sel)) return cur;
          cur = cur.parentElement && cur.parentElement !== cur ? cur.parentElement : null;
        }
        return null;
      };
      child.querySelectorAll = (sel) => {
        const out = [];
        const walk = (node) => {
          if (!node || !Array.isArray(node.children)) return;
          for (const c of node.children) {
            if (matchesSelectorOnMock(c, sel)) out.push(c);
            walk(c);
          }
        };
        walk(child);
        return out;
      };
      child.querySelector = (sel) => child.querySelectorAll(sel)[0] || null;
      linkParents(child);
    }
  };
  linkParents(rootEl);
  rootEl.querySelectorAll = (sel) => {
    const out = [];
    const walk = (node) => {
      if (!node || !Array.isArray(node.children)) return;
      for (const c of node.children) {
        if (matchesSelectorOnMock(c, sel)) out.push(c);
        walk(c);
      }
    };
    walk(rootEl);
    return out;
  };
  rootEl.querySelector = (sel) => rootEl.querySelectorAll(sel)[0] || null;
}

function joinLinesWithHyphenFix(prevText, nextText) {
  const a = String(prevText || "").trimEnd();
  const b = String(nextText || "").trimStart();
  if (!a) return b;
  if (!b) return a;
  if (HYPHEN_END_RE.test(a) && LOWER_START_RE.test(b)) {
    return a.slice(0, -1) + b;
  }
  return a + " " + b;
}

function isNextNonEmptyLineOrderedItem(rawLines, startIdx) {
  for (let j = startIdx + 1; j < rawLines.length; j++) {
    const t = rawLines[j].trim();
    if (!t) continue;
    return /^\s*(?:2\.|2\)|\(2\)|b\)|ii\.)\s+\S/i.test(t);
  }
  return false;
}

function parseStudyTextBlocks(rawText) {
  const rawLines = String(rawText || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let currentPage = 1;
  let currentBlock = null;
  let blankLinesSinceLast = 0;

  const flushBlock = () => {
    if (currentBlock) {
      blocks.push(currentBlock);
      currentBlock = null;
    }
  };

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const trimmed = rawLine.trim();
    if (!trimmed) {
      blankLinesSinceLast++;
      flushBlock();
      continue;
    }

    const pageHeaderMatch = PAGE_HEADER_RE.exec(trimmed);
    if (pageHeaderMatch) {
      flushBlock();
      currentPage = Number(pageHeaderMatch[1]) || currentPage;
      blocks.push({ type: "page-divider", page: currentPage, number: currentPage, topY: 0 });
      blankLinesSinceLast = 0;
      continue;
    }

    const mdHeadingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (mdHeadingMatch) {
      flushBlock();
      const hashes = mdHeadingMatch[1].length;
      const level = hashes === 1 ? "h1" : hashes === 2 ? "h2" : "h3";
      blocks.push({ type: level, text: mdHeadingMatch[2].trim(), page: currentPage });
      blankLinesSinceLast = 0;
      continue;
    }

    const inlineFigMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (inlineFigMatch) {
      flushBlock();
      blocks.push({
        type: "figure",
        caption: inlineFigMatch[1].trim(),
        dataUrl: inlineFigMatch[2].trim(),
        page: currentPage
      });
      blankLinesSinceLast = 0;
      continue;
    }

    const captionMatch = CAPTION_LINE_RE.exec(trimmed);
    if (captionMatch) {
      flushBlock();
      blocks.push({ type: "caption", text: captionMatch[1].trim(), page: currentPage });
      blankLinesSinceLast = 0;
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s+(.+)$/);
    if (quoteMatch) {
      if (currentBlock && currentBlock.type === "quote" && currentBlock.page === currentPage) {
        currentBlock.text = joinLinesWithHyphenFix(currentBlock.text, quoteMatch[1].trim());
      } else {
        flushBlock();
        currentBlock = { type: "quote", text: quoteMatch[1].trim(), page: currentPage };
      }
      blankLinesSinceLast = 0;
      continue;
    }

    const isKnownSection = KNOWN_SECTION_RE.test(trimmed);
    const isMultiNumHeading = MULTI_NUM_HEADING_RE.test(trimmed);
    const isStandaloneSingleNumHeading =
      SINGLE_NUM_HEADING_RE.test(trimmed) &&
      (!currentBlock || currentBlock.type !== "ol") &&
      !(blocks.length && blocks[blocks.length - 1].type === "ol" && blankLinesSinceLast <= 1) &&
      !isNextNonEmptyLineOrderedItem(rawLines, i);

    if (isKnownSection || isMultiNumHeading || isStandaloneSingleNumHeading) {
      flushBlock();
      const level = isKnownSection && !/^\d+\.\d+/.test(trimmed) ? "h2" : "h3";
      blocks.push({ type: level, text: trimmed, page: currentPage });
      blankLinesSinceLast = 0;
      continue;
    }

    const ulMatch = UL_LINE_RE.exec(trimmed);
    if (ulMatch) {
      const itemText = ulMatch[1].trim();
      if (currentBlock && currentBlock.type === "ul" && currentBlock.page === currentPage) {
        currentBlock.items.push(itemText);
      } else if (
        !currentBlock &&
        blankLinesSinceLast <= 1 &&
        blocks.length &&
        blocks[blocks.length - 1].type === "ul" &&
        blocks[blocks.length - 1].page === currentPage
      ) {
        currentBlock = blocks.pop();
        currentBlock.items.push(itemText);
      } else {
        flushBlock();
        currentBlock = { type: "ul", items: [itemText], page: currentPage };
      }
      blankLinesSinceLast = 0;
      continue;
    }

    const olMatch = OL_LINE_RE.exec(trimmed);
    if (olMatch) {
      const itemText = olMatch[1].trim();
      if (currentBlock && currentBlock.type === "ol" && currentBlock.page === currentPage) {
        currentBlock.items.push(itemText);
      } else if (
        !currentBlock &&
        blankLinesSinceLast <= 1 &&
        blocks.length &&
        blocks[blocks.length - 1].type === "ol" &&
        blocks[blocks.length - 1].page === currentPage
      ) {
        currentBlock = blocks.pop();
        currentBlock.items.push(itemText);
      } else {
        flushBlock();
        currentBlock = { type: "ol", items: [itemText], page: currentPage };
      }
      blankLinesSinceLast = 0;
      continue;
    }

    if (currentBlock && (currentBlock.type === "ul" || currentBlock.type === "ol") && currentBlock.page === currentPage) {
      const lastIdx = currentBlock.items.length - 1;
      currentBlock.items[lastIdx] = joinLinesWithHyphenFix(currentBlock.items[lastIdx], trimmed);
      blankLinesSinceLast = 0;
      continue;
    }

    if (currentBlock && currentBlock.type === "p" && currentBlock.page === currentPage) {
      currentBlock.text = joinLinesWithHyphenFix(currentBlock.text, trimmed);
    } else {
      flushBlock();
      currentBlock = { type: "p", text: trimmed, page: currentPage };
    }
    blankLinesSinceLast = 0;
  }

  flushBlock();
  return blocks;
}

function openPaperFigureModal(src, captionText = "") {
  if (!paperFigureModal || !paperFigureModalImg) return;
  paperFigureModalImg.src = src || "";
  paperFigureModalImg.alt = captionText || "";
  if (paperFigureModalCaption) {
    paperFigureModalCaption.textContent = captionText || "";
    paperFigureModalCaption.hidden = !captionText;
  }
  paperFigureModal.hidden = false;
}

function closePaperFigureModal() {
  if (!paperFigureModal) return;
  paperFigureModal.hidden = true;
}

if (paperFigureModalClose) {
  paperFigureModalClose.addEventListener("click", closePaperFigureModal);
}
if (paperFigureModalBackdrop) {
  paperFigureModalBackdrop.addEventListener("click", closePaperFigureModal);
}

function syncPdfPreviewPage(pageNum) {
  const n = Number(pageNum);
  if (!Number.isFinite(n) || n < 1 || !pdfViewer) return;
  const currentSrc = String(pdfViewer.src || "").trim();
  if (!currentSrc) return;
  const base = currentSrc.split("#")[0];
  pdfViewer.src = `${base}#page=${n}`;
}

function buildPaperFigureElement(fig, pageNum, figSeqIndex) {
  const figureId = String(fig.id || `fig-p${pageNum}-${figSeqIndex}`);
  const figureEl = document.createElement("figure");
  figureEl.className = "paper-figure" + (fig.isPageSnapshot ? " paper-page-snapshot" : "");
  figureEl.id = figureId;
  figureEl.dataset.figureId = figureId;
  if (fig.topY !== undefined) {
    figureEl.dataset.topY = String(Math.round(Number(fig.topY) || 0));
  }
  setPdfPageAttr(figureEl, pageNum);

  const captionLabel =
    (fig.caption && String(fig.caption).trim()) ||
    (fig.isPageSnapshot
      ? T("page_visual_caption", { n: pageNum })
      : T("figure_label", { page: pageNum, index: figSeqIndex }));

  const img = document.createElement("img");
  img.className = "paper-figure-img";
  img.src = fig.dataUrl || fig.src || MOCK_TRANSPARENT_GIF;
  img.alt = captionLabel;
  img.loading = "lazy";
  img.setAttribute("loading", "lazy");
  img.title = T("figure_zoom_hint");
  setPdfPageAttr(img, pageNum);
  img.addEventListener("click", () => {
    openPaperFigureModal(img.src, captionLabel);
  });

  const footer = document.createElement("figcaption");
  footer.className = "paper-figure-footer";
  setPdfPageAttr(footer, pageNum);

  const capSpan = document.createElement("span");
  capSpan.className = "paper-figure-caption";
  capSpan.textContent = "🖼️ " + captionLabel;

  const actions = document.createElement("div");
  actions.className = "paper-figure-actions";

  const zoomBtn = document.createElement("button");
  zoomBtn.type = "button";
  zoomBtn.className = "btn ghost btn-small paper-figure-zoom-btn";
  zoomBtn.textContent = T("figure_zoom");
  setPdfPageAttr(zoomBtn, pageNum);
  zoomBtn.addEventListener("click", () => {
    openPaperFigureModal(img.src, captionLabel);
  });

  const noteBtn = document.createElement("button");
  noteBtn.type = "button";
  noteBtn.className = "btn ghost btn-small paper-figure-note-btn";
  noteBtn.textContent = T("figure_add_note");
  setPdfPageAttr(noteBtn, pageNum);
  noteBtn.addEventListener("click", () => {
    const rect = figureEl.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("phrase-notes:open-figure-note", {
        detail: {
          phrase: `[${captionLabel}]`,
          pdfPage: pageNum,
          rect,
          targetEl: figureEl
        }
      })
    );
  });

  actions.append(zoomBtn, noteBtn);
  footer.append(capSpan, actions);
  figureEl.append(img, footer);

  if (!readerShowFigures) {
    figureEl.hidden = true;
  }
  return figureEl;
}

async function renderFullPageSnapshotDataUrl(pageNum) {
  const n = Number(pageNum) || 1;
  if (pageSnapshotCache.has(n)) return pageSnapshotCache.get(n);

  if (!currentPdfDocument && typeof window.pdfjsLib !== "undefined") {
    const srcUrl = currentPdfBlobUrl || (hasActivePdfPreview ? pdfViewer?.src : "");
    if (srcUrl) {
      try {
        currentPdfDocument = await window.pdfjsLib.getDocument(srcUrl).promise;
      } catch {
        currentPdfDocument = null;
      }
    }
  }

  if (currentPdfDocument && typeof currentPdfDocument.getPage === "function") {
    try {
      const page = await currentPdfDocument.getPage(n);
      const vp1 = typeof page.getViewport === "function" ? page.getViewport({ scale: 1 }) : { width: 600, height: 842 };
      const scale = Math.min(1.6, 1280 / Math.max(vp1.width || 600, 1));
      const viewport = typeof page.getViewport === "function" ? page.getViewport({ scale }) : { width: 600 * scale, height: 842 * scale };
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(viewport.width || 600));
      canvas.height = Math.max(1, Math.round(viewport.height || 842));
      const ctx2d = typeof canvas.getContext === "function" ? canvas.getContext("2d") : null;
      if (ctx2d) {
        ctx2d.fillStyle = "#ffffff";
        if (typeof ctx2d.fillRect === "function") {
          ctx2d.fillRect(0, 0, canvas.width, canvas.height);
        }
        if (typeof page.render === "function") {
          await page.render({ canvasContext: ctx2d, viewport }).promise;
        }
      }
      const dataUrl =
        typeof canvas.toDataURL === "function"
          ? canvas.toDataURL("image/png")
          : MOCK_TRANSPARENT_GIF;
      if (dataUrl && dataUrl.startsWith("data:image/")) {
        pageSnapshotCache.set(n, dataUrl);
        return dataUrl;
      }
    } catch {
      // Fallback below
    }
  }
  return MOCK_TRANSPARENT_GIF;
}

function renderStudyPaper(title, text, extra = null) {
  paperTitle.textContent = title || T("paper_default");
  paperBody.replaceChildren();

  const resolvedExtra =
    extra ||
    (lastExtractedPdfStructure && lastExtractedPdfStructure.text === text
      ? lastExtractedPdfStructure
      : null);

  const parsedBlocks = parseStudyTextBlocks(text || "");

  const extraPagesMap = new Map();
  if (resolvedExtra && Array.isArray(resolvedExtra.pages)) {
    for (const pg of resolvedExtra.pages) {
      if (pg && pg.page) {
        extraPagesMap.set(Number(pg.page), Array.isArray(pg.blocks) ? [...pg.blocks] : []);
      }
    }
  }

  const pageBuckets = new Map();
  const pageOrder = [];
  const ensureBucket = (pNum) => {
    const n = Number(pNum) || 1;
    if (!pageBuckets.has(n)) {
      pageBuckets.set(n, { divider: null, items: [], textCounter: 0 });
      pageOrder.push(n);
    }
    return pageBuckets.get(n);
  };

  for (const blk of parsedBlocks) {
    const pNum = Number(blk.page) || 1;
    const bucket = ensureBucket(pNum);
    if (blk.type === "page-divider") {
      bucket.divider = blk;
      continue;
    }
    const pageExtraBlocks = extraPagesMap.get(pNum);
    let assignedTopY = blk.topY;
    if (!Number.isFinite(Number(assignedTopY)) && pageExtraBlocks && pageExtraBlocks.length) {
      const matched = pageExtraBlocks.shift();
      if (matched && Number.isFinite(Number(matched.topY))) {
        assignedTopY = Number(matched.topY);
      }
    }
    if (!Number.isFinite(Number(assignedTopY))) {
      assignedTopY = (bucket.textCounter + 1) * 100;
    }
    bucket.textCounter++;
    bucket.items.push({ ...blk, topY: Number(assignedTopY), seq: bucket.items.length });
  }

  const extraFigures = Array.isArray(resolvedExtra?.figures) ? resolvedExtra.figures : [];
  for (let fIdx = 0; fIdx < extraFigures.length; fIdx++) {
    const fig = extraFigures[fIdx];
    if (!fig || typeof fig !== "object") continue;
    const pNum = Number(fig.page || fig.pageNum || fig.pdfPage || 1) || 1;
    const bucket = ensureBucket(pNum);
    let topY = fig.topY;
    if (!Number.isFinite(Number(topY))) {
      if (Number.isFinite(Number(fig.y))) {
        const pageH = Number(fig.pageHeight) || 842;
        topY = Math.max(0, pageH - Number(fig.y));
      } else {
        topY = (bucket.textCounter + 1) * 100 + fIdx;
      }
    }
    bucket.items.push({
      type: "figure",
      page: pNum,
      topY: Number(topY),
      seq: 1000 + fIdx,
      figureData: fig
    });
  }

  let headingSeq = 0;
  let figureSeq = 0;
  let detectedPageCount = 0;

  for (const pNum of pageOrder) {
    const bucket = pageBuckets.get(pNum);
    if (!bucket) continue;
    detectedPageCount = Math.max(detectedPageCount, pNum);

    if (bucket.divider) {
      const div = document.createElement("div");
      div.className = "paper-page-divider";
      div.id = `paper-page-${pNum}`;
      setPdfPageAttr(div, pNum);

      const labelSpan = document.createElement("span");
      labelSpan.className = "paper-page-label";
      labelSpan.textContent = "📄 " + T("page", { n: pNum });

      const snapBtn = document.createElement("button");
      snapBtn.type = "button";
      snapBtn.className = "btn ghost btn-small paper-page-snapshot-btn";
      snapBtn.textContent = T("show_page_visual");
      snapBtn.hidden = !hasActivePdfPreview && !currentPdfDocument;
      setPdfPageAttr(snapBtn, pNum);

      let snapshotFigEl = null;
      snapBtn.addEventListener("click", async () => {
        if (snapshotFigEl && snapshotFigEl.parentElement === paperBody) {
          const nextHidden = !snapshotFigEl.hidden;
          snapshotFigEl.hidden = nextHidden;
          snapBtn.textContent = T(nextHidden ? "show_page_visual" : "hide_page_visual");
          return;
        }
        const dataUrl = await renderFullPageSnapshotDataUrl(pNum);
        snapshotFigEl = buildPaperFigureElement(
          {
            id: `page-snapshot-${pNum}`,
            page: pNum,
            dataUrl,
            isPageSnapshot: true,
            caption: T("page_visual_caption", { n: pNum })
          },
          pNum,
          pNum
        );
        snapshotFigEl.hidden = false;
        if (Array.isArray(paperBody.children)) {
          const divIdx = paperBody.children.indexOf(div);
          if (divIdx !== -1) {
            paperBody.children.splice(divIdx + 1, 0, snapshotFigEl);
            if (Array.isArray(paperBody.childNodes)) {
              paperBody.childNodes.splice(divIdx + 1, 0, snapshotFigEl);
            }
            snapshotFigEl.parentElement = paperBody;
            snapshotFigEl.parentNode = paperBody;
          } else {
            paperBody.append(snapshotFigEl);
          }
        } else {
          div.insertAdjacentElement("afterend", snapshotFigEl);
        }
        wireMockTreeQueries(paperBody);
        snapBtn.textContent = T("hide_page_visual");
      });

      div.append(labelSpan, snapBtn);
      paperBody.append(div);
    }

    const sortedItems = [...bucket.items].sort((a, b) => {
      const dy = (Number(a.topY) || 0) - (Number(b.topY) || 0);
      return dy !== 0 ? dy : (a.seq || 0) - (b.seq || 0);
    });

    for (const item of sortedItems) {
      if (item.type === "h1" || item.type === "h2" || item.type === "h3") {
        headingSeq++;
        const h = document.createElement(item.type);
        h.className = `paper-${item.type}`;
        h.id = `paper-heading-${headingSeq}`;
        h.textContent = item.text;
        setPdfPageAttr(h, pNum);
        paperBody.append(h);
      } else if (item.type === "ul" || item.type === "ol") {
        const listEl = document.createElement(item.type);
        listEl.className = item.type === "ol" ? "paper-list paper-list-ol" : "paper-list";
        setPdfPageAttr(listEl, pNum);
        for (const liText of item.items || []) {
          const li = document.createElement("li");
          li.textContent = liText;
          setPdfPageAttr(li, pNum);
          listEl.append(li);
        }
        paperBody.append(listEl);
      } else if (item.type === "quote") {
        const bq = document.createElement("blockquote");
        bq.className = "paper-quote";
        bq.textContent = item.text;
        setPdfPageAttr(bq, pNum);
        paperBody.append(bq);
      } else if (item.type === "caption") {
        const cap = document.createElement("p");
        cap.className = "paper-caption";
        cap.textContent = item.text;
        setPdfPageAttr(cap, pNum);
        paperBody.append(cap);
      } else if (item.type === "figure") {
        figureSeq++;
        const figObj = item.figureData || item;
        const figEl = buildPaperFigureElement(figObj, pNum, figureSeq);
        paperBody.append(figEl);
      } else {
        const p = document.createElement("p");
        p.textContent = item.text;
        setPdfPageAttr(p, pNum);
        paperBody.append(p);
      }
    }
  }

  wireMockTreeQueries(paperBody);
  applyReaderFiguresPref(readerShowFigures);

  const plainWords = String(text || "")
    .replace(/^---.*---$/gm, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  currentPaperMeta = {
    pageCount: Math.max(1, Number(resolvedExtra?.pageCount) || detectedPageCount || 1),
    wordCount: plainWords,
    readMinutes: Math.max(1, Math.ceil(plainWords / 200)),
    headingCount: headingSeq,
    figureCount: figureSeq
  };

  updatePaperSummaryBadges();
  renderPaperToc();
  renderReaderDocNotes();

  setTimeout(() => {
    window.dispatchEvent(new CustomEvent("phrase-notes:refresh-highlights"));
  }, 40);
}

function getNotesForCurrentDocument() {
  const docTitle = (paperTitle?.textContent || docTitleInput?.value || "").trim();
  const pdfName = hasActivePdfPreview
    ? (pdfFilenameEl?.textContent || "").replace(/^📕\s*/, "").trim()
    : "";
  const targets = new Set(
    [docTitle, pdfName].filter(Boolean).map((s) => normalizeSearchText(s))
  );
  if (!targets.size) return [];
  return allNotesCache.filter(([, note]) => {
    const label = normalizeSearchText(getSourceLabel(note));
    const pt = normalizeSearchText(String(note.pageTitle || "").trim());
    const srcRaw = String(note.source || "").trim();
    const src = normalizeSearchText(srcRaw);
    const srcStripped = normalizeSearchText(srcRaw.replace(/^pdf:\/\//i, ""));
    for (const tName of targets) {
      if (
        label === tName ||
        pt === tName ||
        srcStripped === tName ||
        src === "pdf://" + tName ||
        src.endsWith("/" + tName)
      ) {
        return true;
      }
    }
    return false;
  });
}

function updatePaperSummaryBadges() {
  const bodyChildren = paperBody?.children ? Array.from(paperBody.children) : [];
  const activeFigures = bodyChildren.length
    ? bodyChildren.filter(
        (c) => c.classList && c.classList.contains("paper-figure")
      ).length
    : currentPaperMeta.figureCount;

  const docNotesCount = getNotesForCurrentDocument().length;

  if (paperMetaPages) {
    paperMetaPages.textContent = T("meta_pages", { n: currentPaperMeta.pageCount || 1 });
  }
  if (paperMetaWords) {
    paperMetaWords.textContent = T("meta_words", { n: currentPaperMeta.wordCount || 0 });
  }
  if (paperMetaTime) {
    paperMetaTime.textContent = T("meta_read_time", { n: currentPaperMeta.readMinutes || 1 });
  }
  if (paperMetaHeadings) {
    paperMetaHeadings.textContent = T("meta_headings", { n: currentPaperMeta.headingCount || 0 });
  }
  if (paperMetaFigures) {
    paperMetaFigures.textContent = T("meta_figures", { n: activeFigures });
  }
  if (paperMetaNotes) {
    paperMetaNotes.textContent = T("meta_notes", { n: docNotesCount });
  }
}

function renderPaperToc() {
  if (!paperToc || !paperBody) return;
  if (paperTocHeadings) paperTocHeadings.replaceChildren();
  if (paperTocPages) paperTocPages.replaceChildren();
  if (paperTocFigures) paperTocFigures.replaceChildren();

  const children = paperBody.children ? Array.from(paperBody.children) : [];
  const headings = children.filter((el) =>
    ["H1", "H2", "H3"].includes(String(el.tagName || "").toUpperCase())
  );
  const pageDividers = children.filter(
    (el) => el.classList && el.classList.contains("paper-page-divider")
  );
  const figures = children.filter(
    (el) => el.classList && el.classList.contains("paper-figure")
  );

  if (paperTocHeadings) {
    if (headings.length) {
      const titleEl = document.createElement("span");
      titleEl.className = "paper-toc-group-title";
      titleEl.textContent = T("toc_headings");
      paperTocHeadings.append(titleEl);

      for (const h of headings) {
        const level = String(h.tagName || "H2").toLowerCase();
        const pageNum = Number(h.dataset?.pdfPage || h.getAttribute?.("data-pdf-page") || 1) || 1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `paper-toc-item toc-${level}`;
        btn.dataset.targetId = h.id || "";
        setPdfPageAttr(btn, pageNum);

        const textSpan = document.createElement("span");
        textSpan.textContent = h.textContent || "";

        const pagePill = document.createElement("span");
        pagePill.className = "toc-page-pill";
        pagePill.textContent = T("page", { n: pageNum });

        btn.append(textSpan, pagePill);
        btn.addEventListener("click", () => {
          h.scrollIntoView({ behavior: "smooth", block: "start" });
          syncPdfPreviewPage(pageNum);
        });
        paperTocHeadings.append(btn);
      }
    }
    paperTocHeadings.hidden = headings.length === 0;
  }

  if (paperTocPages) {
    if (pageDividers.length) {
      const titleEl = document.createElement("span");
      titleEl.className = "paper-toc-group-title";
      titleEl.textContent = T("toc_pages");
      const wrap = document.createElement("div");
      wrap.className = "paper-toc-pages-list";

      for (const div of pageDividers) {
        const pageNum = Number(div.dataset?.pdfPage || div.getAttribute?.("data-pdf-page") || 1) || 1;
        const pillBtn = document.createElement("button");
        pillBtn.type = "button";
        pillBtn.className = "toc-page-pill";
        setPdfPageAttr(pillBtn, pageNum);
        pillBtn.textContent = "📄 " + T("page", { n: pageNum });
        pillBtn.addEventListener("click", () => {
          div.scrollIntoView({ behavior: "smooth", block: "start" });
          syncPdfPreviewPage(pageNum);
        });
        wrap.append(pillBtn);
      }
      paperTocPages.append(titleEl, wrap);
    }
    paperTocPages.hidden = pageDividers.length === 0;
  }

  if (paperTocFigures) {
    if (figures.length) {
      const titleEl = document.createElement("span");
      titleEl.className = "paper-toc-group-title";
      titleEl.textContent = T("toc_figures");
      paperTocFigures.append(titleEl);

      figures.forEach((figEl, idx) => {
        const pageNum = Number(figEl.dataset?.pdfPage || figEl.getAttribute?.("data-pdf-page") || 1) || 1;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "paper-toc-item toc-figure";
        setPdfPageAttr(btn, pageNum);

        const capText =
          figEl.children?.[0]?.alt ||
          T("figure_label", { page: pageNum, index: idx + 1 });
        const textSpan = document.createElement("span");
        textSpan.textContent = "🖼️ " + capText;

        const pagePill = document.createElement("span");
        pagePill.className = "toc-page-pill";
        pagePill.textContent = T("page", { n: pageNum });

        btn.append(textSpan, pagePill);
        btn.addEventListener("click", () => {
          figEl.scrollIntoView({ behavior: "smooth", block: "center" });
          syncPdfPreviewPage(pageNum);
        });
        paperTocFigures.append(btn);
      });
    }
    paperTocFigures.hidden = figures.length === 0;
  }

  wireMockTreeQueries(paperToc);
}

function renderReaderDocNotes() {
  if (!readerDocNotesList) return;
  const docNotes = getNotesForCurrentDocument();
  if (readerDocNotesCount) {
    readerDocNotesCount.textContent = String(docNotes.length);
  }
  readerDocNotesList.replaceChildren();
  if (!docNotes.length) {
    const empty = document.createElement("p");
    empty.className = "empty-sub";
    empty.textContent = T("doc_notes_empty");
    readerDocNotesList.append(empty);
    wireMockTreeQueries(readerDocNotes);
    return;
  }

  const sorted = [...docNotes].sort(([, a], [, b]) => {
    const pa = Number(a.pdfPage) || 9999;
    const pb = Number(b.pdfPage) || 9999;
    if (pa !== pb) return pa - pb;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });

  for (const [key, note] of sorted) {
    const item = document.createElement("div");
    item.className = "reader-doc-note-item";
    item.dataset.noteKey = key;
    if (note.pdfPage) setPdfPageAttr(item, note.pdfPage);

    const top = document.createElement("div");
    top.className = "reader-doc-note-top";
    const catSpan = document.createElement("span");
    catSpan.textContent = categoryLabel(note.category || "Ders Notu");
    const pageSpan = document.createElement("span");
    pageSpan.textContent = note.pdfPage ? T("page", { n: note.pdfPage }) : "";
    top.append(catSpan, pageSpan);

    const phraseEl = document.createElement("div");
    phraseEl.className = "reader-doc-note-phrase";
    phraseEl.textContent = note.phrase;

    item.append(top, phraseEl);
    if (note.meaning) {
      const mEl = document.createElement("div");
      mEl.className = "reader-doc-note-meaning";
      mEl.textContent = note.meaning;
      item.append(mEl);
    }

    item.addEventListener("click", () => {
      if (note.pdfPage) {
        syncPdfPreviewPage(note.pdfPage);
      }
      const bodyChildren = paperBody?.children ? Array.from(paperBody.children) : [];
      if (bodyChildren.length) {
        const targetBlock = bodyChildren.find(
          (el) =>
            (note.pdfPage && Number(el.dataset?.pdfPage) === Number(note.pdfPage)) ||
            String(el.textContent || "").includes(note.phrase.slice(0, 30))
        );
        if (targetBlock && typeof targetBlock.scrollIntoView === "function") {
          targetBlock.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    });

    readerDocNotesList.append(item);
  }
  wireMockTreeQueries(readerDocNotesList);
  wireMockTreeQueries(readerDocNotes);
}

async function initStudyReader() {
  const saved = await storage.get("studyDoc");
  const cachedPdf = await loadLastPdfFromDb();
  if (cachedPdf && cachedPdf.buffer && (!saved.studyDoc || saved.studyDoc.title === cachedPdf.filename)) {
    try {
      if (currentPdfBlobUrl) URL.revokeObjectURL(currentPdfBlobUrl);
      currentPdfBlobUrl = URL.createObjectURL(new Blob([cachedPdf.buffer], { type: "application/pdf" }));
      hasActivePdfPreview = true;
      await openPdfBufferInReader(cachedPdf.buffer, cachedPdf.filename, currentPdfBlobUrl, { skipCacheSave: true });
      return;
    } catch {
      // Fallback to stored text doc
    }
  }
  const doc = saved.studyDoc || DEFAULT_STUDY_TEXT;
  docTitleInput.value = doc.title;
  docTextInput.value = doc.content;
  renderStudyPaper(doc.title, doc.content);
  applyReaderMode(readerMode);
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

  if (currentPdfBlobUrl) {
    URL.revokeObjectURL(currentPdfBlobUrl);
    currentPdfBlobUrl = null;
  }
  currentPdfDocument = null;
  hasActivePdfPreview = false;
  lastExtractedPdfStructure = null;
  pageSnapshotCache.clear();
  await clearLastPdfFromDb();
  if (pdfViewer) pdfViewer.removeAttribute("src");
  readerWorkspace.classList.remove("split-pdf");
  await storage.set({ studyDoc: { title, content } });
  pasteModal.hidden = true;
  renderStudyPaper(title, content);
  applyReaderMode(readerMode);
});

clearReaderBtn.addEventListener("click", async () => {
  if (!confirm(T("reset_confirm"))) return;
  if (currentPdfBlobUrl) {
    URL.revokeObjectURL(currentPdfBlobUrl);
    currentPdfBlobUrl = null;
  }
  currentPdfDocument = null;
  hasActivePdfPreview = false;
  lastExtractedPdfStructure = null;
  pageSnapshotCache.clear();
  await clearLastPdfFromDb();
  if (pdfViewer) pdfViewer.removeAttribute("src");
  readerWorkspace.classList.remove("split-pdf");
  await storage.set({ studyDoc: DEFAULT_STUDY_TEXT });
  docTitleInput.value = DEFAULT_STUDY_TEXT.title;
  docTextInput.value = DEFAULT_STUDY_TEXT.content;
  renderStudyPaper(DEFAULT_STUDY_TEXT.title, DEFAULT_STUDY_TEXT.content);
  applyReaderMode(readerMode);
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
      if (/[a-zA-Z\u00e7\u011f\u0131\u00f6\u015f\u00fc\u00c7\u011e\u0130\u00d6\u015e\u00dc]{3,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
      if (chunks.length > 600) break;
    }
    return chunks.join(" ");
  } catch {
    return "";
  }
}

function getItemFontSize(item) {
  const tx = Array.isArray(item?.transform) ? item.transform : null;
  const fromTx = tx ? Math.hypot(Number(tx[0]) || 0, Number(tx[1]) || 0) || Math.abs(Number(tx[3]) || 0) : 0;
  const size = fromTx || Number(item?.height) || 12;
  return Number(size.toFixed(2));
}

function computeBodyFontSize(pagesRawItems) {
  const samples = [];
  for (const items of pagesRawItems) {
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (!item || typeof item.str !== "string") continue;
      const str = item.str.trim();
      if (!str) continue;
      const fs = getItemFontSize(item);
      if (fs >= 5 && fs <= 64) {
        const weight = Math.min(30, Math.max(1, str.length));
        for (let w = 0; w < weight; w++) samples.push(fs);
      }
    }
  }
  if (!samples.length) return 12;
  samples.sort((a, b) => a - b);
  return samples[Math.floor(samples.length / 2)] || 12;
}

function groupPageItemsIntoLines(items, pageWidth = 600, pageHeight = 842, bodyFontSize = 12) {
  const rawLines = [];
  let activeLine = null;

  const commitLine = () => {
    if (!activeLine || !activeLine.parts.length) {
      activeLine = null;
      return;
    }
    activeLine.parts.sort((a, b) => a.x - b.x);
    const joined = activeLine.parts
      .map((p) => p.str)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    if (joined) {
      const topY = Math.max(0, Number((pageHeight - activeLine.y).toFixed(2)));
      rawLines.push({
        text: joined,
        x: activeLine.minX,
        maxX: activeLine.maxX,
        y: activeLine.y,
        topY,
        bottomY: topY + activeLine.maxFontSize,
        fontSize: activeLine.maxFontSize,
        isBold: activeLine.isBold
      });
    }
    activeLine = null;
  };

  for (let i = 0; i < (items || []).length; i++) {
    const item = items[i];
    if (!item || typeof item.str !== "string") continue;
    const tx = Array.isArray(item.transform) ? item.transform : null;
    const x = tx && Number.isFinite(Number(tx[4])) ? Number(tx[4]) : 50;
    const y = tx && Number.isFinite(Number(tx[5])) ? Number(tx[5]) : pageHeight - (i + 1) * (bodyFontSize * 1.4);
    const fs = getItemFontSize(item);
    const w = Number(item.width) || Math.max(fs, item.str.trim().length * fs * 0.5);
    const isBold = /bold|black|heavy|semibold|demi|medi/i.test(String(item.fontName || ""));
    const tol = Math.max(3, Math.min(fs, activeLine ? activeLine.maxFontSize : fs) * 0.42);

    if (activeLine && Math.abs(y - activeLine.y) > tol) {
      commitLine();
    }
    const cleanStr = item.str.trim();
    if (cleanStr) {
      if (!activeLine) {
        activeLine = {
          y,
          minX: x,
          maxX: x + w,
          maxFontSize: fs,
          isBold,
          parts: [{ str: cleanStr, x }]
        };
      } else {
        activeLine.minX = Math.min(activeLine.minX, x);
        activeLine.maxX = Math.max(activeLine.maxX, x + w);
        activeLine.maxFontSize = Math.max(activeLine.maxFontSize, fs);
        if (isBold) activeLine.isBold = true;
        activeLine.parts.push({ str: cleanStr, x });
      }
    }
    if (item.hasEOL) {
      commitLine();
    }
  }
  commitLine();

  if (rawLines.length > 1) {
    return rawLines.filter((line) => {
      const nearEdge = line.topY < pageHeight * 0.08 || line.topY > pageHeight * 0.91;
      if (nearEdge && PAGE_NOISE_RE.test(line.text)) return false;
      return true;
    });
  }
  return rawLines;
}

function classifyAndGroupPageLines(lines, pageWidth = 600, pageHeight = 842, bodyFontSize = 12, pageNum = 1) {
  const blocks = [];
  let currentBlock = null;
  let prevLine = null;
  const pageMaxX = lines.reduce((acc, l) => Math.max(acc, l.maxX || 0), 0) || pageWidth - 50;

  const flushBlock = () => {
    if (currentBlock) {
      blocks.push(currentBlock);
      currentBlock = null;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const text = line.text.trim();
    if (!text) continue;

    if (CAPTION_LINE_RE.test(text)) {
      flushBlock();
      blocks.push({
        type: "caption",
        text,
        topY: line.topY,
        bottomY: line.bottomY,
        page: pageNum
      });
      prevLine = line;
      continue;
    }

    const ulMatch = UL_LINE_RE.exec(text);
    const olMatch = !ulMatch ? OL_LINE_RE.exec(text) : null;
    const nextLine = lines[i + 1];
    const nextIsSecondOrderedItem =
      nextLine && /^\s*(?:2\.|2\)|\(2\)|b\)|ii\.)\s+\S/i.test(nextLine.text);

    const isH1 = !ulMatch && !olMatch && line.fontSize >= bodyFontSize * 1.4 && text.length <= 180;
    const isH2 = !isH1 && !ulMatch && !olMatch && line.fontSize >= bodyFontSize * 1.16 && text.length <= 180;
    const isH3 =
      !isH1 &&
      !isH2 &&
      !ulMatch &&
      ((line.fontSize >= bodyFontSize * 1.06 && text.length <= 140 && !nextIsSecondOrderedItem) ||
        KNOWN_SECTION_RE.test(text) ||
        MULTI_NUM_HEADING_RE.test(text) ||
        (SINGLE_NUM_HEADING_RE.test(text) &&
          (!currentBlock || currentBlock.type !== "ol") &&
          !nextIsSecondOrderedItem &&
          (line.isBold || line.fontSize >= bodyFontSize * 1.03 || text.split(/\s+/).length <= 5)) ||
        (line.isBold && text.length >= 3 && text.length <= 85 && !/[.!?]$/.test(text) && !olMatch));

    if (isH1 || isH2 || isH3) {
      flushBlock();
      const level = isH1 ? "h1" : isH2 ? "h2" : "h3";
      blocks.push({
        type: level,
        text: text.replace(/^#{1,4}\s+/, ""),
        topY: line.topY,
        bottomY: line.bottomY,
        page: pageNum
      });
      prevLine = line;
      continue;
    }

    if (ulMatch) {
      const itemText = ulMatch[1].trim();
      if (currentBlock && currentBlock.type === "ul") {
        currentBlock.items.push(itemText);
        currentBlock.bottomY = Math.max(currentBlock.bottomY, line.bottomY);
      } else {
        flushBlock();
        currentBlock = {
          type: "ul",
          items: [itemText],
          x: line.x,
          topY: line.topY,
          bottomY: line.bottomY,
          page: pageNum
        };
      }
      prevLine = line;
      continue;
    }

    if (olMatch) {
      const itemText = olMatch[1].trim();
      if (currentBlock && currentBlock.type === "ol") {
        currentBlock.items.push(itemText);
        currentBlock.bottomY = Math.max(currentBlock.bottomY, line.bottomY);
      } else {
        flushBlock();
        currentBlock = {
          type: "ol",
          items: [itemText],
          x: line.x,
          topY: line.topY,
          bottomY: line.bottomY,
          page: pageNum
        };
      }
      prevLine = line;
      continue;
    }

    const deltaY = prevLine ? Math.abs(line.topY - prevLine.topY) : 0;
    const refFont = Math.max(line.fontSize || bodyFontSize, prevLine?.fontSize || bodyFontSize, bodyFontSize);

    if (currentBlock && (currentBlock.type === "ul" || currentBlock.type === "ol")) {
      const isHangingContinuation =
        deltaY <= refFont * 1.85 &&
        (line.x >= (currentBlock.x || 0) - 6 || !/[.!?]$/.test(currentBlock.items[currentBlock.items.length - 1]));
      if (isHangingContinuation) {
        const lastIdx = currentBlock.items.length - 1;
        currentBlock.items[lastIdx] = joinLinesWithHyphenFix(currentBlock.items[lastIdx], text);
        currentBlock.bottomY = Math.max(currentBlock.bottomY, line.bottomY);
        prevLine = line;
        continue;
      }
      flushBlock();
    }

    if (currentBlock && currentBlock.type === "p") {
      const bigVerticalGap = deltaY > refFont * 1.68;
      const indentedNewPara =
        line.x - currentBlock.x > refFont * 1.25 && /[.!?…:"]$/.test(currentBlock.text);
      const prevShortEndedPara =
        prevLine &&
        pageMaxX - (prevLine.maxX || 0) > refFont * 4.5 &&
        /[.!?…]$/.test(currentBlock.text);

      if (bigVerticalGap || indentedNewPara || prevShortEndedPara) {
        flushBlock();
      }
    }

    if (!currentBlock) {
      currentBlock = {
        type: "p",
        text,
        x: line.x,
        topY: line.topY,
        bottomY: line.bottomY,
        page: pageNum
      };
    } else {
      currentBlock.text = joinLinesWithHyphenFix(currentBlock.text, text);
      currentBlock.bottomY = Math.max(currentBlock.bottomY, line.bottomY);
    }
    prevLine = line;
  }

  flushBlock();
  return blocks;
}

function multiplyPdfMatrix(m1, m2) {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
  ];
}

function extractDrawImageDestRect(args) {
  const img = args[0];
  if (args.length >= 9) {
    return { dx: Number(args[5]) || 0, dy: Number(args[6]) || 0, dw: Number(args[7]) || 0, dh: Number(args[8]) || 0 };
  }
  if (args.length >= 5) {
    return { dx: Number(args[1]) || 0, dy: Number(args[2]) || 0, dw: Number(args[3]) || 0, dh: Number(args[4]) || 0 };
  }
  return {
    dx: Number(args[1]) || 0,
    dy: Number(args[2]) || 0,
    dw: Number(img?.naturalWidth || img?.width || 0),
    dh: Number(img?.naturalHeight || img?.height || 0)
  };
}

async function detectAndCropPageFigures(page, viewport, textBlocks, pageNum) {
  const pageWidth = Number(viewport?.width) || 600;
  const pageHeight = Number(viewport?.height) || 842;
  const sortedBlocks = [...(textBlocks || [])].sort((a, b) => (a.topY || 0) - (b.topY || 0));
  const rawBoxes = [];

  let pageCanvas = null;
  const renderScale = Math.min(1.6, 1280 / Math.max(pageWidth, 1));
  if (typeof page?.render === "function") {
    try {
      const scaledVp =
        typeof page.getViewport === "function"
          ? page.getViewport({ scale: renderScale })
          : { width: pageWidth * renderScale, height: pageHeight * renderScale };
      pageCanvas = document.createElement("canvas");
      pageCanvas.width = Math.max(1, Math.round(scaledVp.width || pageWidth * renderScale));
      pageCanvas.height = Math.max(1, Math.round(scaledVp.height || pageHeight * renderScale));
      const pCtx = typeof pageCanvas.getContext === "function" ? pageCanvas.getContext("2d") : null;
      if (pCtx) {
        pCtx.fillStyle = "#ffffff";
        if (typeof pCtx.fillRect === "function") {
          pCtx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        }
        const origDrawImage = typeof pCtx.drawImage === "function" ? pCtx.drawImage.bind(pCtx) : null;
        if (origDrawImage && typeof pCtx.getTransform === "function") {
          pCtx.drawImage = (...args) => {
            try {
              const { dx, dy, dw, dh } = extractDrawImageDestRect(args);
              const m = pCtx.getTransform();
              if (dw !== 0 && dh !== 0 && m) {
                const pts = [
                  [dx, dy],
                  [dx + dw, dy],
                  [dx, dy + dh],
                  [dx + dw, dy + dh]
                ].map(([u, v]) => [m.a * u + m.c * v + m.e, m.b * u + m.d * v + m.f]);
                const xs = pts.map((pt) => pt[0] / renderScale);
                const ys = pts.map((pt) => pt[1] / renderScale);
                const minX = Math.max(0, Math.min(...xs));
                const maxX = Math.min(pageWidth, Math.max(...xs));
                const minY = Math.max(0, Math.min(...ys));
                const maxY = Math.min(pageHeight, Math.max(...ys));
                const w = maxX - minX;
                const h = maxY - minY;
                const isFullPageLayer =
                  w >= pageWidth * 0.94 && h >= pageHeight * 0.94 && sortedBlocks.length >= 3;
                if (!isFullPageLayer && w >= 40 && h >= 28 && w * h >= 1800) {
                  rawBoxes.push({ x: minX, topY: minY, width: w, height: h, source: "draw" });
                }
              }
            } catch {
              // Ignore transform tracking error
            }
            return origDrawImage(...args);
          };
        }
        try {
          await page.render({ canvasContext: pCtx, viewport: scaledVp }).promise;
        } finally {
          if (origDrawImage) pCtx.drawImage = origDrawImage;
        }
      }
    } catch {
      pageCanvas = null;
    }
  }

  if (!rawBoxes.length && typeof page?.getOperatorList === "function") {
    try {
      const opList = await page.getOperatorList();
      const fnArray = opList?.fnArray || [];
      const argsArray = opList?.argsArray || [];
      const OPS = (typeof window !== "undefined" && window.pdfjsLib?.OPS) || {
        save: 10,
        restore: 11,
        transform: 12,
        paintJpegXObject: 82,
        paintImageXObject: 85,
        paintInlineImageXObject: 86,
        paintImageXObjectRepeat: 88
      };
      const imageOps = new Set([
        OPS.paintImageXObject || 85,
        OPS.paintInlineImageXObject || 86,
        OPS.paintJpegXObject || 82,
        OPS.paintImageXObjectRepeat || 88
      ]);

      const vpTransform = Array.isArray(viewport?.transform)
        ? viewport.transform
        : [1, 0, 0, -1, 0, pageHeight];
      const stack = [];
      let ctm = [1, 0, 0, 1, 0, 0];

      for (let i = 0; i < fnArray.length; i++) {
        const fn = fnArray[i];
        const args = argsArray[i] || [];
        if (fn === (OPS.save || 10)) {
          stack.push([...ctm]);
        } else if (fn === (OPS.restore || 11)) {
          if (stack.length) ctm = stack.pop();
        } else if (fn === (OPS.transform || 12) && Array.isArray(args) && args.length >= 6) {
          ctm = multiplyPdfMatrix(ctm, args);
        } else if (imageOps.has(fn)) {
          const fullM = multiplyPdfMatrix(vpTransform, ctm);
          const corners = [
            [0, 0],
            [1, 0],
            [0, 1],
            [1, 1]
          ].map(([u, v]) => [
            fullM[0] * u + fullM[2] * v + fullM[4],
            fullM[1] * u + fullM[3] * v + fullM[5]
          ]);
          const xs = corners.map((c) => c[0]);
          const ys = corners.map((c) => c[1]);
          const minX = Math.max(0, Math.min(...xs));
          const maxX = Math.min(pageWidth, Math.max(...xs));
          const minY = Math.max(0, Math.min(...ys));
          const maxY = Math.min(pageHeight, Math.max(...ys));
          const w = maxX - minX;
          const h = maxY - minY;
          if (w >= 40 && h >= 28 && w * h >= 1800) {
            rawBoxes.push({ x: minX, topY: minY, width: w, height: h, source: "op" });
          }
        }
      }
    } catch {
      // Ignore operator list errors
    }
  }

  for (let i = 0; i < sortedBlocks.length; i++) {
    const blk = sortedBlocks[i];
    if (blk.type === "caption") {
      const prevBottom = i > 0 ? sortedBlocks[i - 1].bottomY || 0 : pageHeight * 0.06;
      const gapAbove = (blk.topY || 0) - prevBottom;
      const existingBox = rawBoxes.find(
        (b) =>
          (b.source === "draw" || b.source === "op") &&
          b.topY + b.height >= prevBottom - 10 &&
          b.topY <= (blk.topY || 0) + 15
      );
      if (existingBox) {
        if (!existingBox.caption) existingBox.caption = blk.text;
      } else if (gapAbove >= Math.max(75, pageHeight * 0.1)) {
        rawBoxes.push({
          x: pageWidth * 0.07,
          topY: Math.max(0, prevBottom + 4),
          width: pageWidth * 0.86,
          height: gapAbove - 8,
          source: "caption-gap",
          caption: blk.text
        });
      }
    }
  }

  if (!rawBoxes.length) {
    return [];
  }

  rawBoxes.sort((a, b) => a.topY - b.topY);
  const mergedBoxes = [];
  for (const box of rawBoxes) {
    const prev = mergedBoxes[mergedBoxes.length - 1];
    if (
      prev &&
      box.topY <= prev.topY + prev.height + 18 &&
      box.topY + box.height >= prev.topY - 18
    ) {
      const minX = Math.min(prev.x, box.x);
      const minTop = Math.min(prev.topY, box.topY);
      const maxRight = Math.max(prev.x + prev.width, box.x + box.width);
      const maxBottom = Math.max(prev.topY + prev.height, box.topY + box.height);
      prev.x = minX;
      prev.topY = minTop;
      prev.width = maxRight - minX;
      prev.height = maxBottom - minTop;
      if (!prev.caption && box.caption) prev.caption = box.caption;
    } else {
      mergedBoxes.push({ ...box });
    }
  }

  const limited = mergedBoxes.slice(0, 6);
  const figures = [];
  for (let idx = 0; idx < limited.length; idx++) {
    const b = limited[idx];
    let dataUrl = typeof page?.render === "function" ? "" : MOCK_TRANSPARENT_GIF;
    if (pageCanvas) {
      try {
        const cropCanvas = document.createElement("canvas");
        const sx = Math.max(0, Math.round(b.x * renderScale));
        const sy = Math.max(0, Math.round(b.topY * renderScale));
        const sw = Math.max(1, Math.min(pageCanvas.width - sx, Math.round(b.width * renderScale)));
        const sh = Math.max(1, Math.min(pageCanvas.height - sy, Math.round(b.height * renderScale)));
        if (sw > 4 && sh > 4) {
          cropCanvas.width = sw;
          cropCanvas.height = sh;
          const cCtx = typeof cropCanvas.getContext === "function" ? cropCanvas.getContext("2d") : null;
          if (cCtx) {
            cCtx.fillStyle = "#ffffff";
            if (typeof cCtx.fillRect === "function") cCtx.fillRect(0, 0, sw, sh);
            if (typeof cCtx.drawImage === "function") {
              cCtx.drawImage(pageCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
            }
          }
          if (typeof cropCanvas.toDataURL === "function") {
            const out = cropCanvas.toDataURL("image/png");
            if (out && out.startsWith("data:image/")) dataUrl = out;
          } else {
            dataUrl = MOCK_TRANSPARENT_GIF;
          }
        }
      } catch {
        // Keep dataUrl empty on browser canvas errors
      }
    }

    if (!dataUrl) continue;

    let caption = b.caption || "";
    if (!caption) {
      const nearbyCaption = sortedBlocks.find(
        (tb) =>
          tb.type === "caption" &&
          Math.abs((tb.topY || 0) - (b.topY + b.height)) <= 45
      );
      if (nearbyCaption) caption = nearbyCaption.text;
    }

    figures.push({
      id: `fig-p${pageNum}-${idx + 1}`,
      page: pageNum,
      topY: Number(b.topY.toFixed(2)),
      bottomY: Number((b.topY + b.height).toFixed(2)),
      x: Number(b.x.toFixed(2)),
      width: Number(b.width.toFixed(2)),
      height: Number(b.height.toFixed(2)),
      caption,
      dataUrl
    });
  }

  return figures;
}

function serializePageBlockToMarkdown(block) {
  if (!block) return "";
  if (block.type === "h1") return `# ${block.text}`;
  if (block.type === "h2") return `## ${block.text}`;
  if (block.type === "h3") return `### ${block.text}`;
  if (block.type === "quote") return `> ${block.text}`;
  if (block.type === "caption") return block.text;
  if (block.type === "ul") return (block.items || []).map((it) => `\u2022 ${it}`).join("\n");
  if (block.type === "ol") return (block.items || []).map((it, i) => `${i + 1}. ${it}`).join("\n");
  return block.text || "";
}

async function extractStructuredPdfFromBuffer(buffer) {
  if (typeof window.pdfjsLib !== "undefined") {
    try {
      const pdfInput =
        buffer instanceof ArrayBuffer
          ? new Uint8Array(buffer.slice(0))
          : ArrayBuffer.isView(buffer)
          ? new Uint8Array(buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength))
          : buffer;
      const loadingTask = window.pdfjsLib.getDocument({ data: pdfInput });
      const pdf = await loadingTask.promise;
      currentPdfDocument = pdf;
      pageSnapshotCache.clear();

      const rawPages = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport =
          typeof page.getViewport === "function"
            ? page.getViewport({ scale: 1 })
            : { width: 600, height: 842 };
        const textContent = await page.getTextContent();
        rawPages.push({
          pageNum,
          page,
          viewport,
          items: Array.isArray(textContent?.items) ? textContent.items : []
        });
      }

      const bodyFontSize = computeBodyFontSize(rawPages.map((p) => p.items));
      const structuredPages = [];
      const allFigures = [];
      const pagesText = [];

      for (const rp of rawPages) {
        const pWidth = Number(rp.viewport?.width) || 600;
        const pHeight = Number(rp.viewport?.height) || 842;
        const lines = groupPageItemsIntoLines(rp.items, pWidth, pHeight, bodyFontSize);
        const blocks = classifyAndGroupPageLines(lines, pWidth, pHeight, bodyFontSize, rp.pageNum);
        const pageFigures = await detectAndCropPageFigures(rp.page, rp.viewport, blocks, rp.pageNum);

        for (const fig of pageFigures) {
          allFigures.push(fig);
        }

        structuredPages.push({
          page: rp.pageNum,
          width: pWidth,
          height: pHeight,
          blocks,
          figures: pageFigures
        });

        const serializedBlocks = blocks
          .map(serializePageBlockToMarkdown)
          .filter(Boolean);
        if (serializedBlocks.length || pageFigures.length) {
          pagesText.push(`--- Page ${rp.pageNum} ---\n\n${serializedBlocks.join("\n\n")}`.trim());
        }
      }

      const fullExtracted = pagesText.join("\n\n");
      if (fullExtracted.trim().length > 10 || allFigures.length > 0) {
        const res = {
          text: fullExtracted,
          pageCount: pdf.numPages,
          viaPdfJs: true,
          bodyFontSize,
          pages: structuredPages,
          figures: allFigures
        };
        lastExtractedPdfStructure = res;
        return res;
      }
    } catch {
      // Fallback to basic extractor below
    }
  }

  const basic = await extractBasicTextFromPdfBuffer(buffer);
  const fallbackRes = {
    text: basic,
    pageCount: 1,
    viaPdfJs: false,
    bodyFontSize: 12,
    pages: [],
    figures: []
  };
  lastExtractedPdfStructure = fallbackRes;
  return fallbackRes;
}

async function extractTextFromPdfBuffer(buffer) {
  return extractStructuredPdfFromBuffer(buffer);
}

async function openPdfBufferInReader(buffer, filename, previewUrl, opts = {}) {
  pdfFilenameEl.textContent = "📕 " + filename;
  if (pdfViewer) pdfViewer.src = previewUrl;
  hasActivePdfPreview = Boolean(previewUrl);
  readerWorkspace.classList.add("split-pdf");
  if (!opts.skipCacheSave && buffer) {
    saveLastPdfToDb(filename, buffer).catch(() => {});
  }
  applyReaderMode(readerMode);

  const extractedResult = await extractStructuredPdfFromBuffer(buffer);
  const { text: extracted, pageCount, viaPdfJs } = extractedResult;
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
  renderStudyPaper(filename, content, extractedResult);
}

fileUpload.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;

  try {
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      if (currentPdfBlobUrl) URL.revokeObjectURL(currentPdfBlobUrl);
      currentPdfBlobUrl = URL.createObjectURL(file);
      const buffer = await file.arrayBuffer();
      await openPdfBufferInReader(buffer, file.name, currentPdfBlobUrl);
    } else {
      if (currentPdfBlobUrl) {
        URL.revokeObjectURL(currentPdfBlobUrl);
        currentPdfBlobUrl = null;
      }
      currentPdfDocument = null;
      hasActivePdfPreview = false;
      lastExtractedPdfStructure = null;
      pageSnapshotCache.clear();
      await clearLastPdfFromDb();
      if (pdfViewer) pdfViewer.removeAttribute("src");
      readerWorkspace.classList.remove("split-pdf");
      const text = await file.text();
      const title = file.name;
      docTitleInput.value = title;
      docTextInput.value = text;
      await storage.set({ studyDoc: { title, content: text } });
      renderStudyPaper(title, text);
      applyReaderMode(readerMode);
    }
  } finally {
    event.target.value = "";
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
    // Keep default filename
  }

  pdfFilenameEl.textContent = "📕 " + filename;
  if (pdfViewer) pdfViewer.src = targetUrl;
  hasActivePdfPreview = true;
  readerWorkspace.classList.add("split-pdf");
  applyReaderMode(readerMode);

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
  if (changes.pnCrossPageHighlight) {
    applyCrossPagePref(changes.pnCrossPageHighlight.newValue !== false);
  }
  if (changes.pnAutoTranslatePreview) {
    applyAutoTranslatePref(changes.pnAutoTranslatePreview.newValue !== false);
  }
  if (changes.pnTargetLang) {
    applyTargetLangPref(changes.pnTargetLang.newValue || "tr");
  }
  if (changes.pnReaderFigures) {
    applyReaderFiguresPref(changes.pnReaderFigures.newValue !== false);
  }
  if (changes.pnReaderMode) {
    applyReaderMode(changes.pnReaderMode.newValue || "split");
  }
  if (changes.pnSearchEngines) {
    searchEnginesList = sanitizeSearchEnginesList(changes.pnSearchEngines.newValue);
    renderSearchEnginesSettings();
  }
  if (changes.pnCategories) {
    categoriesList = sanitizeCategoriesList(changes.pnCategories.newValue);
    renderCategoryFilters();
    syncCategorySelects();
    renderCategoryManager();
    updateView();
  }

  const hasNoteChange = Object.keys(changes).some(
    (k) => k.startsWith("note:") || k === "activeProfileId" || k === "profiles"
  );
  if (!hasNoteChange) return;

  const activeForm = document.activeElement?.closest(".edit-form");
  if (Date.now() < ignoreChangesUntil || activeForm) {
    getAllNotesEntries()
      .then(() => {
        updatePaperSummaryBadges();
        renderReaderDocNotes();
      })
      .catch(() => {});
    return;
  }

  initProfiles()
    .then(() => loadNotes())
    .catch(() => {});
});

search.addEventListener("input", updateView);
importNotesFile.parentElement.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); importNotesFile.click(); }
});
if (sortSelect) sortSelect.addEventListener("change", () => loadNotes().catch(() => {}));
document.addEventListener("keydown", (e) => {
  if (
    e.target?.id === "phrase-notes-root" ||
    (typeof e.composedPath === "function" && e.composedPath().some((n) => n?.id === "phrase-notes-root"))
  ) {
    return;
  }
  const tag = (e.target.tagName || "").toLowerCase();
  if (e.key === "/" && !["input", "textarea", "select"].includes(tag)) {
    e.preventDefault();
    search.focus();
  } else if (e.key === "Escape") {
    if (paperFigureModal && !paperFigureModal.hidden) {
      closePaperFigureModal();
    } else if (e.target === search && search.value) {
      search.value = "";
      updateView();
    }
  }
});

const I18N_SKIP_IDS = new Set([
  "pdf-filename",
  "pdf-extract-status",
  "paper-title",
  "toggle-paper-figures"
]);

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
  applyReaderFiguresPref(readerShowFigures);
  const sel = document.querySelector("#lang-select");
  if (sel) sel.value = lang;
}

async function onLanguageChange() {
  applyLanguageToPage();
  activeSource = "all";
  renderProfileSelect();
  renderSearchEnginesSettings();
  renderCategoryFilters();
  syncCategorySelects();
  renderCategoryManager();
  await loadNotes();
  const saved = await storage.get("studyDoc");
  if (!saved.studyDoc) {
    docTitleInput.value = DEFAULT_STUDY_TEXT.title;
    docTextInput.value = DEFAULT_STUDY_TEXT.content;
    renderStudyPaper(DEFAULT_STUDY_TEXT.title, DEFAULT_STUDY_TEXT.content);
  } else {
    updatePaperSummaryBadges();
    renderPaperToc();
    renderReaderDocNotes();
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

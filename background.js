try {
  if (typeof importScripts === "function") {
    importScripts("i18n.js");
  }
} catch (_) {}

const api = chrome;
const menuSaveId = "save-phrase";
const menuVocabId = "save-vocab-translation";
const menuPdfId = "open-pdf-reader";

const TRANSLATE_CACHE_MAX = 200;
const translateCache = new Map();
const VALID_TARGET_LANGS = new Set(["tr", "en", "de", "fr", "es"]);

function normalizeTargetLang(lang) {
  if (typeof lang === "string") {
    const clean = lang.trim().toLowerCase();
    if (VALID_TARGET_LANGS.has(clean)) return clean;
  }
  return "tr";
}

function normalizePosTag(rawPos) {
  if (typeof rawPos !== "string") return "";
  const clean = rawPos.trim().toLowerCase();
  const map = {
    noun: "noun",
    isim: "noun",
    ad: "noun",
    verb: "verb",
    fiil: "verb",
    eylem: "verb",
    adjective: "adjective",
    "s\u0131fat": "adjective",
    adverb: "adverb",
    zarf: "adverb",
    "belirte\u00e7": "adverb",
    pronoun: "pronoun",
    zamir: "pronoun",
    "ad\u0131l": "pronoun",
    preposition: "preposition",
    edat: "preposition",
    "ilge\u00e7": "preposition",
    conjunction: "conjunction",
    "ba\u011fla\u00e7": "conjunction",
    interjection: "interjection",
    "\u00fcnlem": "interjection"
  };
  return map[clean] || "";
}

function cleanExampleHtml(raw) {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/<\/?[^>]+>/g, "")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractBestExample(data, sourceWord = "") {
  const rawList = Array.isArray(data?.[13]?.[0]) ? data[13][0] : [];
  if (!rawList.length) return "";
  const wordLower = String(sourceWord || "").trim().toLowerCase();
  const candidates = [];
  for (const item of rawList) {
    const clean = cleanExampleHtml(Array.isArray(item) ? item[0] : "");
    if (clean.length >= 12 && clean.length <= 140) {
      candidates.push(clean);
    }
  }
  if (!candidates.length) return "";
  const matching = wordLower
    ? candidates.filter((c) => c.toLowerCase().includes(wordLower))
    : [];
  const pool = matching.length ? matching : candidates;
  return pool.slice().sort((a, b) => a.length - b.length)[0] || "";
}

function parseGoogleTranslateResponse(data, sourceWord = "") {
  const segments = Array.isArray(data?.[0]) ? data[0] : [];
  const translation = segments
    .map((s) => (Array.isArray(s) && typeof s[0] === "string" ? s[0] : ""))
    .join("")
    .trim();
  const detectedLang = typeof data?.[2] === "string" ? data[2].toLowerCase() : "";
  const alternatives = [];
  const primaryLower = translation.toLowerCase();
  const dictEntries = Array.isArray(data?.[1]) ? data[1] : [];
  const pos = normalizePosTag(Array.isArray(dictEntries[0]) ? dictEntries[0][0] : "");
  for (const entry of dictEntries) {
    const terms = Array.isArray(entry?.[1]) ? entry[1] : [];
    for (const term of terms) {
      if (typeof term !== "string") continue;
      const clean = term.trim();
      if (!clean || clean.toLowerCase() === primaryLower) continue;
      if (!alternatives.some((a) => a.toLowerCase() === clean.toLowerCase())) {
        alternatives.push(clean);
        if (alternatives.length >= 3) break;
      }
    }
    if (alternatives.length >= 3) break;
  }
  const example = extractBestExample(data, sourceWord);
  return { translation, detectedLang, alternatives, pos, example };
}

async function translateText(rawText, rawTargetLang = "tr", rawSourceLang = "auto") {
  const text = String(rawText || "").trim().replace(/\s+/g, " ");
  if (!text || text.length > 2000) {
    return { ok: false, error: "empty_or_too_long" };
  }
  const targetLang = normalizeTargetLang(rawTargetLang);
  const sourceLang =
    typeof rawSourceLang === "string" && /^[a-z]{2}$/i.test(rawSourceLang.trim())
      ? rawSourceLang.trim().toLowerCase()
      : "auto";
  const cacheKey = `${sourceLang}|${targetLang}|${text.toLowerCase()}`;
  if (translateCache.has(cacheKey)) {
    return translateCache.get(cacheKey);
  }
  if (typeof fetch !== "function") {
    return { ok: false, error: "fetch_unavailable" };
  }

  let effectiveTargetLang = targetLang;
  let translation = "";
  let detectedLang = "";
  let alternatives = [];
  let pos = "";
  let example = "";

  async function fetchGoogleTranslate(sl, tl) {
    const dtParams = text.length <= 100 ? "dt=t&dt=bd&dt=ex" : "dt=t";
    const gUrl =
      "https://translate.googleapis.com/translate_a/single?client=gtx" +
      `&sl=${encodeURIComponent(sl)}` +
      `&tl=${encodeURIComponent(tl)}` +
      `&${dtParams}&q=${encodeURIComponent(text)}`;
    const res = await fetch(gUrl);
    if (!res || !res.ok) return null;
    const data = await res.json();
    return parseGoogleTranslateResponse(data, text);
  }

  try {
    const first = await fetchGoogleTranslate(sourceLang, effectiveTargetLang);
    if (first) {
      translation = first.translation;
      detectedLang = first.detectedLang;
      alternatives = first.alternatives;
      pos = first.pos || "";
      example = first.example || "";

      if (sourceLang === "auto" && detectedLang && detectedLang === effectiveTargetLang) {
        const swapTarget = effectiveTargetLang === "en" ? "tr" : "en";
        const swapped = await fetchGoogleTranslate(detectedLang, swapTarget);
        if (swapped && swapped.translation) {
          translation = swapped.translation;
          alternatives = swapped.alternatives;
          pos = swapped.pos || pos;
          example = swapped.example || example;
          effectiveTargetLang = swapTarget;
        }
      }
    }
  } catch {
    // Fall back to MyMemory below
  }

  if (!translation && text.length <= 500) {
    try {
      const mmSource = sourceLang === "auto" ? "en" : sourceLang;
      const fetchMyMemory = async (sl, tl) => {
        const mmUrl =
          "https://api.mymemory.translated.net/get" +
          `?q=${encodeURIComponent(text)}` +
          `&langpair=${encodeURIComponent(sl)}|${encodeURIComponent(tl)}`;
        const res = await fetch(mmUrl);
        if (!res || !res.ok) return "";
        const data = await res.json();
        return typeof data?.responseData?.translatedText === "string"
          ? data.responseData.translatedText.trim()
          : "";
      };

      let cand = await fetchMyMemory(mmSource, effectiveTargetLang);
      if (cand && sourceLang === "auto" && cand.toLowerCase() === text.toLowerCase()) {
        const swapSource = effectiveTargetLang === "en" ? "en" : "tr";
        const swapTarget = effectiveTargetLang === "en" ? "tr" : "en";
        const swapCand = await fetchMyMemory(swapSource, swapTarget);
        if (swapCand && swapCand.toLowerCase() !== text.toLowerCase()) {
          cand = swapCand;
          detectedLang = swapSource;
          effectiveTargetLang = swapTarget;
        }
      }
      if (cand) {
        translation = cand;
        if (!detectedLang) detectedLang = mmSource;
      }
    } catch {
      // Both providers failed
    }
  }

  if (!translation) {
    return { ok: false, error: "network_error" };
  }

  const result = {
    ok: true,
    translation,
    alternatives,
    pos,
    example,
    detectedLang: detectedLang || (sourceLang === "auto" ? "en" : sourceLang),
    targetLang: effectiveTargetLang
  };
  if (translateCache.size >= TRANSLATE_CACHE_MAX) {
    const oldestKey = translateCache.keys().next().value;
    if (oldestKey !== undefined) translateCache.delete(oldestKey);
  }
  translateCache.set(cacheKey, result);
  return result;
}

function getI18nText(key, fallback) {
  if (typeof i18n !== "undefined" && typeof i18n.t === "function") {
    return i18n.t(key);
  }
  return fallback;
}

function normalizeHostname(rawHost) {
  return String(rawHost || "")
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");
}

function extractHostFromUrl(url) {
  if (typeof url !== "string" || !/^https?:\/\//i.test(url)) return "";
  try {
    return normalizeHostname(new URL(url).hostname);
  } catch {
    return "";
  }
}

function isDisabledForUrl(url, pnEnabled = true, pnDisabledSites = []) {
  if (pnEnabled === false) return true;
  const host = extractHostFromUrl(url);
  if (!host || !Array.isArray(pnDisabledSites)) return false;
  return pnDisabledSites.map(normalizeHostname).includes(host);
}

async function updateBadgeForTab(tabId, url, pnEnabled, pnDisabledSites) {
  if (tabId == null || !api.action?.setBadgeText) return;
  try {
    const disabled = isDisabledForUrl(url, pnEnabled, pnDisabledSites);
    if (disabled) {
      await api.action.setBadgeText({ tabId, text: "OFF" });
      await api.action.setBadgeBackgroundColor?.({ tabId, color: "#64748b" });
      await api.action.setBadgeTextColor?.({ tabId, color: "#ffffff" });
    } else {
      await api.action.setBadgeText({ tabId, text: "" });
    }
  } catch {
    // Ignore badge update errors on restricted tabs
  }
}

async function refreshAllTabBadges() {
  if (!api.action?.setBadgeText) return;
  try {
    const [stored, tabs] = await Promise.all([
      api.storage.local.get(["pnEnabled", "pnDisabledSites"]),
      api.tabs.query({})
    ]);
    const pnEnabled = stored?.pnEnabled !== false;
    const pnDisabledSites = Array.isArray(stored?.pnDisabledSites) ? stored.pnDisabledSites : [];
    for (const tab of tabs || []) {
      if (tab?.id != null) {
        await updateBadgeForTab(tab.id, tab.url || "", pnEnabled, pnDisabledSites);
      }
    }
  } catch {
    // Ignore tab/badge query errors
  }
}

function setupContextMenus() {
  api.contextMenus.removeAll(() => {
    api.contextMenus.create({
      id: menuSaveId,
      title: getI18nText("menu.save", "Save to Phrase Notes"),
      contexts: ["selection"]
    });
    api.contextMenus.create({
      id: menuVocabId,
      title: getI18nText("menu.save_vocab", "🌐 Translate & save word to Phrase Notes"),
      contexts: ["selection"]
    });
    api.contextMenus.create({
      id: menuPdfId,
      title: getI18nText("menu.open_pdf", "Open in Phrase Notes PDF Reader"),
      contexts: ["link", "page"],
      targetUrlPatterns: ["*://*/*.pdf*", "file://*/*.pdf*"]
    });
  });
}

api.runtime.onInstalled.addListener(async () => {
  try {
    const stored = await api.storage.local.get("pnLang");
    if (stored?.pnLang && typeof i18n !== "undefined" && typeof i18n.setLanguage === "function") {
      i18n.setLanguage(stored.pnLang, false);
    }
  } catch {
    // Ignore storage read errors
  }
  setupContextMenus();

  try {
    const tabs = await api.tabs.query({ url: ["http://*/*", "https://*/*"] });
    for (const tab of tabs) {
      if (!tab.id) continue;
      api.scripting
        .executeScript({
          target: { tabId: tab.id },
          files: ["i18n.js", "content.js"]
        })
        .catch(() => {});
    }
  } catch {
    // Ignore tab access errors
  }
  await refreshAllTabBadges();
});

if (api.runtime?.onStartup?.addListener) {
  api.runtime.onStartup.addListener(() => {
    refreshAllTabBadges();
  });
}

if (api.tabs?.onActivated?.addListener) {
  api.tabs.onActivated.addListener(async ({ tabId }) => {
    if (tabId == null) return;
    try {
      const [stored, tabs] = await Promise.all([
        api.storage.local.get(["pnEnabled", "pnDisabledSites"]),
        api.tabs.query({ active: true, currentWindow: true })
      ]);
      const tab = (tabs || []).find((t) => t.id === tabId) || tabs?.[0];
      await updateBadgeForTab(
        tabId,
        tab?.url || "",
        stored?.pnEnabled !== false,
        stored?.pnDisabledSites || []
      );
    } catch {
      // Ignore badge update errors
    }
  });
}

if (api.tabs?.onUpdated?.addListener) {
  api.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (!changeInfo?.url && changeInfo?.status !== "complete") return;
    try {
      const stored = await api.storage.local.get(["pnEnabled", "pnDisabledSites"]);
      await updateBadgeForTab(
        tabId,
        changeInfo?.url || tab?.url || "",
        stored?.pnEnabled !== false,
        stored?.pnDisabledSites || []
      );
    } catch {
      // Ignore badge update errors
    }
  });
}

api.storage.onChanged.addListener((changes, area) => {
  if (area !== "local" || !changes) return;
  if (changes.pnLang) {
    if (typeof i18n !== "undefined" && typeof i18n.setLanguage === "function") {
      i18n.setLanguage(changes.pnLang.newValue, false);
    }
    setupContextMenus();
  }
  if (changes.pnEnabled || changes.pnDisabledSites) {
    refreshAllTabBadges();
  }
});

async function sendToTabOrInject(tabId, payload) {
  try {
    return await api.tabs.sendMessage(tabId, payload);
  } catch {
    try {
      await api.scripting.executeScript({
        target: { tabId },
        files: ["i18n.js", "content.js"]
      });
      return await api.tabs.sendMessage(tabId, payload);
    } catch {
      return null;
    }
  }
}

api.action.onClicked.addListener(async (tab) => {
  const url = tab?.url || "";
  const isWebOrFile = /^(https?|file):\/\//i.test(url);

  if (tab?.id && isWebOrFile) {
    const res = await sendToTabOrInject(tab.id, { type: "toggle-mini-dock" });
    if (res && res.ok) return;
  }

  api.tabs.create({ url: api.runtime.getURL("notes.html") });
});

api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "open-notes") {
    const hash = message.key ? "#" + encodeURIComponent(message.key) : "";
    api.tabs.create({ url: api.runtime.getURL("notes.html") + hash });
    sendResponse({ ok: true });
  } else if (message?.type === "open-pdf-reader") {
    const pdfParam = message.pdfUrl ? "?pdf=" + encodeURIComponent(message.pdfUrl) : "";
    api.tabs.create({ url: api.runtime.getURL("notes.html") + pdfParam + "#reader" });
    sendResponse({ ok: true });
  } else if (message?.type === "toggle-mini-dock-tab") {
    if (message.tabId != null) {
      sendToTabOrInject(message.tabId, { type: "toggle-mini-dock" })
        .then((res) => sendResponse({ ok: Boolean(res?.ok), disabled: Boolean(res?.disabled) }))
        .catch(() => sendResponse({ ok: false }));
      return true;
    }
    sendResponse({ ok: false });
  } else if (message?.type === "translate-text") {
    translateText(message.text, message.targetLang, message.sourceLang)
      .then((result) => sendResponse(result))
      .catch(() => sendResponse({ ok: false, error: "translate_failed" }));
    return true;
  }
});

api.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId === menuPdfId) {
    const pdfUrl = info.linkUrl || info.pageUrl || tab?.url || "";
    const pdfParam = pdfUrl ? "?pdf=" + encodeURIComponent(pdfUrl) : "";
    await api.tabs.create({
      url: api.runtime.getURL("notes.html") + pdfParam + "#reader"
    });
    return;
  }

  const phrase = info.selectionText?.trim();
  if (!phrase) return;

  if (info.menuItemId === menuVocabId) {
    if (tab?.id && /^(https?|file):\/\//i.test(tab.url || "")) {
      const res = await sendToTabOrInject(tab.id, {
        type: "quick-vocab-translate",
        phrase
      });
      if (res && res.ok) return;
    }

    const stored = await api.storage.local.get(["activeProfileId", "pnTargetLang"]);
    const profileId =
      stored?.activeProfileId && stored.activeProfileId !== "all"
        ? stored.activeProfileId
        : "default";
    const targetLang = normalizeTargetLang(stored?.pnTargetLang);
    const trRes = await translateText(phrase, targetLang, "auto");
    const key = "note:" + crypto.randomUUID();
    const source = info.frameUrl ?? info.pageUrl ?? tab?.url ?? "";

    await api.storage.local.set({
      [key]: {
        phrase,
        source,
        pageTitle: tab?.title || "",
        meaning: trRes?.ok ? trRes.translation : "",
        example: trRes?.ok && trRes.example ? trRes.example : "",
        links: [],
        profileId,
        color: "yellow",
        category: "Kelime / İfade",
        isVocab: true,
        sourceLang: trRes?.ok ? trRes.detectedLang : "en",
        targetLang: trRes?.ok ? trRes.targetLang : targetLang,
        alternatives: trRes?.ok && Array.isArray(trRes.alternatives) ? trRes.alternatives : [],
        ...(trRes?.ok && trRes.pos ? { pos: trRes.pos } : {}),
        pdfPage: null,
        pdfRects: null,
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    });
    return;
  }

  if (info.menuItemId !== menuSaveId) return;

  // Try opening in-page compact popup first
  if (tab?.id && /^(https?|file):\/\//i.test(tab.url || "")) {
    const res = await sendToTabOrInject(tab.id, {
      type: "open-popup-for-selection",
      phrase
    });
    if (res && res.ok) return;
  }

  // Fallback direct storage save if content script cannot run
  const key = "note:" + crypto.randomUUID();
  const source = info.frameUrl ?? info.pageUrl ?? tab?.url ?? "";
  const stored = await api.storage.local.get("activeProfileId");
  const profileId =
    stored?.activeProfileId && stored.activeProfileId !== "all"
      ? stored.activeProfileId
      : "default";

  await api.storage.local.set({
    [key]: {
      phrase,
      source,
      pageTitle: tab?.title || "",
      meaning: "",
      example: "",
      links: [],
      profileId,
      color: "blue",
      category: "Ders Notu",
      pdfPage: null,
      pdfRects: null,
      createdAt: Date.now(),
      updatedAt: Date.now()
    }
  });
});

api.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-mini-dock") return;
  const [tab] = await api.tabs.query({ active: true, currentWindow: true });
  if (tab?.id && /^(https?|file):\/\//i.test(tab.url || "")) {
    const res = await sendToTabOrInject(tab.id, { type: "toggle-mini-dock" });
    if (res && res.ok) return;
  }
  api.tabs.create({ url: api.runtime.getURL("notes.html") });
});

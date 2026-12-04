try {
  if (typeof importScripts === "function") {
    importScripts("i18n.js");
  }
} catch (_) {}

const api = chrome;
const menuSaveId = "save-phrase";
const menuPdfId = "open-pdf-reader";

function getI18nText(key, fallback) {
  if (typeof i18n !== "undefined" && typeof i18n.t === "function") {
    return i18n.t(key);
  }
  return fallback;
}

function setupContextMenus() {
  api.contextMenus.removeAll(() => {
    api.contextMenus.create({
      id: menuSaveId,
      title: getI18nText("menu.save", "Save to Phrase Notes"),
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
});

api.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes && changes.pnLang) {
    if (typeof i18n !== "undefined" && typeof i18n.setLanguage === "function") {
      i18n.setLanguage(changes.pnLang.newValue, false);
    }
    setupContextMenus();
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
  if (info.menuItemId !== menuSaveId || !phrase) return;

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

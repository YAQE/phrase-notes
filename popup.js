(() => {
  const api = chrome;
  const VALID_THEMES = ["light", "dark", "sepia", "nord", "sage"];
  const T = (key, params) =>
    typeof i18n !== "undefined" && typeof i18n.t === "function" ? i18n.t(key, params) : key;

  const statusPill = document.getElementById("status-pill");
  const langToggleBtn = document.getElementById("lang-toggle-btn");
  const globalToggle = document.getElementById("global-toggle");
  const globalSub = document.getElementById("global-sub");
  const siteCard = document.getElementById("site-card");
  const siteHostEl = document.getElementById("site-host");
  const siteSub = document.getElementById("site-sub");
  const siteToggle = document.getElementById("site-toggle");
  const nonWebNote = document.getElementById("non-web-note");
  const statSiteEl = document.getElementById("stat-site");
  const statTotalEl = document.getElementById("stat-total");
  const openDockBtn = document.getElementById("open-dock-btn");
  const openPanelBtn = document.getElementById("open-panel-btn");

  let activeTabId = null;
  let activeTabUrl = "";
  let currentHost = "";
  let isWebTab = false;
  let globalEnabled = true;
  let disabledSites = [];
  let siteNotesCount = 0;
  let totalNotesCount = 0;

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

  function applyTheme(theme) {
    const valid = VALID_THEMES.includes(theme) ? theme : "light";
    if (document.body) {
      document.body.dataset.theme = valid;
    }
  }

  function isSiteEnabled() {
    if (!currentHost) return true;
    return !disabledSites.includes(currentHost);
  }

  function applyI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = T(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = T(el.dataset.i18nTitle);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", T(el.dataset.i18nAria));
    });
    renderUI();
  }

  function renderUI() {
    const lang =
      typeof i18n !== "undefined" && typeof i18n.getLanguage === "function"
        ? i18n.getLanguage()
        : "en";
    if (langToggleBtn) {
      langToggleBtn.textContent = lang.toUpperCase();
    }

    const siteEnabled = isSiteEnabled();
    const effectiveOn = globalEnabled && (!currentHost || siteEnabled);

    if (globalToggle) {
      globalToggle.checked = globalEnabled;
    }
    if (globalSub) {
      globalSub.textContent = T(globalEnabled ? "pop.global_sub_on" : "pop.global_sub_off");
    }

    if (statusPill) {
      statusPill.textContent = T(effectiveOn ? "pop.status_on" : "pop.status_off");
      statusPill.classList.toggle("is-on", effectiveOn);
      statusPill.classList.toggle("is-off", !effectiveOn);
    }

    const canToggleSite = Boolean(isWebTab && currentHost);
    if (siteCard) {
      siteCard.hidden = !canToggleSite;
      siteCard.classList.toggle("is-paused", !globalEnabled);
    }
    if (nonWebNote) {
      nonWebNote.hidden = isWebTab;
    }

    if (canToggleSite) {
      if (siteHostEl) siteHostEl.textContent = currentHost;
      if (siteToggle) {
        siteToggle.checked = siteEnabled;
        siteToggle.disabled = !globalEnabled;
      }
      if (siteSub) {
        siteSub.textContent = !globalEnabled
          ? T("pop.site_sub_global_off")
          : T(siteEnabled ? "pop.site_sub_on" : "pop.site_sub_off");
      }
    }

    if (statSiteEl) {
      statSiteEl.textContent = T("pop.stat_site", { n: siteNotesCount });
      statSiteEl.hidden = !canToggleSite;
    }
    if (statTotalEl) {
      statTotalEl.textContent = T("pop.stat_total", { n: totalNotesCount });
    }
    if (openDockBtn) {
      openDockBtn.disabled = !isWebTab || !effectiveOn;
    }
  }

  async function setGlobalEnabled(enabled) {
    globalEnabled = Boolean(enabled);
    renderUI();
    try {
      await api.storage.local.set({ pnEnabled: globalEnabled });
    } catch {
      // Ignore storage write error
    }
  }

  async function setSiteEnabled(enabled) {
    if (!currentHost) return;
    const set = new Set(disabledSites.map(normalizeHostname).filter(Boolean));
    if (enabled) {
      set.delete(currentHost);
    } else {
      set.add(currentHost);
    }
    disabledSites = Array.from(set);
    renderUI();
    try {
      await api.storage.local.set({ pnDisabledSites: disabledSites });
    } catch {
      // Ignore storage write error
    }
  }

  async function loadState() {
    try {
      const [tabs, all] = await Promise.all([
        api.tabs.query({ active: true, currentWindow: true }),
        api.storage.local.get(null)
      ]);
      const tab = Array.isArray(tabs) ? tabs[0] : null;
      activeTabId = tab?.id ?? null;
      activeTabUrl = typeof tab?.url === "string" ? tab.url : "";
      isWebTab = /^(https?|file):\/\//i.test(activeTabUrl);
      currentHost = extractHostFromUrl(activeTabUrl);

      if (typeof all?.pnTheme === "string") {
        applyTheme(all.pnTheme);
      }
      if (typeof all?.pnLang === "string" && typeof i18n !== "undefined" && typeof i18n.setLanguage === "function") {
        i18n.setLanguage(all.pnLang, false);
      }
      globalEnabled = all?.pnEnabled !== false;
      disabledSites = Array.isArray(all?.pnDisabledSites)
        ? Array.from(new Set(all.pnDisabledSites.map(normalizeHostname).filter(Boolean)))
        : [];

      const notes = Object.entries(all || {})
        .filter(([k, v]) => k.startsWith("note:") && v && typeof v.phrase === "string")
        .map(([, v]) => v);
      totalNotesCount = notes.length;
      siteNotesCount = currentHost
        ? notes.filter((n) => extractHostFromUrl(n.source) === currentHost).length
        : 0;
    } catch {
      // Fallback to defaults
    }
    applyI18n();
  }

  if (globalToggle) {
    globalToggle.addEventListener("change", () => {
      setGlobalEnabled(globalToggle.checked);
    });
  }

  if (siteToggle) {
    siteToggle.addEventListener("change", () => {
      setSiteEnabled(siteToggle.checked);
    });
  }

  if (langToggleBtn) {
    langToggleBtn.addEventListener("click", () => {
      if (typeof i18n === "undefined" || typeof i18n.getLanguage !== "function") return;
      const next = i18n.getLanguage() === "tr" ? "en" : "tr";
      i18n.setLanguage(next);
      applyI18n();
    });
  }

  if (openDockBtn) {
    openDockBtn.addEventListener("click", async () => {
      if (activeTabId != null) {
        try {
          await api.runtime.sendMessage({
            type: "toggle-mini-dock-tab",
            tabId: activeTabId
          });
        } catch {
          // Ignore runtime sendMessage error
        }
      }
      if (typeof window.close === "function") {
        window.close();
      }
    });
  }

  if (openPanelBtn) {
    openPanelBtn.addEventListener("click", async () => {
      try {
        await api.runtime.sendMessage({ type: "open-notes" });
      } catch {
        // Ignore runtime sendMessage error
      }
      if (typeof window.close === "function") {
        window.close();
      }
    });
  }

  if (typeof i18n !== "undefined" && typeof i18n.onLanguageChanged === "function") {
    i18n.onLanguageChanged(() => {
      applyI18n();
    });
  }

  loadState();

  window.__phraseNotesPopup = {
    normalizeHostname,
    extractHostFromUrl,
    loadState,
    setGlobalEnabled,
    setSiteEnabled,
    getState: () => ({
      activeTabId,
      currentHost,
      isWebTab,
      globalEnabled,
      disabledSites: [...disabledSites],
      siteNotesCount,
      totalNotesCount
    })
  };
})();

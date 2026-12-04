(() => {
  if (typeof window.__phraseNotesCleanup === "function") {
    try {
      window.__phraseNotesCleanup();
    } catch {
      // Eski temizleyici hatalarını yoksay
    }
  }

  const api = chrome;

  function isContextValid() {
    try {
      return Boolean(api && api.runtime && api.runtime.id);
    } catch {
      return false;
    }
  }

  // ---- i18n (i18n.js sağlar; bu bloktaki anahtarlar çalışma anında sözlüğe eklenir) ----
  const CS_STRINGS = {
    en: {
      "cs.pdf_banner": "📕 Open this PDF in the Phrase Notes workspace (add notes & links)",
      "cs.pill_aria": "Phrase Notes selection toolbar",
      "cs.pill_colors": "One-click highlight",
      "cs.pill_dot_title": "{color} highlight (one click save)",
      "cs.swatch_title": "{color} highlight",
      "cs.pill_note_title": "Add or edit note",
      "cs.pill_note": "✏️ Note",
      "cs.pill_link": "🔗 Link",
      "cs.add_link": "Add link",
      "cs.scholar_title": "Search Google Scholar",
      "cs.scholar_sel_title": "Search selected text on Google Scholar",
      "cs.highlighted": "✓ Highlighted",
      "cs.hover_delete_title": "Delete note and highlight",
      "cs.category_aria": "Note category",
      "cs.chip_note": "📌 Note",
      "cs.chip_question": "❓ Question / Task",
      "cs.chip_important": "⭐ Important",
      "cs.chip_concept": "🔤 Concept",
      "cs.open_full": "Open full panel",
      "cs.saved_badge": "Saved",
      "cs.note_aria": "Note",
      "cs.note_placeholder": "Your note... (Ctrl+Enter to save · Esc to close)",
      "cs.link_aria": "Source link",
      "cs.link_placeholder": "🔗 Paste a source or related link (https://...)",
      "cs.add_btn": "+ Add",
      "cs.quick_aria": "Quick search",
      "cs.q_scholar": "🎓 Scholar",
      "cs.q_scholar_open": "Search Google Scholar in a new tab",
      "cs.q_scholar_attach": "Attach Scholar search link to this note",
      "cs.q_web": "🌐 Web",
      "cs.q_web_open": "Search the web in a new tab",
      "cs.q_web_attach": "Attach web search link to this note",
      "cs.q_wiki_open": "Search Wikipedia",
      "cs.q_wiki_attach": "Attach Wikipedia link to this note",
      "cs.save_enter": "Save ↵",
      "cs.badge_title": "View notes on this page (Alt+N)",
      "cs.badge_text": "📚 Page Notes",
      "cs.dock_aria": "In-page notes drawer",
      "cs.dock_title": "📚 Notes",
      "cs.theme_title": "{theme} theme",
      "cs.theme_light": "Light",
      "cs.theme_dark": "Dark",
      "cs.theme_sepia": "Sepia",
      "cs.theme_nord": "Nord",
      "cs.theme_sage": "Sage",
      "cs.dock_panel_title": "Full panel & PDF workspace",
      "cs.dock_panel": "Panel ↗",
      "cs.minimize": "Minimize",
      "cs.dock_search": "Search text, notes or links...",
      "cs.dock_hint": "Click a card → jump to it on the page",
      "cs.dock_shortcut": "Shortcut: Alt+N",
      "cs.tab_page": "This page ({n})",
      "cs.tab_all": "All notes ({n})",
      "cs.dock_empty_page": "Nothing highlighted on this page yet. Select any text with your mouse to highlight it in one click, or add a note or link.",
      "cs.dock_empty_all": "No saved notes match your search.",
      "cs.search": "Search",
      "cs.link_added": "Link added ✓",
      "cs.remove_link": "Remove link",
      "cs.link_invalid": "Enter a valid link (https://...).",
      "cs.hover_default": "Highlighted. Click Edit to add a note or link.",
      "cs.ctx_invalid": "Extension was updated, please reload the page (F5).",
      "cs.save_failed": "Could not save.",
      "cs.saving": "Saving...",
      "cs.deleted": "Highlight and note removed.",
      "cs.restored": "Restored ✓",
      "cs.restore_failed": "Could not restore.",
      "cs.delete_failed": "Could not delete.",
      "cs.color_blue": "Blue",
      "cs.color_yellow": "Yellow",
      "cs.color_green": "Green",
      "cs.color_pink": "Pink"
    },
    tr: {
      "cs.pdf_banner": "📕 Bu PDF'i Phrase Notes çalışma alanında aç (not ve link ekle)",
      "cs.pill_aria": "Phrase Notes seçim araç çubuğu",
      "cs.pill_colors": "Tek tıkla vurgula",
      "cs.pill_dot_title": "{color} vurgu (tek tıkla kaydet)",
      "cs.swatch_title": "{color} vurgu",
      "cs.pill_note_title": "Not ekle veya düzenle",
      "cs.pill_note": "✏️ Not",
      "cs.pill_link": "🔗 Link",
      "cs.add_link": "Link ekle",
      "cs.scholar_title": "Google Scholar'da ara",
      "cs.scholar_sel_title": "Seçili metni Google Scholar'da ara",
      "cs.highlighted": "✓ Vurgulandı",
      "cs.hover_delete_title": "Notu ve vurguyu sil",
      "cs.category_aria": "Not kategorisi",
      "cs.chip_note": "📌 Not",
      "cs.chip_question": "❓ Soru / Yapılacak",
      "cs.chip_important": "⭐ Önemli",
      "cs.chip_concept": "🔤 Kavram",
      "cs.open_full": "Tam paneli aç",
      "cs.saved_badge": "Kayıtlı",
      "cs.note_aria": "Not",
      "cs.note_placeholder": "Notun... (Ctrl+Enter kaydet · Esc kapat)",
      "cs.link_aria": "Kaynak linki",
      "cs.link_placeholder": "🔗 Kaynak veya ilgili link yapıştır (https://...)",
      "cs.add_btn": "+ Ekle",
      "cs.quick_aria": "Hızlı arama",
      "cs.q_scholar": "🎓 Scholar",
      "cs.q_scholar_open": "Google Scholar'da yeni sekmede ara",
      "cs.q_scholar_attach": "Scholar arama linkini bu nota ekle",
      "cs.q_web": "🌐 Web",
      "cs.q_web_open": "Web'de yeni sekmede ara",
      "cs.q_web_attach": "Web arama linkini bu nota ekle",
      "cs.q_wiki_open": "Wikipedia'da ara",
      "cs.q_wiki_attach": "Wikipedia linkini bu nota ekle",
      "cs.save_enter": "Kaydet ↵",
      "cs.badge_title": "Bu sayfadaki notları görüntüle (Alt+N)",
      "cs.badge_text": "📚 Sayfa Notları",
      "cs.dock_aria": "Sayfa içi not çekmecesi",
      "cs.dock_title": "📚 Notlar",
      "cs.theme_title": "{theme} tema",
      "cs.theme_light": "Açık",
      "cs.theme_dark": "Koyu",
      "cs.theme_sepia": "Sepya",
      "cs.theme_nord": "Nord",
      "cs.theme_sage": "Adaçayı",
      "cs.dock_panel_title": "Tam panel ve PDF çalışma alanı",
      "cs.dock_panel": "Panel ↗",
      "cs.minimize": "Küçült",
      "cs.dock_search": "Metin, not veya link ara...",
      "cs.dock_hint": "Karta tıkla → sayfada git",
      "cs.dock_shortcut": "Kısayol: Alt+N",
      "cs.tab_page": "Bu sayfa ({n})",
      "cs.tab_all": "Tüm notlar ({n})",
      "cs.dock_empty_page": "Bu sayfada henüz vurgulanmış bir metin yok. Herhangi bir metni fareyle seçip tek tıkla vurgulayabilir veya not/link ekleyebilirsin.",
      "cs.dock_empty_all": "Aramana uygun kayıtlı not bulunamadı.",
      "cs.search": "Arama",
      "cs.link_added": "Link eklendi ✓",
      "cs.remove_link": "Linki kaldır",
      "cs.link_invalid": "Geçerli bir link gir (https://...).",
      "cs.hover_default": "Vurgulandı. Not veya link eklemek için Düzenle'ye tıkla.",
      "cs.ctx_invalid": "Eklenti güncellendi, lütfen sayfayı yenile (F5).",
      "cs.save_failed": "Kaydedilemedi.",
      "cs.saving": "Kaydediliyor...",
      "cs.deleted": "Vurgu ve not kaldırıldı.",
      "cs.restored": "Geri alındı ✓",
      "cs.restore_failed": "Geri alınamadı.",
      "cs.delete_failed": "Silinemedi.",
      "cs.color_blue": "Mavi",
      "cs.color_yellow": "Sarı",
      "cs.color_green": "Yeşil",
      "cs.color_pink": "Pembe"
    }
  };

  const i18nApi = typeof globalThis !== "undefined" ? globalThis.i18n : undefined;
  if (i18nApi && i18nApi.translations) {
    for (const lang of Object.keys(CS_STRINGS)) {
      if (i18nApi.translations[lang]) Object.assign(i18nApi.translations[lang], CS_STRINGS[lang]);
    }
  }

  function getLang() {
    try {
      return i18nApi && typeof i18nApi.getLanguage === "function" ? i18nApi.getLanguage() : "en";
    } catch {
      return "en";
    }
  }

  function T(key, params) {
    if (i18nApi && typeof i18nApi.t === "function") return i18nApi.t(key, params);
    let val = (CS_STRINGS.en && CS_STRINGS.en[key]) || key;
    if (params) val = val.replace(/\{(\w+)\}/g, (m, k) => (params[k] !== undefined ? String(params[k]) : m));
    return val;
  }

  const isDashboardPage =
    location.protocol === "chrome-extension:" && location.pathname.endsWith("/notes.html");

  const VALID_THEMES = ["light", "dark", "sepia", "nord", "sage"];

  const COLORS = {
    blue: {
      name: "Mavi",
      bg: "rgba(59, 130, 246, 0.32)",
      bgHover: "rgba(59, 130, 246, 0.48)",
      border: "#2563eb",
      dot: "#3b82f6",
      badgeBg: "#dbeafe",
      badgeText: "#1e40af"
    },
    yellow: {
      name: "Sarı",
      bg: "rgba(250, 204, 21, 0.42)",
      bgHover: "rgba(250, 204, 21, 0.60)",
      border: "#ca8a04",
      dot: "#eab308",
      badgeBg: "#fef9c3",
      badgeText: "#854d0e"
    },
    green: {
      name: "Yeşil",
      bg: "rgba(34, 197, 94, 0.32)",
      bgHover: "rgba(34, 197, 94, 0.48)",
      border: "#16a34a",
      dot: "#22c55e",
      badgeBg: "#dcfce7",
      badgeText: "#166534"
    },
    pink: {
      name: "Pembe",
      bg: "rgba(236, 72, 153, 0.30)",
      bgHover: "rgba(236, 72, 153, 0.46)",
      border: "#db2777",
      dot: "#ec4899",
      badgeBg: "#fce7f3",
      badgeText: "#9d174d"
    }
  };

  function sanitizeLinkItem(rawUrl, rawTitle = "") {
    let urlCandidate = String(rawUrl || "").trim();
    let titleCandidate = String(rawTitle || "").trim();
    if (!urlCandidate) return null;

    // Kullanıcı tek kutuya "Başlık | https://..." veya "https://... | Başlık" yazdıysa otomatik ayır
    if (urlCandidate.includes("|")) {
      const parts = urlCandidate
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length >= 2) {
        const firstLooksLikeUrl =
          /^(https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,})/i.test(parts[0]) && !/\s/.test(parts[0]);
        if (firstLooksLikeUrl) {
          urlCandidate = parts[0];
          if (!titleCandidate) titleCandidate = parts.slice(1).join(" | ");
        } else {
          if (!titleCandidate) titleCandidate = parts[0];
          urlCandidate = parts.slice(1).join("|").trim();
        }
      }
    }

    if (!urlCandidate) return null;

    // Tehlikeli protokolleri kesin olarak reddet
    if (/^(javascript|data|vbscript|file|chrome|chrome-extension|about|blob):/i.test(urlCandidate)) {
      return null;
    }

    const withProtocol = /^https?:\/\//i.test(urlCandidate) ? urlCandidate : "https://" + urlCandidate;
    try {
      const parsed = new URL(withProtocol);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
      if (!parsed.hostname || (!parsed.hostname.includes(".") && parsed.hostname !== "localhost")) {
        return null;
      }

      let finalTitle = titleCandidate;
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

  const CATEGORY_KEYS = {
    "Ders Notu": "cat.note",
    "Soru / Araştır": "cat.question",
    "Önemli Tanım": "cat.important",
    "Kelime / İfade": "cat.concept",
    "Yorum": "cat.idea"
  };

  function categoryLabel(value) {
    const v = value || "Ders Notu";
    return Object.prototype.hasOwnProperty.call(CATEGORY_KEYS, v) ? T(CATEGORY_KEYS[v]) : v;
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

  document.getElementById("phrase-notes-highlight-styles")?.remove();
  document.getElementById("phrase-notes-root")?.remove();

  const pageStyle = document.createElement("style");
  pageStyle.id = "phrase-notes-highlight-styles";
  pageStyle.textContent = `
    mark.pn-highlight {
      background-color: rgba(59, 130, 246, 0.32) !important;
      border-bottom: 2.5px solid #2563eb !important;
      color: inherit !important;
      padding: 1px 2px !important;
      margin: 0 !important;
      border-radius: 3px !important;
      cursor: pointer !important;
      display: inline !important;
      font: inherit !important;
      transition: background-color 0.15s ease, box-shadow 0.2s ease !important;
      box-decoration-break: clone !important;
      -webkit-box-decoration-break: clone !important;
    }
    mark.pn-highlight:hover {
      background-color: rgba(59, 130, 246, 0.48) !important;
    }
    mark.pn-highlight[data-pn-color="yellow"] {
      background-color: rgba(250, 204, 21, 0.42) !important;
      border-bottom-color: #ca8a04 !important;
    }
    mark.pn-highlight[data-pn-color="yellow"]:hover {
      background-color: rgba(250, 204, 21, 0.60) !important;
    }
    mark.pn-highlight[data-pn-color="green"] {
      background-color: rgba(34, 197, 94, 0.32) !important;
      border-bottom-color: #16a34a !important;
    }
    mark.pn-highlight[data-pn-color="green"]:hover {
      background-color: rgba(34, 197, 94, 0.48) !important;
    }
    mark.pn-highlight[data-pn-color="pink"] {
      background-color: rgba(236, 72, 153, 0.30) !important;
      border-bottom-color: #db2777 !important;
    }
    mark.pn-highlight[data-pn-color="pink"]:hover {
      background-color: rgba(236, 72, 153, 0.46) !important;
    }
    mark.pn-highlight.pn-flash-focus {
      box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.55) !important;
    }
  `;
  (document.head || document.documentElement).appendChild(pageStyle);

  const host = document.createElement("div");
  host.id = "phrase-notes-root";
  host.dataset.theme = "light";
  host.style.cssText =
    "all: initial; position: fixed; z-index: 2147483647; top: 0; left: 0; width: 0; height: 0; pointer-events: none;";
  const shadow = host.attachShadow({ mode: "open" });

  shadow.innerHTML = `
    <style>
      :host {
        --pn-bg: #ffffff;
        --pn-bg-sub: #f8fafc;
        --pn-bg-muted: #f1f5f9;
        --pn-text: #0f172a;
        --pn-text-sub: #475569;
        --pn-text-muted: #64748b;
        --pn-border: #e2e8f0;
        --pn-border-strong: #cbd5e1;
        --pn-accent: #2563eb;
        --pn-accent-hover: #1d4ed8;
        --pn-accent-soft: #eff6ff;
        --pn-accent-border: #bfdbfe;
        --pn-accent-text: #1d4ed8;
        --pn-btn-text: #ffffff;
        --pn-shadow: 0 16px 36px rgba(15, 23, 42, 0.20), 0 2px 8px rgba(15, 23, 42, 0.08);
        --pn-pill-shadow: 0 10px 26px rgba(15, 23, 42, 0.22), 0 2px 6px rgba(15, 23, 42, 0.10);
      }

      :host([data-theme="dark"]) {
        --pn-bg: #0f172a;
        --pn-bg-sub: #1e293b;
        --pn-bg-muted: #334155;
        --pn-text: #f8fafc;
        --pn-text-sub: #cbd5e1;
        --pn-text-muted: #94a3b8;
        --pn-border: #334155;
        --pn-border-strong: #475569;
        --pn-accent: #3b82f6;
        --pn-accent-hover: #2563eb;
        --pn-accent-soft: rgba(59, 130, 246, 0.18);
        --pn-accent-border: rgba(96, 165, 250, 0.36);
        --pn-accent-text: #93c5fd;
        --pn-btn-text: #ffffff;
        --pn-shadow: 0 18px 42px rgba(2, 6, 23, 0.65), 0 2px 10px rgba(2, 6, 23, 0.42);
        --pn-pill-shadow: 0 12px 28px rgba(2, 6, 23, 0.62);
      }

      :host([data-theme="sepia"]) {
        --pn-bg: #fbf7f0;
        --pn-bg-sub: #f3ece0;
        --pn-bg-muted: #e8decb;
        --pn-text: #2c221e;
        --pn-text-sub: #5c4938;
        --pn-text-muted: #7c6855;
        --pn-border: #dfd3be;
        --pn-border-strong: #cbbba0;
        --pn-accent: #b45309;
        --pn-accent-hover: #92400e;
        --pn-accent-soft: #fef3c7;
        --pn-accent-border: #fde68a;
        --pn-accent-text: #92400e;
        --pn-btn-text: #ffffff;
        --pn-shadow: 0 16px 36px rgba(66, 42, 20, 0.22), 0 2px 8px rgba(66, 42, 20, 0.10);
        --pn-pill-shadow: 0 10px 24px rgba(66, 42, 20, 0.24);
      }

      :host([data-theme="nord"]) {
        --pn-bg: #2e3440;
        --pn-bg-sub: #3b4252;
        --pn-bg-muted: #434c5e;
        --pn-text: #eceff4;
        --pn-text-sub: #d8dee9;
        --pn-text-muted: #9aa5b8;
        --pn-border: #4c566a;
        --pn-border-strong: #5e6779;
        --pn-accent: #5e81ac;
        --pn-accent-hover: #81a1c1;
        --pn-accent-soft: rgba(136, 192, 208, 0.16);
        --pn-accent-border: rgba(136, 192, 208, 0.35);
        --pn-accent-text: #88c0d0;
        --pn-btn-text: #eceff4;
        --pn-shadow: 0 18px 40px rgba(15, 19, 26, 0.58);
        --pn-pill-shadow: 0 12px 28px rgba(15, 19, 26, 0.55);
      }

      :host([data-theme="sage"]) {
        --pn-bg: #f4f7f4;
        --pn-bg-sub: #e9efe9;
        --pn-bg-muted: #dce6dc;
        --pn-text: #1c2b21;
        --pn-text-sub: #3d5245;
        --pn-text-muted: #5c7464;
        --pn-border: #cfe0d2;
        --pn-border-strong: #b5ccb9;
        --pn-accent: #15803d;
        --pn-accent-hover: #166534;
        --pn-accent-soft: #dcfce7;
        --pn-accent-border: #bbf7d0;
        --pn-accent-text: #166534;
        --pn-btn-text: #ffffff;
        --pn-shadow: 0 16px 36px rgba(20, 45, 28, 0.18), 0 2px 8px rgba(20, 45, 28, 0.08);
        --pn-pill-shadow: 0 10px 24px rgba(20, 45, 28, 0.20);
      }

      * {
        box-sizing: border-box;
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      [hidden] {
        display: none !important;
      }
      button:focus-visible,
      a:focus-visible {
        outline: 2px solid var(--pn-accent);
        outline-offset: 2px;
      }

      @keyframes pn-pop {
        from {
          opacity: 0;
          transform: translateY(4px) scale(0.97);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }

      .pdf-open-banner {
        position: fixed;
        top: 16px;
        right: 24px;
        pointer-events: auto;
        display: flex;
        align-items: center;
        gap: 10px;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1.5px solid var(--pn-accent);
        border-radius: 999px;
        padding: 9px 16px;
        box-shadow: var(--pn-shadow);
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .pdf-open-banner:hover {
        transform: translateY(-1px);
      }

      /* 1. FLOATING SELECTION PILL TOOLBAR (.selection-pill) */
      .selection-pill {
        position: fixed;
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 36px;
        padding: 4px 8px;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 999px;
        box-shadow: var(--pn-pill-shadow);
        user-select: none;
        animation: pn-pop 0.13s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .pill-colors {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 0 2px;
      }
      .pill-color-dot {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        transition: transform 0.12s ease, box-shadow 0.12s ease;
        position: relative;
      }
      .pill-color-dot:hover {
        transform: scale(1.18);
      }
      .pill-color-dot.active {
        border-color: var(--pn-text);
        box-shadow: 0 0 0 1.5px var(--pn-bg) inset;
        transform: scale(1.12);
      }
      .pill-divider {
        width: 1px;
        height: 18px;
        background: var(--pn-border-strong);
        margin: 0 2px;
      }
      .pill-action-btn {
        background: transparent;
        color: var(--pn-text);
        border: none;
        border-radius: 999px;
        padding: 4px 8px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        white-space: nowrap;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .pill-action-btn:hover {
        background: var(--pn-bg-muted);
        color: var(--pn-accent-text);
      }
      .pill-scholar-btn {
        padding: 4px 7px;
        font-size: 13px;
      }
      .pill-saved-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: #16a34a;
        display: inline-block;
        margin-left: 1px;
      }
      .pill-feedback {
        font-size: 11px;
        font-weight: 700;
        color: #16a34a;
        padding: 2px 6px;
        background: rgba(22, 163, 74, 0.12);
        border-radius: 999px;
        white-space: nowrap;
      }

      /* HOVER CARD */
      .hover-card {
        position: fixed;
        pointer-events: auto;
        width: 335px;
        max-width: calc(100vw - 24px);
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 12px;
        padding: 11px 13px;
        box-shadow: var(--pn-shadow);
        animation: pn-pop 0.14s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .hover-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 7px;
      }
      .hover-tag {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 10.5px;
        font-weight: 700;
        letter-spacing: 0.02em;
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
      }
      .hover-tag-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--pn-accent);
      }
      .hover-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .hover-btn {
        background: var(--pn-bg-muted);
        color: var(--pn-text-sub);
        border: 1px solid var(--pn-border);
        border-radius: 6px;
        padding: 3px 7px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .hover-btn:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
      }
      .hover-btn-danger:hover {
        background: rgba(239, 68, 68, 0.15);
        color: #dc2626;
        border-color: rgba(239, 68, 68, 0.3);
      }
      .hover-meaning {
        font-size: 13px;
        line-height: 1.45;
        font-weight: 500;
        color: var(--pn-text);
        margin: 0;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .hover-example {
        margin: 6px 0 0;
        padding-top: 6px;
        border-top: 1px solid var(--pn-border);
        font-size: 12px;
        line-height: 1.4;
        color: var(--pn-text-muted);
        font-style: italic;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .hover-links {
        margin-top: 7px;
        padding-top: 7px;
        border-top: 1px solid var(--pn-border);
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .hover-link-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 11px;
        font-weight: 600;
        color: var(--pn-accent-text);
        background: var(--pn-accent-soft);
        border: 1px solid var(--pn-accent-border);
        border-radius: 999px;
        padding: 2px 8px;
        text-decoration: none;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .hover-link-chip:hover {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
      }

      /* 2. ULTRA-KOMPAKT NOT & ARAŞTIRMA KARTI (.popup) */
      .popup {
        position: fixed;
        pointer-events: auto;
        width: 352px;
        max-width: calc(100vw - 24px);
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 14px;
        box-shadow: var(--pn-shadow);
        overflow: hidden;
        animation: pn-pop 0.14s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .popup-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 8px 10px 6px;
        background: var(--pn-bg-sub);
        border-bottom: 1px solid var(--pn-border);
      }
      .color-picker {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-shrink: 0;
      }
      .color-swatch {
        width: 16px;
        height: 16px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        transition: transform 0.12s ease;
      }
      .color-swatch:hover {
        transform: scale(1.15);
      }
      .color-swatch.active {
        border-color: var(--pn-text);
        box-shadow: 0 0 0 1.5px var(--pn-bg) inset;
        transform: scale(1.1);
      }
      .category-chips {
        display: flex;
        align-items: center;
        gap: 3px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      .category-chips::-webkit-scrollbar {
        display: none;
      }
      .cat-chip {
        background: transparent;
        color: var(--pn-text-sub);
        border: 1px solid transparent;
        border-radius: 999px;
        padding: 2px 6px;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.12s ease;
      }
      .cat-chip:hover {
        background: var(--pn-bg-muted);
        color: var(--pn-text);
      }
      .cat-chip.active {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent-border);
      }
      .header-actions {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        flex-shrink: 0;
      }
      .icon-btn {
        background: transparent;
        border: none;
        color: var(--pn-text-muted);
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        padding: 3px 5px;
        border-radius: 6px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .icon-btn:hover {
        background: var(--pn-bg-muted);
        color: var(--pn-text);
      }
      .close-btn {
        font-size: 16px;
        line-height: 1;
        padding: 2px 6px;
      }

      .body {
        padding: 9px 11px 10px;
        display: grid;
        gap: 8px;
      }
      .phrase-quote-row {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .phrase-preview {
        flex: 1;
        min-width: 0;
        font-size: 11.5px;
        font-weight: 600;
        font-style: italic;
        color: var(--pn-text-sub);
        border-left: 3px solid var(--pn-accent);
        padding: 2px 0 2px 7px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .badge {
        font-size: 10px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        flex-shrink: 0;
      }

      form {
        display: grid;
        gap: 7px;
        margin: 0;
      }
      textarea,
      .text-input {
        width: 100%;
        font: 12.5px/1.45 system-ui, -apple-system, sans-serif;
        color: var(--pn-text);
        background: var(--pn-bg-sub);
        border: 1px solid var(--pn-border-strong);
        border-radius: 8px;
        padding: 7px 9px;
        transition: border-color 0.12s ease, background-color 0.12s ease;
      }
      textarea::placeholder,
      .text-input::placeholder {
        color: var(--pn-text-muted);
      }
      textarea {
        resize: vertical;
        min-height: 48px;
        max-height: 140px;
      }
      textarea:focus,
      .text-input:focus {
        outline: none;
        border-color: var(--pn-accent);
        background: var(--pn-bg);
        box-shadow: 0 0 0 2px var(--pn-accent-soft);
      }

      /* Pratik Tek Satırlık Araştırma Linki Bölümü */
      .links-section {
        display: grid;
        gap: 5px;
      }
      .links-chip-list {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .link-chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        background: var(--pn-accent-soft);
        border: 1px solid var(--pn-accent-border);
        border-radius: 999px;
        padding: 2px 7px 2px 8px;
        font-size: 11px;
        font-weight: 600;
        color: var(--pn-accent-text);
        max-width: 100%;
      }
      .link-chip a {
        color: inherit;
        text-decoration: none;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 220px;
      }
      .link-chip a:hover {
        text-decoration: underline;
      }
      .link-chip-remove {
        background: transparent;
        border: none;
        color: var(--pn-text-muted);
        cursor: pointer;
        font-size: 13px;
        line-height: 1;
        padding: 0 2px;
        border-radius: 50%;
      }
      .link-chip-remove:hover {
        color: #dc2626;
      }
      .link-add-row {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 5px;
        align-items: center;
      }
      .link-add-row .text-input {
        padding: 5px 8px;
        font-size: 11.5px;
      }
      .link-add-btn {
        cursor: pointer;
        background: var(--pn-bg-muted);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 8px;
        padding: 5px 9px;
        font-size: 11.5px;
        font-weight: 600;
        white-space: nowrap;
        transition: background-color 0.12s ease, border-color 0.12s ease;
      }
      .link-add-btn:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent-border);
      }

      /* 1-Tıkla Hızlı Araştırma Çipleri */
      .quick-research-row {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .quick-research-pill {
        display: inline-flex;
        align-items: center;
        background: var(--pn-bg-sub);
        border: 1px solid var(--pn-border);
        border-radius: 999px;
        overflow: hidden;
        font-size: 10.5px;
        font-weight: 600;
      }
      .quick-research-open {
        background: transparent;
        border: none;
        color: var(--pn-text-sub);
        padding: 3px 7px;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .quick-research-open:hover {
        background: var(--pn-bg-muted);
        color: var(--pn-text);
      }
      .quick-research-attach {
        background: transparent;
        border: none;
        border-left: 1px solid var(--pn-border);
        color: var(--pn-accent-text);
        padding: 3px 6px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .quick-research-attach:hover {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-top: 2px;
      }
      .status {
        font-size: 11px;
        font-weight: 600;
        color: #16a34a;
        min-height: 15px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .status.error {
        color: #dc2626;
      }
      .status.info {
        color: var(--pn-text-sub);
      }
      .status-undo {
        margin-left: 6px;
        background: transparent;
        border: none;
        padding: 0;
        font: inherit;
        font-weight: 700;
        color: var(--pn-accent-text);
        text-decoration: underline;
        cursor: pointer;
      }
      .buttons {
        display: flex;
        align-items: center;
        gap: 5px;
        margin-left: auto;
        flex-shrink: 0;
      }
      button.primary {
        cursor: pointer;
        background: var(--pn-accent);
        color: var(--pn-btn-text);
        border: 1px solid var(--pn-accent);
        border-radius: 8px;
        padding: 5px 12px;
        font-size: 12px;
        font-weight: 600;
        transition: background-color 0.12s ease;
      }
      button.primary:hover {
        background: var(--pn-accent-hover);
      }
      button.danger {
        cursor: pointer;
        background: transparent;
        color: #dc2626;
        border: 1px solid rgba(220, 38, 38, 0.35);
        border-radius: 8px;
        padding: 5px 9px;
        font-size: 11.5px;
        font-weight: 600;
      }
      button.danger:hover {
        background: rgba(220, 38, 38, 0.1);
      }
      button:disabled {
        opacity: 0.55;
        cursor: wait;
      }

      /* SAYFA İÇİ YÜZEN ROZET & NOT ÇEKMECESİ (MINI DOCK) */
      .dock-badge {
        position: fixed;
        right: 18px;
        bottom: 18px;
        pointer-events: auto;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 999px;
        padding: 7px 13px;
        font-size: 12.5px;
        font-weight: 600;
        box-shadow: var(--pn-shadow);
        cursor: pointer;
        user-select: none;
        transition: transform 0.14s ease, border-color 0.14s ease;
      }
      .dock-badge:hover {
        border-color: var(--pn-accent);
        transform: translateY(-1px);
      }
      .dock-badge-count {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
        border-radius: 999px;
        padding: 1px 7px;
        font-size: 11px;
        font-weight: 700;
      }

      .mini-dock {
        position: fixed;
        right: 16px;
        bottom: 16px;
        pointer-events: auto;
        width: 350px;
        max-width: calc(100vw - 24px);
        max-height: min(560px, calc(100vh - 32px));
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 14px;
        box-shadow: var(--pn-shadow);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: pn-pop 0.15s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .dock-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 9px 11px;
        background: var(--pn-bg-sub);
        color: var(--pn-text);
        border-bottom: 1px solid var(--pn-border);
      }
      .dock-title {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 13px;
        font-weight: 700;
      }
      .dock-theme-bar {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        background: var(--pn-bg-muted);
        padding: 2px 4px;
        border-radius: 999px;
      }
      .theme-dot-btn {
        background: transparent;
        border: none;
        border-radius: 999px;
        width: 20px;
        height: 20px;
        font-size: 11px;
        line-height: 1;
        padding: 0;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        opacity: 0.65;
        transition: opacity 0.12s ease, background-color 0.12s ease, transform 0.12s ease;
      }
      .theme-dot-btn:hover {
        opacity: 1;
        transform: scale(1.12);
      }
      .theme-dot-btn.active {
        opacity: 1;
        background: var(--pn-bg);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.16);
      }
      .dock-header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .dock-header-btn {
        background: var(--pn-bg-muted);
        color: var(--pn-text-sub);
        border: 1px solid var(--pn-border);
        border-radius: 6px;
        padding: 3px 7px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .dock-header-btn:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
      }
      .dock-controls {
        padding: 8px 10px;
        background: var(--pn-bg-sub);
        border-bottom: 1px solid var(--pn-border);
        display: grid;
        gap: 6px;
      }
      .dock-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px;
        background: var(--pn-bg-muted);
        padding: 3px;
        border-radius: 8px;
      }
      .dock-tab {
        background: transparent;
        border: none;
        border-radius: 6px;
        padding: 4px 8px;
        font-size: 11.5px;
        font-weight: 600;
        color: var(--pn-text-sub);
        cursor: pointer;
      }
      .dock-tab.active {
        background: var(--pn-bg);
        color: var(--pn-text);
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.1);
      }
      .dock-list {
        flex: 1;
        overflow-y: auto;
        padding: 8px 10px;
        display: flex;
        flex-direction: column;
        gap: 7px;
      }
      .dock-empty {
        text-align: center;
        padding: 20px 10px;
        font-size: 12px;
        color: var(--pn-text-muted);
        line-height: 1.45;
      }
      .dock-card {
        background: var(--pn-bg-sub);
        border: 1px solid var(--pn-border);
        border-left: 3.5px solid #2563eb;
        border-radius: 9px;
        padding: 8px 10px;
        display: grid;
        gap: 5px;
        cursor: pointer;
        transition: box-shadow 0.12s ease, border-color 0.12s ease;
      }
      .dock-card:hover {
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
      }
      .dock-card[data-color="yellow"] { border-left-color: #eab308; }
      .dock-card[data-color="green"] { border-left-color: #16a34a; }
      .dock-card[data-color="pink"] { border-left-color: #db2777; }
      .dock-card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 4px;
      }
      .dock-card-cat {
        font-size: 10.5px;
        font-weight: 700;
        color: var(--pn-text-sub);
        background: var(--pn-bg-muted);
        padding: 1px 6px;
        border-radius: 4px;
      }
      .dock-card-actions {
        display: flex;
        align-items: center;
        gap: 3px;
      }
      .dock-mini-btn {
        background: var(--pn-bg);
        border: 1px solid var(--pn-border);
        border-radius: 5px;
        padding: 2px 6px;
        font-size: 10.5px;
        font-weight: 600;
        color: var(--pn-text-sub);
        cursor: pointer;
        text-decoration: none;
      }
      .dock-mini-btn:hover {
        background: var(--pn-bg-muted);
        color: var(--pn-text);
      }
      .dock-mini-btn.del:hover {
        background: rgba(220, 38, 38, 0.12);
        color: #dc2626;
      }
      .dock-card-phrase {
        font-size: 12px;
        font-weight: 700;
        color: var(--pn-text);
        line-height: 1.35;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .dock-card-meaning {
        font-size: 11.5px;
        color: var(--pn-text-sub);
        line-height: 1.35;
        white-space: pre-wrap;
      }
      .dock-card-links {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        margin-top: 2px;
      }
      .dock-footer {
        padding: 6px 10px;
        background: var(--pn-bg-sub);
        border-top: 1px solid var(--pn-border);
        font-size: 10.5px;
        color: var(--pn-text-muted);
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
    </style>

    <button id="pdf-open-banner" class="pdf-open-banner" type="button" hidden>
      <span data-i18n="cs.pdf_banner">📕 Open this PDF in the Phrase Notes workspace (add notes & links)</span>
    </button>

    <!-- 1. FLOATING SELECTION PILL TOOLBAR -->
    <div id="trigger" class="selection-pill trigger" role="toolbar" aria-label="Phrase Notes selection toolbar" data-i18n-aria="cs.pill_aria" hidden>
      <div class="pill-colors" role="group" aria-label="One-click highlight" data-i18n-aria="cs.pill_colors">
        <button type="button" class="pill-color-dot" data-pill-color="blue" title="Highlight (one click save)" style="background:#3b82f6"></button>
        <button type="button" class="pill-color-dot" data-pill-color="yellow" title="Highlight (one click save)" style="background:#eab308"></button>
        <button type="button" class="pill-color-dot" data-pill-color="green" title="Highlight (one click save)" style="background:#22c55e"></button>
        <button type="button" class="pill-color-dot" data-pill-color="pink" title="Highlight (one click save)" style="background:#ec4899"></button>
      </div>
      <span class="pill-divider" aria-hidden="true"></span>
      <button id="pill-note-btn" type="button" class="pill-action-btn" title="Add or edit note" data-i18n-title="cs.pill_note_title">
        <span data-i18n="cs.pill_note">✏️ Note</span>
        <span id="trigger-dot" class="pill-saved-dot" hidden></span>
      </button>
      <button id="pill-link-btn" type="button" class="pill-action-btn" title="Add link" data-i18n-title="cs.add_link">
        <span data-i18n="cs.pill_link">🔗 Link</span>
      </button>
      <span class="pill-divider" aria-hidden="true"></span>
      <button id="pill-scholar-btn" type="button" class="pill-action-btn pill-scholar-btn" title="Search Google Scholar" data-i18n-title="cs.scholar_title">
        <span>🎓</span>
      </button>
      <span id="pill-feedback" class="pill-feedback" hidden data-i18n="cs.highlighted">✓ Highlighted</span>
    </div>

    <!-- HOVER CARD -->
    <div id="hover-card" class="hover-card" role="tooltip" hidden>
      <div class="hover-top">
        <span id="hover-tag" class="hover-tag">
          <span id="hover-dot" class="hover-tag-dot"></span>
          <span id="hover-category">Note</span>
        </span>
        <div class="hover-actions">
          <a id="hover-scholar" class="hover-btn" target="_blank" rel="noopener noreferrer" title="Search selected text on Google Scholar" data-i18n-title="cs.scholar_sel_title">🎓 Scholar</a>
          <button id="hover-edit" class="hover-btn" type="button" data-i18n="common.edit">Edit</button>
          <button id="hover-delete" class="hover-btn hover-btn-danger" type="button" title="Delete note and highlight" data-i18n-title="cs.hover_delete_title" data-i18n="common.delete">Delete</button>
        </div>
      </div>
      <p id="hover-meaning" class="hover-meaning"></p>
      <p id="hover-example" class="hover-example" hidden></p>
      <div id="hover-links" class="hover-links" hidden></div>
    </div>

    <!-- 2. ULTRA-KOMPAKT NOT & ARAŞTIRMA LİNKİ KARTI (.popup) -->
    <section id="popup" class="popup" role="dialog" aria-modal="false" aria-label="Phrase Notes" hidden>
      <header class="popup-top-bar">
        <div class="color-picker" role="radiogroup" aria-label="Highlight color" data-i18n-aria="popup.color_label">
          <button type="button" class="color-swatch active" data-color="blue" title="Highlight color" style="background:#3b82f6"></button>
          <button type="button" class="color-swatch" data-color="yellow" title="Highlight color" style="background:#eab308"></button>
          <button type="button" class="color-swatch" data-color="green" title="Highlight color" style="background:#22c55e"></button>
          <button type="button" class="color-swatch" data-color="pink" title="Highlight color" style="background:#ec4899"></button>
        </div>
        <div id="category-chips" class="category-chips" role="radiogroup" aria-label="Note category" data-i18n-aria="cs.category_aria">
          <button type="button" class="cat-chip active" data-cat="Ders Notu" title="Note" data-i18n-title="cat.note" data-i18n="cs.chip_note">📌 Note</button>
          <button type="button" class="cat-chip" data-cat="Soru / Araştır" title="Question / Task" data-i18n-title="cat.question" data-i18n="cs.chip_question">❓ Question / Task</button>
          <button type="button" class="cat-chip" data-cat="Önemli Tanım" title="Important" data-i18n-title="cat.important" data-i18n="cs.chip_important">⭐ Important</button>
          <button type="button" class="cat-chip" data-cat="Kelime / İfade" title="Concept" data-i18n-title="cat.concept" data-i18n="cs.chip_concept">🔤 Concept</button>
        </div>
        <div class="header-actions">
          <button id="open-all" class="icon-btn" type="button" title="Open full panel" aria-label="Open full panel" data-i18n-title="cs.open_full" data-i18n-aria="cs.open_full">↗</button>
          <button id="close" class="icon-btn close-btn" type="button" title="Close" aria-label="Close" data-i18n-title="common.close" data-i18n-aria="common.close">×</button>
        </div>
      </header>
      <div class="body">
        <div class="phrase-quote-row">
          <div id="phrase-display" class="phrase-preview"></div>
          <span id="saved-badge" class="badge" hidden data-i18n="cs.saved_badge">Saved</span>
        </div>
        <form id="note-form">
          <input type="hidden" name="category" value="Ders Notu">
          <input type="hidden" name="example" value="">
          <input id="popup-link-title" type="hidden" value="">

          <textarea name="meaning" rows="2" aria-label="Note" placeholder="Your note... (Ctrl+Enter to save · Esc to close)" data-i18n-aria="cs.note_aria" data-i18n-placeholder="cs.note_placeholder"></textarea>

          <div class="links-section">
            <div id="popup-links-list" class="links-chip-list" hidden></div>
            <div class="link-add-row">
              <input id="popup-link-url" type="text" class="text-input" aria-label="Source link" placeholder="🔗 Paste a source or related link (https://...)" data-i18n-aria="cs.link_aria" data-i18n-placeholder="cs.link_placeholder">
              <button id="popup-link-add" type="button" class="link-add-btn" data-i18n="cs.add_btn">+ Add</button>
            </div>
            <div class="quick-research-row" aria-label="Quick search" data-i18n-aria="cs.quick_aria">
              <span class="quick-research-pill">
                <button type="button" class="quick-research-open" data-engine="scholar" title="Search Google Scholar in a new tab" data-i18n-title="cs.q_scholar_open" data-i18n="cs.q_scholar">🎓 Scholar</button>
                <button type="button" class="quick-research-attach" data-engine="scholar" title="Attach Scholar search link to this note" data-i18n-title="cs.q_scholar_attach">+</button>
              </span>
              <span class="quick-research-pill">
                <button type="button" class="quick-research-open" data-engine="web" title="Search the web in a new tab" data-i18n-title="cs.q_web_open" data-i18n="cs.q_web">🌐 Web</button>
                <button type="button" class="quick-research-attach" data-engine="web" title="Attach web search link to this note" data-i18n-title="cs.q_web_attach">+</button>
              </span>
              <span class="quick-research-pill">
                <button type="button" class="quick-research-open" data-engine="wiki" title="Search Wikipedia" data-i18n-title="cs.q_wiki_open">📖 Wiki</button>
                <button type="button" class="quick-research-attach" data-engine="wiki" title="Attach Wikipedia link to this note" data-i18n-title="cs.q_wiki_attach">+</button>
              </span>
            </div>
          </div>

          <div class="footer">
            <span id="status" class="status" role="status"></span>
            <div class="buttons">
              <button id="delete-btn" class="danger" type="button" hidden data-i18n="common.delete">Delete</button>
              <button id="save-btn" class="primary" type="submit" data-i18n="cs.save_enter">Save ↵</button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <button id="dock-badge" class="dock-badge" type="button" title="View notes on this page (Alt+N)" data-i18n-title="cs.badge_title" hidden>
      <span data-i18n="cs.badge_text">📚 Page Notes</span>
      <span id="dock-badge-count" class="dock-badge-count">0</span>
    </button>

    <aside id="mini-dock" class="mini-dock" aria-label="In-page notes drawer" data-i18n-aria="cs.dock_aria" hidden>
      <header class="dock-header">
        <div class="dock-title">
          <span data-i18n="cs.dock_title">📚 Notes</span>
        </div>
        <div id="dock-theme-bar" class="dock-theme-bar" role="radiogroup" aria-label="Theme" data-i18n-aria="common.theme">
          <button type="button" class="theme-dot-btn active" data-theme-choice="light" title="Theme">☀️</button>
          <button type="button" class="theme-dot-btn" data-theme-choice="dark" title="Theme">🌙</button>
          <button type="button" class="theme-dot-btn" data-theme-choice="sepia" title="Theme">📜</button>
          <button type="button" class="theme-dot-btn" data-theme-choice="nord" title="Theme">🌊</button>
          <button type="button" class="theme-dot-btn" data-theme-choice="sage" title="Theme">🌿</button>
        </div>
        <div class="dock-header-actions">
          <button id="dock-open-dashboard" class="dock-header-btn" type="button" title="Full panel & PDF workspace" data-i18n-title="cs.dock_panel_title" data-i18n="cs.dock_panel">Panel ↗</button>
          <button id="dock-close" class="dock-header-btn" type="button" title="Minimize" data-i18n-title="cs.minimize">✕</button>
        </div>
      </header>
      <div class="dock-controls">
        <div class="dock-tabs">
          <button id="dock-tab-page" type="button" class="dock-tab active" data-tab="page">This page (0)</button>
          <button id="dock-tab-all" type="button" class="dock-tab" data-tab="all">All notes (0)</button>
        </div>
        <input id="dock-search" type="search" class="text-input" placeholder="Search text, notes or links..." data-i18n-placeholder="cs.dock_search">
      </div>
      <div id="dock-list" class="dock-list"></div>
      <footer class="dock-footer">
        <span data-i18n="cs.dock_hint">Click a card → jump to it on the page</span>
        <span data-i18n="cs.dock_shortcut">Shortcut: Alt+N</span>
      </footer>
    </aside>
  `;

  document.documentElement.appendChild(host);

  const pdfOpenBanner = shadow.getElementById("pdf-open-banner");
  const triggerBtn = shadow.getElementById("trigger");
  const triggerDot = shadow.getElementById("trigger-dot");
  const pillColorDots = Array.from(shadow.querySelectorAll(".pill-color-dot"));
  const pillNoteBtn = shadow.getElementById("pill-note-btn");
  const pillLinkBtn = shadow.getElementById("pill-link-btn");
  const pillScholarBtn = shadow.getElementById("pill-scholar-btn");
  const pillFeedback = shadow.getElementById("pill-feedback");

  const hoverCard = shadow.getElementById("hover-card");
  const hoverDot = shadow.getElementById("hover-dot");
  const hoverCategory = shadow.getElementById("hover-category");
  const hoverMeaning = shadow.getElementById("hover-meaning");
  const hoverExample = shadow.getElementById("hover-example");
  const hoverLinksEl = shadow.getElementById("hover-links");
  const hoverScholarLink = shadow.getElementById("hover-scholar");
  const hoverEditBtn = shadow.getElementById("hover-edit");
  const hoverDeleteBtn = shadow.getElementById("hover-delete");

  const popupEl = shadow.getElementById("popup");
  const savedBadge = shadow.getElementById("saved-badge");
  const openDockBtn = shadow.getElementById("open-dock-btn");
  const openAllBtn = shadow.getElementById("open-all");
  const closeBtn = shadow.getElementById("close");
  const phraseDisplay = shadow.getElementById("phrase-display");
  const form = shadow.getElementById("note-form");
  const meaningInput = form.elements.meaning;
  const exampleInput = form.elements.example;
  const categorySelect = form.elements.category;
  const categoryChipBtns = Array.from(shadow.querySelectorAll(".cat-chip"));
  const popupLinksList = shadow.getElementById("popup-links-list");
  const popupLinkTitleInput = shadow.getElementById("popup-link-title");
  const popupLinkUrlInput = shadow.getElementById("popup-link-url");
  const popupLinkAddBtn = shadow.getElementById("popup-link-add");
  const quickResearchOpenBtns = Array.from(shadow.querySelectorAll(".quick-research-open"));
  const quickResearchAttachBtns = Array.from(shadow.querySelectorAll(".quick-research-attach"));
  const colorSwatches = Array.from(shadow.querySelectorAll(".color-swatch"));
  const statusEl = shadow.getElementById("status");
  const deleteBtn = shadow.getElementById("delete-btn");
  const saveBtn = shadow.getElementById("save-btn");

  const dockBadge = shadow.getElementById("dock-badge");
  const dockBadgeCount = shadow.getElementById("dock-badge-count");
  const miniDock = shadow.getElementById("mini-dock");
  const themeDotBtns = Array.from(shadow.querySelectorAll(".theme-dot-btn"));
  const dockOpenDashboardBtn = shadow.getElementById("dock-open-dashboard");
  const dockCloseBtn = shadow.getElementById("dock-close");
  const dockTabPage = shadow.getElementById("dock-tab-page");
  const dockTabAll = shadow.getElementById("dock-tab-all");
  const dockSearch = shadow.getElementById("dock-search");
  const dockList = shadow.getElementById("dock-list");

  const isNativePdfViewer =
    document.contentType === "application/pdf" ||
    Boolean(document.querySelector('embed[type="application/pdf"]'));

  if (isNativePdfViewer) {
    pdfOpenBanner.hidden = false;
    pdfOpenBanner.addEventListener("click", () => {
      if (!isContextValid()) return;
      api.runtime.sendMessage({
        type: "open-pdf-reader",
        pdfUrl: location.href
      });
    });
  }

  let notesCache = {};
  let activeProfileId = "default";
  let currentTheme = "light";
  let currentPhrase = "";
  let currentAnchorRect = null;
  let currentSelectionRange = null;
  let currentPdfSelectionMeta = null;
  let existingKey = null;
  let existingNote = null;
  let selectedColor = "blue";
  let currentLinks = [];
  let hoveredKey = null;
  let hoverHideTimer = null;
  let pillFeedbackTimer = null;
  let activeDockTab = "page";

  function applyStaticI18n() {
    for (const el of shadow.querySelectorAll("[data-i18n]")) el.textContent = T(el.dataset.i18n);
    for (const el of shadow.querySelectorAll("[data-i18n-title]")) el.title = T(el.dataset.i18nTitle);
    for (const el of shadow.querySelectorAll("[data-i18n-aria]")) {
      el.setAttribute("aria-label", T(el.dataset.i18nAria));
    }
    for (const el of shadow.querySelectorAll("[data-i18n-placeholder]")) {
      el.placeholder = T(el.dataset.i18nPlaceholder);
    }
    for (const btn of pillColorDots) {
      btn.title = T("cs.pill_dot_title", { color: T("cs.color_" + btn.dataset.pillColor) });
    }
    for (const btn of colorSwatches) {
      btn.title = T("cs.swatch_title", { color: T("cs.color_" + btn.dataset.color) });
    }
    for (const btn of themeDotBtns) {
      btn.title = T("cs.theme_title", { theme: T("cs.theme_" + btn.dataset.themeChoice) });
    }
  }
  applyStaticI18n();

  const onLanguageChange = () => {
    if (!host.isConnected) return;
    applyStaticI18n();
    updateMiniDockUI();
    hoverCard.hidden = true;
  };
  if (i18nApi && typeof i18nApi.onLanguageChanged === "function") {
    i18nApi.onLanguageChanged(onLanguageChange);
  }

  function applyTheme(themeName) {
    const cleanTheme = VALID_THEMES.includes(themeName) ? themeName : "light";
    currentTheme = cleanTheme;
    host.dataset.theme = cleanTheme;
    for (const btn of themeDotBtns) {
      btn.classList.toggle("active", btn.dataset.themeChoice === cleanTheme);
    }
  }

  themeDotBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextTheme = btn.dataset.themeChoice || "light";
      applyTheme(nextTheme);
      if (isContextValid()) {
        api.storage.local.set({ pnTheme: nextTheme });
      }
    });
  });

  function setSelectedCategory(catValue) {
    const val = catValue || "Ders Notu";
    categorySelect.value = val;
    let matchedAny = false;
    for (const chip of categoryChipBtns) {
      const isMatch = chip.dataset.cat === val;
      chip.classList.toggle("active", isMatch);
      if (isMatch) matchedAny = true;
    }
    if (!matchedAny && categoryChipBtns.length > 0) {
      categoryChipBtns[0].classList.add("active");
    }
  }

  categoryChipBtns.forEach((chip) => {
    chip.addEventListener("click", () => {
      setSelectedCategory(chip.dataset.cat);
    });
  });

  function buildQuickResearchLink(engine, phraseText) {
    const q = (phraseText || currentPhrase || "").trim();
    const shortQ = q.length > 32 ? q.slice(0, 30) + "…" : q;
    if (engine === "scholar") {
      return {
        title: `Scholar: ${shortQ || T("cs.search")}`,
        url: "https://scholar.google.com/scholar?q=" + encodeURIComponent(q)
      };
    }
    if (engine === "wiki") {
      return {
        title: `Wiki: ${shortQ || T("cs.search")}`,
        url: "https://" + (getLang() === "tr" ? "tr" : "en") + ".wikipedia.org/w/index.php?search=" + encodeURIComponent(q)
      };
    }
    return {
      title: `Web: ${shortQ || T("cs.search")}`,
      url: "https://www.google.com/search?q=" + encodeURIComponent(q)
    };
  }

  quickResearchOpenBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = buildQuickResearchLink(btn.dataset.engine, currentPhrase);
      window.open(item.url, "_blank", "noopener,noreferrer");
    });
  });

  quickResearchAttachBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = buildQuickResearchLink(btn.dataset.engine, currentPhrase);
      const clean = sanitizeLinkItem(item.url, item.title);
      if (clean && !currentLinks.some((l) => l.url === clean.url)) {
        currentLinks.push(clean);
        renderPopupLinks();
        statusEl.classList.remove("error");
        statusEl.textContent = T("cs.link_added");
      }
    });
  });

  function normalizePhrase(text) {
    return (text || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");
  }

  function renderPopupLinks() {
    popupLinksList.replaceChildren();
    if (!currentLinks.length) {
      popupLinksList.hidden = true;
      return;
    }
    popupLinksList.hidden = false;
    currentLinks.forEach((item, index) => {
      const chip = document.createElement("span");
      chip.className = "link-chip";

      const anchor = document.createElement("a");
      anchor.href = item.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.title = item.url;
      anchor.textContent = `🔗 ${item.title} ↗`;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "link-chip-remove";
      removeBtn.title = T("cs.remove_link");
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        currentLinks.splice(index, 1);
        renderPopupLinks();
      });

      chip.append(anchor, removeBtn);
      popupLinksList.append(chip);
    });
  }

  function tryAddPendingPopupLink() {
    const rawUrl = popupLinkUrlInput.value.trim();
    const rawTitle = popupLinkTitleInput.value.trim();
    if (!rawUrl) {
      return { empty: true, ok: true };
    }
    const clean = sanitizeLinkItem(rawUrl, rawTitle);
    if (!clean) {
      statusEl.classList.add("error");
      statusEl.textContent = T("cs.link_invalid");
      return { empty: false, ok: false };
    }
    if (!currentLinks.some((l) => l.url === clean.url)) {
      currentLinks.push(clean);
    }
    popupLinkTitleInput.value = "";
    popupLinkUrlInput.value = "";
    statusEl.classList.remove("error");
    statusEl.textContent = "";
    renderPopupLinks();
    return { empty: false, ok: true };
  }

  popupLinkAddBtn.addEventListener("click", () => {
    tryAddPendingPopupLink();
  });

  [popupLinkTitleInput, popupLinkUrlInput].forEach((inp) => {
    inp.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        tryAddPendingPopupLink();
      }
    });
  });

  function createMarkElement(key, color) {
    const cKey = COLORS[color] ? color : "blue";
    const c = COLORS[cKey];
    const mark = document.createElement("mark");
    mark.className = "pn-highlight";
    mark.dataset.pnKey = key;
    mark.dataset.pnColor = cKey;
    mark.style.setProperty("background-color", c.bg, "important");
    mark.style.setProperty("border-bottom", `2.5px solid ${c.border}`, "important");
    mark.style.setProperty("color", "inherit", "important");
    mark.style.setProperty("padding", "1px 2px", "important");
    mark.style.setProperty("border-radius", "3px", "important");
    mark.style.setProperty("cursor", "pointer", "important");
    return mark;
  }

  function computePdfSelectionMeta(range) {
    if (!range) return null;
    const startEl =
      range.startContainer instanceof Element
        ? range.startContainer
        : range.startContainer?.parentElement;
    const pageEl = startEl?.closest(".pdf-page");
    if (!pageEl) return null;

    const pageNumber = Number(pageEl.dataset.pageNumber) || 1;
    const pageRect = pageEl.getBoundingClientRect();
    if (!pageRect.width || !pageRect.height) return null;

    const rawRects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 1 && r.height > 1
    );
    if (!rawRects.length) return null;

    const merged = [];
    for (const r of rawRects) {
      const last = merged[merged.length - 1];
      if (
        last &&
        Math.abs(last.top - r.top) < Math.min(last.height, r.height) * 0.55 &&
        r.left <= last.right + 14
      ) {
        const left = Math.min(last.left, r.left);
        const top = Math.min(last.top, r.top);
        const right = Math.max(last.right, r.right);
        const bottom = Math.max(last.bottom, r.bottom);
        merged[merged.length - 1] = {
          left,
          top,
          right,
          bottom,
          width: right - left,
          height: bottom - top
        };
      } else {
        merged.push({
          left: r.left,
          top: r.top,
          right: r.right,
          bottom: r.bottom,
          width: r.width,
          height: r.height
        });
      }
    }

    const pctRects = merged.map((r) => ({
      left: Number((((r.left - pageRect.left) / pageRect.width) * 100).toFixed(3)),
      top: Number((((r.top - pageRect.top) / pageRect.height) * 100).toFixed(3)),
      width: Number(((r.width / pageRect.width) * 100).toFixed(3)),
      height: Number(((r.height / pageRect.height) * 100).toFixed(3))
    }));

    return { pageNumber, rects: pctRects };
  }

  function paintRangeDirectly(range, key, color) {
    if (!range) return false;
    try {
      const common = range.commonAncestorContainer;
      if (!common) return false;

      if (range.startContainer === range.endContainer && range.startContainer.nodeType === Node.TEXT_NODE) {
        const textNode = range.startContainer;
        if (!textNode.parentNode || range.startOffset === range.endOffset) return false;
        const existingMark = textNode.parentElement?.closest("mark.pn-highlight");
        if (existingMark) {
          const cKey = COLORS[color] ? color : "blue";
          const c = COLORS[cKey];
          existingMark.dataset.pnKey = key;
          existingMark.dataset.pnColor = cKey;
          existingMark.style.setProperty("background-color", c.bg, "important");
          existingMark.style.setProperty("border-bottom", `2.5px solid ${c.border}`, "important");
          return true;
        }
        const matchNode = textNode.splitText(range.startOffset);
        matchNode.splitText(range.endOffset - range.startOffset);
        const mark = createMarkElement(key, color);
        matchNode.parentNode.insertBefore(mark, matchNode);
        mark.appendChild(matchNode);
        return true;
      }

      const rootNode = common.nodeType === Node.TEXT_NODE ? common.parentNode : common;
      const walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          if (!range.intersectsNode(node)) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent || host.contains(parent)) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (tag === "SCRIPT" || tag === "STYLE" || tag === "TEXTAREA" || tag === "INPUT") {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodesToWrap = [];
      let n;
      while ((n = walker.nextNode())) {
        nodesToWrap.push(n);
      }

      let wrappedAny = false;
      for (const node of nodesToWrap) {
        let start = node === range.startContainer ? range.startOffset : 0;
        let end = node === range.endContainer ? range.endOffset : node.nodeValue.length;
        if (start >= end) continue;

        let targetNode = node;
        if (start > 0) {
          targetNode = targetNode.splitText(start);
          end -= start;
        }
        if (end < targetNode.nodeValue.length) {
          targetNode.splitText(end);
        }

        const existingMark = targetNode.parentElement?.closest("mark.pn-highlight");
        if (existingMark) {
          const cKey = COLORS[color] ? color : "blue";
          const c = COLORS[cKey];
          existingMark.dataset.pnKey = key;
          existingMark.dataset.pnColor = cKey;
          existingMark.style.setProperty("background-color", c.bg, "important");
          existingMark.style.setProperty("border-bottom", `2.5px solid ${c.border}`, "important");
          wrappedAny = true;
        } else if (targetNode.parentNode) {
          const mark = createMarkElement(key, color);
          targetNode.parentNode.insertBefore(mark, targetNode);
          mark.appendChild(targetNode);
          wrappedAny = true;
        }
      }
      return wrappedAny;
    } catch {
      return false;
    }
  }

  function updateMarksForKey(key, color) {
    const cKey = COLORS[color] ? color : "blue";
    const c = COLORS[cKey];
    const marks = document.querySelectorAll(`.pn-highlight[data-pn-key="${CSS.escape(key)}"]`);
    marks.forEach((mark) => {
      mark.dataset.pnColor = cKey;
      mark.style.setProperty("background-color", c.bg, "important");
      mark.style.setProperty("border-bottom", `2.5px solid ${c.border}`, "important");
    });
    return marks.length > 0;
  }

  function unwrapMarksByKey(key) {
    const marks = document.querySelectorAll(`.pn-highlight[data-pn-key="${CSS.escape(key)}"]`);
    marks.forEach((mark) => {
      if (mark.classList.contains("pn-pdf-rect")) {
        mark.remove();
        return;
      }
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
      parent.normalize();
    });
  }

  function setSelectedColor(color) {
    selectedColor = COLORS[color] ? color : "blue";
    for (const btn of colorSwatches) {
      btn.classList.toggle("active", btn.dataset.color === selectedColor);
    }
    for (const dot of pillColorDots) {
      dot.classList.toggle("active", Boolean(existingKey) && dot.dataset.pillColor === selectedColor);
    }
    const c = COLORS[selectedColor];
    phraseDisplay.style.borderLeftColor = c.border;

    if (existingKey) {
      updateMarksForKey(existingKey, selectedColor);
    }
  }

  colorSwatches.forEach((btn) => {
    btn.addEventListener("click", () => setSelectedColor(btn.dataset.color));
  });

  async function refreshNotesCache() {
    if (!isContextValid()) return;
    try {
      const all = await api.storage.local.get(null);
      notesCache = {};
      if (typeof all.activeProfileId === "string" && all.activeProfileId) {
        activeProfileId = all.activeProfileId;
      }
      if (typeof all.pnTheme === "string" && VALID_THEMES.includes(all.pnTheme)) {
        applyTheme(all.pnTheme);
      }
      for (const [k, v] of Object.entries(all)) {
        if (k.startsWith("note:") && v && typeof v.phrase === "string") {
          notesCache[k] = v;
        }
      }
    } catch {
      // Bağlam geçersizse önbelleği koru
    }
  }

  function findExistingNoteInCache(phrase) {
    const target = normalizePhrase(phrase);
    if (!target) return null;
    const matches = Object.entries(notesCache)
      .filter(([, val]) => normalizePhrase(val.phrase) === target)
      .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
    return matches.length ? { key: matches[0][0], note: matches[0][1] } : null;
  }

  function syncExistingDOMMarks(scopeRoot = document) {
    const existingKeysOnPage = new Set();
    const marks = scopeRoot.querySelectorAll("mark.pn-highlight");
    marks.forEach((mark) => {
      const key = mark.dataset.pnKey;
      const note = key ? notesCache[key] : null;
      if (!note) {
        const parent = mark.parentNode;
        if (parent) {
          while (mark.firstChild) {
            parent.insertBefore(mark.firstChild, mark);
          }
          parent.removeChild(mark);
          parent.normalize();
        }
      } else {
        existingKeysOnPage.add(key);
        const cKey = COLORS[note.color] ? note.color : "blue";
        const c = COLORS[cKey];
        mark.dataset.pnColor = cKey;
        mark.style.setProperty("background-color", c.bg, "important");
        mark.style.setProperty("border-bottom", `2.5px solid ${c.border}`, "important");
      }
    });
    return existingKeysOnPage;
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function applyDOMHighlights() {
    if (isDashboardPage) {
      window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
    }

    const rootContainer = isDashboardPage
      ? document.getElementById("paper-body")
      : document.body;
    if (!rootContainer) {
      updateMiniDockUI();
      return;
    }

    const alreadyPaintedKeys = syncExistingDOMMarks(rootContainer);

    const entries = Object.entries(notesCache)
      .filter(([key, note]) => !alreadyPaintedKeys.has(key) && note.phrase && note.phrase.trim().length >= 2)
      .sort(([, a], [, b]) => b.phrase.length - a.phrase.length);

    if (entries.length) {
      const walker = document.createTreeWalker(rootContainer, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (parent.closest("mark.pn-highlight")) return NodeFilter.FILTER_REJECT;
          const tag = parent.tagName;
          if (
            tag === "SCRIPT" ||
            tag === "STYLE" ||
            tag === "NOSCRIPT" ||
            tag === "TEXTAREA" ||
            tag === "INPUT" ||
            tag === "MARK" ||
            parent.isContentEditable ||
            host.contains(parent)
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const textNodes = [];
      let current;
      while ((current = walker.nextNode())) {
        textNodes.push(current);
      }

      for (const [key, note] of entries) {
        const rawPhrase = note.phrase.trim();
        if (!rawPhrase) continue;
        const pattern = rawPhrase
          .split(/\s+/)
          .map(escapeRegex)
          .join("\\s+");
        let regex;
        try {
          regex = new RegExp(pattern, "i");
        } catch {
          continue;
        }

        const color = COLORS[note.color] ? note.color : "blue";
        let matched = false;

        for (let i = 0; i < textNodes.length; i++) {
          const node = textNodes[i];
          if (!node.parentNode || node.parentElement?.closest("mark.pn-highlight")) continue;
          const match = regex.exec(node.nodeValue);
          if (!match || match[0].length === 0) continue;

          try {
            const matchNode = node.splitText(match.index);
            const afterNode = matchNode.splitText(match[0].length);
            const mark = createMarkElement(key, color);
            matchNode.parentNode.insertBefore(mark, matchNode);
            mark.appendChild(matchNode);

            textNodes.splice(i + 1, 0, afterNode);
            matched = true;
          } catch {
            // Karmaşık DOM düğümü hatalarını atla
          }
        }

        if (!matched) {
          let fullText = "";
          const segments = [];
          for (const node of textNodes) {
            if (!node.parentNode || node.parentElement?.closest("mark.pn-highlight")) continue;
            const start = fullText.length;
            const val = node.nodeValue;
            fullText += val;
            segments.push({ node, start, end: fullText.length });
          }

          const crossMatch = regex.exec(fullText);
          if (crossMatch && crossMatch[0].length > 0) {
            const matchStart = crossMatch.index;
            const matchEnd = matchStart + crossMatch[0].length;
            const startSeg = segments.find((s) => matchStart >= s.start && matchStart < s.end);
            const endSeg = segments.find((s) => matchEnd > s.start && matchEnd <= s.end);
            if (startSeg && endSeg) {
              try {
                const range = document.createRange();
                range.setStart(startSeg.node, matchStart - startSeg.start);
                range.setEnd(endSeg.node, matchEnd - endSeg.start);
                paintRangeDirectly(range, key, color);
              } catch {
                // Range hatalarını atla
              }
            }
          }
        }
      }
    }

    updateMiniDockUI();
  }

  function getPageNotesEntries() {
    const paintedKeys = new Set();
    document.querySelectorAll(".pn-highlight[data-pn-key]").forEach((el) => {
      if (el.dataset.pnKey) paintedKeys.add(el.dataset.pnKey);
    });

    const currentUrlNoHash = location.href.split("#")[0];
    return Object.entries(notesCache)
      .filter(([key, note]) => {
        if (paintedKeys.has(key)) return true;
        if (note.source && note.source.split("#")[0] === currentUrlNoHash) return true;
        return false;
      })
      .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function updateMiniDockUI() {
    const allEntries = Object.entries(notesCache).sort(
      ([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0)
    );
    const pageEntries = getPageNotesEntries();

    dockBadgeCount.textContent = String(pageEntries.length);
    dockTabPage.textContent = T("cs.tab_page", { n: pageEntries.length });
    dockTabAll.textContent = T("cs.tab_all", { n: allEntries.length });

    if (!isDashboardPage && !isNativePdfViewer) {
      dockBadge.hidden = !miniDock.hidden || pageEntries.length === 0;
    } else {
      dockBadge.hidden = true;
    }

    if (miniDock.hidden) return;

    const query = dockSearch.value.trim().toLocaleLowerCase("tr");
    const sourceList = activeDockTab === "page" ? pageEntries : allEntries;
    const filtered = sourceList.filter(([, note]) => {
      if (!query) return true;
      const linksText = sanitizeLinksArray(note.links)
        .map((l) => `${l.title} ${l.url}`)
        .join(" ");
      const haystack = [note.phrase, note.meaning, note.example, note.category, note.pageTitle, linksText]
        .join(" ")
        .toLocaleLowerCase("tr");
      return haystack.includes(query);
    });

    dockList.replaceChildren();
    if (!filtered.length) {
      const empty = document.createElement("div");
      empty.className = "dock-empty";
      empty.textContent =
        activeDockTab === "page"
          ? T("cs.dock_empty_page")
          : T("cs.dock_empty_all");
      dockList.append(empty);
      return;
    }

    for (const [key, note] of filtered) {
      const card = document.createElement("div");
      card.className = "dock-card";
      card.dataset.color = COLORS[note.color] ? note.color : "blue";

      const top = document.createElement("div");
      top.className = "dock-card-top";

      const cat = document.createElement("span");
      cat.className = "dock-card-cat";
      cat.textContent = categoryLabel(note.category);

      const actions = document.createElement("div");
      actions.className = "dock-card-actions";

      const scholarBtn = document.createElement("a");
      scholarBtn.className = "dock-mini-btn";
      scholarBtn.href = "https://scholar.google.com/scholar?q=" + encodeURIComponent(note.phrase || "");
      scholarBtn.target = "_blank";
      scholarBtn.rel = "noopener noreferrer";
      scholarBtn.title = T("cs.scholar_title");
      scholarBtn.textContent = "🎓";
      scholarBtn.addEventListener("click", (e) => e.stopPropagation());

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "dock-mini-btn";
      editBtn.textContent = "✏️ " + T("common.edit");
      editBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const mark = document.querySelector(`.pn-highlight[data-pn-key="${CSS.escape(key)}"]`);
        const rect = mark ? mark.getBoundingClientRect() : card.getBoundingClientRect();
        openPopupForNote(key, note, rect);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "dock-mini-btn del";
      delBtn.textContent = "🗑️";
      delBtn.title = T("common.delete");
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await deleteNoteByKey(key);
      });

      actions.append(scholarBtn, editBtn, delBtn);
      top.append(cat, actions);

      const phraseEl = document.createElement("div");
      phraseEl.className = "dock-card-phrase";
      phraseEl.textContent = note.phrase;

      card.append(top, phraseEl);

      if (note.meaning) {
        const meaningEl = document.createElement("div");
        meaningEl.className = "dock-card-meaning";
        meaningEl.textContent = note.meaning;
        card.append(meaningEl);
      }

      const links = sanitizeLinksArray(note.links);
      if (links.length) {
        const linksWrap = document.createElement("div");
        linksWrap.className = "dock-card-links";
        for (const item of links) {
          const a = document.createElement("a");
          a.className = "link-chip";
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.title = item.url;
          a.textContent = `🔗 ${item.title} ↗`;
          a.addEventListener("click", (e) => e.stopPropagation());
          linksWrap.append(a);
        }
        card.append(linksWrap);
      }

      card.addEventListener("click", () => {
        const mark = document.querySelector(`.pn-highlight[data-pn-key="${CSS.escape(key)}"]`);
        if (mark) {
          mark.scrollIntoView({ behavior: "smooth", block: "center" });
          mark.classList.add("pn-flash-focus");
          setTimeout(() => mark.classList.remove("pn-flash-focus"), 1400);
        } else if (note.source && /^https?:\/\//i.test(note.source) && note.source !== location.href) {
          window.open(note.source, "_blank", "noopener,noreferrer");
        }
      });

      dockList.append(card);
    }
  }

  function toggleMiniDock(forceOpen) {
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : miniDock.hidden;
    miniDock.hidden = !shouldOpen;
    updateMiniDockUI();
    if (shouldOpen) {
      dockSearch.focus();
    }
  }

  dockBadge.addEventListener("click", () => toggleMiniDock(true));
  dockCloseBtn.addEventListener("click", () => toggleMiniDock(false));
  openDockBtn?.addEventListener("click", () => {
    popupEl.hidden = true;
    toggleMiniDock(true);
  });
  dockOpenDashboardBtn.addEventListener("click", () => {
    if (!isContextValid()) return;
    if (isDashboardPage) {
      toggleMiniDock(false);
      window.dispatchEvent(new CustomEvent("phrase-notes:switch-view", { detail: { view: "dashboard" } }));
      return;
    }
    api.runtime.sendMessage({ type: "open-notes" });
  });

  [dockTabPage, dockTabAll].forEach((btn) => {
    btn.addEventListener("click", () => {
      activeDockTab = btn.dataset.tab;
      dockTabPage.classList.toggle("active", activeDockTab === "page");
      dockTabAll.classList.toggle("active", activeDockTab === "all");
      updateMiniDockUI();
    });
  });

  dockSearch.addEventListener("input", updateMiniDockUI);

  function hideAll() {
    triggerBtn.hidden = true;
    pillFeedback.hidden = true;
    popupEl.hidden = true;
    hoverCard.hidden = true;
    statusEl.textContent = "";
    statusEl.classList.remove("error");
  }

  function positionTrigger(rect) {
    const pad = 10;
    const pillWidth = triggerBtn.offsetWidth || 268;
    const pillHeight = triggerBtn.offsetHeight || 36;

    const anchorCenter = rect.left + (rect.width || 40) / 2;
    let left = anchorCenter - pillWidth / 2;
    let top = rect.top - pillHeight - 8;

    if (top < pad) {
      top = rect.bottom + 8;
    }
    if (top + pillHeight + pad > window.innerHeight) {
      top = Math.max(pad, window.innerHeight - pillHeight - pad);
    }
    left = Math.min(Math.max(pad, left), window.innerWidth - pillWidth - pad);

    triggerBtn.style.left = `${Math.round(left)}px`;
    triggerBtn.style.top = `${Math.round(top)}px`;
  }

  function positionFloatingBox(boxEl, rect, defaultHeight = 260, gap = 6) {
    const pad = 12;
    const boxWidth = boxEl.offsetWidth || 352;
    const boxHeight = boxEl.offsetHeight || defaultHeight;

    const safeRect = rect || {
      left: Math.max(pad, (window.innerWidth - boxWidth) / 2),
      top: 100,
      bottom: 120,
      right: Math.max(pad, (window.innerWidth + boxWidth) / 2)
    };

    let left = safeRect.left;
    let top = safeRect.bottom + gap;

    if (left + boxWidth + pad > window.innerWidth) {
      left = window.innerWidth - boxWidth - pad;
    }
    left = Math.max(pad, left);

    if (top + boxHeight + pad > window.innerHeight) {
      const aboveTop = safeRect.top - boxHeight - gap;
      top = aboveTop >= pad ? aboveTop : Math.max(pad, window.innerHeight - boxHeight - pad);
    }

    boxEl.style.left = `${Math.round(left)}px`;
    boxEl.style.top = `${Math.round(top)}px`;
  }

  function isEditableTarget(node) {
    if (!node || !(node instanceof Element)) return false;
    return Boolean(node.closest("input, textarea, [contenteditable='true'], [contenteditable='']"));
  }

  function getSelectionInfo() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;

    const text = selection.toString().trim().replace(/\s+/g, " ");
    if (!text || text.length > 2000) return null;

    const anchorEl =
      selection.anchorNode instanceof Element
        ? selection.anchorNode
        : selection.anchorNode?.parentElement;
    if (isEditableTarget(anchorEl)) return null;

    if (isDashboardPage && (!anchorEl || !anchorEl.closest("#paper-body, #pdf-pages-container"))) {
      return null;
    }

    const range = selection.getRangeAt(0);
    const bounding = range.getBoundingClientRect();
    const rects = range.getClientRects();
    const rect =
      bounding && (bounding.width > 0 || bounding.height > 0)
        ? bounding
        : rects.length > 0
          ? rects[rects.length - 1]
          : null;
    if (!rect || (rect.width === 0 && rect.height === 0)) return null;

    return {
      text,
      rect,
      range: range.cloneRange(),
      pdfMeta: computePdfSelectionMeta(range)
    };
  }

  function syncPillActiveState() {
    triggerDot.hidden = !existingKey;
    const activeColor = existingNote?.color || selectedColor;
    for (const dot of pillColorDots) {
      dot.classList.toggle("active", Boolean(existingKey) && dot.dataset.pillColor === activeColor);
    }
  }

  function handleSelectionChange() {
    if (!popupEl.hidden) return;

    const info = getSelectionInfo();
    if (!info) {
      triggerBtn.hidden = true;
      pillFeedback.hidden = true;
      return;
    }

    currentPhrase = info.text;
    currentAnchorRect = info.rect;
    currentSelectionRange = info.range;
    currentPdfSelectionMeta = info.pdfMeta;

    const cachedMatch = findExistingNoteInCache(currentPhrase);
    existingKey = cachedMatch?.key ?? null;
    existingNote = cachedMatch?.note ?? null;
    pillFeedback.hidden = true;
    syncPillActiveState();

    hoverCard.hidden = true;
    triggerBtn.hidden = false;
    positionTrigger(currentAnchorRect);

    refreshNotesCache().then(() => {
      const updatedMatch = findExistingNoteInCache(currentPhrase);
      existingKey = updatedMatch?.key ?? null;
      existingNote = updatedMatch?.note ?? null;
      syncPillActiveState();
    });
  }

  function getActiveDocumentTitle() {
    if (!isDashboardPage) return "";
    return (
      document.getElementById("paper-title")?.textContent?.trim() ||
      document.getElementById("pdf-filename")?.textContent?.replace(/^📕\s*/, "")?.trim() ||
      document.getElementById("pdf-doc-title")?.textContent?.trim() ||
      "Workspace"
    );
  }

  async function quickHighlightFromPill(color) {
    if (!currentPhrase || !isContextValid()) return;
    selectedColor = COLORS[color] ? color : "blue";

    await refreshNotesCache();
    const match = findExistingNoteInCache(currentPhrase);
    if (match) {
      existingKey = match.key;
      existingNote = match.note;
    }

    const currentDocTitle = getActiveDocumentTitle();
    const effectiveProfile =
      existingNote?.profileId ||
      (activeProfileId && activeProfileId !== "all" ? activeProfileId : "default");

    const key = existingKey || "note:" + crypto.randomUUID();
    const noteData = {
      phrase: existingNote?.phrase ?? currentPhrase,
      source:
        existingNote?.source ||
        (isDashboardPage ? "pdf://" + (currentDocTitle || "dokuman.pdf") : location.href),
      pageTitle: existingNote?.pageTitle || currentDocTitle || document.title || location.hostname,
      meaning: existingNote?.meaning ?? "",
      example: existingNote?.example ?? "",
      links: sanitizeLinksArray(existingNote?.links),
      profileId: effectiveProfile,
      color: selectedColor,
      category: existingNote?.category || "Ders Notu",
      pdfPage: existingNote?.pdfPage || currentPdfSelectionMeta?.pageNumber || null,
      pdfRects: existingNote?.pdfRects || currentPdfSelectionMeta?.rects || null,
      createdAt: existingNote?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    try {
      await api.storage.local.set({ [key]: noteData });
      notesCache[key] = noteData;
      existingKey = key;
      existingNote = noteData;

      const updatedExisting = updateMarksForKey(key, selectedColor);
      let paintedDirectly = false;
      if (!updatedExisting && currentSelectionRange) {
        paintedDirectly = paintRangeDirectly(currentSelectionRange, key, selectedColor);
      }
      if (!paintedDirectly && !updatedExisting) {
        applyDOMHighlights();
      } else {
        updateMiniDockUI();
      }

      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }

      window.getSelection()?.removeAllRanges();
      currentSelectionRange = null;
      currentPdfSelectionMeta = null;

      syncPillActiveState();
      pillFeedback.hidden = false;
      positionTrigger(currentAnchorRect);
      clearTimeout(pillFeedbackTimer);
      pillFeedbackTimer = setTimeout(() => {
        pillFeedback.hidden = true;
      }, 1500);
    } catch {
      // Hata durumunda sessizce geç
    }
  }

  function openPopupForNote(key, note, anchorRect, focusMode = "meaning") {
    existingKey = key;
    existingNote = note;
    currentPhrase = note?.phrase ?? currentPhrase;
    currentAnchorRect = anchorRect || currentAnchorRect;

    phraseDisplay.textContent = `"${currentPhrase}"`;
    phraseDisplay.title = currentPhrase;
    meaningInput.value = existingNote?.meaning ?? "";
    exampleInput.value = existingNote?.example ?? "";
    setSelectedCategory(existingNote?.category || "Ders Notu");
    currentLinks = sanitizeLinksArray(existingNote?.links);
    popupLinkTitleInput.value = "";
    popupLinkUrlInput.value = "";
    renderPopupLinks();
    setSelectedColor(existingNote?.color || selectedColor || "blue");

    savedBadge.hidden = !existingKey;
    deleteBtn.hidden = !existingKey;
    statusEl.textContent = "";
    statusEl.classList.remove("error", "info");
    if (existingKey) {
      statusEl.classList.add("info");
      statusEl.textContent = T("popup.already_saved");
    } else if (!Object.keys(notesCache).some((k) => k.startsWith("note:"))) {
      statusEl.classList.add("info");
      statusEl.textContent = T("popup.empty_hint");
    }

    triggerBtn.hidden = true;
    pillFeedback.hidden = true;
    hoverCard.hidden = true;
    popupEl.hidden = false;
    positionFloatingBox(popupEl, currentAnchorRect, 250, 8);

    if (focusMode === "link") {
      popupLinkUrlInput.focus();
    } else {
      meaningInput.focus();
    }
  }

  async function openPopupFromSelection(focusMode = "meaning") {
    if (!currentPhrase || !currentAnchorRect) return;
    await refreshNotesCache();
    const match = findExistingNoteInCache(currentPhrase);
    openPopupForNote(match?.key ?? null, match?.note ?? null, currentAnchorRect, focusMode);
  }

  function showHoverCard(markEl) {
    if (!popupEl.hidden) return;
    const key = markEl.dataset.pnKey;
    const note = notesCache[key];
    if (!note) return;

    clearTimeout(hoverHideTimer);
    hoveredKey = key;
    currentAnchorRect = markEl.getBoundingClientRect();

    const colorObj = COLORS[note.color] || COLORS.blue;
    hoverDot.style.background = colorObj.dot;
    hoverCategory.textContent =
      categoryLabel(note.category) + (note.pdfPage ? ` • Sayfa ${note.pdfPage}` : "");
    hoverScholarLink.href =
      "https://scholar.google.com/scholar?q=" + encodeURIComponent(note.phrase || "");
    hoverMeaning.textContent =
      note.meaning || T("cs.hover_default");

    if (note.example) {
      hoverExample.textContent = "💬 " + note.example;
      hoverExample.hidden = false;
    } else {
      hoverExample.hidden = true;
    }

    const validLinks = sanitizeLinksArray(note.links);
    hoverLinksEl.replaceChildren();
    if (validLinks.length > 0) {
      for (const item of validLinks) {
        const a = document.createElement("a");
        a.className = "hover-link-chip";
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.title = item.url;
        a.textContent = `🔗 ${item.title} ↗`;
        hoverLinksEl.append(a);
      }
      hoverLinksEl.hidden = false;
    } else {
      hoverLinksEl.hidden = true;
    }

    hoverCard.hidden = false;
    positionFloatingBox(hoverCard, currentAnchorRect, 140, 5);
  }

  function scheduleHideHoverCard() {
    clearTimeout(hoverHideTimer);
    hoverHideTimer = setTimeout(() => {
      hoverCard.hidden = true;
      hoveredKey = null;
    }, 320);
  }

  async function deleteNoteByKey(keyToRemove) {
    if (!keyToRemove || !isContextValid()) return false;
    try {
      await api.storage.local.remove(keyToRemove);
      delete notesCache[keyToRemove];
      unwrapMarksByKey(keyToRemove);
      if (existingKey === keyToRemove) {
        existingKey = null;
        existingNote = null;
        currentLinks = [];
        renderPopupLinks();
        meaningInput.value = "";
        exampleInput.value = "";
        savedBadge.hidden = true;
        deleteBtn.hidden = true;
        triggerDot.hidden = true;
      }
      if (hoveredKey === keyToRemove) {
        hoverCard.hidden = true;
        hoveredKey = null;
      }
      updateMiniDockUI();
      window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      return true;
    } catch {
      return false;
    }
  }

  const onMouseOver = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const mark = target.closest(".pn-highlight");
    if (mark) {
      showHoverCard(mark);
    }
  };

  const onMouseOut = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const mark = target.closest(".pn-highlight");
    if (mark) {
      scheduleHideHoverCard();
    }
  };

  const onClickDoc = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const mark = target.closest(".pn-highlight");
    if (mark && window.getSelection()?.isCollapsed) {
      const key = mark.dataset.pnKey;
      const note = notesCache[key];
      if (note) {
        event.preventDefault();
        event.stopPropagation();
        openPopupForNote(key, note, mark.getBoundingClientRect(), "meaning");
      }
    }
  };

  const onMouseUp = (event) => {
    if (event.composedPath().includes(host)) return;
    setTimeout(handleSelectionChange, 10);
  };

  const onKeyDown = (event) => {
    if (event.altKey && (event.key === "n" || event.key === "N")) {
      event.preventDefault();
      toggleMiniDock();
    }
  };

  const onKeyUp = (event) => {
    if (event.key === "Escape") {
      hideAll();
      return;
    }
    if (event.composedPath().includes(host)) return;
    if (event.shiftKey || event.key.startsWith("Arrow")) {
      setTimeout(handleSelectionChange, 10);
    }
  };

  const onMouseDown = (event) => {
    if (event.composedPath().includes(host)) return;
    if (!popupEl.hidden) {
      hideAll();
    } else if (!triggerBtn.hidden) {
      triggerBtn.hidden = true;
      pillFeedback.hidden = true;
    }
  };

  const onScroll = () => {
    if (!triggerBtn.hidden) {
      const info = getSelectionInfo();
      if (info) {
        currentAnchorRect = info.rect;
        positionTrigger(currentAnchorRect);
      } else {
        triggerBtn.hidden = true;
        pillFeedback.hidden = true;
      }
    }
    if (!hoverCard.hidden) {
      hoverCard.hidden = true;
    }
  };

  const onRefreshHighlights = () => {
    refreshNotesCache().then(applyDOMHighlights);
  };

  const onEditNoteEvent = async (event) => {
    const { key, rect, focus } = event.detail || {};
    if (!key) return;
    await refreshNotesCache();
    const note = notesCache[key];
    if (note) {
      openPopupForNote(
        key,
        note,
        rect || { left: window.innerWidth / 2 - 176, top: 120, bottom: 140, right: window.innerWidth / 2 },
        focus || "meaning"
      );
    }
  };

  document.addEventListener("mouseover", onMouseOver);
  document.addEventListener("mouseout", onMouseOut);
  document.addEventListener("click", onClickDoc);
  document.addEventListener("mouseup", onMouseUp);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("mousedown", onMouseDown);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("phrase-notes:refresh-highlights", onRefreshHighlights);
  window.addEventListener("phrase-notes:open-edit-popup", onEditNoteEvent);

  if (isContextValid() && api.runtime?.onMessage) {
    api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type === "toggle-mini-dock") {
        toggleMiniDock();
        sendResponse({ ok: true });
        return true;
      }
      if (message?.type === "open-popup-for-selection") {
        const info = getSelectionInfo();
        if (info) {
          currentPhrase = info.text;
          currentAnchorRect = info.rect;
          currentSelectionRange = info.range;
          currentPdfSelectionMeta = info.pdfMeta;
        } else if (message.phrase) {
          currentPhrase = message.phrase.trim();
          currentAnchorRect = {
            left: Math.max(16, (window.innerWidth - 352) / 2),
            top: 90,
            bottom: 110,
            right: Math.max(16, (window.innerWidth + 352) / 2)
          };
        }
        openPopupFromSelection("meaning");
        sendResponse({ ok: true });
        return true;
      }
    });
  }

  hoverCard.addEventListener("mouseenter", () => {
    clearTimeout(hoverHideTimer);
  });

  hoverCard.addEventListener("mouseleave", () => {
    scheduleHideHoverCard();
  });

  hoverEditBtn.addEventListener("click", () => {
    if (!hoveredKey || !notesCache[hoveredKey]) return;
    openPopupForNote(hoveredKey, notesCache[hoveredKey], currentAnchorRect, "meaning");
  });

  hoverDeleteBtn.addEventListener("click", async () => {
    if (!hoveredKey) return;
    await deleteNoteByKey(hoveredKey);
  });

  triggerBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  pillColorDots.forEach((dot) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      quickHighlightFromPill(dot.dataset.pillColor);
    });
  });

  pillNoteBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openPopupFromSelection("meaning");
  });

  pillLinkBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openPopupFromSelection("link");
  });

  pillScholarBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!currentPhrase) return;
    const url = "https://scholar.google.com/scholar?q=" + encodeURIComponent(currentPhrase);
    window.open(url, "_blank", "noopener,noreferrer");
  });

  popupEl.addEventListener("mousedown", (event) => {
    event.stopPropagation();
  });

  miniDock.addEventListener("mousedown", (event) => {
    event.stopPropagation();
  });

  closeBtn.addEventListener("click", () => {
    hideAll();
  });

  openAllBtn.addEventListener("click", () => {
    if (!isContextValid()) return;
    if (isDashboardPage) {
      hideAll();
      window.dispatchEvent(
        new CustomEvent("phrase-notes:switch-view", {
          detail: { view: "dashboard", key: existingKey }
        })
      );
      return;
    }
    api.runtime.sendMessage({ type: "open-notes", key: existingKey });
  });

  form.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!isContextValid()) {
      statusEl.classList.add("error");
      statusEl.textContent = T("cs.ctx_invalid");
      return;
    }

    // Kullanıcı URL kutusuna link yazıp '+ Ekle'ye basmadan doğrudan 'Kaydet'e bastıysa otomatik ekle
    const pendingLinkRes = tryAddPendingPopupLink();
    if (!pendingLinkRes.ok) {
      return;
    }

    saveBtn.disabled = deleteBtn.disabled = true;
    statusEl.classList.remove("error", "info");
    statusEl.textContent = T("cs.saving");

    try {
      const currentDocTitle = getActiveDocumentTitle();

      const effectiveProfile =
        existingNote?.profileId ||
        (activeProfileId && activeProfileId !== "all" ? activeProfileId : "default");

      const key = existingKey || "note:" + crypto.randomUUID();
      const noteData = {
        phrase: existingNote?.phrase ?? currentPhrase,
        source:
          existingNote?.source ||
          (isDashboardPage ? "pdf://" + (currentDocTitle || "dokuman.pdf") : location.href),
        pageTitle: existingNote?.pageTitle || currentDocTitle || document.title || location.hostname,
        meaning: meaningInput.value.trim(),
        example: exampleInput.value.trim(),
        links: sanitizeLinksArray(currentLinks),
        profileId: effectiveProfile,
        color: selectedColor,
        category: categorySelect.value || "Ders Notu",
        pdfPage: existingNote?.pdfPage || currentPdfSelectionMeta?.pageNumber || null,
        pdfRects: existingNote?.pdfRects || currentPdfSelectionMeta?.rects || null,
        createdAt: existingNote?.createdAt || Date.now(),
        updatedAt: Date.now()
      };

      await api.storage.local.set({ [key]: noteData });
      notesCache[key] = noteData;
      existingKey = key;
      existingNote = noteData;
      savedBadge.hidden = false;
      deleteBtn.hidden = false;
      triggerDot.hidden = false;

      const updatedExisting = updateMarksForKey(key, selectedColor);
      let paintedDirectly = false;
      if (!updatedExisting && currentSelectionRange) {
        paintedDirectly = paintRangeDirectly(currentSelectionRange, key, selectedColor);
      }
      if (!paintedDirectly && !updatedExisting) {
        applyDOMHighlights();
      } else {
        updateMiniDockUI();
      }

      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }

      window.getSelection()?.removeAllRanges();
      currentSelectionRange = null;
      currentPdfSelectionMeta = null;
      statusEl.textContent = noteData.meaning || noteData.links.length ? T("popup.saved") : T("popup.only_highlight");
    } catch {
      statusEl.classList.add("error");
      statusEl.textContent = isContextValid()
        ? T("cs.save_failed")
        : T("cs.ctx_invalid");
    } finally {
      saveBtn.disabled = deleteBtn.disabled = false;
    }
  });

  deleteBtn.addEventListener("click", async () => {
    if (!existingKey || !isContextValid()) return;
    saveBtn.disabled = deleteBtn.disabled = true;
    statusEl.classList.remove("error");
    const deletedKey = existingKey;
    const deletedNote = notesCache[existingKey] || existingNote;
    try {
      const ok = await deleteNoteByKey(existingKey);
      if (ok) {
        statusEl.classList.remove("info");
        statusEl.textContent = T("cs.deleted");
        const undoBtn = document.createElement("button");
        undoBtn.type = "button";
        undoBtn.className = "status-undo";
        undoBtn.textContent = T("common.undo");
        undoBtn.addEventListener("click", async () => {
          if (!deletedKey || !deletedNote || !isContextValid()) return;
          try {
            await api.storage.local.set({ [deletedKey]: deletedNote });
            notesCache[deletedKey] = deletedNote;
            existingKey = deletedKey;
            existingNote = deletedNote;
            savedBadge.hidden = false;
            deleteBtn.hidden = false;
            triggerDot.hidden = false;
            meaningInput.value = deletedNote.meaning || "";
            currentLinks = sanitizeLinksArray(deletedNote.links);
            renderPopupLinks();
            applyDOMHighlights();
            updateMiniDockUI();
            statusEl.classList.remove("error");
            statusEl.textContent = T("cs.restored");
          } catch {
            statusEl.classList.add("error");
            statusEl.textContent = T("cs.restore_failed");
          }
        });
        statusEl.append(undoBtn);
      } else {
        statusEl.classList.add("error");
        statusEl.textContent = T("cs.delete_failed");
      }
    } finally {
      saveBtn.disabled = deleteBtn.disabled = false;
    }
  });

  if (isContextValid()) {
    api.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && isContextValid()) {
        if (changes.pnTheme && typeof changes.pnTheme.newValue === "string") {
          applyTheme(changes.pnTheme.newValue);
        }
        refreshNotesCache().then(applyDOMHighlights);
      }
    });
  }

  window.__phraseNotesCleanup = () => {
    document.removeEventListener("mouseover", onMouseOver);
    document.removeEventListener("mouseout", onMouseOut);
    document.removeEventListener("click", onClickDoc);
    document.removeEventListener("mouseup", onMouseUp);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);
    document.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("phrase-notes:refresh-highlights", onRefreshHighlights);
    window.removeEventListener("phrase-notes:open-edit-popup", onEditNoteEvent);
    host.remove();
    pageStyle.remove();
  };

  refreshNotesCache().then(applyDOMHighlights);
})();

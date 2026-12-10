(() => {
  if (typeof window.__phraseNotesCleanup === "function") {
    try {
      window.__phraseNotesCleanup();
    } catch {
      // Eski temizleyici hatalarını yoksay
    }
  }

  const api = chrome;
  const TEXT_NODE = 3;

  function isElementNode(node) {
    return Boolean(node && typeof node === "object" && (node.nodeType === 1 || typeof node.tagName === "string"));
  }

  function cssEscape(val) {
    return typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(String(val))
      : String(val).replace(/["\\]/g, "\\$&");
  }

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
      "cs.color_pink": "Pink",
      "cs.para_add": "Add a note about this paragraph",
      "cs.para_edit": "Edit this paragraph's note",
      "cs.para_badge": "¶ Paragraph",
      "cs.page_n": "Page {n}",
      "cs.workspace": "Workspace",
      "cs.color_aria": "{color} highlight color",
      "cs.chip_idea": "💭 Idea",
      "cs.phrase_expand": "Show full text ▾",
      "cs.phrase_collapse": "Show less ▴",
      "cs.phrase_words": "{n} words · {chars} chars",
      "cs.copy_phrase": "Copy quote",
      "cs.copied_phrase": "Copied ✓",
      "cs.toggle_links_show": "🔗 Add Source Link ▾",
      "cs.toggle_links_hide": "🔗 Source Link ▴",
      "cs.drag_popup": "Drag to move popup",
      "cs.q_wiki": "📖 Wiki",
      "cs.q_translate": "🔤 Translate",
      "cs.q_translate_open": "Translate or look up in Google Translate",
      "cs.q_translate_attach": "Attach translation link to this note",
      "cs.q_open_site": "Search on {site} in a new tab",
      "cs.q_attach_site": "Attach {site} search link to this note",
      "cs.recall_badge": "🔁 Saved note",
      "cs.recall_from": "From: {source}",
      "cs.recall_from_generic": "Saved on another page",
      "cs.recall_edit": "✏️ Edit note",
      "cs.recall_empty": "Highlighted previously without a written note. Click Edit to add one.",
      "cs.recall_pill": "📌 Saved Note",
      "cs.recall_pill_title": "View your previously saved note for this text",
      "cs.recall_dock_tag": "🔁 From another page",
      "cs.recall_open_source": "Open original page",
      "cs.pill_vocab": "Translate to {lang}",
      "cs.pill_vocab_title": "Translate to {lang} and save as vocabulary (Alt+T)",
      "cs.pill_vocab_cta": "+ Save",
      "cs.pill_vocab_saved_cta": "✓ Saved",
      "cs.vocab_loading": "⏳ Translating...",
      "cs.vocab_saved": "✓ {translation}",
      "cs.vocab_failed": "Could not fetch translation — type your note below.",
      "cs.auto_translate": "Auto-translate ({lang})",
      "cs.vocab_toggle": "Vocab mode (translation-only hover)",
      "cs.vocab_badge": "✦ Vocab",
      "cs.vocab_alts": "Also: {alts}",
      "cs.speak_title": "Listen to pronunciation",
      "cs.q_tureng": "📚 Tureng",
      "cs.q_tureng_open": "Look up meanings, idioms & technical usages on Tureng",
      "cs.q_tureng_attach": "Attach Tureng dictionary link to this note",
      "cs.q_context": "💬 Context",
      "cs.q_context_open": "See real example sentences and usages on Reverso Context",
      "cs.q_context_attach": "Attach Reverso Context link to this note",
      "cs.pill_vocab_preview_title": "Click to save \"{translation}\" as vocabulary (Alt+T)"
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
      "cs.color_pink": "Pembe",
      "cs.para_add": "Bu paragraf hakkında not ekle",
      "cs.para_edit": "Bu paragrafın notunu düzenle",
      "cs.para_badge": "¶ Paragraf",
      "cs.page_n": "Sayfa {n}",
      "cs.workspace": "Çalışma alanı",
      "cs.color_aria": "{color} vurgu rengi",
      "cs.chip_idea": "💭 Fikir",
      "cs.phrase_expand": "Devamını gör ▾",
      "cs.phrase_collapse": "Daralt ▴",
      "cs.phrase_words": "{n} kelime · {chars} karakter",
      "cs.copy_phrase": "Alıntıyı kopyala",
      "cs.copied_phrase": "Kopyalandı ✓",
      "cs.toggle_links_show": "🔗 Kaynak Link Ekle ▾",
      "cs.toggle_links_hide": "🔗 Kaynak Link ▴",
      "cs.drag_popup": "Pop-up'ı taşımak için sürükle",
      "cs.q_wiki": "📖 Wiki",
      "cs.q_translate": "🔤 Çeviri",
      "cs.q_translate_open": "Google Çeviri'de çevir / sözlükte bak",
      "cs.q_translate_attach": "Çeviri linkini bu nota ekle",
      "cs.q_open_site": "{site} üzerinde yeni sekmede ara",
      "cs.q_attach_site": "{site} arama linkini bu nota ekle",
      "cs.recall_badge": "🔁 Önceki notun",
      "cs.recall_from": "Kaynak: {source}",
      "cs.recall_from_generic": "Başka sayfadan kayıtlı",
      "cs.recall_edit": "✏️ Notu düzenle",
      "cs.recall_empty": "Daha önce not yazmadan vurgulanmış. Not eklemek için Düzenle'ye tıkla.",
      "cs.recall_pill": "📌 Önceki Not",
      "cs.recall_pill_title": "Bu ifade için daha önce aldığın notu görüntüle",
      "cs.recall_dock_tag": "🔁 Başka sayfadan",
      "cs.recall_open_source": "Orijinal sayfayı aç",
      "cs.pill_vocab": "{lang} çevir",
      "cs.pill_vocab_title": "{lang} diline çevir ve kelime olarak kaydet (Alt+T)",
      "cs.pill_vocab_cta": "+ Kaydet",
      "cs.pill_vocab_saved_cta": "✓ Kayıtlı",
      "cs.vocab_loading": "⏳ Çevriliyor...",
      "cs.vocab_saved": "✓ {translation}",
      "cs.vocab_failed": "Çeviri alınamadı — anlamı aşağıya kendin yazabilirsin.",
      "cs.auto_translate": "Otomatik çevir ({lang})",
      "cs.vocab_toggle": "Kelime modu (üstüne gelince sadece çeviri)",
      "cs.vocab_badge": "✦ Kelime",
      "cs.vocab_alts": "Diğer: {alts}",
      "cs.speak_title": "Telaffuzu dinle",
      "cs.q_tureng": "📚 Tureng",
      "cs.q_tureng_open": "Tureng'de anlamları, deyimleri ve teknik kullanımları gör",
      "cs.q_tureng_attach": "Tureng sözlük linkini bu nota ekle",
      "cs.q_context": "💬 Örnekler",
      "cs.q_context_open": "Reverso Context'te gerçek cümle içi kullanımları gör",
      "cs.q_context_attach": "Reverso Context kullanım linkini bu nota ekle",
      "cs.pill_vocab_preview_title": "\"{translation}\" çevirisini kelime olarak kaydetmek için tıkla (Alt+T)"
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
      softBg: "rgba(59, 130, 246, 0.12)",
      bgHover: "rgba(59, 130, 246, 0.48)",
      border: "#2563eb",
      dot: "#3b82f6",
      badgeBg: "#dbeafe",
      badgeText: "#1e40af"
    },
    yellow: {
      name: "Sarı",
      bg: "rgba(250, 204, 21, 0.42)",
      softBg: "rgba(250, 204, 21, 0.14)",
      bgHover: "rgba(250, 204, 21, 0.60)",
      border: "#ca8a04",
      dot: "#eab308",
      badgeBg: "#fef9c3",
      badgeText: "#854d0e"
    },
    green: {
      name: "Yeşil",
      bg: "rgba(34, 197, 94, 0.32)",
      softBg: "rgba(34, 197, 94, 0.12)",
      bgHover: "rgba(34, 197, 94, 0.48)",
      border: "#16a34a",
      dot: "#22c55e",
      badgeBg: "#dcfce7",
      badgeText: "#166534"
    },
    pink: {
      name: "Pembe",
      bg: "rgba(236, 72, 153, 0.30)",
      softBg: "rgba(236, 72, 153, 0.12)",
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

  const DEFAULT_CATEGORIES = [
    { id: "Ders Notu", icon: "📌", label: "", builtin: true },
    { id: "Yorum", icon: "💭", label: "", builtin: true },
    { id: "Soru / Araştır", icon: "❓", label: "", builtin: true },
    { id: "Önemli Tanım", icon: "⭐", label: "", builtin: true },
    { id: "Kelime / İfade", icon: "🔤", label: "", builtin: true }
  ];
  let categoriesList = DEFAULT_CATEGORIES.map((c) => ({ ...c }));

  function sanitizeCategoryItem(item) {
    if (!item || typeof item !== "object") return null;
    const id = String(item.id || "").trim().slice(0, 40);
    if (!id || id === "all" || id === "__vocab__") return null;
    const rawIcon = typeof item.icon === "string" ? item.icon.trim() : "";
    const icon = rawIcon ? rawIcon.slice(0, 4) : "🏷️";
    const label = typeof item.label === "string" ? item.label.trim().slice(0, 40) : "";
    const builtin = Boolean(item.builtin || Object.prototype.hasOwnProperty.call(CATEGORY_KEYS, id));
    return { id, icon, label, builtin };
  }

  function sanitizeCategoriesList(list) {
    if (!Array.isArray(list)) return DEFAULT_CATEGORIES.map((c) => ({ ...c }));
    const seen = new Set();
    const out = [];
    for (const item of list) {
      const clean = sanitizeCategoryItem(item);
      if (!clean) continue;
      const lower = clean.id.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      out.push(clean);
    }
    return out.length ? out : DEFAULT_CATEGORIES.map((c) => ({ ...c }));
  }

  function categoryLabel(value) {
    const v = value || "Ders Notu";
    const found = categoriesList.find((c) => c.id === v);
    if (found && found.label) return found.label;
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
    mark.pn-highlight.pn-cross-page,
    mark.pn-highlight[data-pn-cross-page="true"] {
      border-bottom-style: dashed !important;
      border-bottom-width: 2px !important;
    }
    mark.pn-highlight.pn-vocab,
    mark.pn-highlight[data-pn-vocab="true"] {
      border-radius: 5px !important;
      padding: 1px 4px !important;
      box-shadow: 0 0 0 1px rgba(202, 138, 4, 0.42) !important;
    }
  `;
  (document.head || document.documentElement).appendChild(pageStyle);

  const host = document.createElement("div");
  host.id = "phrase-notes-root";
  host.dataset.theme = "light";
  host.style.cssText =
    "all: initial; position: fixed; z-index: 2147483647; top: 0; left: 0; width: 0; height: 0; pointer-events: none;";
  const shadow = host.attachShadow({ mode: "open" });
  if (!host.shadowRoot) {
    try {
      host.shadowRoot = shadow;
    } catch {
      // Gerçek DOM'da salt okunur özelliği yoksay
    }
  }

  shadow.innerHTML = `
    <style>
      :host {
        color-scheme: light;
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
        color-scheme: dark;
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
        color-scheme: light;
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
        color-scheme: dark;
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
        color-scheme: light;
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
        z-index: 35;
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
        z-index: 45;
        pointer-events: auto;
        display: inline-flex;
        flex-direction: column;
        align-items: stretch;
        height: auto;
        padding: 0;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 999px;
        box-shadow: var(--pn-pill-shadow);
        overflow: hidden;
        user-select: none;
        animation: pn-pop 0.13s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .selection-pill.has-vocab-bar {
        border-radius: 13px;
      }
      .pill-main-row {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 36px;
        padding: 4px 8px;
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
      .pill-action-btn.is-recall {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border: 1px solid var(--pn-accent-border);
      }
      .pill-action-btn.is-recall:hover {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
      }
      .pill-vocab-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        border-top: 1px solid var(--pn-border);
        background: var(--pn-bg-sub);
      }
      .pill-vocab-row {
        display: flex;
        align-items: center;
        width: 100%;
        min-width: 0;
      }
      .pill-vocab-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex: 1 1 auto;
        min-width: 0;
        padding: 6px 10px;
        border: none;
        background: transparent;
        color: var(--pn-text);
        cursor: pointer;
        text-align: left;
        transition: background-color 0.14s ease, color 0.14s ease;
      }
      .pill-vocab-bar:hover {
        background: var(--pn-accent-soft);
      }
      .pill-vocab-bar.has-preview {
        box-shadow: inset 3px 0 0 var(--pn-accent);
      }
      .pill-vocab-left {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        flex: 1 1 auto;
      }
      .vocab-svg-icon {
        width: 14px;
        height: 14px;
        color: var(--pn-accent);
        flex-shrink: 0;
      }
      .pill-vocab-lang {
        font-size: 9.5px;
        font-weight: 800;
        letter-spacing: 0.04em;
        padding: 1px 5px;
        border-radius: 5px;
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        flex-shrink: 0;
      }
      .pill-vocab-text {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--pn-text);
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pill-vocab-meta {
        font-size: 11px;
        font-weight: 500;
        color: var(--pn-text-muted);
        max-width: 165px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pill-vocab-action {
        font-size: 10.5px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--pn-bg);
        border: 1px solid var(--pn-border-strong);
        color: var(--pn-accent-text);
        flex-shrink: 0;
        transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .pill-vocab-bar:hover .pill-vocab-action {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
        border-color: var(--pn-accent);
      }
      .pill-speak-btn {
        background: transparent;
        border: none;
        border-left: 1px solid var(--pn-border);
        color: var(--pn-text-sub);
        padding: 6px 8px;
        font-size: 12.5px;
        line-height: 1;
        cursor: pointer;
        flex-shrink: 0;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .pill-speak-btn:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
      }
      .pill-vocab-example {
        padding: 5px 10px 6px;
        border-top: 1px dashed var(--pn-border);
        font-size: 11.5px;
        line-height: 1.38;
        color: var(--pn-text-sub);
        max-width: 340px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
        cursor: pointer;
        transition: background-color 0.12s ease;
      }
      .pill-vocab-example:hover {
        background: var(--pn-bg-muted);
      }
      .pill-vocab-example strong {
        color: var(--pn-text);
        font-weight: 700;
      }
      .pill-more-btn {
        padding: 4px 6px;
        font-size: 12px;
        letter-spacing: 0.04em;
        color: var(--pn-text-muted);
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
        z-index: 40;
        pointer-events: auto;
        width: 312px;
        max-width: calc(100vw - 24px);
        box-sizing: border-box;
        overflow: hidden;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-top: 3px solid var(--pn-hover-accent, var(--pn-accent));
        border-radius: 12px;
        padding: 10px 12px;
        box-shadow: var(--pn-shadow);
        animation: pn-pop 0.14s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .hover-card.is-cross-page {
        border-top: 3px solid var(--pn-accent);
      }
      .hover-card.is-vocab-compact {
        width: auto;
        min-width: 0;
        max-width: 280px;
        padding: 7px 13px;
        border-radius: 10px;
        border: 1px solid var(--pn-accent-border);
        box-shadow: var(--pn-pill-shadow);
      }
      .hover-card.is-vocab-compact > :not(#hover-vocab-only) {
        display: none !important;
      }
      .hover-vocab-only {
        font-size: 13.5px;
        font-weight: 700;
        line-height: 1.35;
        color: var(--pn-text);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .hover-origin {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-bottom: 7px;
        padding-bottom: 6px;
        border-bottom: 1px solid var(--pn-border);
        font-size: 11px;
        color: var(--pn-text-sub);
      }
      .hover-origin-badge {
        font-weight: 700;
        color: var(--pn-accent-text);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .hover-origin-source {
        color: var(--pn-text-muted);
        text-decoration: none;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      a.hover-origin-source:hover {
        color: var(--pn-accent-text);
        text-decoration: underline;
      }
      .hover-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
        margin-bottom: 8px;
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
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .hover-tag-dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--pn-accent);
        flex-shrink: 0;
      }
      .hover-actions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }
      .hover-btn {
        background: var(--pn-bg-muted);
        color: var(--pn-text-sub);
        border: 1px solid var(--pn-border);
        border-radius: 6px;
        padding: 3px 7px;
        font-size: 11px;
        font-weight: 600;
        line-height: 1.2;
        white-space: nowrap;
        flex-shrink: 0;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .hover-btn-icon {
        padding: 3px 6px;
        font-size: 12px;
      }
      .hover-btn.is-pinned {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent-border);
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
      .hover-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        margin-top: 8px;
        padding-top: 7px;
        border-top: 1px solid var(--pn-border);
      }
      .hover-research-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }
      .hover-research-link {
        padding: 3px 7px;
        font-size: 12px;
        border-radius: 7px;
        white-space: nowrap;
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
        z-index: 50;
        pointer-events: auto;
        width: 380px;
        max-width: calc(100vw - 24px);
        max-height: calc(100vh - 24px);
        overflow-y: auto;
        scrollbar-width: thin;
        background: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 14px;
        box-shadow: var(--pn-shadow);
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
        cursor: grab;
        user-select: none;
      }
      .popup-top-bar.dragging {
        cursor: grabbing;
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
        margin-left: auto;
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
      .phrase-quote-box {
        display: grid;
        gap: 6px;
      }
      .phrase-quote-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        padding-top: 1px;
      }
      .phrase-quote-badges {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .phrase-quote-actions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        margin-left: auto;
      }
      .phrase-preview {
        width: 100%;
        box-sizing: border-box;
        font-size: 12.5px;
        font-weight: 500;
        font-style: normal;
        line-height: 1.52;
        color: var(--pn-text);
        border-left: 3.5px solid var(--pn-accent);
        background: var(--pn-bg-sub);
        border-radius: 8px;
        padding: 9px 12px;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-word;
        transition: border-color 0.14s ease, background-color 0.14s ease;
      }
      .phrase-preview.expanded {
        display: block;
        -webkit-line-clamp: unset;
        overflow: visible;
        white-space: pre-wrap;
      }
      .phrase-toggle-btn {
        background: transparent;
        border: none;
        color: var(--pn-accent-text);
        font-size: 11px;
        font-weight: 600;
        padding: 2px 6px;
        cursor: pointer;
        border-radius: 5px;
        transition: background-color 0.12s ease;
      }
      .phrase-toggle-btn:hover {
        background: var(--pn-accent-soft);
      }
      .copy-phrase-btn {
        font-size: 11.5px;
        padding: 2px 5px;
      }
      .badge {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 7px;
        border-radius: 999px;
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        flex-shrink: 0;
      }
      .phrase-meta-badge {
        background: var(--pn-bg-muted);
        color: var(--pn-text-muted);
        font-weight: 600;
      }
      .recall-badge {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border: 1px solid var(--pn-accent-border);
      }
      .vocab-badge {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border: 1px solid var(--pn-accent-border);
      }
      .recall-alts {
        margin: 0;
        font-size: 11.5px;
        color: var(--pn-text-sub);
      }
      .vocab-tools-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }
      .vocab-translate-btn {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border: 1px solid var(--pn-accent-border);
        border-radius: 7px;
        padding: 3px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .vocab-translate-btn:hover {
        background: var(--pn-accent);
        color: var(--pn-btn-text);
      }
      .vocab-toggle-label {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        color: var(--pn-text-sub);
        cursor: pointer;
        user-select: none;
      }
      .vocab-toggle-label input {
        margin: 0;
        accent-color: var(--pn-accent);
      }
      .speak-phrase-btn {
        font-size: 12px;
        padding: 2px 5px;
      }
      .recall-view {
        display: grid;
        gap: 8px;
      }
      .recall-meta-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .recall-date {
        font-size: 10.5px;
        color: var(--pn-text-muted);
        white-space: nowrap;
      }
      .recall-meaning {
        background: var(--pn-bg-sub);
        border: 1px solid var(--pn-border);
        border-radius: 9px;
        padding: 10px 12px;
        font-size: 13px;
        line-height: 1.5;
        font-weight: 500;
        color: var(--pn-text);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .recall-meaning.is-empty {
        color: var(--pn-text-muted);
        font-style: italic;
        font-weight: 400;
      }
      .recall-example {
        margin: 0;
        padding: 6px 10px;
        border-left: 2px solid var(--pn-border-strong);
        font-size: 12px;
        line-height: 1.45;
        color: var(--pn-text-muted);
        font-style: italic;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .recall-links {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }
      .recall-origin,
      .popup-origin-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 9px;
        border-radius: 8px;
        background: var(--pn-bg-sub);
        border: 1px solid var(--pn-border);
        font-size: 11px;
        color: var(--pn-text-sub);
      }
      .recall-origin-label {
        font-weight: 600;
        color: var(--pn-text-muted);
        white-space: nowrap;
        flex-shrink: 0;
      }
      .recall-origin-link {
        color: var(--pn-accent-text);
        text-decoration: none;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      a.recall-origin-link:hover {
        text-decoration: underline;
      }
      .recall-footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 6px;
        padding-top: 2px;
      }
      .dock-card-origin {
        font-size: 10.5px;
        color: var(--pn-accent-text);
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .links-drawer-toggle,
      .example-drawer-toggle {
        justify-self: start;
        background: var(--pn-bg-sub);
        color: var(--pn-text-sub);
        border: 1px solid var(--pn-border);
        border-radius: 7px;
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .links-drawer-toggle:hover,
      .example-drawer-toggle:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent-border);
      }
      .popup-drawers-bar {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .popup-alts-row {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
      }
      .popup-pos-badge {
        font-size: 10px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 999px;
        background: var(--pn-bg-muted);
        color: var(--pn-text-sub);
      }
      .vocab-alt-chip {
        background: var(--pn-bg-sub);
        color: var(--pn-text-sub);
        border: 1px solid var(--pn-border-strong);
        border-radius: 999px;
        padding: 2px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .vocab-alt-chip:hover,
      .vocab-alt-chip.active {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent-border);
      }
      .popup-example-wrap {
        display: grid;
        gap: 4px;
      }
      .popup-example-input {
        min-height: 34px;
        max-height: 84px;
        font-size: 12px;
        padding: 5px 8px;
        font-style: italic;
      }
      .popup-example-suggest-btn {
        justify-self: start;
        background: transparent;
        color: var(--pn-accent-text);
        border: 1px dashed var(--pn-accent-border);
        border-radius: 6px;
        padding: 2px 7px;
        font-size: 10.5px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 0.12s ease;
      }
      .popup-example-suggest-btn:hover {
        background: var(--pn-accent-soft);
      }
      .quick-research-more-btn {
        background: var(--pn-bg-sub);
        color: var(--pn-text-muted);
        border: 1px solid var(--pn-border);
        border-radius: 999px;
        padding: 3px 8px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .quick-research-more-btn:hover {
        background: var(--pn-accent-soft);
        color: var(--pn-accent-text);
      }
      .pill-research-group {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      /* STICKY NOTES (YAPIŞKAN NOTLAR) */
      .sticky-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 10;
      }
      .sticky-note {
        position: fixed;
        pointer-events: auto;
        width: 268px;
        min-width: 200px;
        max-width: calc(100vw - 20px);
        max-height: calc(100vh - 24px);
        box-sizing: border-box;
        border-radius: 12px;
        border: 1px solid var(--pn-border-strong);
        background: var(--pn-bg);
        color: var(--pn-text);
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.16), 0 2px 6px rgba(15, 23, 42, 0.08);
        overflow: hidden;
        display: flex;
        flex-direction: column;
        animation: pn-pop 0.14s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .sticky-note[data-color="yellow"] {
        background: #fefce8;
        border-color: #fde047;
      }
      .sticky-note[data-color="yellow"] .sticky-header {
        background: #fef08a;
        border-bottom-color: rgba(202, 138, 4, 0.22);
      }
      .sticky-note[data-color="blue"] {
        background: #eff6ff;
        border-color: #93c5fd;
      }
      .sticky-note[data-color="blue"] .sticky-header {
        background: #dbeafe;
        border-bottom-color: rgba(37, 99, 235, 0.2);
      }
      .sticky-note[data-color="green"] {
        background: #f0fdf4;
        border-color: #86efac;
      }
      .sticky-note[data-color="green"] .sticky-header {
        background: #dcfce7;
        border-bottom-color: rgba(22, 163, 74, 0.2);
      }
      .sticky-note[data-color="pink"] {
        background: #fdf2f8;
        border-color: #f9a8d4;
      }
      .sticky-note[data-color="pink"] .sticky-header {
        background: #fce7f3;
        border-bottom-color: rgba(219, 39, 119, 0.2);
      }
      :host([data-theme="dark"]) .sticky-note,
      :host([data-theme="nord"]) .sticky-note,
      :host([data-theme="sage"]) .sticky-note {
        background: var(--pn-bg);
        border-color: var(--pn-border-strong);
      }
      :host([data-theme="dark"]) .sticky-note[data-color="yellow"] .sticky-header,
      :host([data-theme="nord"]) .sticky-note[data-color="yellow"] .sticky-header,
      :host([data-theme="sage"]) .sticky-note[data-color="yellow"] .sticky-header {
        background: rgba(234, 179, 8, 0.18);
        border-bottom-color: rgba(234, 179, 8, 0.28);
      }
      :host([data-theme="dark"]) .sticky-note[data-color="blue"] .sticky-header,
      :host([data-theme="nord"]) .sticky-note[data-color="blue"] .sticky-header,
      :host([data-theme="sage"]) .sticky-note[data-color="blue"] .sticky-header {
        background: rgba(59, 130, 246, 0.18);
        border-bottom-color: rgba(59, 130, 246, 0.28);
      }
      :host([data-theme="dark"]) .sticky-note[data-color="green"] .sticky-header,
      :host([data-theme="nord"]) .sticky-note[data-color="green"] .sticky-header,
      :host([data-theme="sage"]) .sticky-note[data-color="green"] .sticky-header {
        background: rgba(34, 197, 94, 0.18);
        border-bottom-color: rgba(34, 197, 94, 0.28);
      }
      :host([data-theme="dark"]) .sticky-note[data-color="pink"] .sticky-header,
      :host([data-theme="nord"]) .sticky-note[data-color="pink"] .sticky-header,
      :host([data-theme="sage"]) .sticky-note[data-color="pink"] .sticky-header {
        background: rgba(236, 72, 153, 0.18);
        border-bottom-color: rgba(236, 72, 153, 0.28);
      }
      .sticky-note.is-dragging,
      .sticky-note.is-resizing {
        box-shadow: 0 18px 40px rgba(15, 23, 42, 0.24), 0 4px 12px rgba(15, 23, 42, 0.12);
        user-select: none;
      }
      .sticky-note.is-collapsed {
        height: auto !important;
      }
      .sticky-note.is-collapsed .sticky-body {
        display: none;
      }
      .sticky-note.is-collapsed .sticky-header {
        border-bottom: none;
      }
      .sticky-note.is-pulse {
        box-shadow: 0 0 0 3px var(--pn-accent), 0 12px 30px rgba(15, 23, 42, 0.2);
      }
      .sticky-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 7px 9px;
        border-bottom: 1px solid var(--pn-border);
        cursor: grab;
        user-select: none;
      }
      .sticky-note.is-dragging .sticky-header {
        cursor: grabbing;
      }
      .sticky-header-left {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex: 1 1 auto;
        min-width: 0;
        font-size: 11px;
        font-weight: 700;
        color: var(--pn-text);
      }
      .sticky-drag-grip {
        font-size: 11px;
        color: var(--pn-text-muted);
        letter-spacing: -1px;
        flex-shrink: 0;
        line-height: 1;
        opacity: 0.7;
      }
      .sticky-title-input {
        flex: 1 1 auto;
        min-width: 0;
        width: 100%;
        background: transparent;
        border: 1px solid transparent;
        border-radius: 5px;
        padding: 1px 4px;
        font: 700 11.5px/1.3 system-ui, -apple-system, sans-serif;
        color: var(--pn-text);
        text-overflow: ellipsis;
        cursor: text;
      }
      .sticky-title-input::placeholder {
        color: var(--pn-text);
        opacity: 0.86;
        font-weight: 700;
      }
      .sticky-title-input:hover {
        border-color: var(--pn-border-strong);
        background: rgba(255, 255, 255, 0.35);
      }
      .sticky-title-input:focus {
        outline: none;
        border-color: var(--pn-accent);
        background: var(--pn-bg);
      }
      .sticky-title-input:focus::placeholder {
        opacity: 0.45;
        font-weight: 500;
      }
      .sticky-actions {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        flex-shrink: 0;
      }
      .sticky-icon-btn {
        background: transparent;
        border: none;
        border-radius: 6px;
        width: 22px;
        height: 22px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 11.5px;
        color: var(--pn-text-sub);
        transition: background-color 0.12s ease, color 0.12s ease;
      }
      .sticky-icon-btn:hover {
        background: rgba(128, 128, 128, 0.16);
        color: var(--pn-text);
      }
      .sticky-body {
        padding: 8px 10px 14px;
        display: flex;
        flex-direction: column;
        gap: 6px;
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        scrollbar-width: thin;
      }
      .sticky-quote {
        font-size: 11px;
        line-height: 1.38;
        color: var(--pn-text-sub);
        border-left: 2.5px solid var(--pn-accent);
        padding: 3px 7px;
        border-radius: 4px;
        background: rgba(128, 128, 128, 0.08);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        cursor: pointer;
        flex-shrink: 0;
      }
      .sticky-meaning-input {
        width: 100%;
        box-sizing: border-box;
        font: 12.5px/1.45 system-ui, -apple-system, sans-serif;
        color: var(--pn-text);
        background: transparent;
        border: 1px solid transparent;
        border-radius: 7px;
        padding: 4px 6px;
        resize: none;
        overflow: hidden;
        min-height: 36px;
        height: auto;
        flex: 0 0 auto;
      }
      .sticky-meaning-input:hover,
      .sticky-meaning-input:focus {
        border-color: var(--pn-border-strong);
        background: var(--pn-bg);
      }
      .sticky-resize-handle {
        position: absolute;
        right: 2px;
        bottom: 2px;
        width: 16px;
        height: 16px;
        cursor: nwse-resize;
        opacity: 0.45;
        transition: opacity 0.12s ease;
        background:
          linear-gradient(135deg, transparent 45%, var(--pn-text-muted) 45%, var(--pn-text-muted) 55%, transparent 55%, transparent 72%, var(--pn-text-muted) 72%, var(--pn-text-muted) 82%, transparent 82%);
        border-bottom-right-radius: 10px;
      }
      .sticky-note:hover .sticky-resize-handle,
      .sticky-note.is-resizing .sticky-resize-handle {
        opacity: 0.85;
      }
      .sticky-note.is-collapsed .sticky-resize-handle {
        display: none;
      }
      .corner-dock-stack {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 30;
        pointer-events: none;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        max-width: calc(100vw - 36px);
        max-height: calc(100vh - 36px);
      }
      .sticky-park-btn {
        position: static;
        flex-shrink: 0;
        pointer-events: auto;
        appearance: none;
        -webkit-appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 0;
        white-space: nowrap;
        line-height: 1.25;
        background-color: var(--pn-bg);
        color: var(--pn-text);
        border: 1px solid var(--pn-border-strong);
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 11.5px;
        font-weight: 600;
        box-shadow: 0 6px 18px rgba(15, 23, 42, 0.16), 0 1px 4px rgba(15, 23, 42, 0.08);
        opacity: 1;
        cursor: pointer;
        user-select: none;
        transition: transform 0.14s ease, background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
      }
      .sticky-park-btn:hover {
        background-color: var(--pn-bg-sub);
        color: var(--pn-accent-text);
        border-color: var(--pn-accent);
        transform: translateY(-1px);
      }
      .sticky-dock-tray {
        position: static;
        flex-shrink: 1;
        min-height: 0;
        pointer-events: auto;
        display: flex;
        flex-direction: column;
        align-items: stretch;
        gap: 5px;
        width: 224px;
        max-width: calc(100vw - 36px);
        max-height: calc(100vh - 110px);
        overflow-y: auto;
        scrollbar-width: thin;
      }
      .sticky-dock-restore-btn {
        appearance: none;
        -webkit-appearance: none;
        margin: 0;
        white-space: nowrap;
        line-height: 1.25;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid var(--pn-accent-border);
        background-color: var(--pn-bg);
        background-image: linear-gradient(var(--pn-accent-soft), var(--pn-accent-soft));
        color: var(--pn-accent-text);
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: var(--pn-pill-shadow);
        transition: background-color 0.14s ease, color 0.14s ease;
      }
      .sticky-dock-restore-btn:hover {
        background-color: var(--pn-accent);
        background-image: none;
        color: var(--pn-btn-text);
      }
      .sticky-dock-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .sticky-dock-item {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 5px 8px;
        border-radius: 9px;
        border: 1px solid var(--pn-border-strong);
        border-left: 3.5px solid var(--pn-accent);
        background: var(--pn-bg);
        color: var(--pn-text);
        font-size: 11.5px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
        cursor: pointer;
        transition: transform 0.12s ease, box-shadow 0.12s ease, background-color 0.12s ease;
      }
      .sticky-dock-item:hover {
        transform: translateX(-2px);
        background: var(--pn-bg-sub);
      }
      .sticky-dock-item[data-color="yellow"] { border-left-color: #eab308; }
      .sticky-dock-item[data-color="blue"] { border-left-color: #3b82f6; }
      .sticky-dock-item[data-color="green"] { border-left-color: #22c55e; }
      .sticky-dock-item[data-color="pink"] { border-left-color: #ec4899; }
      .sticky-dock-item-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: left;
      }
      .sticky-dock-item-close {
        appearance: none;
        -webkit-appearance: none;
        background: transparent;
        border: none;
        color: var(--pn-text-muted);
        cursor: pointer;
        padding: 0 3px;
        font-size: 13px;
        line-height: 1;
        border-radius: 4px;
        flex-shrink: 0;
      }
      .sticky-dock-item-close:hover {
        color: #dc2626;
        background: rgba(239, 68, 68, 0.12);
      }
      .sticky-example {
        margin: 0;
        font-size: 11.5px;
        line-height: 1.38;
        color: var(--pn-text-muted);
        font-style: italic;
        padding-left: 7px;
        border-left: 2px solid var(--pn-border-strong);
      }
      .sticky-links {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
      }
      .sticky-status {
        font-size: 10px;
        font-weight: 600;
        color: #16a34a;
        min-height: 13px;
        text-align: right;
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
        position: static;
        flex-shrink: 0;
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
        z-index: 35;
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

      /* PARAGRAF VURGU KUTUSU & YUVARLAK SAĞ KENAR BUTONU (support.google.com stili) */
      @keyframes pn-fade {
        from {
          opacity: 0;
          transform: scale(0.92);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      .para-highlight-box {
        position: fixed;
        z-index: 5;
        pointer-events: none;
        border-radius: 8px;
        background: rgba(59, 130, 246, 0.14);
        transition: background-color 0.14s ease;
      }
      :host([data-theme="dark"]) .para-highlight-box,
      :host([data-theme="nord"]) .para-highlight-box {
        background: rgba(59, 130, 246, 0.22);
      }
      :host([data-theme="sepia"]) .para-highlight-box {
        background: rgba(180, 83, 9, 0.14);
      }
      :host([data-theme="sage"]) .para-highlight-box {
        background: rgba(21, 128, 61, 0.14);
      }
      .para-note-btn {
        position: fixed;
        z-index: 25;
        pointer-events: auto;
        width: 36px;
        height: 36px;
        padding: 0;
        margin: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        border: 1px solid var(--pn-border);
        background: var(--pn-bg);
        color: var(--pn-accent);
        box-shadow: 0 1px 4px rgba(15, 23, 42, 0.22), 0 2px 8px rgba(15, 23, 42, 0.08);
        cursor: pointer;
        opacity: 0.96;
        animation: pn-fade 0.14s cubic-bezier(0.16, 1, 0.3, 1);
        transition: opacity 0.12s ease, color 0.12s ease, border-color 0.12s ease, background-color 0.12s ease, transform 0.12s ease, box-shadow 0.12s ease;
      }
      .para-note-btn:hover,
      .para-note-btn:focus-visible {
        opacity: 1;
        color: var(--pn-accent-hover);
        border-color: var(--pn-accent-border);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.26), 0 4px 12px rgba(37, 99, 235, 0.16);
        transform: scale(1.06);
      }
      .para-note-btn svg {
        width: 18px;
        height: 18px;
        display: block;
        pointer-events: none;
      }
      .para-note-btn .icon-has {
        display: none;
      }
      .para-note-btn.has-note {
        background: var(--pn-accent);
        border-color: var(--pn-accent);
        color: var(--pn-btn-text);
        opacity: 1;
      }
      .para-note-btn.has-note:hover,
      .para-note-btn.has-note:focus-visible {
        background: var(--pn-accent-hover);
        color: var(--pn-btn-text);
      }
      .para-note-btn.has-note .icon-add {
        display: none;
      }
      .para-note-btn.has-note .icon-has {
        display: block;
      }
      @media (prefers-reduced-motion: reduce) {
        .para-highlight-box,
        .para-note-btn,
        .selection-pill,
        .popup,
        .hover-card,
        .mini-dock {
          animation: none;
          transition: none;
        }
      }
    </style>

    <button id="pdf-open-banner" class="pdf-open-banner" type="button" hidden>
      <span data-i18n="cs.pdf_banner">📕 Open this PDF in the Phrase Notes workspace (add notes & links)</span>
    </button>

    <!-- 1. FLOATING SELECTION PILL TOOLBAR -->
    <div id="trigger" class="selection-pill trigger" role="toolbar" aria-label="Phrase Notes selection toolbar" data-i18n-aria="cs.pill_aria" hidden>
      <div class="pill-main-row">
        <div class="pill-colors" role="group" aria-label="One-click highlight" data-i18n-aria="cs.pill_colors">
          <button type="button" class="pill-color-dot" data-pill-color="blue" title="Highlight (one click save)" style="background:#3b82f6"></button>
          <button type="button" class="pill-color-dot" data-pill-color="yellow" title="Highlight (one click save)" style="background:#eab308"></button>
          <button type="button" class="pill-color-dot" data-pill-color="green" title="Highlight (one click save)" style="background:#22c55e"></button>
          <button type="button" class="pill-color-dot" data-pill-color="pink" title="Highlight (one click save)" style="background:#ec4899"></button>
        </div>
        <span class="pill-divider" aria-hidden="true"></span>
        <button id="pill-note-btn" type="button" class="pill-action-btn" title="Add or edit note" data-i18n-title="cs.pill_note_title">
          <span id="pill-note-label" data-i18n="cs.pill_note">✏️ Note</span>
          <span id="trigger-dot" class="pill-saved-dot" hidden></span>
        </button>
        <button id="pill-link-btn" type="button" class="pill-action-btn" title="Add link" data-i18n-title="cs.add_link">
          <span data-i18n="cs.pill_link">🔗 Link</span>
        </button>
        <span class="pill-divider" aria-hidden="true"></span>
        <span id="pill-research-group" class="pill-research-group">
          <button id="pill-scholar-btn" type="button" class="pill-action-btn pill-scholar-btn" data-engine="scholar" title="Search Google Scholar" data-i18n-title="cs.scholar_title">
            <span>🎓</span>
          </button>
        </span>
        <button id="pill-research-more-btn" type="button" class="pill-action-btn pill-more-btn" title="More search sites" data-i18n-title="cs.pill_more_research" data-i18n-aria="cs.pill_more_research" hidden>⋯</button>
        <span id="pill-feedback" class="pill-feedback" hidden data-i18n="cs.highlighted">✓ Highlighted</span>
      </div>
      <div id="pill-vocab-panel" class="pill-vocab-panel" hidden>
        <div class="pill-vocab-row">
          <button id="pill-vocab-btn" type="button" class="pill-vocab-bar" hidden>
            <span class="pill-vocab-left">
              <svg class="vocab-svg-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                <path d="M3 5h8M7 3v2m0 0c-.6 2.8-2.1 5.1-4 6.5m2.3-4.2c.8 1.5 2 2.8 3.4 3.7"/>
                <path d="M11 16l2.6-7h.8L17 16m-5-2h4"/>
              </svg>
              <span id="pill-vocab-lang" class="pill-vocab-lang">TR</span>
              <span id="pill-vocab-label" class="pill-vocab-text">Translate</span>
              <span id="pill-vocab-meta" class="pill-vocab-meta" hidden></span>
            </span>
            <span id="pill-vocab-action" class="pill-vocab-action" data-i18n="cs.pill_vocab_cta">+ Save</span>
          </button>
          <button id="pill-speak-btn" type="button" class="pill-speak-btn" title="Listen to pronunciation" aria-label="Listen to pronunciation" data-i18n-title="cs.speak_title" data-i18n-aria="cs.speak_title">🔊</button>
        </div>
        <div id="pill-vocab-example" class="pill-vocab-example" hidden></div>
      </div>
    </div>

    <!-- HOVER CARD -->
    <div id="hover-card" class="hover-card" role="tooltip" hidden>
      <div id="hover-vocab-only" class="hover-vocab-only" hidden></div>
      <div id="hover-origin" class="hover-origin" hidden></div>
      <div class="hover-top">
        <span id="hover-tag" class="hover-tag">
          <span id="hover-dot" class="hover-tag-dot"></span>
          <span id="hover-category">Note</span>
        </span>
        <div class="hover-actions">
          <button id="hover-pin" class="hover-btn hover-btn-icon" type="button" title="Pin as sticky note" aria-label="Pin as sticky note" data-i18n-title="cs.pin_sticky" data-i18n-aria="cs.pin_sticky">📌</button>
          <button id="hover-edit" class="hover-btn" type="button" data-i18n="common.edit">Edit</button>
          <button id="hover-delete" class="hover-btn hover-btn-icon hover-btn-danger" type="button" title="Delete note and highlight" aria-label="Delete note and highlight" data-i18n-title="cs.hover_delete_title" data-i18n-aria="cs.hover_delete_title">🗑️</button>
        </div>
      </div>
      <p id="hover-meaning" class="hover-meaning"></p>
      <p id="hover-example" class="hover-example" hidden></p>
      <div id="hover-links" class="hover-links" hidden></div>
      <div id="hover-footer" class="hover-footer">
        <span id="hover-research-group" class="hover-research-group">
          <a id="hover-scholar" class="hover-btn hover-research-link" data-engine="scholar" target="_blank" rel="noopener noreferrer" title="Search selected text on Google Scholar" data-i18n-title="cs.scholar_sel_title">🎓</a>
        </span>
      </div>
    </div>

    <!-- STICKY NOTES LAYER -->
    <div id="sticky-layer" class="sticky-layer" aria-live="polite"></div>

    <!-- 2. ULTRA-KOMPAKT NOT & ARAŞTIRMA LİNKİ KARTI (.popup) -->
    <section id="popup" class="popup" role="dialog" aria-modal="false" aria-label="Phrase Notes" tabindex="-1" hidden>
      <header id="popup-top-bar" class="popup-top-bar" title="Drag to move popup" data-i18n-title="cs.drag_popup">
        <div class="color-picker" role="radiogroup" aria-label="Highlight color" data-i18n-aria="popup.color_label">
          <button type="button" class="color-swatch active" data-color="blue" title="Highlight color" style="background:#3b82f6"></button>
          <button type="button" class="color-swatch" data-color="yellow" title="Highlight color" style="background:#eab308"></button>
          <button type="button" class="color-swatch" data-color="green" title="Highlight color" style="background:#22c55e"></button>
          <button type="button" class="color-swatch" data-color="pink" title="Highlight color" style="background:#ec4899"></button>
        </div>
        <div id="category-chips" class="category-chips" role="radiogroup" aria-label="Note category" data-i18n-aria="cs.category_aria">
          <button type="button" class="cat-chip active" data-cat="Ders Notu" title="Note" data-i18n-title="cat.note" data-i18n="cs.chip_note">📌 Note</button>
          <button type="button" class="cat-chip" data-cat="Yorum" title="Idea" data-i18n-title="cat.idea" data-i18n="cs.chip_idea">💭 Idea</button>
          <button type="button" class="cat-chip" data-cat="Soru / Araştır" title="Question / Task" data-i18n-title="cat.question" data-i18n="cs.chip_question">❓ Question / Task</button>
          <button type="button" class="cat-chip" data-cat="Önemli Tanım" title="Important" data-i18n-title="cat.important" data-i18n="cs.chip_important">⭐ Important</button>
          <button type="button" class="cat-chip" data-cat="Kelime / İfade" title="Concept" data-i18n-title="cat.concept" data-i18n="cs.chip_concept">🔤 Concept</button>
        </div>
        <div class="header-actions">
          <button id="popup-pin-btn" class="icon-btn" type="button" title="Pin as sticky note" aria-label="Pin as sticky note" data-i18n-title="cs.pin_sticky" data-i18n-aria="cs.pin_sticky" hidden>📌</button>
          <button id="open-all" class="icon-btn" type="button" title="Open full panel" aria-label="Open full panel" data-i18n-title="cs.open_full" data-i18n-aria="cs.open_full">↗</button>
          <button id="close" class="icon-btn close-btn" type="button" title="Close" aria-label="Close" data-i18n-title="common.close" data-i18n-aria="common.close">×</button>
        </div>
      </header>
      <div class="body">
        <div class="phrase-quote-box">
          <div id="phrase-display" class="phrase-preview"></div>
          <div class="phrase-quote-footer">
            <div class="phrase-quote-badges">
              <span id="phrase-meta" class="badge phrase-meta-badge"></span>
              <span id="para-badge" class="badge" hidden data-i18n="cs.para_badge">¶ Paragraph</span>
              <span id="vocab-badge" class="badge vocab-badge" hidden data-i18n="cs.vocab_badge">✦ Vocab</span>
              <span id="recall-badge" class="badge recall-badge" hidden data-i18n="cs.recall_badge">🔁 Saved note</span>
              <span id="saved-badge" class="badge" hidden data-i18n="cs.saved_badge">Saved</span>
            </div>
            <div class="phrase-quote-actions">
              <button id="phrase-toggle-btn" type="button" class="phrase-toggle-btn" hidden data-i18n="cs.phrase_expand">Show full text ▾</button>
              <button id="speak-phrase-btn" type="button" class="icon-btn speak-phrase-btn" title="Listen to pronunciation" aria-label="Listen to pronunciation" data-i18n-title="cs.speak_title" data-i18n-aria="cs.speak_title" hidden>🔊</button>
              <button id="copy-phrase-btn" type="button" class="icon-btn copy-phrase-btn" title="Copy quote" aria-label="Copy quote" data-i18n-title="cs.copy_phrase" data-i18n-aria="cs.copy_phrase">📋</button>
            </div>
          </div>
        </div>
        <div id="recall-view" class="recall-view" hidden>
          <div id="recall-meta-row" class="recall-meta-row">
            <span class="hover-tag">
              <span id="recall-dot" class="hover-tag-dot"></span>
              <span id="recall-category">Note</span>
            </span>
            <span id="recall-pos" class="badge phrase-meta-badge" hidden></span>
            <span id="recall-date" class="recall-date" hidden></span>
          </div>
          <div id="recall-meaning" class="recall-meaning"></div>
          <p id="recall-alts" class="recall-alts" hidden></p>
          <p id="recall-example" class="recall-example" hidden></p>
          <div id="recall-links" class="recall-links" hidden></div>
          <div id="recall-origin" class="recall-origin" hidden></div>
          <div class="recall-footer">
            <button id="recall-edit-btn" type="button" class="primary recall-edit-btn" data-i18n="cs.recall_edit">✏️ Edit note</button>
          </div>
        </div>
        <form id="note-form">
          <input type="hidden" name="category" value="Ders Notu">
          <input id="popup-link-title" type="hidden" value="">

          <div id="popup-origin-banner" class="popup-origin-banner" hidden></div>
          <div id="vocab-tools-row" class="vocab-tools-row">
            <button id="popup-auto-translate-btn" type="button" class="vocab-translate-btn" hidden></button>
            <label class="vocab-toggle-label">
              <input id="popup-vocab-checkbox" type="checkbox">
              <span data-i18n="cs.vocab_toggle">Vocab mode (translation-only hover)</span>
            </label>
          </div>
          <div id="popup-alts-row" class="popup-alts-row" hidden></div>
          <textarea name="meaning" rows="2" aria-label="Note" placeholder="Your note... (Ctrl+Enter to save · Esc to close)" data-i18n-aria="cs.note_aria" data-i18n-placeholder="cs.note_placeholder"></textarea>
          <div id="popup-example-wrap" class="popup-example-wrap" hidden>
            <textarea id="popup-example-input" name="example" rows="1" class="popup-example-input" aria-label="Example sentence or context" placeholder="Example sentence or context..." data-i18n-aria="cs.example_aria" data-i18n-placeholder="cs.example_placeholder"></textarea>
            <button id="popup-example-suggest-btn" type="button" class="popup-example-suggest-btn" hidden></button>
          </div>

          <div id="quick-research-row" class="quick-research-row" aria-label="Quick search" data-i18n-aria="cs.quick_aria">
            <span class="quick-research-pill" data-engine="scholar">
              <button type="button" class="quick-research-open" data-engine="scholar" title="Search Google Scholar in a new tab" data-i18n-title="cs.q_scholar_open" data-i18n="cs.q_scholar">🎓 Scholar</button>
              <button type="button" class="quick-research-attach" data-engine="scholar" title="Attach Scholar search link to this note" data-i18n-title="cs.q_scholar_attach">+</button>
            </span>
            <span class="quick-research-pill" data-engine="wiki">
              <button type="button" class="quick-research-open" data-engine="wiki" title="Search Wikipedia" data-i18n-title="cs.q_wiki_open" data-i18n="cs.q_wiki">📖 Wiki</button>
              <button type="button" class="quick-research-attach" data-engine="wiki" title="Attach Wikipedia link to this note" data-i18n-title="cs.q_wiki_attach">+</button>
            </span>
            <span class="quick-research-pill" data-engine="web">
              <button type="button" class="quick-research-open" data-engine="web" title="Search the web in a new tab" data-i18n-title="cs.q_web_open" data-i18n="cs.q_web">🌐 Web</button>
              <button type="button" class="quick-research-attach" data-engine="web" title="Attach web search link to this note" data-i18n-title="cs.q_web_attach">+</button>
            </span>
            <span class="quick-research-pill" data-engine="tureng">
              <button type="button" class="quick-research-open" data-engine="tureng" title="Look up meanings, idioms & technical usages on Tureng" data-i18n-title="cs.q_tureng_open" data-i18n="cs.q_tureng">📚 Tureng</button>
              <button type="button" class="quick-research-attach" data-engine="tureng" title="Attach Tureng dictionary link to this note" data-i18n-title="cs.q_tureng_attach">+</button>
            </span>
            <span class="quick-research-pill" data-engine="context">
              <button type="button" class="quick-research-open" data-engine="context" title="See real example sentences and usages on Reverso Context" data-i18n-title="cs.q_context_open" data-i18n="cs.q_context">💬 Context</button>
              <button type="button" class="quick-research-attach" data-engine="context" title="Attach Reverso Context link to this note" data-i18n-title="cs.q_context_attach">+</button>
            </span>
          </div>

          <div class="popup-drawers-bar">
            <button id="toggle-example-section" type="button" class="example-drawer-toggle" aria-expanded="false" data-i18n="cs.toggle_example_show">💬 Add Example ▾</button>
            <button id="toggle-links-section" type="button" class="links-drawer-toggle" aria-expanded="false" data-i18n="cs.toggle_links_show">🔗 Add Source Link ▾</button>
          </div>

          <div id="links-drawer" class="links-section" hidden>
            <div id="popup-links-list" class="links-chip-list" hidden></div>
            <div class="link-add-row">
              <input id="popup-link-url" type="text" class="text-input" aria-label="Source link" placeholder="🔗 Paste a source or related link (https://...)" data-i18n-aria="cs.link_aria" data-i18n-placeholder="cs.link_placeholder">
              <button id="popup-link-add" type="button" class="link-add-btn" data-i18n="cs.add_btn">+ Add</button>
            </div>
          </div>

          <div class="footer">
            <span id="status" class="status" role="status"></span>
            <div class="buttons">
              <button id="delete-btn" class="danger" type="button" title="Delete note (Del / Alt+Del)" data-i18n-title="cs.shortcut_delete" hidden data-i18n="common.delete">Delete</button>
              <button id="save-btn" class="primary" type="submit" title="Save (Alt+Enter / Ctrl+Enter)" data-i18n-title="cs.shortcut_save" data-i18n="cs.save_enter">Save ↵</button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <div id="corner-dock-stack" class="corner-dock-stack">
      <button id="sticky-park-btn" type="button" class="sticky-park-btn" hidden data-i18n="cs.sticky_park_all">📌 Park stickers (Alt+S)</button>
      <div id="sticky-dock-tray" class="sticky-dock-tray" hidden>
        <button id="sticky-dock-restore-btn" type="button" class="sticky-dock-restore-btn"></button>
        <div id="sticky-dock-list" class="sticky-dock-list"></div>
      </div>
      <button id="dock-badge" class="dock-badge" type="button" title="View notes on this page (Alt+N)" data-i18n-title="cs.badge_title" hidden>
        <span data-i18n="cs.badge_text">📚 Page Notes</span>
        <span id="dock-badge-count" class="dock-badge-count">0</span>
      </button>
    </div>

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

    <!-- PARAGRAF VURGU KUTUSU & YUVARLAK NOT BUTONU -->
    <div id="para-highlight-box" class="para-highlight-box" aria-hidden="true" hidden></div>
    <button id="para-btn" class="para-note-btn" type="button" aria-label="Add a note about this paragraph" aria-keyshortcuts="Alt+Shift+N" hidden>
      <svg class="icon-add" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M20 4H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v4l4.5-4H20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/>
        <path d="M12 8v6M9 11h6"/>
      </svg>
      <svg class="icon-has" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M20 4H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v4l4.5-4H20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" fill="currentColor" fill-opacity="0.22"/>
        <path d="M7.5 9.5h9M7.5 13h6"/>
      </svg>
    </button>
  `;

  document.documentElement.appendChild(host);

  const pdfOpenBanner = shadow.getElementById("pdf-open-banner");
  const triggerBtn = shadow.getElementById("trigger");
  const triggerDot = shadow.getElementById("trigger-dot");
  const pillColorDots = Array.from(shadow.querySelectorAll(".pill-color-dot"));
  const pillNoteBtn = shadow.getElementById("pill-note-btn");
  const pillNoteLabel = shadow.getElementById("pill-note-label");
  const pillVocabPanel = shadow.getElementById("pill-vocab-panel");
  const pillVocabBtn = shadow.getElementById("pill-vocab-btn");
  const pillVocabLang = shadow.getElementById("pill-vocab-lang");
  const pillVocabLabel = shadow.getElementById("pill-vocab-label");
  const pillVocabMeta = shadow.getElementById("pill-vocab-meta");
  const pillVocabAction = shadow.getElementById("pill-vocab-action");
  const pillSpeakBtn = shadow.getElementById("pill-speak-btn");
  const pillVocabExample = shadow.getElementById("pill-vocab-example");
  const pillLinkBtn = shadow.getElementById("pill-link-btn");
  const pillResearchGroup = shadow.getElementById("pill-research-group");
  const pillResearchMoreBtn = shadow.getElementById("pill-research-more-btn");
  let pillScholarBtn = shadow.getElementById("pill-scholar-btn");
  const pillFeedback = shadow.getElementById("pill-feedback");

  const hoverCard = shadow.getElementById("hover-card");
  const hoverVocabOnly = shadow.getElementById("hover-vocab-only");
  const hoverOrigin = shadow.getElementById("hover-origin");
  const hoverDot = shadow.getElementById("hover-dot");
  const hoverCategory = shadow.getElementById("hover-category");
  const hoverMeaning = shadow.getElementById("hover-meaning");
  const hoverExample = shadow.getElementById("hover-example");
  const hoverLinksEl = shadow.getElementById("hover-links");
  const hoverResearchGroup = shadow.getElementById("hover-research-group");
  let hoverScholarLink = shadow.getElementById("hover-scholar");
  const hoverPinBtn = shadow.getElementById("hover-pin");
  const hoverEditBtn = shadow.getElementById("hover-edit");
  const hoverDeleteBtn = shadow.getElementById("hover-delete");
  const cornerDockStack = shadow.getElementById("corner-dock-stack");
  const stickyLayer = shadow.getElementById("sticky-layer");
  const stickyParkBtn = shadow.getElementById("sticky-park-btn");
  const stickyDockTray = shadow.getElementById("sticky-dock-tray");
  const stickyDockRestoreBtn = shadow.getElementById("sticky-dock-restore-btn");
  const stickyDockList = shadow.getElementById("sticky-dock-list");

  const popupEl = shadow.getElementById("popup");
  const popupTopBar = shadow.getElementById("popup-top-bar");
  const colorPickerEl = shadow.querySelector(".color-picker");
  const categoryChipsEl = shadow.getElementById("category-chips");
  const vocabBadge = shadow.getElementById("vocab-badge");
  const recallBadge = shadow.getElementById("recall-badge");
  const savedBadge = shadow.getElementById("saved-badge");
  const popupPinBtn = shadow.getElementById("popup-pin-btn");
  const openDockBtn = shadow.getElementById("open-dock-btn");
  const openAllBtn = shadow.getElementById("open-all");
  const closeBtn = shadow.getElementById("close");
  const phraseDisplay = shadow.getElementById("phrase-display");
  const phraseMeta = shadow.getElementById("phrase-meta");
  const speakPhraseBtn = shadow.getElementById("speak-phrase-btn");
  const copyPhraseBtn = shadow.getElementById("copy-phrase-btn");
  const phraseToggleBtn = shadow.getElementById("phrase-toggle-btn");
  const recallView = shadow.getElementById("recall-view");
  const recallDot = shadow.getElementById("recall-dot");
  const recallCategory = shadow.getElementById("recall-category");
  const recallPos = shadow.getElementById("recall-pos");
  const recallDate = shadow.getElementById("recall-date");
  const recallMeaning = shadow.getElementById("recall-meaning");
  const recallAlts = shadow.getElementById("recall-alts");
  const recallExample = shadow.getElementById("recall-example");
  const recallLinks = shadow.getElementById("recall-links");
  const recallOrigin = shadow.getElementById("recall-origin");
  const recallEditBtn = shadow.getElementById("recall-edit-btn");
  const form = shadow.getElementById("note-form");
  const popupOriginBanner = shadow.getElementById("popup-origin-banner");
  const vocabToolsRow = shadow.getElementById("vocab-tools-row");
  const popupAutoTranslateBtn = shadow.getElementById("popup-auto-translate-btn");
  const popupVocabCheckbox = shadow.getElementById("popup-vocab-checkbox");
  const popupAltsRow = shadow.getElementById("popup-alts-row");
  const meaningInput = form.elements.meaning;
  const popupExampleWrap = shadow.getElementById("popup-example-wrap");
  const exampleInput = shadow.getElementById("popup-example-input") || form.elements.example;
  const popupExampleSuggestBtn = shadow.getElementById("popup-example-suggest-btn");
  const toggleExampleSectionBtn = shadow.getElementById("toggle-example-section");
  const categorySelect = form.elements.category;
  let categoryChipBtns = Array.from(shadow.querySelectorAll(".cat-chip"));
  const quickResearchRow = shadow.getElementById("quick-research-row");
  const toggleLinksSectionBtn = shadow.getElementById("toggle-links-section");
  const linksDrawer = shadow.getElementById("links-drawer");
  const popupLinksList = shadow.getElementById("popup-links-list");
  const popupLinkTitleInput = shadow.getElementById("popup-link-title");
  const popupLinkUrlInput = shadow.getElementById("popup-link-url");
  const popupLinkAddBtn = shadow.getElementById("popup-link-add");
  let quickResearchOpenBtns = Array.from(shadow.querySelectorAll(".quick-research-open"));
  let quickResearchAttachBtns = Array.from(shadow.querySelectorAll(".quick-research-attach"));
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
  const paraHighlightBox = shadow.getElementById("para-highlight-box");
  const paraBtn = shadow.getElementById("para-btn");
  const paraBadge = shadow.getElementById("para-badge");

  for (const el of [
    pdfOpenBanner,
    triggerBtn,
    triggerDot,
    pillVocabPanel,
    pillVocabMeta,
    pillVocabExample,
    pillResearchMoreBtn,
    pillFeedback,
    hoverCard,
    hoverVocabOnly,
    hoverOrigin,
    popupEl,
    paraBadge,
    vocabBadge,
    recallBadge,
    recallPos,
    recallView,
    popupOriginBanner,
    popupAltsRow,
    popupExampleWrap,
    popupExampleSuggestBtn,
    popupPinBtn,
    stickyParkBtn,
    stickyDockTray,
    savedBadge,
    phraseToggleBtn,
    linksDrawer,
    popupLinksList,
    deleteBtn,
    cornerDockStack,
    dockBadge,
    miniDock,
    paraHighlightBox,
    paraBtn
  ]) {
    if (el) el.hidden = true;
  }

  const pdfEmbedEl = document.querySelector('embed[type="application/pdf"]');
  const isNativePdfViewer =
    document.contentType === "application/pdf" ||
    Boolean(pdfEmbedEl && pdfEmbedEl.tagName === "EMBED");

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

  // Paragraf notu butonu durumu
  const PARA_SELECTOR = "p, li, blockquote, dd";
  const PARA_EXCLUDE =
    "nav, footer, menu, button, select, label, summary, [role='navigation'], [role='menu'], [role='menubar'], [role='toolbar'], [role='tablist'], [role='button'], [aria-hidden='true']";
  const PARA_MIN_CHARS = 40;
  const PARA_MAX_CHARS = 4000;
  let paraEnabled = true;
  let crossPageEnabled = true;
  let extensionEnabled = true;
  let disabledSitesSet = new Set();
  let autoTranslatePreviewEnabled = true;
  let autoTranslateTimer = null;
  let autoTranslateSeq = 0;
  let prefetchedTranslation = null;
  let targetLang = "tr";
  let vocabModeChecked = false;
  let pendingTranslationMeta = null;
  let currentContextSentence = "";
  let pillResearchExpanded = false;
  let popupResearchExpanded = false;
  let exampleDrawerOpen = false;
  const VOCAB_MAX_CHARS = 64;
  const VOCAB_MAX_WORDS = 5;
  const VOCAB_PRIMARY_ENGINE_IDS = new Set(["tureng", "context"]);
  const NOTE_PRIMARY_ENGINE_IDS = new Set(["scholar", "wiki", "web"]);
  const MAX_CROSS_PAGE_MARKS_PER_NOTE = 40;
  let isApplyingHighlights = false;
  let highlightMutationTimer = null;
  let lastObservedUrl = location.href;
  let popupViewMode = "edit";
  let paraTargetEl = null;
  let paraTargetText = "";
  let paraTargetRtl = false;
  let paraLineOffset = 0;
  let paraHideTimer = null;
  let paraRaf = 0;
  let pendingParagraphEl = null;
  let popupParagraphEl = null;
  let focusBeforePopup = null;
  let phraseExpanded = false;
  let linksDrawerOpen = false;
  let popupDragged = false;
  let dragState = null;
  const MAX_STICKERS_PER_PAGE = 8;
  const MAX_STICKER_PAGES = 30;
  let pinnedStickersAll = {};
  let stickersDockedAll = {};
  const stickyElements = new Map();
  let stickyDragState = null;
  let stickyResizeState = null;
  let stickyTopZ = 10;
  let pinAfterPopupSave = false;

  const DEFAULT_SEARCH_ENGINES = [
    { id: "scholar", icon: "🎓", label: "Scholar", url: "https://scholar.google.com/scholar?q={q}" },
    { id: "wiki", icon: "📖", label: "Wiki", url: "https://en.wikipedia.org/w/index.php?search={q}" },
    { id: "web", icon: "🌐", label: "Web", url: "https://www.google.com/search?q={q}" },
    { id: "tureng", icon: "📚", label: "Tureng", url: "https://tureng.com/tr/turkce-ingilizce/{q}" },
    { id: "context", icon: "💬", label: "Context", url: "https://context.reverso.net/translation/english-turkish/{q}" }
  ];
  let searchEnginesList = DEFAULT_SEARCH_ENGINES.map((x) => ({ ...x }));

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
      return {
        id,
        icon,
        label,
        url: withProtocol,
        fullText
      };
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

  function resolveSearchEngine(engineOrId) {
    if (engineOrId && typeof engineOrId === "object" && engineOrId.url) {
      return sanitizeSearchEngineItem(engineOrId) || DEFAULT_SEARCH_ENGINES[0];
    }
    const id = String(engineOrId || "scholar").trim();
    return (
      searchEnginesList.find((e) => e.id === id) ||
      DEFAULT_SEARCH_ENGINES.find((e) => e.id === id) ||
      searchEnginesList[0] ||
      DEFAULT_SEARCH_ENGINES[0]
    );
  }

  function buildSmartSearchQuery(phraseText, engineOrId = "scholar") {
    const full = String(phraseText || "").trim().replace(/\s+/g, " ");
    if (!full) return "";
    const eng = resolveSearchEngine(engineOrId);
    const isFullText = Boolean(
      eng?.fullText ||
        eng?.id === "translate" ||
        engineOrId === "translate" ||
        eng?.id === "context" ||
        /(translate\.google\.|deepl\.com|reverso\.net\/text-translation|translate\.yandex\.|chatgpt\.com|claude\.ai|perplexity\.ai)/i.test(eng?.url || "")
    );
    if (isFullText) {
      return full.slice(0, 1800);
    }
    const maxLen = eng?.id === "tureng" ? 300 : 1000;
    if (full.length <= maxLen) {
      return full;
    }
    const slice = full.slice(0, maxLen);
    const lastSpace = slice.lastIndexOf(" ");
    return (lastSpace > 40 ? slice.slice(0, lastSpace) : slice)
      .replace(/[,;:\-–—]+$/, "")
      .trim();
  }

  function buildSearchEngineUrl(engineOrId, phraseText) {
    const eng = resolveSearchEngine(engineOrId);
    const smartQ = buildSmartSearchQuery(phraseText, eng);
    if (
      eng.id === "context" &&
      /^https:\/\/context\.reverso\.net\/translation\/[a-z]+-[a-z]+\/\{q\}$/i.test(eng.url) &&
      smartQ.length > 120
    ) {
      const destLang = resolveTranslationTarget(smartQ);
      return `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(destLang)}&text=${encodeURIComponent(smartQ.slice(0, 1800))}`;
    }
    const encoded = encodeURIComponent(smartQ);
    let template = eng.url;
    const lang = getLang() === "tr" ? "tr" : "en";
    if (
      eng.id === "wiki" &&
      /^https:\/\/(en|tr)\.wikipedia\.org\/w\/index\.php\?search=\{q\}$/i.test(template)
    ) {
      template = `https://${lang}.wikipedia.org/w/index.php?search={q}`;
    } else if (
      eng.id === "tureng" &&
      /^https:\/\/tureng\.com\/(tr\/turkce-ingilizce|en\/turkish-english)\/\{q\}$/i.test(template)
    ) {
      const useTr = lang === "tr" || targetLang === "tr";
      template = `https://tureng.com/${useTr ? "tr/turkce-ingilizce" : "en/turkish-english"}/{q}`;
    } else if (
      eng.id === "context" &&
      /^https:\/\/context\.reverso\.net\/translation\/[a-z]+-[a-z]+\/\{q\}$/i.test(template)
    ) {
      const detected = detectTextLanguage(smartQ);
      const pairMap = {
        tr: "english-turkish",
        de: "english-german",
        fr: "english-french",
        es: "english-spanish",
        en: "turkish-english"
      };
      const pair = detected === "tr" ? "turkish-english" : (pairMap[targetLang] || "english-turkish");
      template = `https://context.reverso.net/translation/${pair}/{q}`;
    } else if (
      eng.id === "translate" &&
      /^https:\/\/translate\.google\.com\/\?sl=auto&tl=(en|tr)&text=\{q\}$/i.test(template)
    ) {
      template = `https://translate.google.com/?sl=auto&tl=${lang}&text={q}`;
    }
    if (/\{q\}/i.test(template)) {
      return template.replace(/\{q\}/gi, encoded);
    }
    if (/[?&=]$/.test(template) || template.endsWith("/")) {
      return template + encoded;
    }
    if (template.includes("?")) {
      return template + "&q=" + encoded;
    }
    return template + "?q=" + encoded;
  }

  function getEngineDisplayLabel(eng) {
    if (eng.id === "translate" && eng.label === "Translate") {
      return T("cs.q_translate").replace(/^🔤\s*/, "");
    }
    if (eng.id === "tureng" && eng.label === "Tureng") {
      return T("cs.q_tureng").replace(/^📚\s*/, "");
    }
    if (eng.id === "context" && eng.label === "Context") {
      return T("cs.q_context").replace(/^💬\s*/, "");
    }
    return eng.label;
  }

  function buildQuickResearchLink(engineOrId, phraseText) {
    const eng = resolveSearchEngine(engineOrId);
    const raw = (phraseText || currentPhrase || "").trim();
    const smartQ = buildSmartSearchQuery(raw, eng);
    const shortQ = smartQ.length > 32 ? smartQ.slice(0, 30) + "…" : smartQ;
    const displayLabel = getEngineDisplayLabel(eng);
    const url = buildSearchEngineUrl(eng, raw);
    return {
      title: `${displayLabel}: ${shortQ || T("cs.search")}`,
      url,
      query: smartQ,
      engineId: eng.id
    };
  }

  let popupResearchMoreBtn = null;

  function applyContextAwareResearchUI(isVocabContext) {
    const primarySet = isVocabContext ? VOCAB_PRIMARY_ENGINE_IDS : NOTE_PRIMARY_ENGINE_IDS;
    const isPrimary = (engId) => {
      if (primarySet.has(engId)) return true;
      return !VOCAB_PRIMARY_ENGINE_IDS.has(engId) && !NOTE_PRIMARY_ENGINE_IDS.has(engId);
    };

    if (pillResearchGroup) {
      let hiddenCount = 0;
      const btns = Array.from(pillResearchGroup.children || []);
      for (const btn of btns) {
        const engId = btn.dataset?.engine || "";
        const show = pillResearchExpanded || isPrimary(engId) || btns.length <= 3;
        btn.hidden = !show;
        if (!show) hiddenCount += 1;
      }
      if (pillResearchMoreBtn) {
        pillResearchMoreBtn.hidden = pillResearchExpanded || hiddenCount === 0;
        pillResearchMoreBtn.title = T("cs.pill_more_research");
        pillResearchMoreBtn.setAttribute("aria-label", T("cs.pill_more_research"));
      }
    }

    if (quickResearchRow) {
      let hiddenCount = 0;
      const pills = Array.from(quickResearchRow.children || []).filter(
        (el) => el !== popupResearchMoreBtn
      );
      for (const pill of pills) {
        const engId = pill.dataset?.engine || "";
        const show = popupResearchExpanded || isPrimary(engId) || pills.length <= 3;
        pill.hidden = !show;
        if (!show) hiddenCount += 1;
      }
      if (popupResearchMoreBtn) {
        popupResearchMoreBtn.hidden = popupResearchExpanded || hiddenCount === 0;
        popupResearchMoreBtn.title = T("cs.pill_more_research");
        popupResearchMoreBtn.setAttribute("aria-label", T("cs.pill_more_research"));
      }
    }
  }

  function renderQuickResearchButtons() {
    if (pillResearchGroup) {
      pillResearchGroup.replaceChildren();
      for (const eng of searchEnginesList) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.id = eng.id === "scholar" ? "pill-scholar-btn" : `pill-${eng.id}-btn`;
        btn.className = "pill-action-btn pill-scholar-btn";
        btn.dataset.engine = eng.id;
        const disp = getEngineDisplayLabel(eng);
        btn.title = T("cs.q_open_site", { site: disp });
        btn.setAttribute("aria-label", btn.title);
        const span = document.createElement("span");
        span.textContent = eng.icon;
        btn.append(span);
        btn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!currentPhrase) return;
          const item = buildQuickResearchLink(eng, currentPhrase);
          window.open(item.url, "_blank", "noopener,noreferrer");
        });
        pillResearchGroup.append(btn);
        if (eng.id === "scholar") pillScholarBtn = btn;
      }
    }

    if (quickResearchRow) {
      quickResearchRow.replaceChildren();
      for (const eng of searchEnginesList) {
        const pill = document.createElement("span");
        pill.className = "quick-research-pill";
        pill.dataset.engine = eng.id;

        const disp = getEngineDisplayLabel(eng);
        const openBtn = document.createElement("button");
        openBtn.type = "button";
        openBtn.className = "quick-research-open";
        openBtn.dataset.engine = eng.id;
        openBtn.title = T("cs.q_open_site", { site: disp });
        openBtn.textContent = `${eng.icon} ${disp}`;
        openBtn.addEventListener("click", () => {
          const item = buildQuickResearchLink(eng, currentPhrase);
          window.open(item.url, "_blank", "noopener,noreferrer");
        });

        const attachBtn = document.createElement("button");
        attachBtn.type = "button";
        attachBtn.className = "quick-research-attach";
        attachBtn.dataset.engine = eng.id;
        attachBtn.title = T("cs.q_attach_site", { site: disp });
        attachBtn.textContent = "+";
        attachBtn.addEventListener("click", () => {
          const item = buildQuickResearchLink(eng, currentPhrase);
          const clean = sanitizeLinkItem(item.url, item.title);
          if (clean && !currentLinks.some((l) => l.url === clean.url)) {
            currentLinks.push(clean);
            setLinksDrawerOpen(true);
            renderPopupLinks();
            statusEl.classList.remove("error");
            statusEl.textContent = T("cs.link_added");
          }
        });

        pill.append(openBtn, attachBtn);
        quickResearchRow.append(pill);
      }
      popupResearchMoreBtn = document.createElement("button");
      popupResearchMoreBtn.type = "button";
      popupResearchMoreBtn.id = "popup-research-more-btn";
      popupResearchMoreBtn.className = "quick-research-more-btn";
      popupResearchMoreBtn.textContent = "⋯";
      popupResearchMoreBtn.hidden = true;
      popupResearchMoreBtn.addEventListener("click", () => {
        popupResearchExpanded = true;
        applyContextAwareResearchUI(Boolean(vocabModeChecked || isVocabCandidate(currentPhrase)));
      });
      quickResearchRow.append(popupResearchMoreBtn);

      quickResearchOpenBtns = Array.from(quickResearchRow.children)
        .filter((p) => p !== popupResearchMoreBtn)
        .map((p) => p.children[0])
        .filter(Boolean);
      quickResearchAttachBtns = Array.from(quickResearchRow.children)
        .filter((p) => p !== popupResearchMoreBtn)
        .map((p) => p.children[1])
        .filter(Boolean);
    }

    if (hoverResearchGroup) {
      hoverResearchGroup.replaceChildren();
      for (const eng of searchEnginesList) {
        const a = document.createElement("a");
        a.id = eng.id === "scholar" ? "hover-scholar" : `hover-${eng.id}`;
        a.className = "hover-btn hover-research-link";
        a.dataset.engine = eng.id;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const disp = getEngineDisplayLabel(eng);
        a.title = T("cs.q_open_site", { site: disp });
        a.setAttribute("aria-label", a.title);
        a.textContent = eng.icon;
        hoverResearchGroup.append(a);
        if (eng.id === "scholar") hoverScholarLink = a;
      }
    }

    applyContextAwareResearchUI(Boolean(vocabModeChecked || isVocabCandidate(currentPhrase)));
  }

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
      btn.setAttribute("aria-label", btn.title);
    }
    for (const btn of colorSwatches) {
      btn.title = T("cs.swatch_title", { color: T("cs.color_" + btn.dataset.color) });
      btn.setAttribute("aria-label", T("cs.color_aria", { color: T("cs.color_" + btn.dataset.color) }));
    }
    for (const btn of themeDotBtns) {
      btn.title = T("cs.theme_title", { theme: T("cs.theme_" + btn.dataset.themeChoice) });
      btn.setAttribute("aria-label", btn.title);
    }
    renderQuickResearchButtons();
    renderCategoryChips();
    if (phraseToggleBtn) {
      phraseToggleBtn.textContent = T(phraseExpanded ? "cs.phrase_collapse" : "cs.phrase_expand");
    }
    if (toggleLinksSectionBtn) {
      toggleLinksSectionBtn.textContent = T(linksDrawerOpen ? "cs.toggle_links_hide" : "cs.toggle_links_show");
    }
    if (toggleExampleSectionBtn) {
      toggleExampleSectionBtn.textContent = T(exampleDrawerOpen ? "cs.toggle_example_hide" : "cs.toggle_example_show");
    }
    if (phraseMeta && currentPhrase) {
      phraseMeta.textContent = formatPhraseMeta(currentPhrase);
    }
    syncPillActiveState();
    updateParaBtnState();
  }
  applyStaticI18n();

  const onLanguageChange = () => {
    if (!host.isConnected) return;
    applyStaticI18n();
    updateMiniDockUI();
    hoverCard.hidden = true;
  };
  let offLanguageChange = null;
  if (i18nApi && typeof i18nApi.onLanguageChanged === "function") {
    offLanguageChange = i18nApi.onLanguageChanged(onLanguageChange);
  }

  function applyTheme(themeName) {
    const cleanTheme = VALID_THEMES.includes(themeName) ? themeName : "light";
    currentTheme = cleanTheme;
    host.dataset.theme = cleanTheme;
    for (const btn of themeDotBtns) {
      const isActive = btn.dataset.themeChoice === cleanTheme;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    }
  }

  // radiogroup içindeki butonlar ekran okuyucuya radyo olarak bildirilir
  for (const btn of [...colorSwatches, ...categoryChipBtns, ...themeDotBtns]) {
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", String(btn.classList.contains("active")));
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
    const val = catValue || categoriesList[0]?.id || "Ders Notu";
    categorySelect.value = val;
    let matchedAny = false;
    for (const chip of categoryChipBtns) {
      const isMatch = chip.dataset.cat === val;
      chip.classList.toggle("active", isMatch);
      chip.setAttribute("aria-checked", String(isMatch));
      if (isMatch) matchedAny = true;
    }
    if (!matchedAny && categoryChipBtns.length > 0) {
      categoryChipBtns[0].classList.add("active");
      categoryChipBtns[0].setAttribute("aria-checked", "true");
    }
  }

  function renderCategoryChips() {
    if (!categoryChipsEl || typeof categoryChipsEl.replaceChildren !== "function") {
      categoryChipBtns.forEach((chip) => {
        if (!chip.__pnCatWired) {
          chip.__pnCatWired = true;
          chip.addEventListener("click", () => {
            setSelectedCategory(chip.dataset.cat);
          });
        }
      });
      return;
    }
    const prevSelected = categorySelect.value || categoriesList[0]?.id || "Ders Notu";
    const builtChips = [];
    for (const cat of categoriesList) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-chip";
      btn.dataset.cat = cat.id;
      const plain = categoryLabel(cat.id);
      btn.title = plain;
      btn.textContent = `${cat.icon} ${plain}`;
      btn.setAttribute("role", "radio");
      btn.addEventListener("click", () => {
        setSelectedCategory(cat.id);
      });
      builtChips.push(btn);
    }
    categoryChipsEl.replaceChildren(...builtChips);
    categoryChipBtns = Array.from(categoryChipsEl.children || builtChips);
    setSelectedCategory(prevSelected);
  }
  renderCategoryChips();

  function setLinksDrawerOpen(isOpen) {
    linksDrawerOpen = Boolean(isOpen);
    if (linksDrawer) {
      linksDrawer.hidden = !linksDrawerOpen;
    }
    if (toggleLinksSectionBtn) {
      toggleLinksSectionBtn.setAttribute("aria-expanded", String(linksDrawerOpen));
      toggleLinksSectionBtn.textContent = T(
        linksDrawerOpen ? "cs.toggle_links_hide" : "cs.toggle_links_show"
      );
    }
  }

  if (toggleLinksSectionBtn) {
    toggleLinksSectionBtn.addEventListener("click", () => {
      setLinksDrawerOpen(!linksDrawerOpen);
      if (linksDrawerOpen && popupLinkUrlInput) {
        popupLinkUrlInput.focus();
      }
    });
  }

  function autoResizeExampleInput() {
    if (!exampleInput) return;
    exampleInput.style.height = "auto";
    const sc = Number(exampleInput.scrollHeight) || 0;
    if (sc > 0) {
      exampleInput.style.height = `${Math.min(84, Math.max(34, sc))}px`;
    }
  }

  if (exampleInput) {
    exampleInput.addEventListener("input", () => {
      autoResizeExampleInput();
      updatePopupExampleSuggestBtn();
    });
  }

  function setExampleDrawerOpen(isOpen) {
    exampleDrawerOpen = Boolean(isOpen);
    if (popupExampleWrap) {
      popupExampleWrap.hidden = !exampleDrawerOpen;
    }
    if (toggleExampleSectionBtn) {
      toggleExampleSectionBtn.setAttribute("aria-expanded", String(exampleDrawerOpen));
      toggleExampleSectionBtn.textContent = T(
        exampleDrawerOpen ? "cs.toggle_example_hide" : "cs.toggle_example_show"
      );
    }
    if (exampleDrawerOpen) {
      autoResizeExampleInput();
    }
  }

  if (toggleExampleSectionBtn) {
    toggleExampleSectionBtn.addEventListener("click", () => {
      setExampleDrawerOpen(!exampleDrawerOpen);
      if (exampleDrawerOpen && exampleInput) {
        exampleInput.focus();
      }
    });
  }

  function formatPhraseMeta(text) {
    const trimmed = String(text || "").trim();
    if (!trimmed) return "";
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    return T("cs.phrase_words", { n: wordCount, chars: trimmed.length });
  }

  function updatePhrasePreviewUI(text) {
    const raw = String(text || "");
    phraseExpanded = false;
    if (phraseDisplay) {
      phraseDisplay.classList.remove("expanded");
      phraseDisplay.textContent = `"${raw}"`;
      phraseDisplay.title = raw;
    }
    if (phraseMeta) {
      const metaText = formatPhraseMeta(raw);
      phraseMeta.textContent = metaText;
      phraseMeta.hidden = !metaText;
    }
    if (phraseToggleBtn) {
      const isLong = raw.length > 100;
      phraseToggleBtn.hidden = !isLong;
      phraseToggleBtn.textContent = T("cs.phrase_expand");
      phraseToggleBtn.setAttribute("aria-expanded", "false");
    }
  }

  if (phraseToggleBtn) {
    phraseToggleBtn.addEventListener("click", () => {
      phraseExpanded = !phraseExpanded;
      if (phraseDisplay) {
        phraseDisplay.classList.toggle("expanded", phraseExpanded);
      }
      phraseToggleBtn.textContent = T(
        phraseExpanded ? "cs.phrase_collapse" : "cs.phrase_expand"
      );
      phraseToggleBtn.setAttribute("aria-expanded", String(phraseExpanded));
      if (!popupEl.hidden && currentAnchorRect) {
        positionFloatingBox(popupEl, currentAnchorRect, 250, 8);
      }
    });
  }

  if (copyPhraseBtn) {
    copyPhraseBtn.addEventListener("click", async () => {
      if (!currentPhrase) return;
      try {
        await navigator.clipboard?.writeText?.(currentPhrase);
      } catch {
        // Pano hatasını yoksay
      }
      copyPhraseBtn.textContent = "✓";
      statusEl.classList.remove("error");
      statusEl.classList.add("info");
      statusEl.textContent = T("cs.copied_phrase");
      setTimeout(() => {
        copyPhraseBtn.textContent = "📋";
      }, 1200);
    });
  }

  function autoResizeMeaningInput() {
    if (!meaningInput) return;
    meaningInput.style.height = "auto";
    const sc = Number(meaningInput.scrollHeight) || 0;
    if (sc > 0) {
      meaningInput.style.height = `${Math.min(140, Math.max(52, sc))}px`;
    }
  }

  if (meaningInput) {
    meaningInput.addEventListener("input", autoResizeMeaningInput);
  }

  if (popupTopBar) {
    popupTopBar.addEventListener("mousedown", (event) => {
      if (event.button && event.button !== 0) return;
      const t = event.target;
      if (
        isElementNode(t) &&
        typeof t.closest === "function" &&
        t.closest("button, a, input, .color-picker, .category-chips")
      ) {
        return;
      }
      const rect = popupEl.getBoundingClientRect();
      const curLeft = parseFloat(popupEl.style.left) || rect.left || 40;
      const curTop = parseFloat(popupEl.style.top) || rect.top || 80;
      dragState = {
        startX: Number(event.clientX) || 0,
        startY: Number(event.clientY) || 0,
        startLeft: curLeft,
        startTop: curTop,
        width: popupEl.offsetWidth || 380,
        height: popupEl.offsetHeight || 260
      };
      popupTopBar.classList.add("dragging");
      event.preventDefault();
    });
  }

  const onWindowDragMove = (event) => {
    const cx = Number(event.clientX) || 0;
    const cy = Number(event.clientY) || 0;
    const pad = 8;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;

    if (dragState && !popupEl.hidden) {
      const dx = cx - dragState.startX;
      const dy = cy - dragState.startY;
      const nextLeft = Math.min(Math.max(pad, dragState.startLeft + dx), Math.max(pad, vw - dragState.width - pad));
      const nextTop = Math.min(Math.max(pad, dragState.startTop + dy), Math.max(pad, vh - dragState.height - pad));
      popupEl.style.left = `${Math.round(nextLeft)}px`;
      popupEl.style.top = `${Math.round(nextTop)}px`;
      popupDragged = true;
    }

    if (stickyDragState && stickyDragState.el) {
      const dx = cx - stickyDragState.startX;
      const dy = cy - stickyDragState.startY;
      const nextLeft = Math.min(
        Math.max(pad, stickyDragState.startLeft + dx),
        Math.max(pad, vw - stickyDragState.width - pad)
      );
      const nextTop = Math.min(
        Math.max(pad, stickyDragState.startTop + dy),
        Math.max(pad, vh - stickyDragState.height - pad)
      );
      stickyDragState.el.style.left = `${Math.round(nextLeft)}px`;
      stickyDragState.el.style.top = `${Math.round(nextTop)}px`;
      stickyDragState.currentLeft = Math.round(nextLeft);
      stickyDragState.currentTop = Math.round(nextTop);
      stickyDragState.moved = true;
    }

    if (stickyResizeState && stickyResizeState.el) {
      const dx = cx - stickyResizeState.startX;
      const dy = cy - stickyResizeState.startY;
      const maxWidth = Math.max(200, Math.min(640, vw - stickyResizeState.left - pad));
      const maxHeight = Math.max(110, vh - stickyResizeState.top - pad);
      const nextWidth = Math.min(Math.max(200, stickyResizeState.startWidth + dx), maxWidth);
      const nextHeight = Math.min(Math.max(110, stickyResizeState.startHeight + dy), maxHeight);
      stickyResizeState.el.style.width = `${Math.round(nextWidth)}px`;
      stickyResizeState.el.style.height = `${Math.round(nextHeight)}px`;
      stickyResizeState.currentWidth = Math.round(nextWidth);
      stickyResizeState.currentHeight = Math.round(nextHeight);
      stickyResizeState.resized = true;
      autoResizeStickyTextarea(stickyResizeState.el._refs?.textarea);
    }
  };

  const onWindowDragEnd = () => {
    if (dragState) {
      dragState = null;
      popupTopBar?.classList.remove("dragging");
    }
    if (stickyDragState) {
      const { el, key, moved, currentLeft, currentTop } = stickyDragState;
      stickyDragState = null;
      el?.classList?.remove("is-dragging");
      if (moved && key) {
        const pageKey = getCurrentPageSourceKey();
        if (pageKey && pinnedStickersAll[pageKey]?.[key]) {
          pinnedStickersAll[pageKey][key].left = currentLeft;
          pinnedStickersAll[pageKey][key].top = currentTop;
          persistPinnedStickers();
        }
      }
    }
    if (stickyResizeState) {
      const { el, key, resized, currentWidth, currentHeight } = stickyResizeState;
      stickyResizeState = null;
      el?.classList?.remove("is-resizing");
      if (resized && key) {
        const pageKey = getCurrentPageSourceKey();
        if (pageKey && pinnedStickersAll[pageKey]?.[key]) {
          pinnedStickersAll[pageKey][key].width = currentWidth;
          pinnedStickersAll[pageKey][key].height = currentHeight;
          persistPinnedStickers();
        }
      }
    }
  };

  window.addEventListener("mousemove", onWindowDragMove, { passive: true });
  window.addEventListener("mouseup", onWindowDragEnd, { passive: true });

  function normalizePhrase(text) {
    return (text || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("tr");
  }

  function normalizePhraseAscii(text) {
    return (text || "").trim().replace(/\s+/g, " ").toLowerCase();
  }

  function detectTextLanguage(text) {
    const clean = String(text || "").trim();
    if (!clean) return "unknown";
    if (/[\u00e7\u011f\u0131\u00f6\u015f\u00fc\u00c7\u011e\u0130\u00d6\u015e\u00dc]/.test(clean)) return "tr";
    if (/[a-zA-Z]/.test(clean)) return "en";
    if (/\p{L}/u.test(clean)) return "other";
    return "unknown";
  }

  function formatPosLabel(pos) {
    const clean = typeof pos === "string" ? pos.trim().toLowerCase() : "";
    if (!clean) return "";
    const key = "cs.pos_" + clean;
    const translated = T(key);
    return translated === key ? "" : translated;
  }

  function extractSelectionContextSentence(range, phrase) {
    const cleanPhrase = String(phrase || "").trim().replace(/\s+/g, " ");
    if (!range || !cleanPhrase) return "";
    try {
      let node = range.commonAncestorContainer;
      if (!node) return "";
      if (!isElementNode(node)) node = node.parentElement;
      let blockEl = null;
      let cur = node;
      for (let depth = 0; cur && depth < 6; depth += 1) {
        if (
          isElementNode(cur) &&
          typeof cur.matches === "function" &&
          cur.matches("p, li, blockquote, dd, td, th, div, article, section, h1, h2, h3, h4, h5, h6")
        ) {
          blockEl = cur;
          if ((cur.textContent || "").trim().length >= cleanPhrase.length + 12) break;
        }
        cur = cur.parentElement;
      }
      if (!blockEl) blockEl = node;
      const rawBlock = String(blockEl?.textContent || "").replace(/\s+/g, " ").trim();
      if (!rawBlock || rawBlock.length > 2000 || rawBlock.length < cleanPhrase.length + 10) {
        return "";
      }
      const lowerBlock = rawBlock.toLowerCase();
      const idx = lowerBlock.indexOf(cleanPhrase.toLowerCase());
      if (idx < 0) return "";

      let start = 0;
      for (let i = idx - 1; i >= 0; i -= 1) {
        const ch = rawBlock[i];
        if ((ch === "." || ch === "!" || ch === "?" || ch === ";") && (i + 1 >= rawBlock.length || /\s/.test(rawBlock[i + 1]))) {
          start = i + 1;
          break;
        }
      }
      let end = rawBlock.length;
      for (let i = idx + cleanPhrase.length; i < rawBlock.length; i += 1) {
        const ch = rawBlock[i];
        if ((ch === "." || ch === "!" || ch === "?" || ch === ";") && (i + 1 >= rawBlock.length || /\s/.test(rawBlock[i + 1]))) {
          end = i + 1;
          break;
        }
      }
      let sentence = rawBlock.slice(start, end).trim();
      if (sentence.length < cleanPhrase.length + 10) return "";
      if (/^(https?:\/\/|www\.)/i.test(sentence)) return "";
      if (sentence.length > 160) {
        const relIdx = sentence.toLowerCase().indexOf(cleanPhrase.toLowerCase());
        const center = relIdx >= 0 ? relIdx + Math.floor(cleanPhrase.length / 2) : 80;
        let winStart = Math.max(0, center - 75);
        let winEnd = Math.min(sentence.length, winStart + 150);
        if (winStart > 0) {
          const sp = sentence.indexOf(" ", winStart);
          if (sp > 0 && sp < center) winStart = sp + 1;
        }
        if (winEnd < sentence.length) {
          const sp = sentence.lastIndexOf(" ", winEnd);
          if (sp > center) winEnd = sp;
        }
        sentence =
          (winStart > 0 ? "…" : "") +
          sentence.slice(winStart, winEnd).trim() +
          (winEnd < sentence.length ? "…" : "");
      }
      return sentence;
    } catch {
      return "";
    }
  }

  function renderHighlightedExample(containerEl, sentence, phrase, iconPrefix = "") {
    if (!containerEl) return;
    const text = String(sentence || "").trim();
    containerEl.replaceChildren();
    if (!text) return;
    if (iconPrefix) {
      containerEl.append(document.createTextNode(iconPrefix));
    }
    const cleanPhrase = String(phrase || "").trim();
    if (cleanPhrase) {
      let match = null;
      try {
        const re = buildPhraseRegex(cleanPhrase, false);
        match = re.exec(text);
      } catch {
        match = null;
      }
      if (!match) {
        const idx = text.toLowerCase().indexOf(cleanPhrase.toLowerCase());
        if (idx >= 0) {
          match = { index: idx, 0: text.slice(idx, idx + cleanPhrase.length) };
        }
      }
      if (match && typeof match.index === "number") {
        const before = text.slice(0, match.index);
        const hit = match[0];
        const after = text.slice(match.index + hit.length);
        if (before) containerEl.append(document.createTextNode(before));
        const strong = document.createElement("strong");
        strong.textContent = hit;
        containerEl.append(strong);
        if (after) containerEl.append(document.createTextNode(after));
        return;
      }
    }
    containerEl.append(document.createTextNode(text));
  }

  function getEffectiveExampleSuggestion() {
    const prefEx =
      prefetchedTranslation &&
      prefetchedTranslation.phrase === currentPhrase &&
      prefetchedTranslation.example
        ? prefetchedTranslation.example.trim()
        : "";
    const metaEx = pendingTranslationMeta?.example ? pendingTranslationMeta.example.trim() : "";
    const dictEx = prefEx || metaEx;
    const ctxEx = currentContextSentence ? currentContextSentence.trim() : "";
    const currentVal = exampleInput ? exampleInput.value.trim() : "";
    if (dictEx && dictEx !== currentVal) {
      return { text: dictEx, source: "dict" };
    }
    if (ctxEx && ctxEx !== currentVal) {
      return { text: ctxEx, source: "context" };
    }
    return null;
  }

  function updatePopupExampleSuggestBtn() {
    if (!popupExampleSuggestBtn) return;
    const sug = getEffectiveExampleSuggestion();
    if (!sug) {
      popupExampleSuggestBtn.hidden = true;
      popupExampleSuggestBtn.dataset.suggestText = "";
      return;
    }
    popupExampleSuggestBtn.dataset.suggestText = sug.text;
    popupExampleSuggestBtn.textContent = T(
      sug.source === "dict" ? "cs.use_dict_example" : "cs.use_page_context"
    );
    popupExampleSuggestBtn.title = sug.text;
    popupExampleSuggestBtn.hidden = false;
  }

  function renderPopupAlternatives(alts = [], pos = "", activeMeaning = "") {
    if (!popupAltsRow) return;
    popupAltsRow.replaceChildren();
    const cleanPos = formatPosLabel(pos);
    const items = [];
    const seen = new Set();
    const pushItem = (val) => {
      const clean = String(val || "").trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (seen.has(lower)) return;
      seen.add(lower);
      items.push(clean);
    };
    if (
      prefetchedTranslation &&
      prefetchedTranslation.phrase === currentPhrase &&
      prefetchedTranslation.translation
    ) {
      pushItem(prefetchedTranslation.translation);
    }
    if (pendingTranslationMeta?.primaryTranslation) {
      pushItem(pendingTranslationMeta.primaryTranslation);
    }
    for (const a of Array.isArray(alts) ? alts : []) {
      pushItem(a);
    }

    if (!cleanPos && items.length === 0) {
      popupAltsRow.hidden = true;
      return;
    }
    if (cleanPos) {
      const badge = document.createElement("span");
      badge.className = "popup-pos-badge";
      badge.textContent = cleanPos;
      popupAltsRow.append(badge);
    }
    const activeLower = String(activeMeaning || meaningInput?.value || "").trim().toLowerCase();
    for (const alt of items) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "vocab-alt-chip";
      if (alt.toLowerCase() === activeLower) {
        chip.classList.add("active");
      }
      chip.textContent = alt;
      chip.title = T("cs.alt_pick_title", { alt });
      chip.addEventListener("click", () => {
        if (!meaningInput) return;
        meaningInput.value = alt;
        autoResizeMeaningInput();
        for (const c of Array.from(popupAltsRow.children)) {
          if (c.classList?.contains("vocab-alt-chip")) {
            c.classList.toggle("active", c === chip);
          }
        }
        meaningInput.focus();
      });
      popupAltsRow.append(chip);
    }
    popupAltsRow.hidden = false;
  }

  function isVocabCandidate(text) {
    const clean = String(text || "").trim().replace(/\s+/g, " ");
    if (clean.length < 2 || clean.length > VOCAB_MAX_CHARS) return false;
    if (/^(https?:\/\/|www\.)/i.test(clean)) return false;
    const letters = clean.match(/\p{L}/gu) || [];
    if (letters.length < 2) return false;
    const words = clean.split(/\s+/);
    return words.length <= VOCAB_MAX_WORDS;
  }

  function resolveTranslationTarget(text) {
    const baseTarget = targetLang || "tr";
    const detected = detectTextLanguage(text);
    if (detected === baseTarget) {
      return baseTarget === "en" ? "tr" : "en";
    }
    return baseTarget;
  }

  function speakText(text, langHint = "en") {
    const clean = String(text || "").trim();
    if (!clean) return false;
    try {
      const synth = window.speechSynthesis;
      const Utterance = typeof SpeechSynthesisUtterance === "function" ? SpeechSynthesisUtterance : window.SpeechSynthesisUtterance;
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

  async function requestTranslation(text) {
    const clean = String(text || "").trim();
    if (!clean || !isContextValid() || !api.runtime?.sendMessage) {
      return { ok: false, error: "unavailable" };
    }
    try {
      const destLang = resolveTranslationTarget(clean);
      const res = await api.runtime.sendMessage({
        type: "translate-text",
        text: clean,
        targetLang: destLang,
        sourceLang: "auto"
      });
      if (res && res.ok && res.translation) return res;
      return { ok: false, error: res?.error || "translate_failed" };
    } catch {
      return { ok: false, error: "translate_failed" };
    }
  }

  function normalizeHostname(rawHost) {
    return String(rawHost || "")
      .trim()
      .toLowerCase()
      .replace(/^www\./, "");
  }

  function getCurrentHostname() {
    try {
      if (location.hostname) return normalizeHostname(location.hostname);
      if (location.href && /^https?:\/\//i.test(location.href)) {
        return normalizeHostname(new URL(location.href).hostname);
      }
    } catch {
      // Ignore URL parse error
    }
    return "";
  }

  function isExtensionActiveOnPage() {
    if (isDashboardPage) return true;
    if (!extensionEnabled) return false;
    const curHost = getCurrentHostname();
    if (curHost && disabledSitesSet.has(curHost)) return false;
    return true;
  }

  function unwrapAllHighlights(scopeRoot = document) {
    const marks = scopeRoot.querySelectorAll("mark.pn-highlight");
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      while (mark.firstChild) {
        parent.insertBefore(mark.firstChild, mark);
      }
      parent.removeChild(mark);
      if (typeof parent.normalize === "function") parent.normalize();
    });
  }

  function deactivateExtensionOnPage() {
    clearTimeout(highlightMutationTimer);
    hideAll();
    if (miniDock) miniDock.hidden = true;
    if (dockBadge) dockBadge.hidden = true;
    if (stickyLayer) {
      stickyLayer.replaceChildren();
      stickyLayer.hidden = true;
    }
    stickyElements.clear();
    if (stickyParkBtn) stickyParkBtn.hidden = true;
    if (stickyDockTray) stickyDockTray.hidden = true;
    if (cornerDockStack) cornerDockStack.hidden = true;
    if (pdfOpenBanner) pdfOpenBanner.hidden = true;
    unwrapAllHighlights(document);
  }

  function normalizeSourceUrl(url) {
    if (typeof url !== "string") return "";
    const trimmed = url.split("#")[0].trim();
    if (!trimmed) return "";
    if (!/^https?:\/\//i.test(trimmed)) return trimmed;
    try {
      const u = new URL(trimmed);
      u.hash = "";
      for (const key of Array.from(u.searchParams.keys())) {
        if (/^(utm_|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) {
          u.searchParams.delete(key);
        }
      }
      if (u.pathname.length > 1 && u.pathname.endsWith("/")) {
        u.pathname = u.pathname.replace(/\/+$/, "");
      }
      return u.toString();
    } catch {
      return trimmed;
    }
  }

  function getCurrentPageSourceKey() {
    if (isDashboardPage) {
      const docTitle = getActiveDocumentTitle();
      return docTitle ? "pdf://" + docTitle : "";
    }
    return normalizeSourceUrl(location.href);
  }

  function isCrossPageNote(note) {
    if (!note) return false;
    const noteSrc = normalizeSourceUrl(note.source);
    const currentSrc = getCurrentPageSourceKey();
    if (!currentSrc) return false;
    if (!noteSrc) return !isDashboardPage;
    return noteSrc !== currentSrc;
  }

  function isEligibleCrossPageNote(note) {
    if (!note || !note.phrase) return false;
    const phrase = String(note.phrase).trim().replace(/\s+/g, " ");
    if (!phrase) return false;
    const isTerm = Boolean(note.isVocab || note.category === "Kelime / İfade");
    if (!isTerm) return false;
    const hasBody = Boolean(
      (note.meaning && note.meaning.trim()) ||
        (note.example && note.example.trim()) ||
        (Array.isArray(note.links) && note.links.length > 0)
    );
    if (!hasBody) return false;
    const wordCount = phrase.split(/\s+/).length;
    return (
      (phrase.length >= 3 && phrase.length <= 48 && wordCount <= 4) ||
      /^[A-Z0-9]{2}$/.test(phrase)
    );
  }

  function formatNoteOrigin(note) {
    const rawSource = typeof note?.source === "string" ? note.source.trim() : "";
    const rawTitle = typeof note?.pageTitle === "string" ? note.pageTitle.trim() : "";
    if (rawSource.startsWith("pdf://")) {
      const pdfName = rawSource.slice(6).trim();
      const base = rawTitle || pdfName || T("cs.recall_from_generic");
      return {
        label: note?.pdfPage ? `${base} (${T("cs.page_n", { n: note.pdfPage })})` : base,
        href: null,
        isPdf: true,
        pageNum: note?.pdfPage || null
      };
    }
    if (/^https?:\/\//i.test(rawSource)) {
      let hostLabel = "";
      try {
        hostLabel = new URL(rawSource).hostname.replace(/^www\./, "");
      } catch {
        hostLabel = "";
      }
      return {
        label: rawTitle || hostLabel || rawSource,
        href: rawSource,
        isPdf: false,
        pageNum: null
      };
    }
    return {
      label: rawTitle || T("cs.recall_from_generic"),
      href: null,
      isPdf: false,
      pageNum: null
    };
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

  function createMarkElement(key, color, isCrossPage = false, isVocab = false) {
    const cKey = COLORS[color] ? color : "blue";
    const c = COLORS[cKey];
    const mark = document.createElement("mark");
    const cls = ["pn-highlight"];
    if (isCrossPage) cls.push("pn-cross-page");
    if (isVocab) cls.push("pn-vocab");
    mark.className = cls.join(" ");
    mark.classList.add("pn-highlight");
    mark.dataset.pnKey = key;
    mark.dataset.pnColor = cKey;
    if (isCrossPage) {
      mark.classList.add("pn-cross-page");
      mark.dataset.pnCrossPage = "true";
    }
    if (isVocab) {
      mark.classList.add("pn-vocab");
      mark.dataset.pnVocab = "true";
    }
    mark.style.setProperty("background-color", c.bg, "important");
    mark.style.setProperty(
      "border-bottom",
      isCrossPage ? `2px dashed ${c.border}` : `2.5px solid ${c.border}`,
      "important"
    );
    mark.style.setProperty("color", "inherit", "important");
    mark.style.setProperty("padding", isVocab ? "1px 4px" : "1px 2px", "important");
    mark.style.setProperty("border-radius", isVocab ? "5px" : "3px", "important");
    mark.style.setProperty("cursor", "pointer", "important");
    return mark;
  }

  function resolvePdfPageFromNode(node) {
    let cur = isElementNode(node) ? node : node?.parentElement;
    if (!cur) return null;
    if (typeof cur.closest === "function") {
      const matched = cur.closest("[data-pdf-page]");
      if (matched) {
        const val = Number(
          matched.dataset?.pdfPage ||
            (typeof matched.getAttribute === "function" ? matched.getAttribute("data-pdf-page") : null)
        );
        if (Number.isFinite(val) && val > 0) return val;
      }
    }
    const visited = new Set();
    while (cur && !visited.has(cur)) {
      visited.add(cur);
      const raw =
        cur.dataset?.pdfPage ||
        (typeof cur.getAttribute === "function" ? cur.getAttribute("data-pdf-page") : null);
      const val = Number(raw);
      if (Number.isFinite(val) && val > 0) return val;
      cur = cur.parentElement && cur.parentElement !== cur && !cur.parentElement.__isMock ? cur.parentElement : (cur.parentElement && (cur.parentElement.dataset?.pdfPage || cur.parentElement.getAttribute?.("data-pdf-page")) ? cur.parentElement : null);
    }
    return null;
  }

  function computePdfSelectionMeta(range) {
    if (!range) return null;
    const startEl = isElementNode(range.startContainer)
      ? range.startContainer
      : range.startContainer?.parentElement;
    const pageEl = typeof startEl?.closest === "function" ? startEl.closest(".pdf-page") : null;
    if (!pageEl) {
      const paperPageNum =
        resolvePdfPageFromNode(startEl) || resolvePdfPageFromNode(range.endContainer);
      if (paperPageNum) {
        return { pageNumber: paperPageNum, rects: null };
      }
      return null;
    }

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

  function paintRangeDirectly(range, key, color, isCrossPage = false, isVocab = false) {
    if (!range) return false;
    try {
      const common = range.commonAncestorContainer;
      if (!common) return false;

      if (range.startContainer === range.endContainer && range.startContainer.nodeType === TEXT_NODE) {
        const textNode = range.startContainer;
        if (!textNode.parentNode || range.startOffset === range.endOffset) return false;
        const existingMark = textNode.parentElement?.closest("mark.pn-highlight");
        if (existingMark) {
          const cKey = COLORS[color] ? color : "blue";
          const c = COLORS[cKey];
          existingMark.dataset.pnKey = key;
          existingMark.dataset.pnColor = cKey;
          existingMark.classList.toggle("pn-cross-page", isCrossPage);
          existingMark.classList.toggle("pn-vocab", isVocab);
          if (isCrossPage) {
            existingMark.dataset.pnCrossPage = "true";
          } else {
            delete existingMark.dataset.pnCrossPage;
          }
          if (isVocab) {
            existingMark.dataset.pnVocab = "true";
          } else {
            delete existingMark.dataset.pnVocab;
          }
          existingMark.style.setProperty("background-color", c.bg, "important");
          existingMark.style.setProperty(
            "border-bottom",
            isCrossPage ? `2px dashed ${c.border}` : `2.5px solid ${c.border}`,
            "important"
          );
          return true;
        }
        const matchNode = textNode.splitText(range.startOffset);
        matchNode.splitText(range.endOffset - range.startOffset);
        const mark = createMarkElement(key, color, isCrossPage, isVocab);
        matchNode.parentNode.insertBefore(mark, matchNode);
        mark.appendChild(matchNode);
        return true;
      }

      const rootNode = common.nodeType === TEXT_NODE ? common.parentNode : common;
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
          existingMark.classList.toggle("pn-cross-page", isCrossPage);
          existingMark.classList.toggle("pn-vocab", isVocab);
          if (isCrossPage) {
            existingMark.dataset.pnCrossPage = "true";
          } else {
            delete existingMark.dataset.pnCrossPage;
          }
          if (isVocab) {
            existingMark.dataset.pnVocab = "true";
          } else {
            delete existingMark.dataset.pnVocab;
          }
          existingMark.style.setProperty("background-color", c.bg, "important");
          existingMark.style.setProperty(
            "border-bottom",
            isCrossPage ? `2px dashed ${c.border}` : `2.5px solid ${c.border}`,
            "important"
          );
          wrappedAny = true;
        } else if (targetNode.parentNode) {
          const mark = createMarkElement(key, color, isCrossPage, isVocab);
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

  function updateMarksForKey(key, color, isVocab) {
    const cKey = COLORS[color] ? color : "blue";
    const c = COLORS[cKey];
    const marks = document.querySelectorAll(`.pn-highlight[data-pn-key="${cssEscape(key)}"]`);
    marks.forEach((mark) => {
      const isCross =
        mark.classList.contains("pn-cross-page") || mark.dataset.pnCrossPage === "true";
      mark.dataset.pnColor = cKey;
      if (typeof isVocab === "boolean") {
        mark.classList.toggle("pn-vocab", isVocab);
        if (isVocab) {
          mark.dataset.pnVocab = "true";
        } else {
          delete mark.dataset.pnVocab;
        }
      }
      mark.style.setProperty("background-color", c.bg, "important");
      mark.style.setProperty(
        "border-bottom",
        isCross ? `2px dashed ${c.border}` : `2.5px solid ${c.border}`,
        "important"
      );
    });
    return marks.length > 0;
  }

  function unwrapMarksByKey(key) {
    const marks = document.querySelectorAll(`.pn-highlight[data-pn-key="${cssEscape(key)}"]`);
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
      const isActive = btn.dataset.color === selectedColor;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    }
    for (const dot of pillColorDots) {
      dot.classList.toggle("active", Boolean(existingKey) && dot.dataset.pillColor === selectedColor);
    }
    const c = COLORS[selectedColor];
    phraseDisplay.style.borderLeftColor = c.border;
    phraseDisplay.style.backgroundColor = c.softBg || c.bg;
    phraseDisplay.dataset.color = selectedColor;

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
      if (Array.isArray(all.pnSearchEngines)) {
        searchEnginesList = sanitizeSearchEnginesList(all.pnSearchEngines);
        renderQuickResearchButtons();
      }
      if (Array.isArray(all.pnCategories)) {
        categoriesList = sanitizeCategoriesList(all.pnCategories);
        renderCategoryChips();
      }
      if (all.pnPinnedStickers && typeof all.pnPinnedStickers === "object" && !Array.isArray(all.pnPinnedStickers)) {
        pinnedStickersAll = all.pnPinnedStickers;
      } else {
        pinnedStickersAll = {};
      }
      if (all.pnStickersDocked && typeof all.pnStickersDocked === "object" && !Array.isArray(all.pnStickersDocked)) {
        stickersDockedAll = all.pnStickersDocked;
      } else {
        stickersDockedAll = {};
      }
      paraEnabled = all.pnParaBtn !== false;
      crossPageEnabled = all.pnCrossPageHighlight !== false;
      extensionEnabled = all.pnEnabled !== false;
      disabledSitesSet = new Set(
        Array.isArray(all.pnDisabledSites)
          ? all.pnDisabledSites.map(normalizeHostname).filter(Boolean)
          : []
      );
      autoTranslatePreviewEnabled = all.pnAutoTranslatePreview !== false;
      if (typeof all.pnTargetLang === "string" && ["tr", "en", "de", "fr", "es"].includes(all.pnTargetLang)) {
        targetLang = all.pnTargetLang;
      }
      if (!paraEnabled) {
        hideParaBtn();
      }
      for (const [k, v] of Object.entries(all)) {
        if (k.startsWith("note:") && v && typeof v.phrase === "string") {
          notesCache[k] = v;
        }
      }
      if (!isExtensionActiveOnPage()) {
        deactivateExtensionOnPage();
        return;
      }
      if (isNativePdfViewer && pdfOpenBanner) {
        pdfOpenBanner.hidden = false;
      }
      renderPinnedStickers();
    } catch {
      // Bağlam geçersizse önbelleği koru
    }
  }

  function findExistingNoteInCache(phrase, options = {}) {
    const targetTr = normalizePhrase(phrase);
    const targetAscii = normalizePhraseAscii(phrase);
    if (!targetTr && !targetAscii) return null;
    const matches = Object.entries(notesCache).filter(([, val]) => {
      const valTr = normalizePhrase(val.phrase);
      const valAscii = normalizePhraseAscii(val.phrase);
      return valTr === targetTr || valAscii === targetAscii;
    });
    const samePage = matches
      .filter(([, val]) => !isCrossPageNote(val))
      .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
    if (samePage.length) {
      return { key: samePage[0][0], note: samePage[0][1] };
    }
    if (options?.samePageOnly || !crossPageEnabled) {
      return null;
    }
    const crossPage = matches
      .filter(([, val]) => isCrossPageNote(val) && isEligibleCrossPageNote(val))
      .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
    return crossPage.length ? { key: crossPage[0][0], note: crossPage[0][1] } : null;
  }

  function syncExistingDOMMarks(scopeRoot = document) {
    const paintedCounts = new Map();
    const marks = scopeRoot.querySelectorAll("mark.pn-highlight");
    marks.forEach((mark) => {
      const key = mark.dataset.pnKey;
      const note = key ? notesCache[key] : null;
      const cross = note ? isCrossPageNote(note) : false;
      if (!note || (cross && (!crossPageEnabled || !isEligibleCrossPageNote(note)))) {
        const parent = mark.parentNode;
        if (parent) {
          while (mark.firstChild) {
            parent.insertBefore(mark.firstChild, mark);
          }
          parent.removeChild(mark);
          if (typeof parent.normalize === "function") parent.normalize();
        }
      } else {
        paintedCounts.set(key, (paintedCounts.get(key) || 0) + 1);
        const cKey = COLORS[note.color] ? note.color : "blue";
        const c = COLORS[cKey];
        const isVocab = Boolean(note.isVocab);
        mark.dataset.pnColor = cKey;
        mark.classList.toggle("pn-cross-page", cross);
        mark.classList.toggle("pn-vocab", isVocab);
        if (cross) {
          mark.dataset.pnCrossPage = "true";
        } else {
          delete mark.dataset.pnCrossPage;
        }
        if (isVocab) {
          mark.dataset.pnVocab = "true";
        } else {
          delete mark.dataset.pnVocab;
        }
        mark.style.setProperty("background-color", c.bg, "important");
        mark.style.setProperty(
          "border-bottom",
          cross ? `2px dashed ${c.border}` : `2.5px solid ${c.border}`,
          "important"
        );
      }
    });
    return paintedCounts;
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function buildPhraseRegex(rawPhrase, strictBoundary = true) {
    const trimmed = String(rawPhrase || "").trim();
    if (!trimmed) return null;
    const pattern = trimmed.split(/\s+/).map(escapeRegex).join("\\s+");
    if (!strictBoundary) {
      try {
        return new RegExp(pattern, "i");
      } catch {
        return null;
      }
    }
    try {
      const startsAlphaNum = /^[\p{L}\p{N}]/u.test(trimmed);
      const endsAlphaNum = /[\p{L}\p{N}]$/u.test(trimmed);
      const prefix = startsAlphaNum ? "(?<![\\p{L}\\p{N}])" : "";
      const suffix = endsAlphaNum ? "(?![\\p{L}\\p{N}])" : "";
      return new RegExp(prefix + pattern + suffix, "iu");
    } catch {
      try {
        return new RegExp(pattern, "i");
      } catch {
        return null;
      }
    }
  }

  function applyDOMHighlights() {
    if (!isExtensionActiveOnPage()) {
      deactivateExtensionOnPage();
      return;
    }
    if (isApplyingHighlights) return;
    isApplyingHighlights = true;
    try {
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

      const paintedCounts = syncExistingDOMMarks(rootContainer);

      const entries = Object.entries(notesCache)
        .filter(([, note]) => {
          if (!note.phrase || note.phrase.trim().length < 2) return false;
          if (isCrossPageNote(note) && (!crossPageEnabled || !isEligibleCrossPageNote(note))) {
            return false;
          }
          return true;
        })
        .sort(([, a], [, b]) => b.phrase.length - a.phrase.length);

      if (entries.length) {
        const walker = document.createTreeWalker(rootContainer, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            if (typeof parent.closest === "function") {
              if (parent.closest("mark.pn-highlight") || parent.closest("svg")) {
                return NodeFilter.FILTER_REJECT;
              }
            }
            const tag = parent.tagName;
            if (
              tag === "SCRIPT" ||
              tag === "STYLE" ||
              tag === "NOSCRIPT" ||
              tag === "TEXTAREA" ||
              tag === "INPUT" ||
              tag === "SELECT" ||
              tag === "OPTION" ||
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

        const prefilterText = textNodes.map((n) => n.nodeValue || "").join("");

        for (const [key, note] of entries) {
          const rawPhrase = note.phrase.trim();
          if (!rawPhrase) continue;

          const crossPage = isCrossPageNote(note);
          let existingCount = paintedCounts.get(key) || 0;
          if (crossPage && existingCount >= MAX_CROSS_PAGE_MARKS_PER_NOTE) continue;
          if (!crossPage && existingCount > 0) continue;

          const loosePre = buildPhraseRegex(rawPhrase, false);
          if (!loosePre || !loosePre.test(prefilterText)) continue;

          const useStrict = crossPage || (rawPhrase.length <= 40 && !/\s/.test(rawPhrase));
          let regex = buildPhraseRegex(rawPhrase, useStrict);
          if (!regex) continue;
          if (!regex.test(prefilterText)) {
            if (!crossPage && useStrict) {
              regex = loosePre;
            } else {
              continue;
            }
          }

          const color = COLORS[note.color] ? note.color : "blue";
          const isVocab = Boolean(note.isVocab);
          let matched = false;

          for (let i = 0; i < textNodes.length; i++) {
            const node = textNodes[i];
            if (
              !node.parentNode ||
              (typeof node.parentElement?.closest === "function" &&
                (node.parentElement.closest("mark.pn-highlight") ||
                  (crossPage && node.parentElement.closest("nav, header, footer, aside, code, pre, kbd, samp"))))
            ) {
              continue;
            }
            const match = regex.exec(node.nodeValue);
            if (!match || match[0].length === 0) continue;

            try {
              const matchNode = node.splitText(match.index);
              const afterNode = matchNode.splitText(match[0].length);
              const mark = createMarkElement(key, color, crossPage, isVocab);
              matchNode.parentNode.insertBefore(mark, matchNode);
              mark.appendChild(matchNode);

              textNodes.splice(i + 1, 0, afterNode);
              matched = true;
              existingCount += 1;
              if (crossPage && existingCount >= MAX_CROSS_PAGE_MARKS_PER_NOTE) break;
            } catch {
              // Karmaşık DOM düğümü hatalarını atla
            }
          }

          if (!crossPage && !matched && existingCount === 0 && typeof document.createRange === "function") {
            let fullText = "";
            const segments = [];
            for (const node of textNodes) {
              if (
                !node.parentNode ||
                (typeof node.parentElement?.closest === "function" &&
                  node.parentElement.closest("mark.pn-highlight"))
              ) {
                continue;
              }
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
                  paintRangeDirectly(range, key, color, crossPage, isVocab);
                } catch {
                  // Range hatalarını atla
                }
              }
            }
          }
        }
      }

      updateMiniDockUI();
      updateParaBtnState();
    } finally {
      isApplyingHighlights = false;
    }
  }

  function getPageNotesEntries() {
    const paintedKeys = new Set();
    document.querySelectorAll(".pn-highlight[data-pn-key]:not(.pn-cross-page)").forEach((el) => {
      if (el.dataset.pnKey) paintedKeys.add(el.dataset.pnKey);
    });

    return Object.entries(notesCache)
      .filter(([key, note]) => {
        if (isCrossPageNote(note)) return false;
        if (paintedKeys.has(key)) return true;
        return Boolean(note.source && normalizeSourceUrl(note.source) === getCurrentPageSourceKey());
      })
      .sort(([, a], [, b]) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function syncCornerDockVisibility() {
    if (!cornerDockStack) return;
    const anyVisible = Boolean(
      (stickyParkBtn && !stickyParkBtn.hidden) ||
        (stickyDockTray && !stickyDockTray.hidden) ||
        (dockBadge && !dockBadge.hidden)
    );
    cornerDockStack.hidden = !anyVisible || !miniDock.hidden;
  }

  function normalizeSearchText(str) {
    return String(str || "")
      .replace(/\u0130/g, "i")
      .replace(/I/g, "i")
      .replace(/\u0131/g, "i")
      .toLocaleLowerCase("tr");
  }

  function updateMiniDockUI() {
    if (!isExtensionActiveOnPage()) {
      dockBadge.hidden = true;
      miniDock.hidden = true;
      syncCornerDockVisibility();
      return;
    }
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
    syncCornerDockVisibility();

    if (miniDock.hidden) return;

    const query = normalizeSearchText(dockSearch.value.trim());
    const sourceList = activeDockTab === "page" ? pageEntries : allEntries;
    const filtered = sourceList.filter(([, note]) => {
      if (!query) return true;
      const linksText = sanitizeLinksArray(note.links)
        .map((l) => `${l.title} ${l.url}`)
        .join(" ");
      const haystack = normalizeSearchText(
        [note.title, note.phrase, note.meaning, note.example, note.category, note.pageTitle, linksText].join(" ")
      );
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
        const mark = document.querySelector(`.pn-highlight[data-pn-key="${cssEscape(key)}"]`);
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

      if (activeDockTab === "page" && isCrossPageNote(note)) {
        const origin = formatNoteOrigin(note);
        const originEl = document.createElement("div");
        originEl.className = "dock-card-origin";
        originEl.textContent = `🔁 ${origin.label}`;
        card.append(originEl);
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
        const mark = document.querySelector(`.pn-highlight[data-pn-key="${cssEscape(key)}"]`);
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
    if (!isExtensionActiveOnPage()) {
      miniDock.hidden = true;
      syncCornerDockVisibility();
      return;
    }
    const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : miniDock.hidden;
    miniDock.hidden = !shouldOpen;
    updateMiniDockUI();
    renderPinnedStickers();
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

  // =========================================================
  // PARAGRAF YANI YUVARLAK NOT BUTONU & PARAGRAF VURGU KUTUSU
  // =========================================================
  function extractParagraphText(el) {
    if (!el) return "";
    const raw = (el.textContent || "").trim().replace(/\s+/g, " ");
    if (raw.length < PARA_MIN_CHARS) return "";
    return raw.length > PARA_MAX_CHARS ? raw.slice(0, PARA_MAX_CHARS).trim() : raw;
  }

  function isEligibleParagraph(el) {
    if (!isElementNode(el) || el.hidden) return false;
    if (host.contains(el)) return false;
    if (isDashboardPage && !el.closest("#paper-body")) return false;
    if (isEditableTarget(el) || el.isContentEditable) return false;
    if (typeof el.closest === "function" && el.closest(PARA_EXCLUDE)) return false;
    if (el.children && el.children.length > 0 && typeof el.querySelector === "function") {
      const childBlock = el.querySelector("p, blockquote, ul, ol, table, form, pre");
      if (childBlock && childBlock !== el) return false;
    }
    const rect = el.getBoundingClientRect();
    if (!el.__isMock && (rect.width < 120 || rect.height < 14)) return false;
    return extractParagraphText(el).length >= PARA_MIN_CHARS;
  }

  function findParagraphTarget(node) {
    if (!paraEnabled || isNativePdfViewer) return null;
    if (!isElementNode(node) || host.contains(node)) return null;
    let cur = typeof node.closest === "function" ? node.closest(PARA_SELECTOR) : null;
    while (cur) {
      if (isEligibleParagraph(cur)) return cur;
      const parent = cur.parentElement;
      cur = parent && typeof parent.closest === "function" ? parent.closest(PARA_SELECTOR) : null;
    }
    return null;
  }

  function updateParaBtnState() {
    if (!paraBtn) return;
    const activeText = paraTargetText || (paraTargetEl ? extractParagraphText(paraTargetEl) : "");
    const match = activeText ? findExistingNoteInCache(activeText, { samePageOnly: true }) : null;
    const hasNote = Boolean(match);
    paraBtn.classList.toggle("has-note", hasNote);
    paraBtn.dataset.hasNote = hasNote ? "true" : "false";
    const label = T(hasNote ? "cs.para_edit" : "cs.para_add");
    paraBtn.title = label;
    paraBtn.setAttribute("aria-label", label);
  }

  function updateParaHighlightBox(targetEl) {
    if (!paraHighlightBox) return;
    const el = targetEl || (!popupEl.hidden ? popupParagraphEl : paraTargetEl);
    if (!el || el.isConnected === false || (!el.__isMock && paraBtn.hidden && popupEl.hidden)) {
      paraHighlightBox.hidden = true;
      return;
    }
    const rect = el.getBoundingClientRect();
    if (!el.__isMock && (rect.width < 120 || rect.height < 14 || rect.bottom < 0 || rect.top > window.innerHeight)) {
      paraHighlightBox.hidden = true;
      return;
    }
    const padX = 8;
    const padY = 6;
    paraHighlightBox.style.left = `${Math.round(rect.left - padX)}px`;
    paraHighlightBox.style.top = `${Math.round(rect.top - padY)}px`;
    paraHighlightBox.style.width = `${Math.round(Math.max(0, rect.width + padX * 2))}px`;
    paraHighlightBox.style.height = `${Math.round(Math.max(0, rect.height + padY * 2))}px`;
    paraHighlightBox.hidden = false;
  }

  function hideParaBtn(keepPopupHighlight = false) {
    clearTimeout(paraHideTimer);
    if (paraRaf) {
      if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(paraRaf);
      paraRaf = 0;
    }
    if (paraBtn) paraBtn.hidden = true;
    paraTargetEl = null;
    paraTargetText = "";
    if (!keepPopupHighlight && paraHighlightBox) {
      if (popupEl.hidden || !popupParagraphEl) {
        paraHighlightBox.hidden = true;
      }
    }
  }

  function scheduleHideParaBtn(delay = 220) {
    clearTimeout(paraHideTimer);
    paraHideTimer = setTimeout(() => {
      hideParaBtn();
    }, delay);
  }

  function positionParaBtn() {
    if (!popupEl.hidden && popupParagraphEl) {
      updateParaHighlightBox(popupParagraphEl);
    }
    if (!paraBtn || paraBtn.hidden || !paraTargetEl || paraTargetEl.isConnected === false) {
      if (popupEl.hidden) hideParaBtn();
      return;
    }
    const rect = paraTargetEl.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    if (!paraTargetEl.__isMock && (rect.width < 120 || rect.height < 14 || rect.bottom < 8 || rect.top > vh - 8)) {
      hideParaBtn();
      return;
    }
    const btnSize = paraBtn.offsetWidth || 36;
    const gap = 14;
    const pad = 8;

    const rightCandidate = rect.right + gap;
    const leftCandidate = rect.left - btnSize - gap;
    let left;
    if (!paraTargetRtl) {
      if (rightCandidate + btnSize + pad <= vw) {
        left = rightCandidate;
      } else if (leftCandidate >= pad) {
        left = leftCandidate;
      } else {
        left = Math.max(pad, vw - btnSize - pad);
      }
    } else {
      if (leftCandidate >= pad) {
        left = leftCandidate;
      } else if (rightCandidate + btnSize + pad <= vw) {
        left = rightCandidate;
      } else {
        left = pad;
      }
    }

    const visTop = Math.max(pad, rect.top);
    const visBottom = Math.min(vh - pad, rect.bottom);
    const centerY = visBottom > visTop ? (visTop + visBottom) / 2 : rect.top + rect.height / 2;
    const top = Math.min(Math.max(pad, centerY - btnSize / 2), vh - btnSize - pad);

    paraBtn.style.left = `${Math.round(left)}px`;
    paraBtn.style.top = `${Math.round(top)}px`;
    updateParaHighlightBox(paraTargetEl);
  }

  function schedulePositionParaBtn() {
    if (paraBtn.hidden && (popupEl.hidden || !popupParagraphEl)) return;
    if (paraRaf) return;
    paraRaf = requestAnimationFrame(() => {
      paraRaf = 0;
      positionParaBtn();
    });
  }

  function showParaBtnForElement(el) {
    if (!isExtensionActiveOnPage() || !paraEnabled || isNativePdfViewer || !popupEl.hidden || !triggerBtn.hidden) return false;
    const sel = window.getSelection?.();
    if (sel && !sel.isCollapsed && sel.toString().trim()) return false;
    if (!isEligibleParagraph(el)) return false;

    clearTimeout(paraHideTimer);
    paraTargetEl = el;
    paraTargetText = extractParagraphText(el);
    try {
      const cs = window.getComputedStyle(el);
      paraTargetRtl = cs?.direction === "rtl";
    } catch {
      paraTargetRtl = false;
    }
    updateParaBtnState();
    paraBtn.hidden = false;
    positionParaBtn();
    return true;
  }

  async function openPopupForParagraph(el) {
    const target = el || paraTargetEl;
    if (!target) return false;
    const text = extractParagraphText(target);
    if (!text) return false;

    const btnRect = !paraBtn.hidden ? paraBtn.getBoundingClientRect() : null;
    const targetRect = target.getBoundingClientRect();
    const anchorRect =
      btnRect && (btnRect.width > 0 || btnRect.height > 0) ? btnRect : targetRect;

    window.getSelection?.()?.removeAllRanges?.();
    currentPhrase = text;
    currentAnchorRect = anchorRect;
    currentSelectionRange = null;
    if (typeof document.createRange === "function" && !target.__isMock) {
      try {
        const range = document.createRange();
        range.selectNodeContents(target);
        currentSelectionRange = range;
      } catch {
        currentSelectionRange = null;
      }
    }
    currentPdfSelectionMeta = currentSelectionRange ? computePdfSelectionMeta(currentSelectionRange) : null;
    const paperPageNum = resolvePdfPageFromNode(target);
    if (paperPageNum) {
      if (!currentPdfSelectionMeta) {
        currentPdfSelectionMeta = { pageNumber: paperPageNum, rects: null };
      } else if (!currentPdfSelectionMeta.pageNumber) {
        currentPdfSelectionMeta.pageNumber = paperPageNum;
      }
    }
    pendingParagraphEl = target;
    hideParaBtn(true);
    await openPopupFromSelection("meaning", { samePageOnly: true });
    return true;
  }

  function hideAll() {
    clearTimeout(autoTranslateTimer);
    autoTranslateSeq += 1;
    prefetchedTranslation = null;
    triggerBtn.hidden = true;
    pillFeedback.hidden = true;
    popupEl.hidden = true;
    hoverCard.hidden = true;
    popupParagraphEl = null;
    pendingParagraphEl = null;
    hideParaBtn(false);
    if (paraBadge) paraBadge.hidden = true;
    if (recallBadge) recallBadge.hidden = true;
    if (vocabBadge) vocabBadge.hidden = true;
    pendingTranslationMeta = null;
    setPopupViewMode("edit");
    statusEl.textContent = "";
    statusEl.classList.remove("error", "info");
    if (focusBeforePopup && typeof focusBeforePopup.focus === "function" && focusBeforePopup.isConnected !== false) {
      try {
        focusBeforePopup.focus({ preventScroll: true });
      } catch {
        // Odak geri yükleme hatasını yoksay
      }
    }
    focusBeforePopup = null;
  }

  function positionTrigger(rect) {
    const pad = 10;
    const pillWidth = triggerBtn.offsetWidth || 268;
    const fallbackHeight =
      pillVocabExample && !pillVocabExample.hidden
        ? 104
        : triggerBtn.classList.contains("has-vocab-bar")
          ? 68
          : 36;
    const pillHeight = triggerBtn.offsetHeight || fallbackHeight;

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
    const boxWidth = boxEl.offsetWidth || 380;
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
    if (!isElementNode(node)) return false;
    return Boolean(
      node.isContentEditable ||
        (typeof node.closest === "function" &&
          node.closest("input, textarea, select, [contenteditable='true'], [contenteditable='']"))
    );
  }

  function getSelectionInfo() {
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed || selection.rangeCount === 0) return null;

    const text = selection.toString().trim().replace(/\s+/g, " ");
    if (!text || text.length > 2000) return null;

    const anchorEl = isElementNode(selection.anchorNode)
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
      contextSentence: extractSelectionContextSentence(range, text),
      pdfMeta: computePdfSelectionMeta(range)
    };
  }

  function syncPillActiveState() {
    triggerDot.hidden = !existingKey;
    const isRecall = Boolean(existingKey && existingNote && isCrossPageNote(existingNote));
    if (pillNoteLabel) {
      pillNoteLabel.textContent = T(isRecall ? "cs.recall_pill" : "cs.pill_note");
    }
    if (pillNoteBtn) {
      pillNoteBtn.title = T(isRecall ? "cs.recall_pill_title" : "cs.pill_note_title");
      pillNoteBtn.classList.toggle("is-recall", isRecall);
    }

    const isVocabCand = Boolean(currentPhrase && isVocabCandidate(currentPhrase));
    applyContextAwareResearchUI(isVocabCand);

    if (pillVocabBtn) {
      const savedVocab = Boolean(existingKey && existingNote?.isVocab && existingNote?.meaning);
      const showVocab = Boolean(
        currentPhrase &&
          isVocabCand &&
          (savedVocab || !existingKey || !existingNote?.meaning)
      );
      if (pillVocabPanel) pillVocabPanel.hidden = !showVocab;
      pillVocabBtn.hidden = !showVocab;
      if (pillSpeakBtn) pillSpeakBtn.hidden = !showVocab;
      triggerBtn.classList.toggle("has-vocab-bar", showVocab);
      if (showVocab) {
        let metaText = "";
        let exampleText = "";
        let examplePrefix = "";
        if (savedVocab) {
          const savedTr = existingNote.meaning.trim();
          const savedLang = (
            existingNote.targetLang || resolveTranslationTarget(currentPhrase)
          ).toUpperCase();
          if (pillVocabLang) pillVocabLang.textContent = savedLang;
          if (pillVocabLabel) pillVocabLabel.textContent = savedTr;
          if (pillVocabAction) pillVocabAction.textContent = T("cs.pill_vocab_saved_cta");
          pillVocabBtn.title = T("cs.recall_pill_title");
          pillVocabBtn.classList.add("has-preview");
          const savedPos = formatPosLabel(existingNote.pos);
          const savedAlts = Array.isArray(existingNote.alternatives)
            ? existingNote.alternatives.filter(Boolean).slice(0, 2)
            : [];
          metaText = [savedPos, ...savedAlts].filter(Boolean).join(" · ");
          if (existingNote.example && existingNote.example.trim()) {
            exampleText = existingNote.example.trim();
            examplePrefix = "💬 ";
          }
        } else if (
          prefetchedTranslation &&
          prefetchedTranslation.phrase === currentPhrase &&
          prefetchedTranslation.translation
        ) {
          const trLang = (
            prefetchedTranslation.targetLang || resolveTranslationTarget(currentPhrase)
          ).toUpperCase();
          if (pillVocabLang) pillVocabLang.textContent = trLang;
          if (pillVocabLabel) pillVocabLabel.textContent = prefetchedTranslation.translation;
          if (pillVocabAction) pillVocabAction.textContent = T("cs.pill_vocab_cta");
          pillVocabBtn.title = T("cs.pill_vocab_preview_title", {
            translation: prefetchedTranslation.translation
          });
          pillVocabBtn.classList.add("has-preview");
          const prefPos = formatPosLabel(prefetchedTranslation.pos);
          const prefAlts = Array.isArray(prefetchedTranslation.alternatives)
            ? prefetchedTranslation.alternatives.filter(Boolean).slice(0, 2)
            : [];
          metaText = [prefPos, ...prefAlts].filter(Boolean).join(" · ");
          if (prefetchedTranslation.example && prefetchedTranslation.example.trim()) {
            exampleText = prefetchedTranslation.example.trim();
            examplePrefix = "💬 ";
          } else if (currentContextSentence) {
            exampleText = currentContextSentence;
            examplePrefix = "📄 ";
          }
        } else {
          const destUpper = resolveTranslationTarget(currentPhrase).toUpperCase();
          if (pillVocabLang) pillVocabLang.textContent = destUpper;
          if (pillVocabLabel) {
            pillVocabLabel.textContent = T("cs.pill_vocab", { lang: destUpper });
          }
          if (pillVocabAction) pillVocabAction.textContent = T("cs.pill_vocab_cta");
          pillVocabBtn.title = T("cs.pill_vocab_title", { lang: destUpper });
          pillVocabBtn.classList.remove("has-preview");
          if (currentContextSentence) {
            exampleText = currentContextSentence;
            examplePrefix = "📄 ";
          }
        }
        if (pillVocabMeta) {
          pillVocabMeta.textContent = metaText;
          pillVocabMeta.hidden = !metaText;
        }
        if (pillVocabExample) {
          if (exampleText) {
            renderHighlightedExample(pillVocabExample, exampleText, currentPhrase, examplePrefix);
            pillVocabExample.title = exampleText;
            pillVocabExample.hidden = false;
          } else {
            pillVocabExample.replaceChildren();
            pillVocabExample.hidden = true;
          }
        }
      } else {
        pillVocabBtn.classList.remove("has-preview");
        if (pillVocabMeta) {
          pillVocabMeta.textContent = "";
          pillVocabMeta.hidden = true;
        }
        if (pillVocabExample) {
          pillVocabExample.replaceChildren();
          pillVocabExample.hidden = true;
        }
      }
    }
    const activeColor = existingNote?.color || selectedColor;
    for (const dot of pillColorDots) {
      dot.classList.toggle("active", Boolean(existingKey) && dot.dataset.pillColor === activeColor);
    }
  }

  async function fetchAutoTranslatePreview(phrase, seq = ++autoTranslateSeq) {
    const clean = String(phrase || "").trim();
    if (!clean || !autoTranslatePreviewEnabled || !isVocabCandidate(clean)) return null;
    const tr = await requestTranslation(clean);
    if (seq !== autoTranslateSeq || (currentPhrase && currentPhrase !== clean) || !tr || !tr.ok || !tr.translation) {
      return null;
    }
    if (!currentPhrase) currentPhrase = clean;
    prefetchedTranslation = { phrase: clean, ...tr };
    syncPillActiveState();
    if (!triggerBtn.hidden && currentAnchorRect) {
      positionTrigger(currentAnchorRect);
    }
    return prefetchedTranslation;
  }

  function scheduleAutoTranslatePreview(phrase, delay = 150) {
    clearTimeout(autoTranslateTimer);
    autoTranslateSeq += 1;
    prefetchedTranslation = null;
    if (!autoTranslatePreviewEnabled || !phrase || !isVocabCandidate(phrase)) return;
    if (existingKey && existingNote?.meaning) return;
    const seq = autoTranslateSeq;
    autoTranslateTimer = setTimeout(() => {
      fetchAutoTranslatePreview(phrase, seq);
    }, delay);
  }

  function handleSelectionChange() {
    if (!isExtensionActiveOnPage() || !popupEl.hidden) return;

    const info = getSelectionInfo();
    if (!info) {
      clearTimeout(autoTranslateTimer);
      autoTranslateSeq += 1;
      prefetchedTranslation = null;
      currentContextSentence = "";
      triggerBtn.hidden = true;
      pillFeedback.hidden = true;
      return;
    }

    currentPhrase = info.text;
    currentAnchorRect = info.rect;
    currentSelectionRange = info.range;
    currentPdfSelectionMeta = info.pdfMeta;
    currentContextSentence = info.contextSentence || "";
    pillResearchExpanded = false;

    const cachedMatch = findExistingNoteInCache(currentPhrase);
    existingKey = cachedMatch?.key ?? null;
    existingNote = cachedMatch?.note ?? null;
    pillFeedback.hidden = true;
    prefetchedTranslation = null;
    syncPillActiveState();

    hoverCard.hidden = true;
    hideParaBtn();
    triggerBtn.hidden = false;
    positionTrigger(currentAnchorRect);
    scheduleAutoTranslatePreview(currentPhrase);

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
      T("cs.workspace")
    );
  }

  async function quickHighlightFromPill(color) {
    if (!currentPhrase || !isContextValid()) return;
    selectedColor = COLORS[color] ? color : "blue";

    await refreshNotesCache();
    const match = findExistingNoteInCache(currentPhrase, { samePageOnly: true });
    existingKey = match?.key ?? null;
    existingNote = match?.note ?? null;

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
      ...(existingNote?.title ? { title: existingNote.title } : {}),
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
        updateParaBtnState();
      }

      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }
      if (isNotePinned(key)) {
        renderPinnedStickers();
      }

      window.getSelection()?.removeAllRanges?.();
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

  async function quickVocabTranslateFromSelection(overridePhrase = null) {
    const phrase = String(overridePhrase || currentPhrase || "").trim();
    if (!phrase || !isContextValid()) return false;

    if (pillVocabBtn) {
      pillVocabBtn.disabled = true;
      if (pillVocabLabel) pillVocabLabel.textContent = T("cs.vocab_loading");
    }

    const tr =
      prefetchedTranslation &&
      prefetchedTranslation.phrase === phrase &&
      prefetchedTranslation.ok &&
      prefetchedTranslation.translation
        ? prefetchedTranslation
        : await requestTranslation(phrase);
    prefetchedTranslation = null;

    if (pillVocabBtn) {
      pillVocabBtn.disabled = false;
    }

    if (!tr || !tr.ok || !tr.translation) {
      currentPhrase = phrase;
      if (!currentAnchorRect) {
        currentAnchorRect = {
          left: Math.max(16, (window.innerWidth - 380) / 2),
          top: 90,
          bottom: 110,
          right: Math.max(16, (window.innerWidth + 380) / 2)
        };
      }
      await openPopupFromSelection("meaning", { mode: "edit", presetVocab: true });
      statusEl.classList.add("info");
      statusEl.textContent = T("cs.vocab_failed");
      syncPillActiveState();
      return false;
    }

    await refreshNotesCache();
    const match = findExistingNoteInCache(phrase, { samePageOnly: true });
    existingKey = match?.key ?? null;
    existingNote = match?.note ?? null;

    const currentDocTitle = getActiveDocumentTitle();
    const effectiveProfile =
      existingNote?.profileId ||
      (activeProfileId && activeProfileId !== "all" ? activeProfileId : "default");
    const chosenColor = existingNote?.color || "yellow";
    const resolvedExample =
      (existingNote?.example && existingNote.example.trim()) ||
      (tr.example && tr.example.trim()) ||
      currentContextSentence ||
      "";
    const resolvedPos = tr.pos || existingNote?.pos || "";
    const key = existingKey || "note:" + crypto.randomUUID();
    const noteData = {
      phrase: existingNote?.phrase ?? phrase,
      source:
        existingNote?.source ||
        (isDashboardPage ? "pdf://" + (currentDocTitle || "dokuman.pdf") : location.href),
      pageTitle: existingNote?.pageTitle || currentDocTitle || document.title || location.hostname,
      meaning: tr.translation,
      example: resolvedExample,
      links: sanitizeLinksArray(existingNote?.links),
      profileId: effectiveProfile,
      color: chosenColor,
      category: "Kelime / İfade",
      isVocab: true,
      sourceLang: tr.detectedLang || detectTextLanguage(phrase),
      targetLang: tr.targetLang || resolveTranslationTarget(phrase),
      alternatives: Array.isArray(tr.alternatives) ? tr.alternatives.slice(0, 3) : [],
      ...(resolvedPos ? { pos: resolvedPos } : {}),
      ...(existingNote?.title ? { title: existingNote.title } : {}),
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
      selectedColor = chosenColor;

      const updatedExisting = updateMarksForKey(key, chosenColor, true);
      let paintedDirectly = false;
      if (!updatedExisting && currentSelectionRange) {
        paintedDirectly = paintRangeDirectly(currentSelectionRange, key, chosenColor, false, true);
      }
      if (!paintedDirectly && !updatedExisting) {
        applyDOMHighlights();
      } else {
        updateMiniDockUI();
        updateParaBtnState();
      }

      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }
      if (isNotePinned(key)) {
        renderPinnedStickers();
      }

      window.getSelection()?.removeAllRanges?.();
      currentSelectionRange = null;
      currentPdfSelectionMeta = null;

      syncPillActiveState();
      if (triggerBtn.hidden && currentAnchorRect) {
        triggerBtn.hidden = false;
      }
      pillFeedback.textContent = T("cs.vocab_saved", { translation: tr.translation });
      pillFeedback.hidden = false;
      if (currentAnchorRect) positionTrigger(currentAnchorRect);
      clearTimeout(pillFeedbackTimer);
      pillFeedbackTimer = setTimeout(() => {
        pillFeedback.hidden = true;
        pillFeedback.textContent = T("cs.highlighted");
      }, 2200);
      return true;
    } catch {
      return false;
    }
  }

  function renderOriginElement(containerEl, note, compact = false) {
    if (!containerEl || !note) return;
    containerEl.replaceChildren();
    const origin = formatNoteOrigin(note);
    if (compact) {
      const badge = document.createElement("span");
      badge.className = "hover-origin-badge";
      badge.textContent = T("cs.recall_badge");
      let srcEl;
      if (origin.href) {
        srcEl = document.createElement("a");
        srcEl.className = "hover-origin-source";
        srcEl.href = origin.href;
        srcEl.target = "_blank";
        srcEl.rel = "noopener noreferrer";
        srcEl.title = origin.href;
        srcEl.textContent = `${origin.label} ↗`;
      } else {
        srcEl = document.createElement("span");
        srcEl.className = "hover-origin-source";
        srcEl.textContent = origin.label;
      }
      containerEl.append(badge, srcEl);
      return;
    }

    const labelEl = document.createElement("span");
    labelEl.className = "recall-origin-label";
    labelEl.textContent = T("cs.recall_from", { source: "" }).trim();
    let valueEl;
    if (origin.href) {
      valueEl = document.createElement("a");
      valueEl.className = "recall-origin-link";
      valueEl.href = origin.href;
      valueEl.target = "_blank";
      valueEl.rel = "noopener noreferrer";
      valueEl.title = T("cs.recall_open_source");
      valueEl.textContent = `${origin.label} ↗`;
    } else {
      valueEl = document.createElement("span");
      valueEl.className = "recall-origin-link";
      valueEl.textContent = origin.label;
    }
    containerEl.append(labelEl, valueEl);
  }

  function setPopupViewMode(mode) {
    const isRecall = mode === "recall";
    popupViewMode = isRecall ? "recall" : "edit";
    if (recallView) recallView.hidden = !isRecall;
    form.hidden = isRecall;
    if (colorPickerEl) colorPickerEl.hidden = isRecall;
    if (categoryChipsEl) categoryChipsEl.hidden = isRecall;
  }

  function openPopupForNote(key, note, anchorRect, focusMode = "meaning", options = {}) {
    existingKey = key;
    existingNote = note;
    currentPhrase = note?.phrase ?? currentPhrase;
    currentAnchorRect = anchorRect || currentAnchorRect;

    popupParagraphEl = pendingParagraphEl;
    pendingParagraphEl = null;
    if (paraBadge) {
      paraBadge.hidden = !popupParagraphEl;
    }
    if (document.activeElement && document.activeElement !== document.body) {
      focusBeforePopup = document.activeElement;
    }

    const crossPage = Boolean(key && note && isCrossPageNote(note));
    const isVocab = Boolean(note?.isVocab || options.presetVocab);
    vocabModeChecked = isVocab;
    popupResearchExpanded = false;
    const prefMatch =
      prefetchedTranslation && prefetchedTranslation.phrase === currentPhrase
        ? prefetchedTranslation
        : null;
    pendingTranslationMeta = note?.isVocab
      ? {
          sourceLang: note.sourceLang || detectTextLanguage(currentPhrase),
          targetLang: note.targetLang || resolveTranslationTarget(currentPhrase),
          alternatives: Array.isArray(note.alternatives) ? note.alternatives : [],
          pos: note.pos || prefMatch?.pos || "",
          example: note.example || prefMatch?.example || "",
          primaryTranslation: note.meaning || prefMatch?.translation || ""
        }
      : prefMatch
        ? {
            sourceLang: prefMatch.detectedLang || detectTextLanguage(currentPhrase),
            targetLang: prefMatch.targetLang || resolveTranslationTarget(currentPhrase),
            alternatives: Array.isArray(prefMatch.alternatives) ? prefMatch.alternatives : [],
            pos: prefMatch.pos || "",
            example: prefMatch.example || "",
            primaryTranslation: prefMatch.translation || ""
          }
        : null;

    applyContextAwareResearchUI(Boolean(isVocab || isVocabCandidate(currentPhrase)));

    if (recallBadge) {
      recallBadge.hidden = !crossPage;
    }
    if (vocabBadge) {
      vocabBadge.hidden = !Boolean(note?.isVocab);
    }
    if (popupPinBtn) {
      const canPin = Boolean(key && note);
      popupPinBtn.hidden = !canPin;
      if (canPin) {
        const pinned = isNotePinned(key);
        popupPinBtn.classList.toggle("active", pinned);
        popupPinBtn.title = T(pinned ? "cs.unpin_sticky" : "cs.shortcut_pin");
        popupPinBtn.setAttribute("aria-label", popupPinBtn.title);
      }
    }
    if (speakPhraseBtn) {
      speakPhraseBtn.hidden = !(isVocab || isVocabCandidate(currentPhrase));
    }
    if (popupVocabCheckbox) {
      popupVocabCheckbox.checked = isVocab;
    }
    if (popupAutoTranslateBtn) {
      const trimmedLen = String(currentPhrase || "").trim().length;
      const canAutoTranslate = Boolean(trimmedLen >= 2 && trimmedLen <= 2000);
      popupAutoTranslateBtn.hidden = !canAutoTranslate;
      if (canAutoTranslate) {
        if (
          prefetchedTranslation &&
          prefetchedTranslation.phrase === currentPhrase &&
          prefetchedTranslation.translation
        ) {
          popupAutoTranslateBtn.textContent = `✦ ${prefetchedTranslation.translation}`;
        } else {
          popupAutoTranslateBtn.textContent = `✦ ${T("cs.auto_translate", {
            lang: resolveTranslationTarget(currentPhrase).toUpperCase()
          })}`;
        }
      }
    }

    if (recallView) {
      const colorObj = COLORS[note?.color] || COLORS.blue;
      if (recallDot) recallDot.style.background = colorObj.dot;
      if (recallCategory) {
        recallCategory.textContent =
          categoryLabel(note?.category) +
          (note?.pdfPage ? ` • ${T("cs.page_n", { n: note.pdfPage })}` : "");
      }
      if (recallPos) {
        const posText = formatPosLabel(note?.pos);
        recallPos.textContent = posText;
        recallPos.hidden = !posText;
      }
      if (recallDate) {
        if (note?.createdAt) {
          try {
            recallDate.textContent = new Date(note.createdAt).toLocaleDateString();
            recallDate.hidden = false;
          } catch {
            recallDate.hidden = true;
          }
        } else {
          recallDate.hidden = true;
        }
      }
      if (recallMeaning) {
        const hasText = Boolean(note?.meaning && note.meaning.trim());
        recallMeaning.textContent = hasText ? note.meaning : T("cs.recall_empty");
        recallMeaning.classList.toggle("is-empty", !hasText);
      }
      if (recallAlts) {
        const alts = Array.isArray(note?.alternatives) ? note.alternatives.filter(Boolean) : [];
        if (alts.length > 0) {
          recallAlts.textContent = T("cs.vocab_alts", { alts: alts.join(", ") });
          recallAlts.hidden = false;
        } else {
          recallAlts.hidden = true;
        }
      }
      if (recallExample) {
        if (note?.example) {
          renderHighlightedExample(recallExample, note.example, note.phrase, "💬 ");
          recallExample.hidden = false;
        } else {
          recallExample.replaceChildren();
          recallExample.hidden = true;
        }
      }
      if (recallLinks) {
        const validLinks = sanitizeLinksArray(note?.links);
        recallLinks.replaceChildren();
        if (validLinks.length > 0) {
          for (const item of validLinks) {
            const a = document.createElement("a");
            a.className = "hover-link-chip";
            a.href = item.url;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.title = item.url;
            a.textContent = `🔗 ${item.title} ↗`;
            recallLinks.append(a);
          }
          recallLinks.hidden = false;
        } else {
          recallLinks.hidden = true;
        }
      }
      if (recallOrigin) {
        if (crossPage && note) {
          renderOriginElement(recallOrigin, note, false);
          recallOrigin.hidden = false;
        } else {
          recallOrigin.hidden = true;
        }
      }
    }

    if (popupOriginBanner) {
      if (crossPage && note) {
        renderOriginElement(popupOriginBanner, note, false);
        popupOriginBanner.hidden = false;
      } else {
        popupOriginBanner.hidden = true;
      }
    }

    updatePhrasePreviewUI(currentPhrase);
    meaningInput.value = existingNote?.meaning ?? "";
    const initialExample =
      existingNote?.example ??
      (!existingKey && (isVocab || isVocabCandidate(currentPhrase))
        ? prefMatch?.example || currentContextSentence || ""
        : "");
    exampleInput.value = initialExample;
    setSelectedCategory(existingNote?.category || "Ders Notu");
    currentLinks = sanitizeLinksArray(existingNote?.links);
    popupLinkTitleInput.value = "";
    popupLinkUrlInput.value = "";
    renderPopupLinks();
    setLinksDrawerOpen(focusMode === "link" || currentLinks.length > 0);
    setExampleDrawerOpen(Boolean(initialExample || isVocab || isVocabCandidate(currentPhrase)));
    updatePopupExampleSuggestBtn();
    renderPopupAlternatives(
      pendingTranslationMeta?.alternatives || [],
      pendingTranslationMeta?.pos || "",
      meaningInput.value
    );
    setSelectedColor(existingNote?.color || selectedColor || "blue");
    autoResizeMeaningInput();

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

    const wantRecall = Boolean(
      key &&
        note &&
        (options.mode === "recall" || (options.mode === "auto" && crossPage))
    );
    setPopupViewMode(wantRecall ? "recall" : "edit");

    triggerBtn.hidden = true;
    pillFeedback.hidden = true;
    hoverCard.hidden = true;
    hideParaBtn(true);
    popupEl.hidden = false;
    popupDragged = false;
    updateParaHighlightBox(popupParagraphEl);
    positionFloatingBox(popupEl, currentAnchorRect, 250, 8);

    if (wantRecall) {
      recallEditBtn?.focus();
    } else if (focusMode === "link") {
      popupLinkUrlInput.focus();
    } else {
      meaningInput.focus();
    }
  }

  async function openPopupFromSelection(focusMode = "meaning", options = {}) {
    if (!currentPhrase || !currentAnchorRect) return;
    await refreshNotesCache();
    const match = findExistingNoteInCache(currentPhrase, { samePageOnly: Boolean(options?.samePageOnly) });
    openPopupForNote(match?.key ?? null, match?.note ?? null, currentAnchorRect, focusMode, options);
  }

  function getPageStickersMap() {
    const pageKey = getCurrentPageSourceKey();
    if (!pageKey || !pinnedStickersAll || typeof pinnedStickersAll !== "object") return {};
    const entry = pinnedStickersAll[pageKey];
    return entry && typeof entry === "object" && !Array.isArray(entry) ? entry : {};
  }

  function isNotePinned(noteKey) {
    if (!noteKey) return false;
    return Boolean(getPageStickersMap()[noteKey]);
  }

  function persistPinnedStickers() {
    if (!isContextValid()) return;
    try {
      const keys = Object.keys(pinnedStickersAll || {});
      if (keys.length > MAX_STICKER_PAGES) {
        for (const k of keys.slice(0, keys.length - MAX_STICKER_PAGES)) {
          delete pinnedStickersAll[k];
        }
      }
      api.storage.local.set({ pnPinnedStickers: pinnedStickersAll }).catch(() => {});
    } catch {
      // Ignore storage errors
    }
  }

  function computeInitialStickerPos(anchorRect) {
    const pad = 14;
    const width = 268;
    const height = 210;
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const count = stickyElements.size;
    const cascade = (count % 5) * 22;

    let left = Math.max(pad, vw - width - 24 - cascade);
    let top = Math.max(pad, 78 + cascade);
    if (anchorRect && typeof anchorRect.top === "number") {
      top = Math.min(Math.max(pad, anchorRect.top + cascade), Math.max(pad, vh - height - pad));
      if (typeof anchorRect.right === "number" && anchorRect.right + width + 24 < vw) {
        left = Math.min(vw - width - pad, anchorRect.right + 16);
      }
    }
    return { left: Math.round(left), top: Math.round(top) };
  }

  function jumpToNoteHighlight(noteKey) {
    if (!noteKey) return;
    const marks = document.querySelectorAll("mark.pn-highlight");
    for (const mark of marks) {
      if (mark.dataset?.pnKey === noteKey) {
        if (typeof mark.scrollIntoView === "function") {
          mark.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        break;
      }
    }
  }

  function formatStickyFallbackTitle(note) {
    const clean = String(note?.phrase || "").trim().replace(/\s+/g, " ");
    if (!clean) return categoryLabel(note?.category);
    if (clean.length <= 30) return clean;
    const cut = clean.slice(0, 28);
    const lastSpace = cut.lastIndexOf(" ");
    const trimmed = lastSpace >= 12 ? cut.slice(0, lastSpace) : cut;
    return `${trimmed.trim()}…`;
  }

  async function saveStickyTitle(noteKey, rawTitle, statusTargetEl) {
    if (!noteKey || !notesCache[noteKey] || !isContextValid()) return;
    const clean = String(rawTitle || "").trim().slice(0, 80);
    if ((notesCache[noteKey].title || "") === clean) return;
    const updated = {
      ...notesCache[noteKey],
      updatedAt: Date.now()
    };
    if (clean) {
      updated.title = clean;
    } else {
      delete updated.title;
    }
    notesCache[noteKey] = updated;
    try {
      await api.storage.local.set({ [noteKey]: updated });
      updateMiniDockUI();
      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }
      if (statusTargetEl) {
        statusTargetEl.textContent = T("cs.sticky_saved");
        setTimeout(() => {
          if (statusTargetEl) statusTargetEl.textContent = "";
        }, 1400);
      }
    } catch {
      // Ignore storage error
    }
  }

  async function saveStickyMeaning(noteKey, nextText, statusTargetEl) {
    if (!noteKey || !notesCache[noteKey] || !isContextValid()) return;
    const clean = String(nextText || "").trim();
    if ((notesCache[noteKey].meaning || "") === clean) return;
    const updated = {
      ...notesCache[noteKey],
      meaning: clean,
      updatedAt: Date.now()
    };
    notesCache[noteKey] = updated;
    try {
      await api.storage.local.set({ [noteKey]: updated });
      updateMiniDockUI();
      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }
      if (statusTargetEl) {
        statusTargetEl.textContent = T("cs.sticky_saved");
        setTimeout(() => {
          if (statusTargetEl) statusTargetEl.textContent = "";
        }, 1400);
      }
    } catch {
      // Ignore storage error
    }
  }

  function autoResizeStickyTextarea(textarea) {
    if (!textarea) return;
    textarea.style.height = "auto";
    const sc = Number(textarea.scrollHeight) || 0;
    if (sc > 0) {
      textarea.style.height = `${Math.max(36, sc)}px`;
    }
  }

  function buildOrUpdateStickyElement(noteKey, note, meta) {
    if (!stickyLayer || !noteKey || !note) return null;
    let card = stickyElements.get(noteKey);
    const isNew = !card;
    if (!card) {
      card = document.createElement("aside");
      card.className = "sticky-note";
      card.dataset.stickyKey = noteKey;
      card.setAttribute("role", "region");

      const header = document.createElement("header");
      header.className = "sticky-header";
      header.title = T("cs.sticky_drag");

      const headerLeft = document.createElement("span");
      headerLeft.className = "sticky-header-left";
      const grip = document.createElement("span");
      grip.className = "sticky-drag-grip";
      grip.textContent = "⋮⋮";
      grip.setAttribute("aria-hidden", "true");
      const dot = document.createElement("span");
      dot.className = "hover-tag-dot";
      const titleInput = document.createElement("input");
      titleInput.type = "text";
      titleInput.className = "sticky-title-input";
      titleInput.maxLength = 80;
      titleInput.setAttribute("aria-label", T("cs.sticky_title_aria"));
      headerLeft.append(grip, dot, titleInput);

      const actions = document.createElement("div");
      actions.className = "sticky-actions";

      const jumpBtn = document.createElement("button");
      jumpBtn.type = "button";
      jumpBtn.className = "sticky-icon-btn sticky-jump-btn";
      jumpBtn.textContent = "🎯";
      jumpBtn.title = T("cs.sticky_jump");
      jumpBtn.setAttribute("aria-label", jumpBtn.title);

      const collapseBtn = document.createElement("button");
      collapseBtn.type = "button";
      collapseBtn.className = "sticky-icon-btn sticky-collapse-btn";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "sticky-icon-btn sticky-edit-btn";
      editBtn.textContent = "✏️";
      editBtn.title = T("common.edit");
      editBtn.setAttribute("aria-label", editBtn.title);

      const closeBtnEl = document.createElement("button");
      closeBtnEl.type = "button";
      closeBtnEl.className = "sticky-icon-btn sticky-close-btn";
      closeBtnEl.textContent = "×";
      closeBtnEl.title = T("cs.unpin_sticky");
      closeBtnEl.setAttribute("aria-label", closeBtnEl.title);

      actions.append(jumpBtn, collapseBtn, editBtn, closeBtnEl);
      header.append(headerLeft, actions);

      const body = document.createElement("div");
      body.className = "sticky-body";

      const quote = document.createElement("div");
      quote.className = "sticky-quote";
      quote.title = T("cs.sticky_jump");

      const textarea = document.createElement("textarea");
      textarea.className = "sticky-meaning-input";
      textarea.rows = 1;
      textarea.placeholder = T("cs.sticky_placeholder");
      textarea.setAttribute("aria-label", T("cs.note_aria"));

      const exampleEl = document.createElement("p");
      exampleEl.className = "sticky-example";
      exampleEl.hidden = true;

      const linksEl = document.createElement("div");
      linksEl.className = "sticky-links";
      linksEl.hidden = true;

      const statusElSticky = document.createElement("div");
      statusElSticky.className = "sticky-status";

      const resizeHandle = document.createElement("div");
      resizeHandle.className = "sticky-resize-handle";
      resizeHandle.setAttribute("role", "separator");
      resizeHandle.setAttribute("aria-orientation", "both");
      resizeHandle.title = T("cs.sticky_resize");
      resizeHandle.setAttribute("aria-label", resizeHandle.title);

      body.append(quote, textarea, exampleEl, linksEl, statusElSticky);
      card.append(header, body, resizeHandle);

      header.addEventListener("mousedown", (event) => {
        if (event.button && event.button !== 0) return;
        const target = event.target;
        if (isElementNode(target) && typeof target.closest === "function" && target.closest("button, input")) {
          return;
        }
        const pageKey = getCurrentPageSourceKey();
        const curMeta = pageKey ? pinnedStickersAll[pageKey]?.[noteKey] : null;
        if (curMeta) {
          curMeta.z = ++stickyTopZ;
          card.style.zIndex = String(curMeta.z);
        }
        const rect = card.getBoundingClientRect();
        const curLeft = parseFloat(card.style.left) || rect.left || 40;
        const curTop = parseFloat(card.style.top) || rect.top || 80;
        stickyDragState = {
          key: noteKey,
          el: card,
          startX: Number(event.clientX) || 0,
          startY: Number(event.clientY) || 0,
          startLeft: curLeft,
          startTop: curTop,
          currentLeft: curLeft,
          currentTop: curTop,
          width: card.offsetWidth || 268,
          height: card.offsetHeight || 180,
          moved: false
        };
        card.classList.add("is-dragging");
        event.preventDefault();
      });

      card.addEventListener("mousedown", (event) => {
        event.stopPropagation();
        const pageKey = getCurrentPageSourceKey();
        const curMeta = pageKey ? pinnedStickersAll[pageKey]?.[noteKey] : null;
        if (curMeta) {
          curMeta.z = ++stickyTopZ;
          card.style.zIndex = String(curMeta.z);
        }
      });

      jumpBtn.addEventListener("click", () => jumpToNoteHighlight(noteKey));
      quote.addEventListener("click", () => jumpToNoteHighlight(noteKey));

      collapseBtn.addEventListener("click", () => {
        const pageKey = getCurrentPageSourceKey();
        const curMeta = pageKey ? pinnedStickersAll[pageKey]?.[noteKey] : null;
        if (!curMeta) return;
        curMeta.collapsed = !curMeta.collapsed;
        persistPinnedStickers();
        renderPinnedStickers();
      });

      editBtn.addEventListener("click", () => {
        const latest = notesCache[noteKey];
        if (!latest) return;
        openPopupForNote(noteKey, latest, card.getBoundingClientRect(), "meaning");
      });

      closeBtnEl.addEventListener("click", () => {
        unpinSticker(noteKey);
      });

      titleInput.addEventListener("blur", () => {
        saveStickyTitle(noteKey, titleInput.value, statusElSticky);
      });
      titleInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          saveStickyTitle(noteKey, titleInput.value, statusElSticky);
          titleInput.blur();
        } else if (event.key === "Escape") {
          event.stopPropagation();
          titleInput.value = notesCache[noteKey]?.title || "";
          titleInput.blur();
        }
      });

      resizeHandle.addEventListener("mousedown", (event) => {
        if (event.button && event.button !== 0) return;
        event.preventDefault();
        event.stopPropagation();
        const pageKey = getCurrentPageSourceKey();
        const curMeta = pageKey ? pinnedStickersAll[pageKey]?.[noteKey] : null;
        if (curMeta) {
          curMeta.z = ++stickyTopZ;
          card.style.zIndex = String(curMeta.z);
        }
        const rect = card.getBoundingClientRect();
        const left = parseFloat(card.style.left) || rect.left || 40;
        const top = parseFloat(card.style.top) || rect.top || 80;
        const w = card.offsetWidth || parseFloat(card.style.width) || 268;
        const h = card.offsetHeight || parseFloat(card.style.height) || 180;
        stickyResizeState = {
          key: noteKey,
          el: card,
          startX: Number(event.clientX) || 0,
          startY: Number(event.clientY) || 0,
          startWidth: w,
          startHeight: h,
          left,
          top,
          currentWidth: w,
          currentHeight: h,
          resized: false
        };
        card.classList.add("is-resizing");
      });

      resizeHandle.addEventListener("dblclick", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const pageKey = getCurrentPageSourceKey();
        const curMeta = pageKey ? pinnedStickersAll[pageKey]?.[noteKey] : null;
        if (curMeta) {
          delete curMeta.height;
          persistPinnedStickers();
        }
        card.style.height = "";
        autoResizeStickyTextarea(textarea);
      });

      let stickySaveTimer = null;
      textarea.addEventListener("input", () => {
        autoResizeStickyTextarea(textarea);
        clearTimeout(stickySaveTimer);
        stickySaveTimer = setTimeout(() => {
          saveStickyMeaning(noteKey, textarea.value, statusElSticky);
        }, 600);
      });
      textarea.addEventListener("blur", () => {
        clearTimeout(stickySaveTimer);
        saveStickyMeaning(noteKey, textarea.value, statusElSticky);
      });
      textarea.addEventListener("keydown", (event) => {
        if ((event.altKey || event.ctrlKey || event.metaKey) && event.key === "Enter") {
          event.preventDefault();
          clearTimeout(stickySaveTimer);
          saveStickyMeaning(noteKey, textarea.value, statusElSticky);
          textarea.blur();
        }
      });

      card._refs = { dot, titleInput, collapseBtn, quote, textarea, exampleEl, linksEl, statusElSticky, resizeHandle };
      stickyElements.set(noteKey, card);
    }

    const refs = card._refs;
    const colorKey = COLORS[note.color] ? note.color : "yellow";
    const colorObj = COLORS[colorKey];
    card.dataset.color = colorKey;
    card.classList.toggle("is-collapsed", Boolean(meta?.collapsed));
    const zVal = Number(meta?.z) || 1;
    if (zVal > stickyTopZ) stickyTopZ = zVal;
    card.style.zIndex = String(zVal);

    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 800;
    const rawW = Number(meta?.width);
    const effectiveWidth =
      Number.isFinite(rawW) && rawW >= 200
        ? Math.round(Math.min(rawW, Math.max(200, vw - 24)))
        : 268;
    card.style.width = Number.isFinite(rawW) && rawW >= 200 ? `${effectiveWidth}px` : "";
    const rawH = Number(meta?.height);
    card.style.height =
      !meta?.collapsed && Number.isFinite(rawH) && rawH >= 110
        ? `${Math.round(Math.min(rawH, Math.max(110, vh - 24)))}px`
        : "";
    const safeLeft = Math.min(Math.max(8, Number(meta?.left) || 24), Math.max(8, vw - effectiveWidth - 8));
    const safeTop = Math.min(Math.max(8, Number(meta?.top) || 80), Math.max(8, vh - 120));
    card.style.left = `${Math.round(safeLeft)}px`;
    card.style.top = `${Math.round(safeTop)}px`;

    if (refs.dot) refs.dot.style.background = colorObj.dot;
    if (refs.titleInput) {
      const fallbackTitle = formatStickyFallbackTitle(note);
      refs.titleInput.placeholder = fallbackTitle;
      const isTitleFocused =
        shadow.activeElement === refs.titleInput || document.activeElement === refs.titleInput;
      if (isNew || !isTitleFocused) {
        refs.titleInput.value = note.title || "";
      }
      refs.titleInput.title = note.title
        ? `${note.title} — ${note.phrase || ""}`.trim()
        : `${note.phrase || fallbackTitle} (${T("cs.sticky_title_hint")})`;
    }
    if (refs.collapseBtn) {
      refs.collapseBtn.textContent = meta?.collapsed ? "+" : "−";
      refs.collapseBtn.title = T(meta?.collapsed ? "cs.sticky_expand" : "cs.sticky_collapse");
      refs.collapseBtn.setAttribute("aria-label", refs.collapseBtn.title);
    }
    if (refs.quote) {
      refs.quote.textContent = note.phrase ? `"${note.phrase}"` : "";
      refs.quote.hidden = !note.phrase;
    }
    if (refs.textarea) {
      const isFocused =
        shadow.activeElement === refs.textarea || document.activeElement === refs.textarea;
      if (isNew || !isFocused) {
        refs.textarea.value = note.meaning || "";
      }
      refs.textarea.placeholder = T("cs.sticky_placeholder");
      autoResizeStickyTextarea(refs.textarea);
      requestAnimationFrame(() => autoResizeStickyTextarea(refs.textarea));
    }
    if (refs.exampleEl) {
      if (note.example && note.example.trim()) {
        renderHighlightedExample(refs.exampleEl, note.example, note.phrase, "💬 ");
        refs.exampleEl.hidden = false;
      } else {
        refs.exampleEl.replaceChildren();
        refs.exampleEl.hidden = true;
      }
    }
    if (refs.linksEl) {
      const validLinks = sanitizeLinksArray(note.links);
      refs.linksEl.replaceChildren();
      if (validLinks.length > 0) {
        for (const item of validLinks) {
          const a = document.createElement("a");
          a.className = "hover-link-chip";
          a.href = item.url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.title = item.url;
          a.textContent = `🔗 ${item.title} ↗`;
          refs.linksEl.append(a);
        }
        refs.linksEl.hidden = false;
      } else {
        refs.linksEl.hidden = true;
      }
    }
    return card;
  }

  function isPageStickersDocked() {
    const pageKey = getCurrentPageSourceKey();
    if (!pageKey || !stickersDockedAll || typeof stickersDockedAll !== "object") return false;
    return Boolean(stickersDockedAll[pageKey]);
  }

  function persistStickersDocked() {
    if (!isContextValid()) return;
    try {
      const keys = Object.keys(stickersDockedAll || {});
      if (keys.length > MAX_STICKER_PAGES) {
        for (const k of keys.slice(0, keys.length - MAX_STICKER_PAGES)) {
          delete stickersDockedAll[k];
        }
      }
      api.storage.local.set({ pnStickersDocked: stickersDockedAll }).catch(() => {});
    } catch {
      // Ignore storage errors
    }
  }

  function setPageStickersDocked(docked) {
    const pageKey = getCurrentPageSourceKey();
    if (!pageKey) return false;
    if (!stickersDockedAll || typeof stickersDockedAll !== "object") stickersDockedAll = {};
    if (docked) {
      stickersDockedAll[pageKey] = true;
    } else {
      delete stickersDockedAll[pageKey];
    }
    persistStickersDocked();
    renderPinnedStickers();
    return Boolean(docked);
  }

  function toggleAllStickersDocked() {
    const pageMap = getPageStickersMap();
    const hasActive = Object.keys(pageMap).some((k) => Boolean(notesCache[k]));
    if (!hasActive) return false;
    return setPageStickersDocked(!isPageStickersDocked());
  }

  function renderPinnedStickers() {
    if (!stickyLayer) return;
    if (!isExtensionActiveOnPage()) {
      stickyLayer.replaceChildren();
      stickyLayer.hidden = true;
      if (stickyParkBtn) stickyParkBtn.hidden = true;
      if (stickyDockTray) stickyDockTray.hidden = true;
      syncCornerDockVisibility();
      return;
    }
    const pageMap = getPageStickersMap();
    const activeEntries = [];
    for (const [k, meta] of Object.entries(pageMap)) {
      const note = notesCache[k];
      if (!note) continue;
      if (isCrossPageNote(note) && (!crossPageEnabled || !isEligibleCrossPageNote(note))) continue;
      activeEntries.push([k, note, meta]);
    }
    const activeKeys = new Set(activeEntries.map(([k]) => k));
    for (const [k, el] of stickyElements.entries()) {
      if (!activeKeys.has(k)) {
        el.remove();
        stickyElements.delete(k);
      }
    }
    if (activeEntries.length === 0) {
      stickyLayer.replaceChildren();
      stickyLayer.hidden = true;
      if (stickyParkBtn) stickyParkBtn.hidden = true;
      if (stickyDockTray) stickyDockTray.hidden = true;
      syncCornerDockVisibility();
      return;
    }

    for (const [k, note, meta] of activeEntries) {
      buildOrUpdateStickyElement(k, note, meta);
    }
    stickyLayer.replaceChildren(...stickyElements.values());

    const docked = isPageStickersDocked();
    const dockOpen = Boolean(miniDock && !miniDock.hidden);
    if (docked) {
      stickyLayer.hidden = true;
      if (stickyParkBtn) stickyParkBtn.hidden = true;
      if (stickyDockRestoreBtn) {
        stickyDockRestoreBtn.textContent = `📌 ${T("cs.sticky_restore_all", { n: activeEntries.length })}`;
      }
      if (stickyDockList) {
        stickyDockList.replaceChildren();
        for (const [k, note] of activeEntries) {
          const item = document.createElement("div");
          item.className = "sticky-dock-item";
          const colorKey = COLORS[note.color] ? note.color : "yellow";
          item.dataset.color = colorKey;
          item.dataset.stickyKey = k;
          item.title = T("cs.sticky_restore_one");

          const dot = document.createElement("span");
          dot.className = "hover-tag-dot";
          dot.style.background = COLORS[colorKey].dot;

          const titleEl = document.createElement("span");
          titleEl.className = "sticky-dock-item-title";
          titleEl.textContent = (note.title && note.title.trim()) || formatStickyFallbackTitle(note);

          const closeItemBtn = document.createElement("button");
          closeItemBtn.type = "button";
          closeItemBtn.className = "sticky-dock-item-close";
          closeItemBtn.textContent = "×";
          closeItemBtn.title = T("cs.unpin_sticky");
          closeItemBtn.setAttribute("aria-label", closeItemBtn.title);
          closeItemBtn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            unpinSticker(k);
          });

          item.addEventListener("click", () => {
            const pKey = getCurrentPageSourceKey();
            if (pKey && pinnedStickersAll[pKey]?.[k]) {
              pinnedStickersAll[pKey][k].z = ++stickyTopZ;
              persistPinnedStickers();
            }
            setPageStickersDocked(false);
            const restoredEl = stickyElements.get(k);
            if (restoredEl) {
              restoredEl.classList.add("is-pulse");
              setTimeout(() => restoredEl.classList.remove("is-pulse"), 600);
            }
          });

          item.append(dot, titleEl, closeItemBtn);
          stickyDockList.append(item);
        }
      }
      if (stickyDockTray) stickyDockTray.hidden = dockOpen;
    } else {
      stickyLayer.hidden = false;
      if (stickyDockTray) stickyDockTray.hidden = true;
      if (stickyParkBtn) {
        stickyParkBtn.textContent = `📌 ${T("cs.sticky_park_all")}`;
        stickyParkBtn.hidden = dockOpen;
      }
    }
    syncCornerDockVisibility();
  }

  function pinNoteAsSticker(noteKey, anchorRect = null) {
    const pageKey = getCurrentPageSourceKey();
    if (!pageKey || !noteKey || !notesCache[noteKey]) return false;
    if (!pinnedStickersAll[pageKey] || typeof pinnedStickersAll[pageKey] !== "object") {
      pinnedStickersAll[pageKey] = {};
    }
    if (isPageStickersDocked()) {
      delete stickersDockedAll[pageKey];
      persistStickersDocked();
    }
    const pageMap = pinnedStickersAll[pageKey];
    if (pageMap[noteKey]) {
      pageMap[noteKey].collapsed = false;
      pageMap[noteKey].z = ++stickyTopZ;
      persistPinnedStickers();
      renderPinnedStickers();
      const existingEl = stickyElements.get(noteKey);
      if (existingEl) {
        existingEl.classList.add("is-pulse");
        setTimeout(() => existingEl.classList.remove("is-pulse"), 600);
      }
      hoverCard.hidden = true;
      return true;
    }

    const keys = Object.keys(pageMap);
    if (keys.length >= MAX_STICKERS_PER_PAGE) {
      const oldest = keys.sort((a, b) => (pageMap[a]?.pinnedAt || 0) - (pageMap[b]?.pinnedAt || 0))[0];
      if (oldest) delete pageMap[oldest];
    }

    const pos = computeInitialStickerPos(anchorRect);
    pageMap[noteKey] = {
      left: pos.left,
      top: pos.top,
      collapsed: false,
      z: ++stickyTopZ,
      pinnedAt: Date.now()
    };
    persistPinnedStickers();
    renderPinnedStickers();
    hoverCard.hidden = true;
    hoveredKey = null;
    return true;
  }

  function unpinSticker(noteKey) {
    const pageKey = getCurrentPageSourceKey();
    if (pageKey && pinnedStickersAll[pageKey] && noteKey in pinnedStickersAll[pageKey]) {
      delete pinnedStickersAll[pageKey][noteKey];
      if (Object.keys(pinnedStickersAll[pageKey]).length === 0) {
        delete pinnedStickersAll[pageKey];
      }
      persistPinnedStickers();
    }
    const el = stickyElements.get(noteKey);
    if (el) {
      el.remove();
      stickyElements.delete(noteKey);
    }
    if (stickyLayer) {
      stickyLayer.replaceChildren(...stickyElements.values());
    }
    renderPinnedStickers();
    if (hoverPinBtn && hoveredKey === noteKey) {
      hoverPinBtn.classList.remove("is-pinned");
      hoverPinBtn.title = T("cs.pin_sticky");
    }
    if (popupPinBtn && existingKey === noteKey) {
      popupPinBtn.classList.remove("active");
      popupPinBtn.title = T("cs.pin_sticky");
    }
  }

  function togglePinSticker(noteKey, anchorRect = null) {
    if (!noteKey) return false;
    if (isNotePinned(noteKey)) {
      unpinSticker(noteKey);
      return false;
    }
    return pinNoteAsSticker(noteKey, anchorRect);
  }

  function showHoverCard(markEl) {
    if (!popupEl.hidden || !triggerBtn.hidden) return;
    const key = markEl.dataset.pnKey;
    const note = notesCache[key];
    if (!note) return;

    clearTimeout(hoverHideTimer);
    hoveredKey = key;
    currentAnchorRect = markEl.getBoundingClientRect();

    const crossPage = isCrossPageNote(note);
    const isCompactVocab = Boolean(!crossPage && note.isVocab && note.meaning && note.meaning.trim());
    hoverCard.classList.toggle("is-vocab-compact", isCompactVocab);
    if (isCompactVocab && hoverVocabOnly) {
      hoverCard.classList.remove("is-cross-page");
      hoverCard.style.borderTopColor = "";
      if (hoverOrigin) hoverOrigin.hidden = true;
      hoverVocabOnly.textContent = note.meaning.trim();
      hoverVocabOnly.hidden = false;
      hoverCard.hidden = false;
      positionFloatingBox(hoverCard, currentAnchorRect, 36, 5);
      return;
    }
    if (hoverVocabOnly) {
      hoverVocabOnly.hidden = true;
    }

    hoverCard.classList.toggle("is-cross-page", crossPage);
    if (hoverOrigin) {
      if (crossPage) {
        renderOriginElement(hoverOrigin, note, true);
        hoverOrigin.hidden = false;
      } else {
        hoverOrigin.hidden = true;
      }
    }

    const colorObj = COLORS[note.color] || COLORS.blue;
    hoverCard.style.setProperty("--pn-hover-accent", colorObj.border);
    hoverCard.style.borderTopColor = crossPage ? "" : colorObj.border;
    hoverDot.style.background = colorObj.dot;
    hoverCategory.textContent =
      categoryLabel(note.category) + (note.pdfPage ? ` • ${T("cs.page_n", { n: note.pdfPage })}` : "");
    if (hoverPinBtn) {
      const pinned = isNotePinned(key);
      hoverPinBtn.classList.toggle("is-pinned", pinned);
      hoverPinBtn.title = T(pinned ? "cs.unpin_sticky" : "cs.pin_sticky");
      hoverPinBtn.setAttribute("aria-label", hoverPinBtn.title);
    }
    if (hoverResearchGroup) {
      for (const linkEl of hoverResearchGroup.children) {
        const engId = linkEl.dataset?.engine || "scholar";
        linkEl.href = buildSearchEngineUrl(engId, note.phrase || "");
      }
    } else if (hoverScholarLink) {
      hoverScholarLink.href = buildSearchEngineUrl("scholar", note.phrase || "");
    }
    hoverMeaning.textContent =
      note.meaning || T("cs.hover_default");

    if (note.example) {
      renderHighlightedExample(hoverExample, note.example, note.phrase, "💬 ");
      hoverExample.hidden = false;
    } else {
      hoverExample.replaceChildren();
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
      if (isNotePinned(keyToRemove)) {
        unpinSticker(keyToRemove);
      }
      updateMiniDockUI();
      updateParaBtnState();
      window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      return true;
    } catch {
      return false;
    }
  }

  const onMouseOver = (event) => {
    if (!isExtensionActiveOnPage()) return;
    const target = event.target;
    if (!isElementNode(target)) return;
    if (host.contains(target)) return;
    const mark = typeof target.closest === "function" ? target.closest(".pn-highlight") : null;
    if (mark) {
      showHoverCard(mark);
    }
    const paraBlock = findParagraphTarget(target);
    if (paraBlock) {
      showParaBtnForElement(paraBlock);
    } else if (!paraBtn.hidden) {
      scheduleHideParaBtn();
    }
  };

  const onMouseOut = (event) => {
    if (!isExtensionActiveOnPage()) return;
    const target = event.target;
    if (!isElementNode(target)) return;
    const mark = typeof target.closest === "function" ? target.closest(".pn-highlight") : null;
    if (mark) {
      scheduleHideHoverCard();
    }
    if (paraTargetEl && (target === paraTargetEl || (typeof paraTargetEl.contains === "function" && paraTargetEl.contains(target)))) {
      const rel = event.relatedTarget;
      if (isElementNode(rel) && (host.contains(rel) || (typeof paraTargetEl.contains === "function" && paraTargetEl.contains(rel)))) {
        return;
      }
      scheduleHideParaBtn();
    }
  };

  const onFocusIn = (event) => {
    if (!isExtensionActiveOnPage()) return;
    const target = event.target;
    if (!isElementNode(target) || host.contains(target)) return;
    const paraBlock = findParagraphTarget(target);
    if (paraBlock) {
      showParaBtnForElement(paraBlock);
    }
  };

  const onClickDoc = (event) => {
    if (!isExtensionActiveOnPage()) return;
    const target = event.target;
    if (!isElementNode(target)) return;
    if (host.contains(target)) return;
    const mark = typeof target.closest === "function" ? target.closest(".pn-highlight") : null;
    if (mark && window.getSelection()?.isCollapsed) {
      const key = mark.dataset.pnKey;
      const note = notesCache[key];
      if (note) {
        event.preventDefault();
        event.stopPropagation();
        const clickMode = isCrossPageNote(note) || Boolean(note.isVocab) ? "recall" : "edit";
        openPopupForNote(key, note, mark.getBoundingClientRect(), "meaning", { mode: clickMode });
        return;
      }
    }
    if (window.getSelection()?.isCollapsed) {
      const paraBlock = findParagraphTarget(target);
      if (paraBlock) {
        showParaBtnForElement(paraBlock);
      }
    }
  };

  const onMouseUp = (event) => {
    if (typeof event.composedPath === "function" && event.composedPath().includes(host)) return;
    setTimeout(handleSelectionChange, 10);
  };

  function isTextInputFocused(targetEl, event = null) {
    const check = (el) => {
      if (!isElementNode(el)) return false;
      const tag = String(el.tagName || "").toUpperCase();
      if (tag === "TEXTAREA") return true;
      if (tag === "INPUT") {
        const tp = String(el.type || "text").toLowerCase();
        return tp !== "checkbox" && tp !== "radio" && tp !== "button" && tp !== "submit";
      }
      return Boolean(el.isContentEditable);
    };
    const pathTarget = typeof event?.composedPath === "function" ? event.composedPath()[0] : null;
    return (
      check(pathTarget) ||
      check(targetEl) ||
      check(shadow?.activeElement) ||
      check(document.activeElement)
    );
  }

  function submitPopupForm() {
    if (typeof form.requestSubmit === "function") {
      form.requestSubmit();
    } else if (typeof form.fire === "function") {
      form.fire("submit");
    }
  }

  function triggerBtnClick(btn) {
    if (!btn) return;
    if (typeof btn.fire === "function") {
      btn.fire("click");
    } else if (typeof btn.click === "function") {
      btn.click();
    }
  }

  function handlePopupShortcut(event) {
    if (!event || event.__pnHandled || popupEl.hidden) return false;
    const key = String(event.key || "");
    const lower = key.toLowerCase();
    const inText = isTextInputFocused(event.target, event);

    // 1) Save note: Alt+Enter or Ctrl/Cmd+Enter
    if (
      (event.altKey || event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      key === "Enter" &&
      popupViewMode === "edit"
    ) {
      event.__pnHandled = true;
      event.preventDefault();
      submitPopupForm();
      return true;
    }

    // 2) Delete note: Alt+Delete / Alt+Backspace anywhere in popup, or bare Delete when card (not text input) is focused
    if (
      existingKey &&
      deleteBtn &&
      !deleteBtn.hidden &&
      ((event.altKey && !event.ctrlKey && !event.metaKey && (key === "Delete" || key === "Backspace")) ||
        (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && key === "Delete" && !inText))
    ) {
      event.__pnHandled = true;
      event.preventDefault();
      triggerBtnClick(deleteBtn);
      return true;
    }

    // 3) Pin as Sticky Note: Alt+P anywhere in popup, or bare P when card (not text input) is focused
    if (
      (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && lower === "p") ||
      (!event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && lower === "p" && !inText)
    ) {
      event.__pnHandled = true;
      event.preventDefault();
      if (existingKey && notesCache[existingKey]) {
        const rect = popupEl.getBoundingClientRect();
        togglePinSticker(existingKey, rect);
        if (isNotePinned(existingKey)) hideAll();
      } else if (popupViewMode === "edit") {
        pinAfterPopupSave = true;
        submitPopupForm();
      }
      return true;
    }

    // 4) Quick color selection: Alt+1..4, Alt+T translate, Alt+E example, Alt+L links
    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && popupViewMode === "edit") {
      const colorByKey = { "1": "blue", "2": "yellow", "3": "green", "4": "pink" };
      if (colorByKey[key]) {
        event.__pnHandled = true;
        event.preventDefault();
        setSelectedColor(colorByKey[key]);
        return true;
      }
      if (lower === "t" && popupAutoTranslateBtn && !popupAutoTranslateBtn.hidden) {
        event.__pnHandled = true;
        event.preventDefault();
        triggerBtnClick(popupAutoTranslateBtn);
        return true;
      }
      if (lower === "e") {
        event.__pnHandled = true;
        event.preventDefault();
        setExampleDrawerOpen(!exampleDrawerOpen);
        if (exampleDrawerOpen) exampleInput?.focus();
        return true;
      }
      if (lower === "l") {
        event.__pnHandled = true;
        event.preventDefault();
        setLinksDrawerOpen(!linksDrawerOpen);
        if (linksDrawerOpen) popupLinkUrlInput?.focus();
        return true;
      }
    }

    // 5) Recall view -> Edit (E when not typing)
    if (
      popupViewMode === "recall" &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      lower === "e" &&
      !inText
    ) {
      event.__pnHandled = true;
      event.preventDefault();
      triggerBtnClick(recallEditBtn);
      return true;
    }

    return false;
  }

  const onKeyDown = (event) => {
    if (!isExtensionActiveOnPage()) return;
    if (!popupEl.hidden && handlePopupShortcut(event)) {
      return;
    }
    if (
      event.altKey &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === "s" || event.key === "S")
    ) {
      if (toggleAllStickersDocked()) {
        event.preventDefault();
        return;
      }
    }
    if (event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && (event.key === "t" || event.key === "T")) {
      const info = getSelectionInfo();
      const cand = info?.text || (!triggerBtn.hidden ? currentPhrase : "");
      if (cand && isVocabCandidate(cand)) {
        event.preventDefault();
        if (info) {
          currentPhrase = info.text;
          currentAnchorRect = info.rect;
          currentSelectionRange = info.range;
          currentPdfSelectionMeta = info.pdfMeta;
        }
        quickVocabTranslateFromSelection(cand);
        return;
      }
    }
    if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && (event.key === "n" || event.key === "N")) {
      const activePara = paraTargetEl || findParagraphTarget(document.activeElement);
      if (paraEnabled && activePara) {
        event.preventDefault();
        openPopupForParagraph(activePara);
        return;
      }
    }
    if (event.altKey && !event.shiftKey && !event.ctrlKey && !event.metaKey && (event.key === "n" || event.key === "N")) {
      event.preventDefault();
      toggleMiniDock();
    }
  };

  const onKeyUp = (event) => {
    if (!isExtensionActiveOnPage()) return;
    if (event.key === "Escape") {
      hideAll();
      return;
    }
    if (typeof event.composedPath === "function" && event.composedPath().includes(host)) return;
    if (event.shiftKey || (typeof event.key === "string" && event.key.startsWith("Arrow"))) {
      setTimeout(handleSelectionChange, 10);
    }
  };

  const onMouseDown = (event) => {
    if (typeof event.composedPath === "function" && event.composedPath().includes(host)) return;
    if (!popupEl.hidden) {
      hideAll();
    } else if (!triggerBtn.hidden) {
      triggerBtn.hidden = true;
      pillFeedback.hidden = true;
    }
  };

  const onScroll = () => {
    if (!isExtensionActiveOnPage()) return;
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
    schedulePositionParaBtn();
  };

  const onResize = () => {
    if (!triggerBtn.hidden && currentAnchorRect) {
      positionTrigger(currentAnchorRect);
    }
    if (!popupEl.hidden && currentAnchorRect) {
      positionFloatingBox(popupEl, currentAnchorRect, 250, 8);
    }
    if (stickyElements.size > 0) {
      renderPinnedStickers();
    }
    schedulePositionParaBtn();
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

  const onFigureNoteEvent = async (event) => {
    const { phrase, pdfPage, rect, targetEl } = event.detail || {};
    if (!phrase) return;
    currentPhrase = String(phrase).trim();
    currentAnchorRect =
      rect || { left: window.innerWidth / 2 - 176, top: 120, bottom: 140, right: window.innerWidth / 2 };
    currentSelectionRange = null;
    const pageNum = Number(pdfPage) || resolvePdfPageFromNode(targetEl) || null;
    currentPdfSelectionMeta = pageNum ? { pageNumber: pageNum, rects: null } : null;
    pendingParagraphEl = targetEl || null;
    await openPopupFromSelection("meaning");
  };

  document.addEventListener("mouseover", onMouseOver);
  document.addEventListener("mouseout", onMouseOut);
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("click", onClickDoc);
  document.addEventListener("mouseup", onMouseUp);
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("mousedown", onMouseDown);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  window.addEventListener("phrase-notes:refresh-highlights", onRefreshHighlights);
  window.addEventListener("phrase-notes:open-edit-popup", onEditNoteEvent);
  window.addEventListener("phrase-notes:open-figure-note", onFigureNoteEvent);

  const onRuntimeMessage = (message, _sender, sendResponse) => {
    if (
      !isExtensionActiveOnPage() &&
      (message?.type === "toggle-mini-dock" ||
        message?.type === "open-popup-for-selection" ||
        message?.type === "quick-vocab-translate")
    ) {
      sendResponse({ ok: false, disabled: true });
      return true;
    }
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
          left: Math.max(16, (window.innerWidth - 380) / 2),
          top: 90,
          bottom: 110,
          right: Math.max(16, (window.innerWidth + 380) / 2)
        };
      }
      openPopupFromSelection("meaning");
      sendResponse({ ok: true });
      return true;
    }
    if (message?.type === "quick-vocab-translate") {
      const info = getSelectionInfo();
      if (info) {
        currentPhrase = info.text;
        currentAnchorRect = info.rect;
        currentSelectionRange = info.range;
        currentPdfSelectionMeta = info.pdfMeta;
      } else if (message.phrase) {
        currentPhrase = message.phrase.trim();
        currentAnchorRect = {
          left: Math.max(16, (window.innerWidth - 380) / 2),
          top: 90,
          bottom: 110,
          right: Math.max(16, (window.innerWidth + 380) / 2)
        };
      }
      quickVocabTranslateFromSelection(currentPhrase);
      sendResponse({ ok: true });
      return true;
    }
  };

  if (isContextValid() && api.runtime?.onMessage) {
    api.runtime.onMessage.addListener(onRuntimeMessage);
  }

  paraBtn.addEventListener("mouseenter", () => {
    clearTimeout(paraHideTimer);
  });

  paraBtn.addEventListener("mouseleave", () => {
    scheduleHideParaBtn();
  });

  paraBtn.addEventListener("focus", () => {
    clearTimeout(paraHideTimer);
  });

  paraBtn.addEventListener("blur", () => {
    scheduleHideParaBtn();
  });

  paraBtn.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  paraBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openPopupForParagraph(paraTargetEl);
  });

  hoverCard.addEventListener("mouseenter", () => {
    clearTimeout(hoverHideTimer);
  });

  hoverCard.addEventListener("mouseleave", () => {
    scheduleHideHoverCard();
  });

  if (stickyParkBtn) {
    stickyParkBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setPageStickersDocked(true);
    });
  }

  if (stickyDockRestoreBtn) {
    stickyDockRestoreBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setPageStickersDocked(false);
    });
  }

  if (hoverPinBtn) {
    hoverPinBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!hoveredKey) return;
      togglePinSticker(hoveredKey, currentAnchorRect);
    });
  }

  if (popupPinBtn) {
    popupPinBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!existingKey || !notesCache[existingKey]) return;
      const rect = popupEl.getBoundingClientRect();
      togglePinSticker(existingKey, rect);
      if (isNotePinned(existingKey)) {
        hideAll();
      }
    });
  }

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
    openPopupFromSelection("meaning", { mode: "auto" });
  });

  if (pillVocabBtn) {
    pillVocabBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (existingKey && existingNote?.isVocab && existingNote?.meaning) {
        openPopupForNote(existingKey, existingNote, currentAnchorRect, "meaning", { mode: "recall" });
        return;
      }
      quickVocabTranslateFromSelection();
    });
  }

  if (pillSpeakBtn) {
    pillSpeakBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const langHint = existingNote?.sourceLang || detectTextLanguage(currentPhrase);
      speakText(currentPhrase, langHint);
    });
  }

  if (pillVocabExample) {
    pillVocabExample.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openPopupFromSelection("meaning", { mode: "edit", presetVocab: true });
    });
  }

  if (pillResearchMoreBtn) {
    pillResearchMoreBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      pillResearchExpanded = true;
      applyContextAwareResearchUI(Boolean(currentPhrase && isVocabCandidate(currentPhrase)));
      if (currentAnchorRect) positionTrigger(currentAnchorRect);
    });
  }

  if (popupExampleSuggestBtn) {
    popupExampleSuggestBtn.addEventListener("click", () => {
      const sug = popupExampleSuggestBtn.dataset.suggestText || "";
      if (!sug || !exampleInput) return;
      exampleInput.value = sug;
      setExampleDrawerOpen(true);
      autoResizeExampleInput();
      updatePopupExampleSuggestBtn();
      exampleInput.focus();
    });
  }

  if (speakPhraseBtn) {
    speakPhraseBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const langHint = existingNote?.sourceLang || detectTextLanguage(currentPhrase);
      speakText(currentPhrase, langHint);
    });
  }

  if (popupVocabCheckbox) {
    popupVocabCheckbox.addEventListener("change", () => {
      vocabModeChecked = Boolean(popupVocabCheckbox.checked);
    });
  }

  if (popupAutoTranslateBtn) {
    popupAutoTranslateBtn.addEventListener("click", async () => {
      if (!currentPhrase) return;
      let tr = null;
      if (
        prefetchedTranslation &&
        prefetchedTranslation.phrase === currentPhrase &&
        prefetchedTranslation.ok &&
        prefetchedTranslation.translation
      ) {
        tr = prefetchedTranslation;
      } else {
        const origLabel = popupAutoTranslateBtn.textContent;
        popupAutoTranslateBtn.disabled = true;
        popupAutoTranslateBtn.textContent = T("cs.vocab_loading");
        tr = await requestTranslation(currentPhrase);
        popupAutoTranslateBtn.disabled = false;
        popupAutoTranslateBtn.textContent = origLabel;
      }
      if (!tr || !tr.ok || !tr.translation) {
        statusEl.classList.add("info");
        statusEl.textContent = T("cs.vocab_failed");
        return;
      }
      const isShortVocab = isVocabCandidate(currentPhrase);
      meaningInput.value = tr.translation;
      autoResizeMeaningInput();
      if (isShortVocab) {
        setSelectedCategory("Kelime / İfade");
        if (popupVocabCheckbox) {
          popupVocabCheckbox.checked = true;
          vocabModeChecked = true;
        }
      }
      pendingTranslationMeta = isShortVocab
        ? {
            sourceLang: tr.detectedLang || detectTextLanguage(currentPhrase),
            targetLang: tr.targetLang || resolveTranslationTarget(currentPhrase),
            alternatives: Array.isArray(tr.alternatives) ? tr.alternatives.slice(0, 3) : [],
            pos: tr.pos || "",
            example: tr.example || "",
            primaryTranslation: tr.translation
          }
        : null;
      if (isShortVocab && exampleInput && !exampleInput.value.trim()) {
        const autoEx = tr.example || currentContextSentence || "";
        if (autoEx) {
          exampleInput.value = autoEx;
          setExampleDrawerOpen(true);
          autoResizeExampleInput();
        }
      }
      updatePopupExampleSuggestBtn();
      renderPopupAlternatives(
        pendingTranslationMeta?.alternatives || [],
        pendingTranslationMeta?.pos || "",
        meaningInput.value
      );
      meaningInput.focus();
    });
  }

  if (recallEditBtn) {
    recallEditBtn.addEventListener("click", () => {
      setPopupViewMode("edit");
      autoResizeMeaningInput();
      positionFloatingBox(popupEl, currentAnchorRect, 250, 8);
      meaningInput.focus();
    });
  }

  pillLinkBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    openPopupFromSelection("link");
  });

  popupEl.addEventListener("mousedown", (event) => {
    event.stopPropagation();
    const t = event.target;
    if (!isElementNode(t) || typeof t.closest !== "function" || !t.closest("button, input, textarea, select, a, label")) {
      popupEl.focus?.();
    }
  });

  const stopHostKeyEvent = (event) => {
    event.stopPropagation();
  };

  shadow.addEventListener("keydown", (event) => {
    if (!popupEl.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        hideAll();
        return;
      }
      handlePopupShortcut(event);
    } else if (
      isExtensionActiveOnPage() &&
      event.altKey &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === "s" || event.key === "S")
    ) {
      if (toggleAllStickersDocked()) {
        event.preventDefault();
      }
    } else if (
      isExtensionActiveOnPage() &&
      event.altKey &&
      !event.shiftKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.key === "n" || event.key === "N")
    ) {
      event.preventDefault();
      toggleMiniDock();
    }
    event.stopPropagation();
  });
  shadow.addEventListener("keypress", stopHostKeyEvent);
  shadow.addEventListener("keyup", stopHostKeyEvent);
  host.addEventListener("keydown", stopHostKeyEvent);
  host.addEventListener("keypress", stopHostKeyEvent);
  host.addEventListener("keyup", stopHostKeyEvent);

  popupEl.addEventListener("keydown", (event) => {
    handlePopupShortcut(event);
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
    handlePopupShortcut(event);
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

      const detectedPdfPage =
        existingNote?.pdfPage ||
        currentPdfSelectionMeta?.pageNumber ||
        resolvePdfPageFromNode(popupParagraphEl || paraTargetEl) ||
        null;
      const isVocabSave = Boolean(popupVocabCheckbox ? popupVocabCheckbox.checked : existingNote?.isVocab);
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
        isVocab: isVocabSave,
        sourceLang: pendingTranslationMeta?.sourceLang || existingNote?.sourceLang || (isVocabSave ? detectTextLanguage(existingNote?.phrase ?? currentPhrase) : undefined),
        targetLang: pendingTranslationMeta?.targetLang || existingNote?.targetLang || (isVocabSave ? resolveTranslationTarget(existingNote?.phrase ?? currentPhrase) : undefined),
        alternatives: pendingTranslationMeta?.alternatives || existingNote?.alternatives || undefined,
        ...(pendingTranslationMeta?.pos || existingNote?.pos
          ? { pos: pendingTranslationMeta?.pos || existingNote?.pos }
          : {}),
        ...(existingNote?.title ? { title: existingNote.title } : {}),
        pdfPage: detectedPdfPage,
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
      if (vocabBadge) vocabBadge.hidden = !isVocabSave;

      const updatedExisting = updateMarksForKey(key, selectedColor, isVocabSave);
      let paintedDirectly = false;
      if (!updatedExisting && currentSelectionRange) {
        paintedDirectly = paintRangeDirectly(currentSelectionRange, key, selectedColor, false, isVocabSave);
      }
      if (!paintedDirectly && !updatedExisting) {
        applyDOMHighlights();
      } else {
        updateMiniDockUI();
        updateParaBtnState();
      }

      if (isDashboardPage) {
        window.dispatchEvent(new CustomEvent("phrase-notes:render-pdf-highlights"));
      }
      if (isNotePinned(key)) {
        renderPinnedStickers();
      }

      window.getSelection()?.removeAllRanges?.();
      currentSelectionRange = null;
      currentPdfSelectionMeta = null;
      statusEl.textContent = noteData.meaning || noteData.links.length ? T("popup.saved") : T("popup.only_highlight");
      if (pinAfterPopupSave) {
        pinAfterPopupSave = false;
        pinNoteAsSticker(key, popupEl.getBoundingClientRect());
        hideAll();
      }
    } catch {
      pinAfterPopupSave = false;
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

  const onStorageChanged = (changes, area) => {
    if (area === "local" && isContextValid()) {
      if (changes.pnTheme && typeof changes.pnTheme.newValue === "string") {
        applyTheme(changes.pnTheme.newValue);
      }
      if (changes.pnParaBtn) {
        paraEnabled = changes.pnParaBtn.newValue !== false;
        if (!paraEnabled) {
          hideParaBtn(false);
        }
      }
      if (changes.pnCrossPageHighlight) {
        crossPageEnabled = changes.pnCrossPageHighlight.newValue !== false;
      }
      if (changes.pnEnabled) {
        extensionEnabled = changes.pnEnabled.newValue !== false;
      }
      if (changes.pnDisabledSites) {
        const arr = changes.pnDisabledSites.newValue;
        disabledSitesSet = new Set(
          Array.isArray(arr) ? arr.map(normalizeHostname).filter(Boolean) : []
        );
      }
      if (!isExtensionActiveOnPage()) {
        deactivateExtensionOnPage();
        return;
      }
      if (changes.pnAutoTranslatePreview) {
        autoTranslatePreviewEnabled = changes.pnAutoTranslatePreview.newValue !== false;
        if (!autoTranslatePreviewEnabled) {
          clearTimeout(autoTranslateTimer);
          autoTranslateSeq += 1;
          prefetchedTranslation = null;
          syncPillActiveState();
        }
      }
      if (changes.pnTargetLang && typeof changes.pnTargetLang.newValue === "string") {
        if (["tr", "en", "de", "fr", "es"].includes(changes.pnTargetLang.newValue)) {
          targetLang = changes.pnTargetLang.newValue;
          syncPillActiveState();
        }
      }
      if (changes.pnSearchEngines) {
        searchEnginesList = sanitizeSearchEnginesList(changes.pnSearchEngines.newValue);
        renderQuickResearchButtons();
      }
      if (changes.pnCategories) {
        categoriesList = sanitizeCategoriesList(changes.pnCategories.newValue);
        renderCategoryChips();
      }
      if (changes.pnPinnedStickers) {
        const val = changes.pnPinnedStickers.newValue;
        pinnedStickersAll = val && typeof val === "object" && !Array.isArray(val) ? val : {};
        renderPinnedStickers();
      }
      if (changes.pnStickersDocked) {
        const val = changes.pnStickersDocked.newValue;
        stickersDockedAll = val && typeof val === "object" && !Array.isArray(val) ? val : {};
        renderPinnedStickers();
      }
      refreshNotesCache().then(applyDOMHighlights);
    }
  };

  if (isContextValid() && api.storage?.onChanged) {
    api.storage.onChanged.addListener(onStorageChanged);
  }

  function scheduleHighlightRefresh(delay = 280) {
    clearTimeout(highlightMutationTimer);
    highlightMutationTimer = setTimeout(() => {
      if (!isContextValid()) return;
      applyDOMHighlights();
    }, delay);
  }

  let highlightObserver = null;
  if (typeof MutationObserver === "function" && document.body && typeof document.body.nodeType === "number") {
    highlightObserver = new MutationObserver((mutations) => {
      if (isApplyingHighlights || !isExtensionActiveOnPage()) return;
      if (location.href !== lastObservedUrl) {
        lastObservedUrl = location.href;
        renderPinnedStickers();
        scheduleHighlightRefresh(160);
        return;
      }
      let hasNewContent = false;
      for (const m of mutations) {
        if (!m.addedNodes || !m.addedNodes.length) continue;
        for (const node of m.addedNodes) {
          if (node === host || (typeof host.contains === "function" && host.contains(node))) continue;
          if (isElementNode(node)) {
            if (node.classList?.contains("pn-highlight")) continue;
            if (node.tagName === "SCRIPT" || node.tagName === "STYLE") continue;
            hasNewContent = true;
            break;
          } else if (node.nodeType === TEXT_NODE && node.nodeValue && node.nodeValue.trim().length >= 2) {
            hasNewContent = true;
            break;
          }
        }
        if (hasNewContent) break;
      }
      if (hasNewContent) {
        scheduleHighlightRefresh(280);
      }
    });
    try {
      highlightObserver.observe(document.body, { childList: true, subtree: true });
    } catch {
      highlightObserver = null;
    }
  }

  const onPopState = () => {
    lastObservedUrl = location.href;
    if (!isExtensionActiveOnPage()) {
      deactivateExtensionOnPage();
      return;
    }
    renderPinnedStickers();
    scheduleHighlightRefresh(120);
  };
  window.addEventListener("popstate", onPopState);

  window.__phraseNotesCleanup = () => {
    clearTimeout(hoverHideTimer);
    clearTimeout(pillFeedbackTimer);
    clearTimeout(paraHideTimer);
    clearTimeout(highlightMutationTimer);
    clearTimeout(autoTranslateTimer);
    autoTranslateSeq += 1;
    prefetchedTranslation = null;
    if (highlightObserver) {
      highlightObserver.disconnect();
      highlightObserver = null;
    }
    if (paraRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(paraRaf);
      paraRaf = 0;
    }
    if (typeof offLanguageChange === "function") {
      offLanguageChange();
    }
    document.removeEventListener("mouseover", onMouseOver);
    document.removeEventListener("mouseout", onMouseOut);
    document.removeEventListener("focusin", onFocusIn);
    document.removeEventListener("click", onClickDoc);
    document.removeEventListener("mouseup", onMouseUp);
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);
    document.removeEventListener("mousedown", onMouseDown);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("popstate", onPopState);
    window.removeEventListener("mousemove", onWindowDragMove);
    window.removeEventListener("mouseup", onWindowDragEnd);
    window.removeEventListener("phrase-notes:refresh-highlights", onRefreshHighlights);
    window.removeEventListener("phrase-notes:open-edit-popup", onEditNoteEvent);
    window.removeEventListener("phrase-notes:open-figure-note", onFigureNoteEvent);
    try {
      api.runtime?.onMessage?.removeListener?.(onRuntimeMessage);
      api.storage?.onChanged?.removeListener?.(onStorageChanged);
    } catch {
      // Geçersiz bağlam hatalarını yoksay
    }
    host.remove();
    pageStyle.remove();
  };

  window.__phraseNotes = {
    host,
    shadow,
    paraBtn,
    paraHighlightBox,
    paraBadge,
    popupEl,
    popupTopBar,
    phraseDisplay,
    phraseMeta,
    copyPhraseBtn,
    phraseToggleBtn,
    toggleLinksSectionBtn,
    linksDrawer,
    quickResearchRow,
    pillResearchGroup,
    hoverResearchGroup,
    categoryChipBtns,
    getCategoryChipBtns: () => categoryChipBtns,
    sanitizeCategoriesList,
    getCategories: () => categoriesList,
    renderCategoryChips,
    colorSwatches,
    meaningInput,
    exampleInput,
    form,
    extractParagraphText,
    isEligibleParagraph,
    findParagraphTarget,
    showParaBtnForElement,
    openPopupForParagraph,
    openPopupForNote,
    updateParaBtnState,
    hideParaBtn,
    resolvePdfPageFromNode,
    setSelectedColor,
    setSelectedCategory,
    setLinksDrawerOpen,
    updatePhrasePreviewUI,
    sanitizeSearchEngineItem,
    sanitizeSearchEnginesList,
    buildSmartSearchQuery,
    buildSearchEngineUrl,
    buildQuickResearchLink,
    hoverCard,
    hoverVocabOnly,
    hoverOrigin,
    hoverMeaning,
    hoverPinBtn,
    popupPinBtn,
    cornerDockStack,
    stickyLayer,
    stickyParkBtn,
    stickyDockTray,
    stickyDockRestoreBtn,
    stickyDockList,
    pinNoteAsSticker,
    unpinSticker,
    togglePinSticker,
    toggleAllStickersDocked,
    isPageStickersDocked,
    handlePopupShortcut,
    isNotePinned,
    renderPinnedStickers,
    formatStickyFallbackTitle,
    autoResizeStickyTextarea,
    getStickyElements: () => stickyElements,
    recallView,
    recallMeaning,
    recallEditBtn,
    recallBadge,
    vocabBadge,
    speakPhraseBtn,
    popupOriginBanner,
    popupAutoTranslateBtn,
    popupVocabCheckbox,
    pillNoteBtn,
    pillNoteLabel,
    pillVocabPanel,
    pillVocabBtn,
    pillVocabLang,
    pillVocabLabel,
    pillVocabMeta,
    pillVocabAction,
    pillSpeakBtn,
    pillVocabExample,
    pillResearchMoreBtn,
    popupAltsRow,
    popupExampleWrap,
    toggleExampleSectionBtn,
    popupExampleSuggestBtn,
    recallPos,
    extractSelectionContextSentence,
    applyContextAwareResearchUI,
    getSearchEngines: () => searchEnginesList,
    getParaEnabled: () => paraEnabled,
    getCrossPageEnabled: () => crossPageEnabled,
    getAutoTranslatePreviewEnabled: () => autoTranslatePreviewEnabled,
    getTargetLang: () => targetLang,
    normalizeHostname,
    isExtensionActiveOnPage,
    deactivateExtensionOnPage,
    normalizeSourceUrl,
    normalizeSearchText,
    dockSearch,
    dockList,
    toggleMiniDock,
    isCrossPageNote,
    isEligibleCrossPageNote,
    getPageNotesEntries,
    detectTextLanguage,
    isVocabCandidate,
    resolveTranslationTarget,
    fetchAutoTranslatePreview,
    quickVocabTranslateFromSelection,
    buildPhraseRegex,
    applyDOMHighlights,
    findExistingNoteInCache,
    setPopupViewMode,
    showHoverCard
  };

  refreshNotesCache().then(applyDOMHighlights);
})();

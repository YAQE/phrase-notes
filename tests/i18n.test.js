const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT, makeChrome, loadScript, readSrc, settle } = require("./helpers/env");

const i18n = require("../i18n.js");
const { translations, t } = i18n;
const en = translations.en, tr = translations.tr;

test("i18n: varsayılan dil en, desteklenenler en+tr", () => {
  assert.equal(i18n.defaultLanguage, "en");
  assert.equal(JSON.stringify(i18n.supportedLanguages), '["en","tr"]');
  assert.equal(i18n.getLanguage(), "en");
});

test("i18n: EN ve TR anahtar kümeleri eşit", () => {
  const e = Object.keys(en), r = Object.keys(tr);
  const missingTr = e.filter((k) => !(k in tr));
  const missingEn = r.filter((k) => !(k in en));
  assert.equal(missingTr.length, 0, "TR'de eksik: " + missingTr.join(", "));
  assert.equal(missingEn.length, 0, "EN'de eksik: " + missingEn.join(", "));
});

test("i18n: boş değer yok; {param} yer tutucuları iki dilde aynı", () => {
  const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
  for (const k of Object.keys(en)) {
    assert.ok(typeof en[k] === "string" && en[k].trim(), "EN boş: " + k);
    if (k in tr) {
      assert.ok(typeof tr[k] === "string" && tr[k].trim(), "TR boş: " + k);
      assert.equal(ph(tr[k]), ph(en[k]), "yer tutucu farkı: " + k);
    }
  }
});

test("i18n: sözlük değerlerinde bozuk karakter (mojibake) yok", () => {
  for (const lang of ["en", "tr"]) for (const [k, v] of Object.entries(translations[lang])) assert.ok(!/[ÃÂâ][\u0080-\u00BF€™œ]|Ã|â€/.test(v), `${lang}.${k} bozuk kodlama: ${v}`);
});

test("i18n: t() parametre, eksik anahtar ve dil geri düşüşü", () => {
  assert.equal(t("__yok__"), "__yok__");
  assert.equal(t(null), "");
  const k = Object.keys(en).find((x) => /\{\w+\}/.test(en[x]));
  if (k) {
    const name = en[k].match(/\{(\w+)\}/)[1];
    assert.ok(t(k, { [name]: "42" }).includes("42"));
    assert.ok(t(k).includes("{" + name + "}"), "param verilmezse yer tutucu kalmalı");
  }
});

test("i18n: dil değişimi (setLanguage) metni değiştirir, geçersiz dil en'e düşer", () => {
  const fresh = loadScript("i18n.js", { chrome: makeChrome() }).i18n;
  const key = Object.keys(tr).find((k) => tr[k] !== en[k]);
  assert.ok(key, "TR ve EN tamamen aynı?");
  fresh.setLanguage("tr", false);
  assert.equal(fresh.t(key), tr[key]);
  fresh.setLanguage("xx", false);
  assert.equal(fresh.getLanguage(), "en");
  assert.equal(fresh.t(key), en[key]);
});

test("i18n: pnLang storage'dan okunur ve onChanged ile canlı güncellenir", async () => {
  const chrome = makeChrome({ pnLang: "tr" });
  const m = loadScript("i18n.js", { chrome }).i18n;
  await settle(5);
  assert.equal(m.getLanguage(), "tr");
  for (const l of chrome.storage.onChanged.listeners) l({ pnLang: { newValue: "en" } }, "local");
  assert.equal(m.getLanguage(), "en");
  let got;
  m.onLanguageChanged((l) => (got = l));
  for (const l of chrome.storage.onChanged.listeners) l({ pnLang: { newValue: "tr" } }, "local");
  assert.equal(got, "tr");
  m.setLanguage("tr");
  await settle(2);
  assert.equal(chrome.__data.pnLang, "tr");
});

test("i18n: bozuk/eski pnLang değeri en'e düşer", async () => {
  for (const bad of [123, "", "de", null]) {
    const m = loadScript("i18n.js", { chrome: makeChrome({ pnLang: bad }) }).i18n;
    await settle(3);
    assert.equal(m.getLanguage(), "en", String(bad));
  }
});

test("i18n: manifest content script sırası [i18n.js, content.js]; notes.html i18n.js'i notes.js'ten önce yükler", () => {
  const manifest = JSON.parse(readSrc("manifest.json"));
  const js = manifest.content_scripts[0].js;
  assert.ok(js.includes("i18n.js"), "manifest'te i18n.js yok");
  assert.ok(js.indexOf("i18n.js") < js.indexOf("content.js"));
  const html = readSrc("notes.html");
  const i = html.search(/src="i18n\.js"/), n = html.search(/src="notes\.js"/);
  assert.ok(i >= 0 && i < n, "notes.html'de i18n.js, notes.js'ten önce olmalı");
});

test("i18n: background.js'in yeniden enjekte ettiği dosya listesi i18n.js içerir (varsa)", () => {
  const bg = readSrc("background.js");
  if (/files:\s*\[[^\]]*content\.js/.test(bg)) assert.match(bg, /files:\s*\[\s*"i18n\.js"\s*,\s*"content\.js"/);
});

// ---- Kaynak kod taraması ----
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((l) => !/^\s*\/\//.test(l)).map((l) => l.replace(/\s\/\/ .*$/, "")).join("\n");
}
// Dil bağımsız veri anahtarları (şema uyumluluğu) ve eski profil adları bilerek Türkçe kalır.
const ALLOWED_TR_DATA = /data-cat="|"(Soru \/ Araştır|Önemli Tanım|Kelime \/ İfade)"|^\s*name: "(Sarı|Yeşil|Mavi|Pembe)"|academic: \[|course: \[|note\.category === /;
const TR_CHARS = /[çğıöşüÇĞİÖŞÜ]/;

test("i18n: kodda kullanılan t('anahtar') sabitleri sözlükte var", () => {
  const missing = [];
  for (const f of ["content.js", "notes.js", "popup.js"]) {
    const src = readSrc(f);
    for (const m of src.matchAll(/\bt\(\s*["'`]([\w.]+)["'`]/g)) if (!(m[1] in en)) missing.push(`${f}: ${m[1]}`);
  }
  for (const h of ["notes.html", "popup.html"]) {
    const html = readSrc(h);
    for (const m of html.matchAll(/data-i18n(?:-[\w-]+)?="([\w.]+)"/g)) if (!(m[1] in en)) missing.push(`${h}: ${m[1]}`);
  }
  assert.equal(missing.length, 0, "sözlükte yok: " + [...new Set(missing)].join(", "));
});

test("i18n: sabit Türkçe metin kalıntısı yok (content.js, notes.js, background.js, popup.js)", () => {
  for (const f of ["content.js", "notes.js", "background.js", "popup.js"]) {
    const lines = stripComments(readSrc(f)).replace(/^\s*tr:\s*\{[\s\S]*?^\s*\},?\s*$/m, "").split("\n");
    const hits = [];
    lines.forEach((l, i) => { if (TR_CHARS.test(l) && /["'`]/.test(l) && !ALLOWED_TR_DATA.test(l)) hits.push(l.trim().slice(0, 100)); });
    assert.equal(hits.length, 0, `${f}: ${hits.length} satırda sabit Türkçe karakter, ör: ${hits.slice(0, 3).join(" | ")}`);
  }
});

test("i18n: notes.html ve popup.html görünen metinlerde sabit Türkçe yok", () => {
  for (const h of ["notes.html", "popup.html"]) {
    const html = readSrc(h).replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<option value="tr">[^<]*<\/option>/, "");
    const texts = [...html.matchAll(/>([^<>]+)</g)].map((m) => m[1].trim()).filter(Boolean);
    const attrs = [...html.matchAll(/\b(?:title|placeholder|aria-label|alt)="([^"]*)"/g)].map((m) => m[1]);
    const hits = [...texts, ...attrs].filter((s) => TR_CHARS.test(s));
    assert.equal(hits.length, 0, h + " sabit Türkçe: " + hits.slice(0, 5).join(" | "));
  }
});

test("i18n: manifest açıklaması/ismi İngilizce (Türkçe karakter yok)", () => {
  const m = JSON.parse(readSrc("manifest.json"));
  assert.ok(!TR_CHARS.test(m.name + m.description + (m.action.default_title || "")));
});

test("i18n: i18n.js CSP uyumlu (eval yok) ve kaynakta dil seçici anahtarı var", () => {
  assert.ok(!/\beval\(|new Function/.test(readSrc("i18n.js")));
  assert.ok("common.language" in en);
});

test("i18n: paragraf butonu ve yeni UI anahtarları EN ve TR sözlüklerinde mevcut", () => {
  const keys = [
    "cs.para_add", "cs.para_edit", "cs.para_badge",
    "cs.page_n", "cs.workspace", "cs.color_aria",
    "cs.chip_idea", "cs.phrase_expand", "cs.phrase_collapse",
    "cs.phrase_words", "cs.copy_phrase", "cs.copied_phrase",
    "cs.toggle_links_show", "cs.toggle_links_hide", "cs.drag_popup",
    "cs.q_wiki", "cs.q_translate", "cs.q_translate_open",
    "cs.q_translate_attach", "cs.q_open_site", "cs.q_attach_site",
    "nt.para_btn_label", "nt.a_para_btn",
    "nt.board_added_title", "nt.created_ok", "nt.create_fail",
    "nt.reader_mode_split", "nt.reader_mode_focus", "nt.reader_mode_notes",
    "nt.a_reader_modes", "nt.figures_show_all", "nt.figures_text_only",
    "nt.a_toggle_figures", "nt.toc_title", "nt.toc_headings",
    "nt.toc_pages", "nt.toc_figures", "nt.toc_empty",
    "nt.meta_pages", "nt.meta_words", "nt.meta_read_time",
    "nt.meta_headings", "nt.meta_figures", "nt.meta_notes",
    "nt.figure_add_note", "nt.figure_zoom", "nt.figure_zoom_hint",
    "nt.figure_label", "nt.show_page_visual", "nt.hide_page_visual",
    "nt.page_visual_caption", "nt.pdf_empty_split", "nt.doc_notes_title", "nt.doc_notes_empty",
    "nt.se_title", "nt.se_hint", "nt.se_icon_ph", "nt.se_label_ph",
    "nt.se_url_ph", "nt.se_add", "nt.se_reset", "nt.se_remove",
    "nt.se_invalid_url", "nt.se_saved",
    "cs.recall_badge", "cs.recall_from", "cs.recall_from_generic",
    "cs.recall_edit", "cs.recall_empty", "cs.recall_pill",
    "cs.recall_pill_title", "cs.recall_dock_tag", "cs.recall_open_source",
    "nt.cross_page_label", "nt.a_cross_page",
    "menu.save_vocab", "cs.pill_vocab", "cs.pill_vocab_title",
    "cs.vocab_loading", "cs.vocab_saved", "cs.vocab_failed",
    "cs.auto_translate", "cs.vocab_toggle", "cs.vocab_badge",
    "cs.vocab_alts", "cs.speak_title",
    "nt.target_lang_title", "nt.a_target_lang", "nt.cat_vocab",
    "nt.vocab_badge", "nt.speak_title", "nt.vocab_review_hint",
    "cs.q_tureng", "cs.q_tureng_open", "cs.q_tureng_attach",
    "cs.q_context", "cs.q_context_open", "cs.q_context_attach",
    "cs.pill_vocab_preview_title", "nt.auto_translate_label", "nt.a_auto_translate",
    "cs.pill_vocab_cta", "cs.pill_vocab_saved_cta",
    "cs.pill_more_research", "cs.pill_example_dict", "cs.pill_example_ctx",
    "cs.example_aria", "cs.example_placeholder",
    "cs.toggle_example_show", "cs.toggle_example_hide",
    "cs.use_page_context", "cs.use_dict_example", "cs.alt_pick_title",
    "cs.pos_noun", "cs.pos_verb", "cs.pos_adjective", "cs.pos_adverb",
    "cs.pos_pronoun", "cs.pos_preposition", "cs.pos_conjunction", "cs.pos_interjection",
    "cs.pin_sticky", "cs.unpin_sticky", "cs.sticky_pinned",
    "cs.sticky_drag", "cs.sticky_collapse", "cs.sticky_expand",
    "cs.sticky_jump", "cs.sticky_placeholder", "cs.sticky_saved",
    "cs.sticky_title_aria", "cs.sticky_title_hint", "cs.sticky_resize",
    "cs.sticky_park_all", "cs.sticky_restore_all", "cs.sticky_restore_one",
    "cs.shortcut_save", "cs.shortcut_delete", "cs.shortcut_pin",
    "pop.title", "pop.status_on", "pop.status_off",
    "pop.global_title", "pop.global_sub_on", "pop.global_sub_off", "pop.global_aria",
    "pop.site_title", "pop.site_sub_on", "pop.site_sub_off", "pop.site_sub_global_off", "pop.site_aria",
    "pop.non_web", "pop.stat_site", "pop.stat_total",
    "pop.open_dock", "pop.open_panel", "pop.footer_hint",
    "nt.profile_rename", "nt.profile_delete", "nt.profile_rename_ph", "nt.profile_save_name",
    "nt.profile_renamed", "nt.profile_deleted", "nt.profile_delete_confirm", "nt.profile_cannot_delete_default",
    "nt.cat_manage", "nt.cat_icon_ph", "nt.cat_name_ph", "nt.cat_add", "nt.cat_reset",
    "nt.cat_move_up", "nt.cat_move_down", "nt.cat_delete", "nt.cat_drag_hint",
    "nt.cat_saved", "nt.cat_deleted", "nt.cat_exists", "nt.cat_min_one",
    "nt.filters_clear_all",
  ];
  for (const k of keys) {
    assert.ok(k in en && en[k].trim(), "EN eksik/boş: " + k);
    assert.ok(k in tr && tr[k].trim(), "TR eksik/boş: " + k);
  }
});

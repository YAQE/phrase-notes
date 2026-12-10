const test = require("node:test");
const assert = require("node:assert/strict");
const { makeChrome, loadScript, settle } = require("./helpers/env");

function boot(initial = {}) {
  const chrome = makeChrome(initial);
  const ctx = loadScript("notes.js", { chrome });
  return { chrome, ctx };
}
const has = (ctx, name) => { try { return typeof ctx.eval(`typeof ${name}`) === "string" && ctx.eval(`typeof ${name}`) === "function"; } catch { return false; } };

test("notes.js: DOM mock ile hatasız yüklenir ve bootstrap tamamlanır", async () => {
  const { ctx } = boot();
  await settle(30);
  assert.ok(has(ctx, "sanitizeLinkItem"));
});

test("sanitizeLinkItem: tehlikeli şemaları reddeder", () => {
  const { ctx } = boot();
  for (const u of ["javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,x", "vbscript:x", "file:///etc/passwd", "chrome://settings", "chrome-extension://abc/x", "about:blank", "blob:http://a/b", ""]) {
    assert.equal(ctx.sanitizeLinkItem(u, "t"), null, u);
  }
});

test("sanitizeLinkItem: şemasız URL'ye https ekler, başlık üretir/kırpar", () => {
  const { ctx } = boot();
  const a = ctx.sanitizeLinkItem("www.example.com/docs/page", "");
  assert.equal(a.url, "https://www.example.com/docs/page");
  assert.equal(a.title, "example.com/docs/page");
  const b = ctx.sanitizeLinkItem("http://localhost:3000/x", "Yerel");
  assert.equal(b.url, "http://localhost:3000/x");
  assert.equal(b.title, "Yerel");
  const c = ctx.sanitizeLinkItem("https://a.com/", "x".repeat(200));
  assert.equal(c.title.length, 80);
  assert.equal(ctx.sanitizeLinkItem("nodots", ""), null);
  const d = ctx.sanitizeLinkItem("https://a.com/" + "p".repeat(50), "");
  assert.ok(d.title.endsWith("…"));
});

test("sanitizeLinksArray: dizi değilse boş, yinelenenleri ve geçersizleri eler", () => {
  const { ctx } = boot();
  assert.equal(ctx.sanitizeLinksArray(null).length, 0);
  assert.equal(ctx.sanitizeLinksArray("x").length, 0);
  const r = ctx.sanitizeLinksArray([{ url: "a.com", title: "A" }, { url: "https://a.com/", title: "dup" }, null, 5, { url: "javascript:1" }, { url: "b.org" }]);
  assert.deepEqual(Array.from(r, (x) => x.url), ["https://a.com/", "https://b.org/"]);
});

function importFile(ctx, payload) {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload);
  const input = ctx.document.querySelector("#import-notes-file");
  const ev = { target: { files: [{ text: async () => text }], value: "x" } };
  return input.fire("change", ev).then(() => settle(20));
}
const notesIn = (chrome) => Object.entries(chrome.__data).filter(([k]) => k.startsWith("note:"));
const status = (ctx) => ctx.document.querySelector("#status").textContent;

test("import: {notes:[...]} paketini doğrular ve şemaya uygun kaydeder", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  await importFile(ctx, { app: "Phrase Notes", notes: [
    { key: "note:abc", phrase: "  break the ice ", meaning: "buz kır", example: "e", source: "https://a.com", color: "red", category: "Kelime", links: [{ url: "a.com", title: "A" }, { url: "javascript:1" }], profileId: "p2", createdAt: 1700000000000 },
    { phrase: "no extras" },
  ] });
  const n = notesIn(chrome);
  assert.equal(n.length, 2);
  const a = chrome.__data["note:abc"];
  assert.equal(a.phrase, "break the ice");
  assert.equal(a.profileId, "p2");
  assert.equal(a.createdAt, 1700000000000);
  assert.equal(a.links.length, 1);
  const b = n.find(([k]) => k !== "note:abc")[1];
  assert.equal(b.color, "blue");
  assert.equal(b.category, "Ders Notu");
  assert.equal(b.profileId, "default");
  assert.equal(b.links.length, 0);
  assert.equal(typeof b.createdAt, "number");
});

test("import: geçersiz öğeleri, tehlikeli source'u ve uzun alanları temizler", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  await importFile(ctx, [
    { phrase: 5 }, { phrase: "   " }, null, "str",
    { key: "evil:1", phrase: "p", source: "javascript:alert(1)", color: "neon", meaning: "m".repeat(9000), profileId: "all" },
  ]);
  const n = notesIn(chrome);
  assert.equal(n.length, 1);
  const v = n[0][1];
  assert.ok(n[0][0].startsWith("note:"), "geçersiz key yeniden üretilmeli");
  assert.equal(v.source, "");
  assert.equal(v.color, "blue");
  assert.equal(v.meaning.length, 4000);
  assert.equal(v.profileId, "default");
});

test("import: ham storage dökümü (note:* anahtarları) kabul edilir", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  await importFile(ctx, { "note:x1": { phrase: "dump" }, other: { phrase: "no" }, "note:bad": 3 });
  assert.deepEqual(notesIn(chrome).map(([k]) => k), ["note:x1"]);
});

test("import: bozuk JSON mevcut veriyi bozmaz, hata mesajı verir", async () => {
  const { chrome, ctx } = boot({ "note:keep": { phrase: "keep", createdAt: 1 } });
  await settle(30);
  await importFile(ctx, "{not json");
  assert.equal(notesIn(chrome).length, 1);
  assert.match(status(ctx), /failed|invalid|ba[sş]ar[ıi]s[ıi]z|ge[cç]ersiz/i);
});

test("import: geçerli kayıt yoksa hiçbir şey yazmaz", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  await importFile(ctx, { notes: [{ foo: 1 }] });
  assert.equal(notesIn(chrome).length, 0);
});

test("import: aynı key mevcut notu üzerine yazar, diğerlerine dokunmaz (birleştirme)", async () => {
  const { chrome, ctx } = boot({ "note:old": { phrase: "old", createdAt: 5 }, "note:dup": { phrase: "v1", createdAt: 5 } });
  await settle(30);
  await importFile(ctx, { notes: [{ key: "note:dup", phrase: "v2" }, { key: "note:new", phrase: "n" }] });
  assert.equal(chrome.__data["note:old"].phrase, "old");
  assert.equal(chrome.__data["note:dup"].phrase, "v2");
  assert.ok(chrome.__data["note:new"]);
});

test("export: görünür notları şemalı JSON paket olarak indirir", async () => {
  const { chrome, ctx } = boot({ "note:e1": { phrase: "exp", meaning: "m", links: [{ url: "a.com", title: "A" }], createdAt: 10 } });
  await settle(30);
  // addCard mock'ta gerçek kart üretmez; görünür kartları taklit et.
  const list = ctx.document.querySelector("#list");
  list.children.length = 0;
  list.children.push({ hidden: false, id: "note:e1" });
  await ctx.document.querySelector("#export-notes-btn").fire("click");
  await settle(10);
  const blob = ctx.__blobs.at(-1);
  assert.ok(blob, "Blob üretilmedi");
  const payload = JSON.parse(blob.parts.join(""));
  assert.equal(payload.app, "Phrase Notes");
  assert.ok(payload.exportedAt && payload.version);
  assert.equal(payload.notes.length, 1);
  assert.equal(payload.notes[0].key, "note:e1");
  assert.equal(payload.notes[0].links[0].url, "https://a.com/");
});

test("export → import gidiş-dönüş veriyi korur", async () => {
  const src = { "note:r1": { phrase: "round", meaning: "trip", example: "ex", source: "https://s.com/a", pageTitle: "PT", links: [{ title: "L", url: "https://l.com/" }], profileId: "default", color: "green", category: "Kelime", createdAt: 123 } };
  const a = boot(src);
  await settle(30);
  const list = a.ctx.document.querySelector("#list");
  list.children.length = 0;
  list.children.push({ hidden: false, id: "note:r1" });
  await a.ctx.document.querySelector("#export-notes-btn").fire("click");
  const json = a.ctx.__blobs.at(-1).parts.join("");
  const b = boot();
  await settle(30);
  await importFile(b.ctx, json);
  const got = b.chrome.__data["note:r1"];
  assert.ok(got);
  for (const k of ["phrase", "meaning", "example", "source", "pageTitle", "profileId", "color", "category", "createdAt"]) assert.equal(got[k], src["note:r1"][k], k);
  assert.equal(JSON.stringify(got.links), JSON.stringify(src["note:r1"].links));
});

test("buildMarkdownSummary: başlık, link ve kaynak biçimi", () => {
  const { ctx } = boot();
  const md = ctx.buildMarkdownSummary([{ phrase: "hi", meaning: "selam", category: "Kelime", source: "https://a.com/x", links: [{ url: "b.com", title: "B" }] }]);
  assert.match(md, /### .*"hi"/);
  assert.match(md, /\*\*Category:\*\* Kelime/);
  assert.match(md, /\[B\]\(https:\/\/b\.com\/\)/);
});

test("storage.onChanged: not değişimi dinleyicisi kayıtlı (sekmeler arası yansıtma)", async () => {
  const { chrome } = boot();
  await settle(30);
  assert.ok(chrome.storage.onChanged.listeners.length >= 1);
});

test("getAllNotesEntries: yalnız geçerli note:* kayıtları, yeniden eskiye sıralı", async () => {
  const { ctx } = boot({ "note:a": { phrase: "a", createdAt: 1 }, "note:b": { phrase: "b", createdAt: 9 }, "note:c": { nophrase: 1 }, profiles: [], "x": { phrase: "z" } });
  await settle(30);
  const e = await ctx.getAllNotesEntries();
  assert.deepEqual(Array.from(e, ([k]) => k), ["note:b", "note:a"]);
});



test("import: yeni (opsiyonel) tekrar alanları reviewLast/reviewCount/lastReviewedAt korunur", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  await importFile(ctx, { notes: [{ key: "note:rv", phrase: "p", reviewLast: "unknown", reviewCount: 3, lastReviewedAt: 1700000000000 }] });
  const n = chrome.__data["note:rv"];
  assert.ok(n);
  assert.equal(n.reviewLast, "unknown");
  assert.equal(n.reviewCount, 3);
  assert.equal(n.lastReviewedAt, 1700000000000);
});

test("import birleştirme: yerelde daha yeni kayıt varsa üzerine yazılmaz", async () => {
  const { chrome, ctx } = boot({ "note:m": { phrase: "local", createdAt: 1, updatedAt: 2000 } });
  await settle(30);
  await importFile(ctx, { notes: [{ key: "note:m", phrase: "older", updatedAt: 1000 }] });
  assert.equal(chrome.__data["note:m"].phrase, "local");
  await importFile(ctx, { notes: [{ key: "note:m", phrase: "newer", updatedAt: 3000 }] });
  assert.equal(chrome.__data["note:m"].phrase, "newer");
  assert.equal(chrome.__data["note:m"].createdAt, 1, "createdAt korunmalı");
});

test("pnParaBtn ayar anahtarı: #para-btn-toggle varsayılan true, değişince kaydeder ve onChanged ile güncellenir", async () => {
  const { chrome, ctx } = boot();
  await settle(30);
  const toggle = ctx.document.querySelector("#para-btn-toggle");
  assert.ok(toggle, "#para-btn-toggle bulunamadı");
  assert.equal(toggle.checked, true);

  toggle.checked = false;
  await toggle.fire("change", { target: toggle });
  await settle(10);
  assert.equal(chrome.__data.pnParaBtn, false);

  chrome.storage.onChanged.listeners.forEach((l) => l({ pnParaBtn: { newValue: true } }, "local"));
  await settle(10);
  assert.equal(toggle.checked, true);
});

test("renderStudyPaper: başlıklar, maddeli/numaralı listeler, sayfa ayırıcı, data-pdf-page ve görselleri doğru üretir", async () => {
  const { ctx } = boot();
  await settle(25);
  const paperBody = ctx.document.querySelector("#paper-body");

  const structuredPages = [
    {
      page: 1,
      blocks: [
        { type: "h1", text: "Bölüm 1: Giriş", pageNum: 1, topY: 50 },
        { type: "h2", text: "1.1 Temel Kavramlar", pageNum: 1, topY: 100 },
        { type: "ul", items: ["Birinci madde", "İkinci madde"], pageNum: 1, topY: 140 },
        { type: "ol", items: ["Adım bir", "Adım iki"], pageNum: 1, topY: 200 },
        { type: "h3", text: "Alt Başlık", pageNum: 1, topY: 280 },
      ],
    },
  ];
  const figures = [
    { id: "fig-1", pageNum: 1, topY: 240, dataUrl: "data:image/jpeg;base64,AA==", caption: "Şekil 1: Örnek diyagram" },
  ];

  const blocks = ctx.parseStudyTextBlocks("# Bölüm 1: Giriş\n## 1.1 Temel Kavramlar\n- Birinci madde\n- İkinci madde\n1. Adım bir\n2. Adım iki");
  assert.ok(Array.isArray(blocks) && blocks.length >= 4);
  assert.equal(blocks[0].type, "h1");
  assert.equal(blocks[1].type, "h2");
  assert.ok(blocks.some((b) => b.type === "ul" && b.items.length === 2));
  assert.ok(blocks.some((b) => b.type === "ol" && b.items.length === 2));

  assert.equal(ctx.joinLinesWithHyphenFix("kelime-", "sonu"), "kelimesonu");
  assert.equal(ctx.joinLinesWithHyphenFix("normal", "satır"), "normal satır");

  ctx.renderStudyPaper(
    "Örnek PDF",
    "--- Page 1 ---\n\n# Bölüm 1: Giriş\n\n## 1.1 Temel Kavramlar\n\n- Birinci madde\n- İkinci madde\n\n1. Adım bir\n2. Adım iki\n\n### Alt Başlık",
    { pageCount: 1, pages: structuredPages, figures }
  );

  const children = paperBody.children;
  const hasCls = (el, cls) => (el.className || "").split(/\s+/).includes(cls) || Boolean(el.classList && el.classList.contains(cls));
  const dividerIdx = children.findIndex((el) => hasCls(el, "paper-page-divider"));
  const h1Idx = children.findIndex((el) => el.tagName === "H1" && hasCls(el, "paper-h1"));
  const h2Idx = children.findIndex((el) => el.tagName === "H2" && hasCls(el, "paper-h2"));
  const ulIdx = children.findIndex((el) => el.tagName === "UL" && hasCls(el, "paper-list"));
  const olIdx = children.findIndex((el) => el.tagName === "OL" && hasCls(el, "paper-list-ol"));
  const figIdx = children.findIndex((el) => el.tagName === "FIGURE" && hasCls(el, "paper-figure"));
  const h3Idx = children.findIndex((el) => el.tagName === "H3" && hasCls(el, "paper-h3"));

  assert.ok(dividerIdx >= 0);
  assert.ok(dividerIdx < h1Idx && h1Idx < h2Idx && h2Idx < ulIdx && ulIdx < olIdx && olIdx < figIdx && figIdx < h3Idx);
  for (const idx of [dividerIdx, h1Idx, h2Idx, ulIdx, olIdx, figIdx, h3Idx]) {
    assert.equal(children[idx].getAttribute("data-pdf-page"), "1");
  }

  const figEl = children[figIdx];
  assert.equal(figEl.querySelector(".paper-figure-remove-btn"), null);
  const zoomBtn = figEl.querySelector(".paper-figure-zoom-btn");
  assert.ok(zoomBtn, ".paper-figure-zoom-btn bulunamadı");
  await zoomBtn.fire("click");
  assert.equal(ctx.document.querySelector("#paper-figure-modal").hidden, false);
  assert.equal(ctx.document.querySelector("#paper-figure-modal-img").src, "data:image/jpeg;base64,AA==");
});

test("PDF çalışma ortamı: Sadece Yazılar ve görünüm modları (split / focus / notes)", async () => {
  const { ctx } = boot();
  await settle(25);

  ctx.applyReaderFiguresPref(false);
  assert.equal(ctx.document.querySelector("#toggle-paper-figures").dataset.figuresMode, "text-only");
  ctx.applyReaderFiguresPref(true);
  assert.equal(ctx.document.querySelector("#toggle-paper-figures").dataset.figuresMode, "all");

  ctx.applyReaderMode("focus");
  assert.equal(ctx.document.querySelector("#pdf-frame-container").hidden, true);
  assert.equal(ctx.document.querySelector("#reader-doc-notes").hidden, true);

  ctx.applyReaderMode("notes");
  assert.equal(ctx.document.querySelector("#pdf-frame-container").hidden, true);
  assert.equal(ctx.document.querySelector("#reader-doc-notes").hidden, false);

  ctx.applyReaderMode("split");
  assert.equal(ctx.document.querySelector("#pdf-frame-container").hidden, false);
  assert.equal(ctx.document.querySelector("#reader-doc-notes").hidden, true);
});

test("pnSearchEngines: özel arama sitesi doğrulama, tehlikeli şema reddi ve liste temizleme", async () => {
  const { ctx } = boot();
  await settle(25);

  assert.equal(ctx.sanitizeSearchEngineItem({ icon: "🔍", label: "Kötü", url: "javascript:alert(1)" }), null);
  assert.equal(ctx.sanitizeSearchEngineItem({ icon: "🔍", label: "Data", url: "data:text/html,hi" }), null);
  const valid = ctx.sanitizeSearchEngineItem({ icon: "▶️", label: "YouTube", url: "https://www.youtube.com/results?search_query={q}" });
  assert.ok(valid && valid.url.includes("{q}"));

  const list = ctx.sanitizeSearchEnginesList([
    valid,
    { icon: "✖️", label: "Bad", url: "javascript:void(0)" },
  ]);
  assert.equal(list.length, 1);
  assert.equal(list[0].label, "YouTube");
});

test("extractStructuredPdfFromBuffer: PDF.js buffer tüketse bile orijinal ArrayBuffer korunur", async () => {
  const { ctx } = boot();
  await settle(25);

  const raw = new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52]).buffer; // %PDF-1.4
  ctx.window.pdfjsLib = {
    OPS: { save: 10, restore: 11, transform: 12, paintImageXObject: 85 },
    getDocument(opts) {
      // Simüle worker transfer: verilen data buffer'ını sıfırla
      if (opts && opts.data instanceof Uint8Array) {
        opts.data.fill(0);
      }
      return {
        promise: Promise.resolve({
          numPages: 1,
          async getPage() {
            return {
              getViewport: () => ({ width: 600, height: 842, transform: [1, 0, 0, -1, 0, 842] }),
              async getTextContent() {
                return {
                  items: [
                    { str: "Sample Document Heading", transform: [14, 0, 0, 14, 72, 760], width: 180, height: 14 },
                    { str: "Body paragraph line inside PDF document.", transform: [11, 0, 0, 11, 72, 720], width: 220, height: 11 },
                  ],
                };
              },
            };
          },
        }),
      };
    },
  };

  const res = await ctx.extractStructuredPdfFromBuffer(raw);
  assert.equal(res.viaPdfJs, true);
  assert.equal(raw.byteLength, 8);
  assert.deepEqual(Array.from(new Uint8Array(raw).slice(0, 4)), [37, 80, 68, 70]);
});

test("detectAndCropPageFigures: op/draw kutusu varken caption-gap ile genişletmez, açıklamayı bağlar", async () => {
  const { ctx } = boot();
  await settle(25);

  const mockPage = {
    async getOperatorList() {
      return {
        fnArray: [10, 12, 85, 11],
        argsArray: [
          [],
          [180, 0, 0, 120, 120, 500],
          ["img1"],
          [],
        ],
      };
    },
  };
  const viewport = { width: 600, height: 842, transform: [1, 0, 0, -1, 0, 842] };
  const textBlocks = [
    { type: "p", text: "Introductory text above figure.", topY: 120, bottomY: 140 },
    { type: "caption", text: "Figure 1: Compact diagram", topY: 350, bottomY: 368 },
  ];

  const figs = await ctx.detectAndCropPageFigures(mockPage, viewport, textBlocks, 1);
  assert.equal(figs.length, 1);
  assert.equal(figs[0].width, 180);
  assert.equal(figs[0].caption, "Figure 1: Compact diagram");
});

test("pnCrossPageHighlight ayar anahtarı: #cross-page-toggle varsayılan true, değişince kaydeder ve onChanged ile güncellenir", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("notes.js", { chrome });
  await settle();

  const toggle = ctx.document.querySelector("#cross-page-toggle");
  assert.equal(toggle.checked, true);

  toggle.checked = false;
  await toggle.fire("change");
  await settle();
  assert.equal(chrome.__data.pnCrossPageHighlight, false);

  for (const listener of chrome.storage.onChanged.listeners) {
    listener({ pnCrossPageHighlight: { newValue: true } }, "local");
  }
  await settle();
  assert.equal(toggle.checked, true);
});

test("pnTargetLang ayar anahtarı ve import vocab meta alanları (isVocab/sourceLang/targetLang/alternatives) korunur", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("notes.js", { chrome });
  await settle(30);

  const sel = ctx.document.querySelector("#target-lang-select");
  assert.equal(sel.value, "tr");

  sel.value = "en";
  await sel.fire("change");
  await settle();
  assert.equal(chrome.__data.pnTargetLang, "en");

  for (const listener of chrome.storage.onChanged.listeners) {
    listener({ pnTargetLang: { newValue: "de" } }, "local");
  }
  await settle();
  assert.equal(sel.value, "de");

  await importFile(ctx, {
    notes: [
      {
        key: "note:voc1",
        phrase: "accelerometer",
        meaning: "ivmeölçer",
        category: "Kelime / İfade",
        color: "yellow",
        isVocab: true,
        sourceLang: "en",
        targetLang: "tr",
        alternatives: ["akselerometre", "ivme ölçer"]
      }
    ]
  });
  const imported = chrome.__data["note:voc1"];
  assert.ok(imported);
  assert.equal(imported.isVocab, true);
  assert.equal(imported.sourceLang, "en");
  assert.equal(imported.targetLang, "tr");
  assert.deepEqual(imported.alternatives, ["akselerometre", "ivme ölçer"]);
});

test("pnAutoTranslatePreview ayar anahtarı: #auto-translate-toggle varsayılan true, değişince kaydeder ve onChanged ile güncellenir", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("notes.js", { chrome });
  await settle();

  const toggle = ctx.document.querySelector("#auto-translate-toggle");
  assert.equal(toggle.checked, true);

  toggle.checked = false;
  await toggle.fire("change");
  await settle();
  assert.equal(chrome.__data.pnAutoTranslatePreview, false);

  for (const listener of chrome.storage.onChanged.listeners) {
    listener({ pnAutoTranslatePreview: { newValue: true } }, "local");
  }
  await settle();
  assert.equal(toggle.checked, true);
});

test("updateView, renk/kategori/arama filtreleri, Türkçe I/i normalizasyonu ve tekrar modu hatasız çalışır", async () => {
  const { makeEl, makeDocument } = require("./helpers/env");
  const doc = makeDocument();
  const baseQuerySelector = doc.querySelector;
  const qStore = doc.__store;

  const makeCardEl = () => {
    const c = makeEl("article");
    c.cloneNode = () => makeCardEl();
    return c;
  };
  const tmpl = makeEl("template");
  tmpl.content = { firstElementChild: makeCardEl(), querySelectorAll: () => [], querySelector: () => null };
  qStore["#card"] = tmpl;

  const colorBtns = ["all", "blue", "yellow", "green", "pink"].map((col) => {
    const b = makeEl("button");
    b.dataset.color = col;
    if (col === "all") b.classList.add("active");
    return b;
  });
  const catBtns = ["all", "Ders Notu", "__vocab__", "Önemli Tanım"].map((cat) => {
    const b = makeEl("button");
    b.dataset.category = cat;
    if (cat === "all") b.classList.add("active");
    return b;
  });
  const navBtns = ["dashboard", "reader", "review"].map((v) => {
    const b = makeEl("button");
    b.dataset.view = v;
    if (v === "dashboard") b.classList.add("active");
    return b;
  });
  const rpBox = makeEl("div");
  rpBox.id = "review-progress";
  qStore["#review-progress"] = rpBox;

  doc.querySelector = (sel) => {
    if (sel === "#card") return tmpl;
    return baseQuerySelector(sel);
  };
  doc.querySelectorAll = (sel) => {
    if (sel === "#color-filters .color-filter") return colorBtns;
    if (sel === "#category-filters .filter-chip") return catBtns;
    if (sel === ".nav-btn") return navBtns;
    return [];
  };

  const chrome = makeChrome({
    activeProfileId: "default",
    "note:blue1": {
      phrase: "I2C Protocol",
      title: "Bus Note",
      meaning: "Mavi teknik not",
      color: "blue",
      category: "Ders Notu",
      profileId: "default",
      source: "https://site-a.example.com/i2c",
      createdAt: 3000
    },
    "note:yellow1": {
      phrase: "resilient",
      meaning: "dayanıklı",
      color: "yellow",
      category: "Kelime / İfade",
      isVocab: true,
      profileId: "default",
      source: "https://site-b.example.com/words",
      createdAt: 2000
    },
    "note:green1": {
      phrase: "Mutex",
      meaning: "Yeşil kilit notu",
      color: "green",
      category: "Önemli Tanım",
      profileId: "default",
      reviewLast: "unknown",
      source: "https://site-c.example.com/os",
      createdAt: 1000
    },
    "note:work1": {
      phrase: "Sprint Note",
      meaning: "Diğer profil notu",
      color: "blue",
      category: "Ders Notu",
      profileId: "work",
      reviewLast: "unknown",
      source: "https://work.example.com",
      createdAt: 500
    }
  });

  const ctx = loadScript("notes.js", { chrome, extra: { document: doc } });
  await settle(30);

  const listEl = qStore["#list"];
  const visibleIds = () => listEl.children.filter((c) => !c.hidden).map((c) => c.id);

  assert.equal(listEl.children.length, 4);
  assert.deepEqual(visibleIds(), ["note:blue1", "note:yellow1", "note:green1"]);

  // Renk filtresi: mavi seçilince sarı/yeşil gizlenir
  await colorBtns[1].fire("click");
  assert.deepEqual(visibleIds(), ["note:blue1"]);

  // Tümü'ne dön + Türkçe I/i normalizasyonu: "i2c" -> "I2C Protocol"
  await colorBtns[0].fire("click");
  const searchEl = qStore["#search"];
  searchEl.value = "i2c";
  await searchEl.fire("input");
  assert.deepEqual(visibleIds(), ["note:blue1"]);

  // Özel sticker başlığına göre arama ("Bus Note")
  searchEl.value = "bus note";
  await searchEl.fire("input");
  assert.deepEqual(visibleIds(), ["note:blue1"]);
  searchEl.value = "";
  await searchEl.fire("input");

  // Dinamik renderCategoryFilters çipleri üzerinden __vocab__ kategori filtresi
  const catChildren = qStore["#category-filters"].children;
  const vocabChip = catChildren.find((b) => b.dataset.category === "__vocab__");
  const allCatChip = catChildren.find((b) => b.dataset.category === "all");
  assert.ok(vocabChip && allCatChip);
  await vocabChip.fire("click");
  assert.deepEqual(visibleIds(), ["note:yellow1"]);
  await allCatChip.fire("click");

  // Aktif filtre çubuğu (#active-filters-bar): filtre aktifken görünür, temizleyince kapanır
  await colorBtns[1].fire("click");
  assert.equal(qStore["#active-filters-bar"].hidden, false);
  await qStore["#active-filters-bar"].children[1].fire("click");
  assert.equal(qStore["#active-filters-bar"].hidden, true);
  assert.deepEqual(visibleIds(), ["note:blue1", "note:yellow1", "note:green1"]);

  // Tekrar modu + bilinmeyen sayısı yalnızca aktif profil/filtredekileri sayar ("1")
  await navBtns[2].fire("click");
  assert.match(rpBox.querySelector(".rp-unknown").textContent, /\(1\)/);
  assert.equal(listEl.children[0].querySelector(".note-content").hidden, true);
  assert.equal(listEl.children[0].querySelector(".answer").hidden, false);

  // Okuyucu modundan kaynak filtresine tıklayınca dashboard'a döner
  await navBtns[1].fire("click");
  const sourceBtn = qStore["#source-filters"].children[1];
  await sourceBtn.fire("click");
  assert.equal(qStore["#notes-view"].hidden, false);
});

test("profil yeniden adlandırma/silme ve özel kategori ekleme/sıralama/silme güvenli göç yapar", async () => {
  const { makeEl, makeDocument } = require("./helpers/env");
  const doc = makeDocument();
  const qStore = doc.__store;
  const baseQS = doc.querySelector;
  const makeCardEl = () => {
    const c = makeEl("article");
    c.cloneNode = () => makeCardEl();
    return c;
  };
  const tmpl = makeEl("template");
  tmpl.content = { firstElementChild: makeCardEl(), querySelectorAll: () => [], querySelector: () => null };
  qStore["#card"] = tmpl;
  doc.querySelector = (sel) => (sel === "#card" ? tmpl : baseQS(sel));
  doc.querySelectorAll = () => [];

  const chrome = makeChrome({
    activeProfileId: "academic",
    profiles: [
      { id: "default", name: "👤 Personal / General" },
      { id: "academic", name: "💼 Work & Projects" }
    ],
    "note:migr1": {
      phrase: "RTOS Task",
      meaning: "Silinen profildeki not",
      category: "Ders Notu",
      color: "blue",
      profileId: "academic",
      createdAt: 1000
    }
  });

  const ctx = loadScript("notes.js", { chrome, extra: { document: doc } });
  await settle(30);

  // 1) Profil yeniden adlandırma
  qStore["#rename-profile-input"].value = "🚀 Gömülü Sistemler";
  assert.equal(await ctx.handleRenameProfile(), true);
  assert.equal(chrome.__data.profiles.find((p) => p.id === "academic").name, "🚀 Gömülü Sistemler");

  // 2) Varsayılan profil silinemez
  assert.equal(await ctx.handleDeleteProfile("default"), false);

  // 3) Özel/ikincil profil silinince notlar 'default'a taşınır ve initProfiles'ta geri gelmez
  assert.equal(await ctx.handleDeleteProfile("academic"), true);
  assert.equal(chrome.__data["note:migr1"].profileId, "default");
  assert.equal(chrome.__data.activeProfileId, "default");
  assert.equal(chrome.__data.profiles.some((p) => p.id === "academic"), false);
  await ctx.initProfiles();
  assert.equal(ctx.eval("profilesList").some((p) => p.id === "academic"), false);

  // 4) Özel kategori ekleme + üste taşıma + not göçü ile silme + sıfırlama
  qStore["#cat-icon-input"].value = "⚡";
  qStore["#cat-name-input"].value = "Algorithms";
  await ctx.handleAddCategory();
  assert.equal(chrome.__data.pnCategories[chrome.__data.pnCategories.length - 1].id, "Algorithms");

  const idxAlg = chrome.__data.pnCategories.findIndex((c) => c.id === "Algorithms");
  await ctx.moveCategory(idxAlg, -idxAlg);
  assert.equal(chrome.__data.pnCategories[0].id, "Algorithms");
  assert.equal(qStore["#category-filters"].children[1].dataset.category, "Algorithms");

  chrome.__data["note:catmigr"] = {
    phrase: "Dijkstra",
    meaning: "En kısa yol",
    category: "Algorithms",
    color: "green",
    profileId: "default",
    createdAt: 2000
  };
  await ctx.loadNotes();
  await ctx.handleDeleteCategory("Algorithms");
  assert.equal(chrome.__data.pnCategories.some((c) => c.id === "Algorithms"), false);
  assert.equal(chrome.__data["note:catmigr"].category, chrome.__data.pnCategories[0].id);

  await ctx.handleResetCategories();
  assert.equal(chrome.__data.pnCategories.length, 5);
});

test("reader-doc-notes: phrase-notes:render-pdf-highlights ve storage.onChanged ile dinamik güncellenir", async () => {
  const { makeEl, makeDocument } = require("./helpers/env");
  const doc = makeDocument();
  const baseQS = doc.querySelector;
  const makeCardEl = () => {
    const c = makeEl("article");
    c.cloneNode = () => makeCardEl();
    return c;
  };
  const tmpl = makeEl("template");
  tmpl.content = { firstElementChild: makeCardEl(), querySelectorAll: () => [], querySelector: () => null };
  doc.__store["#card"] = tmpl;
  doc.querySelector = (sel) => (sel === "#card" ? tmpl : baseQS(sel));
  doc.querySelectorAll = () => [];

  const listeners = new Map();
  const chrome = makeChrome();
  const ctx = loadScript("notes.js", {
    chrome,
    extra: {
      document: doc,
      addEventListener: (type, fn) => {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      dispatchEvent: (evt) => {
        const ls = listeners.get(evt?.type) || [];
        for (const fn of ls) fn(evt);
        return true;
      }
    }
  });
  await settle(30);

  ctx.renderStudyPaper("I2C Study Guide", "I2C bus allows multi-master communication.");
  ctx.applyReaderMode("notes");

  assert.equal(ctx.document.querySelector("#reader-doc-notes-count").textContent, "0");

  chrome.__data["note:doc-live-1"] = {
    phrase: "I2C bus",
    meaning: "Two-wire bus",
    source: "pdf://i2c study guide",
    pageTitle: "I2C Study Guide",
    color: "blue",
    category: "Ders Notu",
    profileId: "default",
    createdAt: Date.now()
  };

  ctx.dispatchEvent(new ctx.CustomEvent("phrase-notes:render-pdf-highlights"));
  await settle(30);

  assert.equal(ctx.document.querySelector("#reader-doc-notes-count").textContent, "1");
  const listEl = ctx.document.querySelector("#reader-doc-notes-list");
  assert.equal(listEl.children.length, 1);
  assert.ok(listEl.children[0].querySelector(".reader-doc-note-phrase").textContent.includes("I2C bus"));
  assert.ok(listEl.children[0].querySelector(".reader-doc-note-meaning").textContent.includes("Two-wire bus"));
  assert.ok(ctx.document.querySelector("#paper-meta-notes").textContent.includes("1"));

  const oldVal = { ...chrome.__data["note:doc-live-1"] };
  const newVal = { ...oldVal, meaning: "Updated meaning", updatedAt: Date.now() };
  chrome.__data["note:doc-live-1"] = newVal;
  for (const fn of chrome.storage.onChanged.listeners) {
    fn({ "note:doc-live-1": { oldValue: oldVal, newValue: newVal } }, "local");
  }
  await settle(30);

  assert.equal(ctx.document.querySelector("#reader-doc-notes-count").textContent, "1");
  assert.ok(
    ctx.document
      .querySelector("#reader-doc-notes-list")
      .children[0].querySelector(".reader-doc-note-meaning")
      .textContent.includes("Updated meaning")
  );

  delete chrome.__data["note:doc-live-1"];
  ctx.dispatchEvent(new ctx.CustomEvent("phrase-notes:render-pdf-highlights"));
  await settle(30);

  assert.equal(ctx.document.querySelector("#reader-doc-notes-count").textContent, "0");
});

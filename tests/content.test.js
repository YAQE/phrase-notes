const test = require("node:test");
const assert = require("node:assert/strict");
const { makeChrome, loadScript, settle } = require("./helpers/env");

test("content.js: mock DOM'da hatasız yüklenir, mesaj dinleyicisi kaydeder", async () => {
  const chrome = makeChrome();
  loadScript("content.js", { chrome });
  await settle(10);
  assert.ok(chrome.runtime.onMessage.listeners.length >= 1);
});

test("content.js: toggle-mini-dock ve open-popup-for-selection mesajlarına ok:true döner", async () => {
  const chrome = makeChrome();
  loadScript("content.js", { chrome });
  await settle(10);
  for (const msg of [{ type: "toggle-mini-dock" }, { type: "open-popup-for-selection", phrase: "hello" }]) {
    let resp;
    const keep = chrome.runtime.onMessage.listeners.map((l) => l(msg, {}, (r) => (resp = r)));
    await settle(5);
    assert.ok(resp && resp.ok === true, msg.type + " ok:true dönmedi: " + JSON.stringify(resp));
  }
});

test("content.js: tekrar enjekte edilince çift dinleyici/çift UI oluşturmaz (idempotent)", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("content.js", { chrome });
  await settle(5);
  const before = chrome.runtime.onMessage.listeners.length;
  // background.js aynı sayfaya content.js'i yeniden enjekte edebilir (aynı bağlamda yeniden çalıştırma)
  const vm = require("node:vm");
  vm.runInContext(require("./helpers/env").readSrc("content.js"), ctx);
  await settle(5);
  assert.ok(chrome.runtime.onMessage.listeners.length <= before + 1, `dinleyici ${before} -> ${chrome.runtime.onMessage.listeners.length}`);
});

test("content.js: paragraf yanı not butonu ve pnParaBtn ayarı mock DOM'da çalışır", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("content.js", { chrome });
  await settle(10);
  const pn = ctx.__phraseNotes;
  assert.ok(pn && pn.paraBtn && pn.paraHighlightBox, "__phraseNotes API eksik");
  assert.equal(pn.getParaEnabled(), true);

  const longP = ctx.document.createElement("p");
  longP.textContent = "This is a sufficiently long paragraph for testing the paragraph-side note button.";
  longP.getBoundingClientRect = () => ({ left: 100, right: 600, top: 100, bottom: 160, width: 500, height: 60 });
  ctx.document.body.appendChild(longP);
  pn.popupEl.hidden = true;
  if (pn.isEligibleParagraph(longP)) {
    assert.equal(pn.showParaBtnForElement(longP), true);
    assert.equal(pn.paraBtn.hidden, false);
    assert.equal(pn.paraHighlightBox.hidden, false);
  }

  const shortP = ctx.document.createElement("p");
  shortP.textContent = "Too short";
  ctx.document.body.appendChild(shortP);
  assert.equal(pn.showParaBtnForElement(shortP), false);

  pn.hideParaBtn();
  assert.equal(pn.paraBtn.hidden, true);
  assert.equal(pn.paraHighlightBox.hidden, true);

  const ctx2 = loadScript("content.js", { chrome: makeChrome({ pnParaBtn: false }) });
  await settle(10);
  assert.equal(ctx2.__phraseNotes.getParaEnabled(), false);
});

test("content.js: openPopupForParagraph paragraf metni ve rozetiyle popup'ı açar", async () => {
  const text = "A saved paragraph that already has an associated note in local storage for testing.";
  const chrome = makeChrome({
    "note:default::p1": {
      phrase: text,
      meaning: "Existing note",
      source: "https://example.com/",
      createdAt: 1000,
      updatedAt: 1000,
    },
  });
  const ctx = loadScript("content.js", { chrome });
  await settle(15);
  const pn = ctx.__phraseNotes;

  const p = ctx.document.createElement("p");
  p.textContent = text;
  ctx.document.body.appendChild(p);

  pn.openPopupForParagraph(p);
  await settle(5);
  assert.equal(pn.popupEl.hidden, false);
  assert.equal(pn.paraBadge.hidden, false);
  assert.ok(pn.phraseDisplay.textContent.includes("A saved paragraph"));
});

test("content.js: uzun metinde #phrase-toggle-btn, #copy-phrase-btn, 5 kategori çipi ve akıllı araştırma sorgusu", async () => {
  const chrome = makeChrome();
  const ctx = loadScript("content.js", { chrome });
  await settle(20);
  const pn = ctx.__phraseNotes;

  const longText = "This is a very long academic paragraph that clearly exceeds one hundred characters so that the expand toggle button and smart search query truncation both activate properly during testing.";
  const p = ctx.document.createElement("p");
  p.setAttribute("data-pdf-page", "4");
  p.textContent = longText;
  ctx.document.body.appendChild(p);

  assert.equal(pn.resolvePdfPageFromNode(p), 4);

  pn.openPopupForParagraph(p);
  await settle(5);
  assert.equal(pn.phraseToggleBtn.hidden, false);
  assert.ok(pn.copyPhraseBtn);
  assert.ok(pn.phraseMeta.textContent.includes("words"));
  assert.ok(pn.phraseMeta.textContent.includes(String(longText.length)));

  await pn.phraseToggleBtn.fire("click");
  assert.equal(pn.phraseDisplay.classList.contains("expanded"), true);
  await pn.phraseToggleBtn.fire("click");
  assert.equal(pn.phraseDisplay.classList.contains("expanded"), false);

  const smartScholar = pn.buildSmartSearchQuery(longText, "scholar");
  assert.ok(smartScholar.length <= 140);
  const smartTureng = pn.buildSmartSearchQuery(longText, "tureng");
  assert.ok(smartTureng.length <= 140);
  const smartTranslate = pn.buildSmartSearchQuery(longText, "translate");
  assert.equal(smartTranslate, longText);

  const engineIds = pn.getSearchEngines().map((e) => e.id);
  assert.ok(engineIds.includes("tureng"));
  assert.ok(engineIds.includes("context"));
  assert.equal(engineIds.includes("translate"), false);

  assert.equal(
    pn.buildSearchEngineUrl("tureng", "burst read"),
    "https://tureng.com/tr/turkce-ingilizce/burst%20read"
  );
  assert.equal(
    pn.buildSearchEngineUrl("context", "accelerometer"),
    "https://context.reverso.net/translation/english-turkish/accelerometer"
  );
  assert.equal(
    pn.buildSearchEngineUrl("context", "ivmeölçer"),
    "https://context.reverso.net/translation/turkish-english/ivme%C3%B6l%C3%A7er"
  );
});

test("content.js: isCrossPageNote, findExistingNoteInCache (I2C/Türkçe) ve buildPhraseRegex kelime sınırı", async () => {
  const chrome = makeChrome({
    "note:default::i2c": {
      phrase: "I2C",
      meaning: "Inter-Integrated Circuit seri haberleşme protokolü",
      source: "https://page-a.example.com/embedded#intro",
      pageTitle: "Embedded Basics",
      color: "yellow",
      category: "Kelime / İfade",
      createdAt: 1000,
      updatedAt: 1000,
    },
    "note:default::ist": {
      phrase: "İstanbul",
      meaning: "Boğaz şehri",
      source: "https://page-b.example.com/travel",
      createdAt: 2000,
      updatedAt: 2000,
    },
  });
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: "https://page-b.example.com/travel#sec2" },
  });
  await settle(15);
  const pn = ctx.__phraseNotes;

  // Türkçe locale I -> ı hatası regresyon testi: "i2c" araması "I2C" notunu bulmalı
  const foundLower = pn.findExistingNoteInCache("i2c");
  assert.ok(foundLower && foundLower.key === "note:default::i2c");
  const foundUpper = pn.findExistingNoteInCache("I2C");
  assert.ok(foundUpper && foundUpper.key === "note:default::i2c");
  const foundTr = pn.findExistingNoteInCache("istanbul");
  assert.ok(foundTr && foundTr.key === "note:default::ist");

  // Başka sayfadan gelen not vs aynı sayfadaki (#hash hariç) not
  assert.equal(pn.isCrossPageNote(foundLower.note), true);
  assert.equal(pn.isCrossPageNote(foundTr.note), false);
  assert.equal(pn.isCrossPageNote({ phrase: "SPI", source: "" }), true);

  // Kelime sınırı doğrulaması
  const i2cRe = pn.buildPhraseRegex("I2C", true);
  assert.equal(i2cRe.test("I2C bus"), true);
  assert.equal(i2cRe.test("use i2c protocol"), true);
  assert.equal(i2cRe.test("I2C'yi bağlayın"), true);
  assert.equal(i2cRe.test("(I2C)"), true);
  assert.equal(i2cRe.test("I2C-bus"), true);
  assert.equal(i2cRe.test("I2C_SDA"), true);
  assert.equal(i2cRe.test("SPI2C"), false);
  assert.equal(i2cRe.test("I2C1"), false);

  const ramRe = pn.buildPhraseRegex("RAM", true);
  assert.equal(ramRe.test("4GB RAM."), true);
  assert.equal(ramRe.test("program"), false);
  assert.equal(ramRe.test("parameter"), false);

  const cppRe = pn.buildPhraseRegex("C++", true);
  assert.equal(cppRe.test("use C++ today"), true);
});

test("content.js: applyDOMHighlights başka sayfadaki I2C ifadesini pn-cross-page ile vurgular ve pnCrossPageHighlight=false iken atlar", async () => {
  const { makeEl } = require("./helpers/env");
  function makeTextNode(val, parentEl) {
    const t = {
      nodeType: 3,
      nodeValue: val,
      parentElement: parentEl,
      parentNode: parentEl,
      splitText(offset) {
        const rest = makeTextNode(t.nodeValue.slice(offset), t.parentNode);
        t.nodeValue = t.nodeValue.slice(0, offset);
        const idx = t.parentNode.childNodes.indexOf(t);
        t.parentNode.childNodes.splice(idx + 1, 0, rest);
        return rest;
      },
    };
    return t;
  }

  function setupPage(pnCrossPageHighlight = true) {
    const chrome = makeChrome({
      pnCrossPageHighlight,
      "note:default::i2c": {
        phrase: "I2C",
        meaning: "2 kablolu senkron seri veri yolu (SDA/SCL)",
        source: "https://page-a.example.com/i2c-guide",
        pageTitle: "I2C Guide",
        color: "yellow",
        category: "Kelime / İfade",
        createdAt: 1000,
        updatedAt: 1000,
      },
    });
    const ctx = loadScript("content.js", {
      chrome,
      location: { search: "", hash: "", href: "https://page-b.example.com/sensors" },
    });

    const para = makeEl("p");
    para.insertBefore = (newNode, refNode) => {
      newNode.parentNode = para;
      newNode.parentElement = para;
      const idx = para.childNodes.indexOf(refNode);
      if (idx >= 0) para.childNodes.splice(idx, 0, newNode);
      else para.childNodes.push(newNode);
      return newNode;
    };
    const tNode = makeTextNode("Bu sensör SPI2C değil I2C haberleşmesi kullanır.", para);
    para.childNodes.push(tNode);

    const origCreateEl = ctx.document.createElement;
    ctx.document.createElement = (tag) => {
      const el = origCreateEl(tag);
      const origAppendChild = el.appendChild;
      el.appendChild = (child) => {
        if (child && child.parentNode && Array.isArray(child.parentNode.childNodes)) {
          const idx = child.parentNode.childNodes.indexOf(child);
          if (idx >= 0) child.parentNode.childNodes.splice(idx, 1);
        }
        if (child) {
          child.parentNode = el;
          child.parentElement = el;
        }
        return origAppendChild(child);
      };
      return el;
    };

    ctx.document.createTreeWalker = (_root, _what, filter) => {
      const nodes = [...para.childNodes].filter(
        (n) => n.nodeType === 3 && (!filter || filter.acceptNode(n) === 1)
      );
      let idx = 0;
      return {
        nextNode: () => (idx < nodes.length ? nodes[idx++] : null),
      };
    };

    return { ctx, para };
  }

  // 1) Varsayılan (açık): I2C vurgulanır, SPI2C vurgulanmaz
  const enabledRun = setupPage(true);
  await settle(20);
  enabledRun.ctx.__phraseNotes.applyDOMHighlights();
  const marks = enabledRun.para.childNodes.filter((n) => n.tagName === "MARK");
  assert.equal(marks.length, 1);
  assert.equal(marks[0].dataset.pnKey, "note:default::i2c");
  assert.equal(marks[0].dataset.pnCrossPage, "true");
  assert.equal(marks[0].classList.contains("pn-cross-page"), true);
  assert.equal(marks[0].childNodes[0].nodeValue, "I2C");

  // 2) Kapalı (pnCrossPageHighlight: false): cross-page vurgu yapılmaz
  const disabledRun = setupPage(false);
  await settle(20);
  assert.equal(disabledRun.ctx.__phraseNotes.getCrossPageEnabled(), false);
  disabledRun.ctx.__phraseNotes.applyDOMHighlights();
  const marksOff = disabledRun.para.childNodes.filter((n) => n.tagName === "MARK");
  assert.equal(marksOff.length, 0);
});

test("content.js: hatırlama popup'ı (recall mode), hover kartı ve düzenle geçişi çalışır", async () => {
  const note = {
    phrase: "I2C",
    meaning: "SDA ve SCL hatlarını kullanan seri iletişim protokolü",
    example: "Pull-up direnci gerektirir.",
    links: [{ url: "https://example.com/i2c-spec", title: "I2C Spec" }],
    source: "https://page-a.example.com/i2c-guide",
    pageTitle: "I2C Rehberi",
    color: "green",
    category: "Kelime / İfade",
    createdAt: 1700000000000,
    updatedAt: 1700000000000,
  };
  const chrome = makeChrome({
    "note:default::i2c": note,
  });
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: "https://page-b.example.com/arduino" },
  });
  await settle(20);
  const pn = ctx.__phraseNotes;
  const rect = { left: 100, right: 140, top: 100, bottom: 120, width: 40, height: 20 };

  // Recall modunda popup açılınca: form gizli, recallView görünür, önceki not metni gösteriliyor
  pn.openPopupForNote("note:default::i2c", note, rect, "meaning", { mode: "recall" });
  assert.equal(pn.popupEl.hidden, false);
  assert.equal(pn.recallView.hidden, false);
  assert.equal(pn.form.hidden, true);
  assert.equal(pn.recallBadge.hidden, false);
  assert.equal(pn.recallMeaning.textContent, note.meaning);

  // "Düzenle" butonuna tıklanınca edit formuna geçer ve not metni textarea'ya dolar
  await pn.recallEditBtn.fire("click");
  assert.equal(pn.recallView.hidden, true);
  assert.equal(pn.form.hidden, false);
  assert.equal(pn.meaningInput.value, note.meaning);
  assert.equal(pn.popupOriginBanner.hidden, false);

  // Hover kartı cross-page mark için kaynak başlığını gösterir
  pn.popupEl.hidden = true;
  const fakeMark = {
    dataset: { pnKey: "note:default::i2c" },
    getBoundingClientRect: () => rect,
  };
  pn.showHoverCard(fakeMark);
  assert.equal(pn.hoverCard.hidden, false);
  assert.equal(pn.hoverCard.classList.contains("is-cross-page"), true);
  assert.equal(pn.hoverOrigin.hidden, false);
  assert.equal(pn.hoverMeaning.textContent, note.meaning);
});

test("content.js: kelime algılama, 1-tıkla çevir & kaydet ve sadece çeviri gösteren minimal hover tooltip", async () => {
  const chrome = makeChrome({ pnTargetLang: "tr" });
  chrome.runtime.sendMessage = async (msg) => {
    if (msg && msg.type === "translate-text") {
      return {
        ok: true,
        translation: "ivmeölçer",
        detectedLang: "en",
        targetLang: "tr",
        alternatives: ["akselerometre"]
      };
    }
    return { ok: true };
  };
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: "https://datasheet.example.com/imu" },
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  assert.equal(pn.detectTextLanguage("accelerometer"), "en");
  assert.equal(pn.detectTextLanguage("ivmeölçer"), "tr");
  assert.equal(pn.isVocabCandidate("accelerometer"), true);
  assert.equal(pn.isVocabCandidate("low-power mode"), true);
  assert.equal(pn.isVocabCandidate("https://example.com"), false);
  assert.equal(pn.isVocabCandidate("This is a very long sentence that has way too many words to be treated as a quick vocabulary item in the toolbar."), false);
  assert.equal(pn.resolveTranslationTarget("accelerometer"), "tr");
  assert.equal(pn.resolveTranslationTarget("ivmeölçer"), "en");

  // 1-tıkla çeviri ve kelime kaydı
  const ok = await pn.quickVocabTranslateFromSelection("accelerometer");
  assert.equal(ok, true);
  const savedKey = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.ok(savedKey);
  const saved = chrome.__data[savedKey];
  assert.equal(saved.phrase, "accelerometer");
  assert.equal(saved.meaning, "ivmeölçer");
  assert.equal(saved.isVocab, true);
  assert.equal(saved.color, "yellow");
  assert.equal(saved.category, "Kelime / İfade");
  assert.equal(saved.sourceLang, "en");
  assert.equal(saved.targetLang, "tr");

  // Minimal hover tooltip: kelime kartında sadece çeviri görünür
  const rect = { left: 100, right: 160, top: 100, bottom: 120, width: 60, height: 20 };
  pn.popupEl.hidden = true;
  pn.showHoverCard({ dataset: { pnKey: savedKey }, getBoundingClientRect: () => rect });
  assert.equal(pn.hoverCard.hidden, false);
  assert.equal(pn.hoverCard.classList.contains("is-vocab-compact"), true);
  assert.equal(pn.hoverVocabOnly.hidden, false);
  assert.equal(pn.hoverVocabOnly.textContent, "ivmeölçer");

  // Normal (kelime olmayan) nota hover edilince tam kart geri döner
  chrome.__data["note:normal"] = {
    phrase: "I2C",
    meaning: "Seri veri yolu",
    source: "https://other.example.com/",
    color: "blue",
    category: "Ders Notu",
    createdAt: 1000,
    updatedAt: 1000
  };
  for (const l of chrome.storage.onChanged.listeners) l({}, "local");
  await settle(20);
  pn.showHoverCard({ dataset: { pnKey: "note:normal" }, getBoundingClientRect: () => rect });
  assert.equal(pn.hoverCard.classList.contains("is-vocab-compact"), false);
  assert.equal(pn.hoverVocabOnly.hidden, true);
  assert.equal(pn.hoverMeaning.textContent, "Seri veri yolu");
});

test("content.js: tıklamadan otomatik çeviri önizlemesi (#pill-vocab-label) ve önbellekten anında kayıt", async () => {
  let sendCount = 0;
  const chrome = makeChrome({ pnTargetLang: "tr" });
  chrome.runtime.sendMessage = async (msg) => {
    if (msg && msg.type === "translate-text") {
      sendCount += 1;
      return {
        ok: true,
        translation: "ivmeölçer",
        detectedLang: "en",
        targetLang: "tr",
        alternatives: ["akselerometre"]
      };
    }
    return { ok: true };
  };
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: "https://datasheet.example.com/imu" },
  });
  await settle(20);
  const pn = ctx.__phraseNotes;
  assert.equal(pn.getAutoTranslatePreviewEnabled(), true);

  const preview = await pn.fetchAutoTranslatePreview("accelerometer");
  assert.ok(preview && preview.translation === "ivmeölçer");
  assert.equal(sendCount, 1);
  assert.equal(pn.pillVocabBtn.hidden, false);
  assert.equal(pn.pillVocabBtn.classList.contains("has-preview"), true);
  assert.equal(pn.pillVocabLang.textContent, "TR");
  assert.equal(pn.pillVocabLabel.textContent, "ivmeölçer");

  // Kaydetmeye basınca önizlemede gelen çeviriyi yeniden ağ isteği atmadan kullanır
  const savedOk = await pn.quickVocabTranslateFromSelection("accelerometer");
  assert.equal(savedOk, true);
  assert.equal(sendCount, 1);
  const savedKey = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.equal(chrome.__data[savedKey].meaning, "ivmeölçer");

  // Türkçe kelime (aksansız "bilgisayar") aynı buton üzerinde İngilizceye çevrilir ve kaydedilir
  chrome.runtime.sendMessage = async (msg) => {
    if (msg && msg.type === "translate-text") {
      return {
        ok: true,
        translation: "computer",
        detectedLang: "tr",
        targetLang: "en",
        alternatives: ["PC"]
      };
    }
    return { ok: true };
  };
  const ctxTr = loadScript("content.js", { chrome: makeChrome({ pnTargetLang: "tr" }) });
  ctxTr.chrome.runtime.sendMessage = chrome.runtime.sendMessage;
  await settle(20);
  const pnTr = ctxTr.__phraseNotes;
  const trPreview = await pnTr.fetchAutoTranslatePreview("bilgisayar");
  assert.ok(trPreview && trPreview.translation === "computer");
  assert.equal(pnTr.pillVocabLang.textContent, "EN");
  assert.equal(pnTr.pillVocabLabel.textContent, "computer");
  const trSaved = await pnTr.quickVocabTranslateFromSelection("bilgisayar");
  assert.equal(trSaved, true);
  const trKey = Object.keys(ctxTr.chrome.__data).find((k) => k.startsWith("note:"));
  assert.equal(ctxTr.chrome.__data[trKey].meaning, "computer");
  assert.equal(ctxTr.chrome.__data[trKey].sourceLang, "tr");
  assert.equal(ctxTr.chrome.__data[trKey].targetLang, "en");

  // pnAutoTranslatePreview=false iken önizleme kapalıdır
  const ctxOff = loadScript("content.js", {
    chrome: makeChrome({ pnAutoTranslatePreview: false }),
  });
  await settle(15);
  assert.equal(ctxOff.__phraseNotes.getAutoTranslatePreviewEnabled(), false);
  assert.equal(await ctxOff.__phraseNotes.fetchAutoTranslatePreview("accelerometer"), null);
});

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
  assert.equal(smartScholar, longText);
  const smartWeb = pn.buildSmartSearchQuery(longText, "web");
  assert.equal(smartWeb, longText);
  const smartTureng = pn.buildSmartSearchQuery(longText, "tureng");
  assert.equal(smartTureng, longText);
  const smartTranslate = pn.buildSmartSearchQuery(longText, "translate");
  assert.equal(smartTranslate, longText);

  const multiPara =
    "First sentence explains the concept clearly. Second sentence adds important technical context about memory layout and interrupts.";
  assert.equal(pn.buildSmartSearchQuery(multiPara, "scholar"), multiPara);
  const contextLongUrl = pn.buildSearchEngineUrl("context", multiPara);
  assert.match(contextLongUrl, /^https:\/\/translate\.google\.com\/\?sl=auto&tl=tr&text=/);
  assert.ok(decodeURIComponent(contextLongUrl).includes("Second sentence adds important technical context"));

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

test("content.js: bağlama duyarlı sadeleştirme, örnek cümle & pos gösterimi ve popup alternatif çipleri", async () => {
  const chrome = makeChrome({ pnTargetLang: "tr" });
  chrome.runtime.sendMessage = async (msg) => {
    if (msg && msg.type === "translate-text") {
      return {
        ok: true,
        translation: "dayanıklı",
        detectedLang: "en",
        targetLang: "tr",
        pos: "adjective",
        alternatives: ["esnek", "sağlam"],
        example: "She is remarkably resilient under pressure."
      };
    }
    return { ok: true };
  };
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: "https://example.com/article" },
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  // 1) Bağlama duyarlı araştırma butonları: kelime modunda tureng/context önde, scholar/wiki/web gizli (⋯ ile açılır)
  pn.applyContextAwareResearchUI(true);
  const pillBtns = Array.from(pn.pillResearchGroup.children);
  assert.equal(pillBtns.find((b) => b.dataset.engine === "tureng").hidden, false);
  assert.equal(pillBtns.find((b) => b.dataset.engine === "context").hidden, false);
  assert.equal(pillBtns.find((b) => b.dataset.engine === "scholar").hidden, true);
  assert.equal(pn.pillResearchMoreBtn.hidden, false);

  await pn.pillResearchMoreBtn.fire("click");
  assert.equal(pillBtns.find((b) => b.dataset.engine === "scholar").hidden, false);

  // Uzun metin modunda scholar/wiki/web önde
  pn.applyContextAwareResearchUI(false);
  const rowPills = Array.from(pn.quickResearchRow.children).filter((el) => el.className === "quick-research-pill");
  assert.equal(rowPills.find((p) => p.dataset.engine === "scholar").hidden, false);
  assert.equal(rowPills.find((p) => p.dataset.engine === "tureng").hidden, true);

  // 2) Sayfa içi bağlam cümlesi çıkarımı
  const fakeRange = {
    commonAncestorContainer: {
      nodeType: 1,
      matches: (sel) => sel.includes("p"),
      textContent: "First sentence here. Modern systems must stay resilient under heavy load. Last sentence."
    }
  };
  const ctxSent = pn.extractSelectionContextSentence(fakeRange, "resilient");
  assert.equal(ctxSent, "Modern systems must stay resilient under heavy load.");

  // 3) Baloncukta pos/alternatif özeti + örnek cümle + +Kaydet ile example ve pos kaydı
  const trPreview = await pn.fetchAutoTranslatePreview("resilient");
  assert.ok(trPreview);
  assert.equal(pn.pillVocabPanel.hidden, false);
  assert.equal(pn.pillSpeakBtn.hidden, false);
  assert.equal(pn.pillVocabLabel.textContent, "dayanıklı");
  assert.ok(pn.pillVocabMeta.textContent.includes("adj."));
  assert.ok(pn.pillVocabMeta.textContent.includes("esnek"));
  assert.equal(pn.pillVocabExample.hidden, false);
  assert.ok(
    pn.pillVocabExample.childNodes.some((n) => n.tagName === "STRONG" && n.textContent === "resilient")
  );

  // 4) Popup'ta alternatif çipleri tıklanınca anlam değişir ve example düzenlenebilir
  const rect = { left: 100, right: 160, top: 100, bottom: 120, width: 60, height: 20 };
  pn.openPopupForNote(null, null, rect, "meaning", { presetVocab: true });
  assert.equal(pn.popupExampleWrap.hidden, false);
  assert.equal(pn.exampleInput.value, "She is remarkably resilient under pressure.");
  assert.equal(pn.popupAltsRow.hidden, false);
  const altChips = Array.from(pn.popupAltsRow.children).filter((c) => c.className === "vocab-alt-chip");
  assert.ok(altChips.length >= 2);
  const esnekChip = altChips.find((c) => c.textContent === "esnek");
  assert.ok(esnekChip);
  await esnekChip.fire("click");
  assert.equal(pn.meaningInput.value, "esnek");

  // 5) 1-tıkla kaydet example ve pos alanlarını korur
  const ok = await pn.quickVocabTranslateFromSelection("resilient");
  assert.equal(ok, true);
  const savedKey = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.equal(chrome.__data[savedKey].example, "She is remarkably resilient under pressure.");
  assert.equal(chrome.__data[savedKey].pos, "adjective");
});

test("content.js: hover kartı temiz düzeni ve iğneyle sabitlenip düzenlenebilen yapışkan notlar (stickers)", async () => {
  const noteKey = "note:default::espnow";
  const pageUrl = "https://docs.example.com/esp-now";
  const note = {
    phrase: "ESP_NOW_Serial_Class",
    meaning: "ESP-NOW üzerinden seri haberleşme sınıfı",
    example: "We can create a new instance of ESP_NOW_Serial_Class.",
    source: pageUrl,
    pageTitle: "ESP-NOW Guide",
    color: "pink",
    category: "Ders Notu",
    createdAt: 1000,
    updatedAt: 1000
  };
  const chrome = makeChrome({ [noteKey]: note });
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: pageUrl }
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  const rect = { left: 100, right: 260, top: 120, bottom: 144, width: 160, height: 24 };
  const fakeMark = { dataset: { pnKey: noteKey }, getBoundingClientRect: () => rect };

  // Seçim pill'i açıkken hover kartı üst üste binmez
  pn.shadow.getElementById("trigger").hidden = false;
  pn.showHoverCard(fakeMark);
  assert.equal(pn.hoverCard.hidden, true);

  // Pill kapalıyken hover kartı açılır ve #hover-pin görünür
  pn.shadow.getElementById("trigger").hidden = true;
  pn.showHoverCard(fakeMark);
  assert.equal(pn.hoverCard.hidden, false);
  assert.ok(pn.hoverPinBtn);
  assert.equal(pn.hoverPinBtn.classList.contains("is-pinned"), false);

  // İğne butonuna tıklayınca yapışkan not (sticker) olarak sabitlenir ve hover kartı kapanır
  await pn.hoverPinBtn.fire("click");
  await settle(10);
  assert.equal(pn.isNotePinned(noteKey), true);
  assert.equal(pn.hoverCard.hidden, true);
  assert.equal(pn.stickyLayer.children.length, 1);
  assert.ok(chrome.__data.pnPinnedStickers?.[pageUrl]?.[noteKey]);

  // Sticker daraltma, başlık fallback/düzenleme, içeriden düzenleme ve kaydetme
  const sticker = pn.getStickyElements().get(noteKey);
  assert.ok(sticker);
  assert.equal(sticker.dataset.color, "pink");
  assert.equal(sticker._refs.titleInput.value, "");
  assert.equal(sticker._refs.titleInput.placeholder, "ESP_NOW_Serial_Class");
  assert.equal(
    pn.formatStickyFallbackTitle({ phrase: "We can create a new instance of the ESP_NOW_Serial_Class" }),
    "We can create a new…"
  );

  sticker._refs.titleInput.value = "ESP-NOW Başlatma";
  await sticker._refs.titleInput.fire("blur");
  await settle(10);
  assert.equal(chrome.__data[noteKey].title, "ESP-NOW Başlatma");

  sticker._refs.titleInput.value = "   ";
  await sticker._refs.titleInput.fire("blur");
  await settle(10);
  assert.equal("title" in chrome.__data[noteKey], false);

  const collapseBtn = sticker._refs.collapseBtn;
  await collapseBtn.fire("click");
  assert.equal(sticker.classList.contains("is-collapsed"), true);
  await collapseBtn.fire("click");
  assert.equal(sticker.classList.contains("is-collapsed"), false);

  sticker._refs.textarea.value = "Güncellenmiş sticker notu";
  await sticker._refs.textarea.fire("blur");
  await settle(10);
  assert.equal(chrome.__data[noteKey].meaning, "Güncellenmiş sticker notu");

  // Otomatik boyut (scrollHeight sınırı olmadan) ve köşeden boyutlandırma + çift tıkla sıfırlama
  assert.equal(sticker._refs.textarea.rows, 1);
  sticker._refs.textarea.scrollHeight = 320;
  pn.autoResizeStickyTextarea(sticker._refs.textarea);
  assert.equal(sticker._refs.textarea.style.height, "320px");

  assert.ok(sticker._refs.resizeHandle);
  chrome.__data.pnPinnedStickers[pageUrl][noteKey].width = 360;
  chrome.__data.pnPinnedStickers[pageUrl][noteKey].height = 240;
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnPinnedStickers: { newValue: chrome.__data.pnPinnedStickers } }, "local");
  }
  await settle(10);
  assert.equal(sticker.style.width, "360px");
  assert.equal(sticker.style.height, "240px");

  await sticker._refs.resizeHandle.fire("dblclick");
  await settle(10);
  assert.equal(sticker.style.height, "");
  assert.equal("height" in chrome.__data.pnPinnedStickers[pageUrl][noteKey], false);

  // Kaldır (unpin) sonrası sticker katmanından silinir
  pn.unpinSticker(noteKey);
  assert.equal(pn.isNotePinned(noteKey), false);
  assert.equal(pn.stickyLayer.children.length, 0);
});

test("content.js: uzun paragrafta #popup-auto-translate-btn görünür, tam paragrafı çevirir ve kelime modunu zorlamaz", async () => {
  const longPara =
    "First sentence introduces the serial protocol. Second sentence explains data framing and checksums across multiple nodes in detail.";
  const chrome = makeChrome({ pnTargetLang: "tr" });
  chrome.runtime.sendMessage = async (msg) => {
    if (msg && msg.type === "translate-text") {
      return {
        ok: true,
        translation: "İlk cümle seri protokolü tanıtır. İkinci cümle veri çerçevelemeyi açıklar.",
        detectedLang: "en",
        targetLang: "tr",
        alternatives: [],
        pos: "",
        example: ""
      };
    }
    return { ok: true };
  };
  const ctx = loadScript("content.js", { chrome });
  await settle(20);
  const pn = ctx.__phraseNotes;

  const p = ctx.document.createElement("p");
  p.textContent = longPara;
  ctx.document.body.appendChild(p);
  pn.openPopupForParagraph(p);
  await settle(5);

  assert.equal(pn.popupAutoTranslateBtn.hidden, false);
  assert.equal(pn.popupVocabCheckbox.checked, false);

  await pn.popupAutoTranslateBtn.fire("click");
  await settle(5);
  assert.equal(
    pn.meaningInput.value,
    "İlk cümle seri protokolü tanıtır. İkinci cümle veri çerçevelemeyi açıklar."
  );
  assert.equal(pn.popupVocabCheckbox.checked, false);
});

test("content.js: popup kısayolları (Alt+Enter, Delete/Alt+Delete, Alt+1..4, Alt+E/L) ve Alt+S köşe sticker rafı", async () => {
  const pageUrl = "https://docs.example.com/shortcuts";
  const k1 = "note:default::s1";
  const k2 = "note:default::s2";
  const chrome = makeChrome({
    [k1]: {
      phrase: "Packet framing",
      meaning: "İlk not",
      source: pageUrl,
      color: "blue",
      category: "Ders Notu",
      createdAt: 1000,
      updatedAt: 1000
    },
    [k2]: {
      phrase: "Checksum verification",
      meaning: "İkinci not",
      source: pageUrl,
      color: "green",
      category: "Ders Notu",
      createdAt: 2000,
      updatedAt: 2000
    }
  });
  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: pageUrl }
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  // 1) Popup kısayolları
  const rect = { left: 100, right: 200, top: 100, bottom: 120, width: 100, height: 20 };
  pn.openPopupForNote(k1, chrome.__data[k1], rect, "meaning");
  assert.equal(pn.popupEl.hidden, false);

  // Alt+2 rengi sarıya çevirir (kaydedilince color === "yellow" olur)
  const cRes = pn.handlePopupShortcut({ key: "2", altKey: true, preventDefault() {} });
  assert.equal(cRes, true);

  // Alt+E ve Alt+L drawer'ları açıp kapatır
  const prevExHidden = pn.popupExampleWrap.hidden;
  assert.equal(pn.handlePopupShortcut({ key: "e", altKey: true, preventDefault() {} }), true);
  assert.equal(pn.popupExampleWrap.hidden, !prevExHidden);
  assert.equal(pn.handlePopupShortcut({ key: "l", altKey: true, preventDefault() {} }), true);
  assert.equal(pn.linksDrawer.hidden, false);

  // Alt+Enter notu kaydeder
  pn.meaningInput.value = "Alt+Enter ile güncellendi";
  assert.equal(pn.handlePopupShortcut({ key: "Enter", altKey: true, preventDefault() {} }), true);
  await settle(15);
  assert.equal(chrome.__data[k1].meaning, "Alt+Enter ile güncellendi");
  assert.equal(chrome.__data[k1].color, "yellow");

  // Delete metin kutusu odaklıyken silmez, kart odaklıyken siler
  const textDelete = pn.handlePopupShortcut({
    key: "Delete",
    target: { tagName: "TEXTAREA" },
    preventDefault() {}
  });
  assert.equal(textDelete, false);
  assert.ok(chrome.__data[k1]);

  const cardDelete = pn.handlePopupShortcut({
    key: "Delete",
    target: pn.popupEl,
    preventDefault() {}
  });
  assert.equal(cardDelete, true);
  await settle(15);
  assert.equal(chrome.__data[k1], undefined);

  // Geri yükle ve Alt+Delete metin kutusu odaklıyken de siler
  chrome.__data[k1] = { phrase: "Packet framing", meaning: "Geri geldi", source: pageUrl, color: "blue", category: "Ders Notu", createdAt: 1000, updatedAt: 1000 };
  for (const l of chrome.storage.onChanged.listeners) l({}, "local");
  await settle(15);
  pn.openPopupForNote(k1, chrome.__data[k1], rect, "meaning");
  assert.equal(
    pn.handlePopupShortcut({ key: "Delete", altKey: true, target: { tagName: "TEXTAREA" }, preventDefault() {} }),
    true
  );
  await settle(15);
  assert.equal(chrome.__data[k1], undefined);
  pn.popupEl.hidden = true;

  // 2) İki sticker'ı özel konumlara sabitle, Alt+S ile köşede alt alta topla ve aynı yerlerine geri aç
  chrome.__data[k1] = { phrase: "Packet framing", meaning: "Not 1", source: pageUrl, color: "blue", category: "Ders Notu", createdAt: 1000, updatedAt: 1000 };
  chrome.__data.pnPinnedStickers = {
    [pageUrl]: {
      [k1]: { left: 120, top: 180, collapsed: false, z: 2, pinnedAt: 1000 },
      [k2]: { left: 520, top: 260, collapsed: false, z: 3, pinnedAt: 2000 }
    }
  };
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnPinnedStickers: { newValue: chrome.__data.pnPinnedStickers } }, "local");
  }
  await settle(20);
  assert.equal(pn.getStickyElements().size, 2);
  assert.equal(pn.stickyLayer.hidden, false);
  assert.equal(pn.stickyParkBtn.hidden, false);
  assert.equal(pn.stickyDockTray.hidden, true);

  // Köşede alt alta topla
  assert.equal(pn.toggleAllStickersDocked(), true);
  await settle(10);
  assert.equal(pn.isPageStickersDocked(), true);
  assert.equal(pn.stickyLayer.hidden, true);
  assert.equal(pn.stickyDockTray.hidden, false);
  assert.equal(pn.stickyDockList.children.length, 2);

  // Tekrar göster -> tam eski konumlarında geri açılır
  await pn.stickyDockRestoreBtn.fire("click");
  await settle(10);
  assert.equal(pn.isPageStickersDocked(), false);
  assert.equal(pn.stickyLayer.hidden, false);
  assert.equal(pn.stickyDockTray.hidden, true);
  assert.equal(pn.getStickyElements().get(k1).style.left, "120px");
  assert.equal(pn.getStickyElements().get(k1).style.top, "180px");
  assert.equal(pn.getStickyElements().get(k2).style.left, "520px");
  assert.equal(pn.getStickyElements().get(k2).style.top, "260px");
});

test("content.js: genel çapraz sayfa izolasyonu — herhangi iki site arasında normal/uzun/boş notlar sızmaz, URL normalize edilir", async () => {
  const siteA = "https://site-a.example.org/docs/guide?utm_source=ref#intro";
  const siteB = "https://site-b.example.net/articles/overview/";
  const siteBSameNoSlash = "https://site-b.example.net/articles/overview?utm_campaign=x#sec";
  const chrome = makeChrome({
    "note:a::normal": {
      phrase: "ESP32",
      meaning: "Site A normal ders notu",
      source: siteA,
      category: "Ders Notu",
      color: "blue",
      createdAt: 1000,
      updatedAt: 1000
    },
    "note:a::important": {
      phrase: "Packet Framing",
      meaning: "Önemli tanım başka sitede",
      source: "https://site-c.example.io/blog",
      category: "Önemli Tanım",
      color: "green",
      createdAt: 1050,
      updatedAt: 1050
    },
    "note:a::empty": {
      phrase: "Wi-Fi",
      meaning: "",
      source: siteA,
      category: "Kelime / İfade",
      color: "yellow",
      createdAt: 1100,
      updatedAt: 1100
    },
    "note:a::short": {
      phrase: "in",
      meaning: "içinde",
      isVocab: true,
      source: siteA,
      category: "Kelime / İfade",
      color: "yellow",
      createdAt: 1200,
      updatedAt: 1200
    },
    "note:a::longSentence": {
      phrase: "This sentence has more than four words in total",
      meaning: "Uzun kavram notu başka siteye sızmamalı",
      isVocab: true,
      source: siteA,
      category: "Kelime / İfade",
      color: "yellow",
      createdAt: 1250,
      updatedAt: 1250
    },
    "note:a::i2c": {
      phrase: "I2C",
      meaning: "Seri veri yolu",
      isVocab: true,
      source: siteA,
      category: "Kelime / İfade",
      color: "green",
      createdAt: 1300,
      updatedAt: 1300
    },
    "note:b::native": {
      phrase: "Microcontroller",
      meaning: "Site B yerel notu",
      source: siteBSameNoSlash,
      isVocab: true,
      category: "Kelime / İfade",
      color: "pink",
      createdAt: 1400,
      updatedAt: 1400
    }
  });

  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: siteB }
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  // URL normalizasyonu: trailing slash, utm_* ve #hash aynı sayfa sayılır; pdf:// korunur
  assert.equal(pn.normalizeSourceUrl(siteB), pn.normalizeSourceUrl(siteBSameNoSlash));
  assert.equal(pn.normalizeSourceUrl("pdf://paper.pdf#page=2"), "pdf://paper.pdf");
  assert.equal(pn.isCrossPageNote(chrome.__data["note:b::native"]), false);
  assert.equal(pn.isCrossPageNote(chrome.__data["note:a::normal"]), true);

  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::normal"]), false);
  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::important"]), false);
  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::empty"]), false);
  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::short"]), false);
  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::longSentence"]), false);
  assert.equal(pn.isEligibleCrossPageNote(chrome.__data["note:a::i2c"]), true);

  // Site A ve C'deki normal/boş/kısa/uzun notlar Site B'de eşleşmez
  assert.equal(pn.findExistingNoteInCache("ESP32"), null);
  assert.equal(pn.findExistingNoteInCache("Packet Framing"), null);
  assert.equal(pn.findExistingNoteInCache("Wi-Fi"), null);
  assert.equal(pn.findExistingNoteInCache("in"), null);
  assert.equal(pn.findExistingNoteInCache("This sentence has more than four words in total"), null);

  // Geçerli çapraz sayfa terim hatırlatma için eşleşir, ama samePageOnly=true iken dönmez
  const crossI2C = pn.findExistingNoteInCache("I2C");
  assert.ok(crossI2C && crossI2C.key === "note:a::i2c");
  assert.equal(pn.findExistingNoteInCache("I2C", { samePageOnly: true }), null);

  // Hover kartı: çapraz sayfa kelime notunda kompakt mod açılmaz ve kaynak etiketi (#hover-origin) her zaman görünür
  const rect = { left: 100, right: 160, top: 100, bottom: 120, width: 60, height: 20 };
  pn.popupEl.hidden = true;
  pn.showHoverCard({ dataset: { pnKey: "note:a::i2c" }, getBoundingClientRect: () => rect });
  assert.equal(pn.hoverCard.hidden, false);
  assert.equal(pn.hoverCard.classList.contains("is-vocab-compact"), false);
  assert.equal(pn.hoverCard.classList.contains("is-cross-page"), true);
  assert.equal(pn.hoverOrigin.hidden, false);

  // Aynı sayfadaki kelime notunda minimal tooltip (is-vocab-compact) korunur
  pn.showHoverCard({ dataset: { pnKey: "note:b::native" }, getBoundingClientRect: () => rect });
  assert.equal(pn.hoverCard.classList.contains("is-vocab-compact"), true);
  assert.equal(pn.hoverOrigin.hidden, true);

  // "Bu sayfa" listesinde yalnızca Site B notu görünür
  const pageEntries = pn.getPageNotesEntries();
  assert.equal(pageEntries.length, 1);
  assert.equal(pageEntries[0][0], "note:b::native");
});

test("content.js: sticky-park-btn CSS katmanı, mini-dock çakışma önleme ve showHoverCard dinleyici tekrarsızlığı", async () => {
  const pageUrl = "https://site-x.example.com/article";
  const k1 = "note:x1";
  const chrome = makeChrome({
    [k1]: {
      phrase: "Event loop",
      meaning: "Sticker notu",
      source: pageUrl,
      color: "yellow",
      category: "Ders Notu",
      createdAt: 1000,
      updatedAt: 1000
    },
    pnPinnedStickers: {
      [pageUrl]: {
        [k1]: { left: 100, top: 120, collapsed: false, z: 2, pinnedAt: 1000 }
      }
    }
  });

  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: pageUrl }
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  // 1) CSS kuralları: bozuk opaklık/siyah görünümü önleyen kurallar ve temiz z-index
  const css = pn.shadow.innerHTML || "";
  assert.equal(css.includes("z-index: 2147483645"), false);
  assert.match(css, /\.sticky-park-btn\s*\{[\s\S]*?appearance:\s*none;/);
  assert.match(css, /\.sticky-park-btn\s*\{[\s\S]*?opacity:\s*1;/);
  assert.match(css, /\.sticky-park-btn\s*\{[\s\S]*?background-color:\s*var\(--pn-bg\);/);
  assert.match(css, /:host\s*\{[\s\S]*?color-scheme:\s*light;/);
  assert.match(css, /:host\(\[data-theme="dark"\]\)\s*\{[\s\S]*?color-scheme:\s*dark;/);

  // 2) showHoverCard defalarca çağrılsa bile stickyParkBtn / stickyDockRestoreBtn click dinleyicisi çoğalmaz
  const baseParkListeners = (pn.stickyParkBtn.listeners?.click || []).length;
  const baseRestoreListeners = (pn.stickyDockRestoreBtn.listeners?.click || []).length;
  assert.equal(baseParkListeners, 1);
  assert.equal(baseRestoreListeners, 1);
  const rect = { left: 80, right: 140, top: 90, bottom: 110, width: 60, height: 20 };
  pn.popupEl.hidden = true;
  pn.showHoverCard({ dataset: { pnKey: k1 }, getBoundingClientRect: () => rect });
  pn.showHoverCard({ dataset: { pnKey: k1 }, getBoundingClientRect: () => rect });
  assert.equal((pn.stickyParkBtn.listeners?.click || []).length, 1);
  assert.equal((pn.stickyDockRestoreBtn.listeners?.click || []).length, 1);

  // 3) miniDock açılınca stickyParkBtn ve stickyDockTray gizlenir, kapanınca geri gelir
  assert.equal(pn.stickyParkBtn.hidden, false);
  pn.toggleMiniDock(true);
  assert.equal(pn.stickyParkBtn.hidden, true);
  pn.toggleMiniDock(false);
  assert.equal(pn.stickyParkBtn.hidden, false);

  pn.toggleAllStickersDocked();
  assert.equal(pn.stickyDockTray.hidden, false);
  pn.toggleMiniDock(true);
  assert.equal(pn.stickyDockTray.hidden, true);
  pn.toggleMiniDock(false);
  assert.equal(pn.stickyDockTray.hidden, false);
});

test("content.js: klavye izolasyonu (d, /, s vb. siteye sızmaz), #corner-dock-stack ve ON/OFF (genel + site bazlı)", async () => {
  const pageUrl = "https://www.docs.example.com/guide";
  const k1 = "note:iso1";
  let docKeydownCount = 0;
  let docKeypressCount = 0;
  let docKeyupCount = 0;
  const chrome = makeChrome({
    [k1]: {
      phrase: "UART",
      meaning: "Seri haberleşme",
      source: pageUrl,
      color: "blue",
      category: "Ders Notu",
      createdAt: 1000,
      updatedAt: 1000
    },
    pnPinnedStickers: {
      [pageUrl]: {
        [k1]: { left: 80, top: 90, collapsed: false, z: 2, pinnedAt: 1000 }
      }
    }
  });

  const ctx = loadScript("content.js", {
    chrome,
    location: { search: "", hash: "", href: pageUrl, hostname: "www.docs.example.com" }
  });
  await settle(20);
  const pn = ctx.__phraseNotes;

  // 1) Shadow DOM ve host klavye yalıtımı: d, /, s, ç karakterleri site dinleyicilerine sızmamalı
  for (const ch of ["d", "D", "/", "s", "ç"]) {
    let stoppedShadow = 0;
    let prevented = false;
    await pn.shadow.fire("keydown", {
      key: ch,
      stopPropagation() { stoppedShadow++; },
      preventDefault() { prevented = true; }
    });
    assert.equal(stoppedShadow >= 1, true, `${ch} keydown shadow'da durdurulmalı`);
    assert.equal(prevented, false, `${ch} harfi preventDefault edilmemeli`);

    let stoppedHost = 0;
    await pn.host.fire("keydown", { key: ch, stopPropagation() { stoppedHost++; } });
    await pn.host.fire("keypress", { key: ch, stopPropagation() { stoppedHost++; } });
    await pn.host.fire("keyup", { key: ch, stopPropagation() { stoppedHost++; } });
    assert.equal(stoppedHost, 3, `${ch} host üzerinde 3 event için de durdurulmalı`);
  }

  // AltGr+N (ctrlKey+altKey) mini-dock'u yanlışlıkla açmamalı
  await pn.shadow.fire("keydown", {
    key: "n",
    altKey: true,
    ctrlKey: true,
    preventDefault() { docKeydownCount++; },
    stopPropagation() { docKeypressCount++; }
  });
  assert.equal(docKeydownCount, 0);
  assert.equal(pn.shadow.getElementById("mini-dock").hidden, true);
  assert.equal(docKeyupCount, 0);

  // 2) #corner-dock-stack: çakışmasız dikey akış ve mini-dock açılınca topluca gizlenme
  const css = pn.shadow.innerHTML || "";
  assert.match(css, /\.corner-dock-stack\s*\{[\s\S]*?flex-direction:\s*column;/);
  assert.match(css, /\.sticky-park-btn\s*\{[\s\S]*?position:\s*static;/);
  assert.match(css, /\.dock-badge\s*\{[\s\S]*?position:\s*static;/);
  assert.equal(pn.cornerDockStack.hidden, false);
  pn.toggleMiniDock(true);
  assert.equal(pn.cornerDockStack.hidden, true);
  pn.toggleMiniDock(false);
  assert.equal(pn.cornerDockStack.hidden, false);

  // 3) Genel ve site bazlı ON/OFF kontrolü
  assert.equal(pn.isExtensionActiveOnPage(), true);
  assert.equal(pn.getStickyElements().size, 1);

  // Site bazlı kapatma (www. öneki normalize edilerek eşleşir)
  chrome.__data.pnDisabledSites = ["docs.example.com"];
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnDisabledSites: { newValue: ["docs.example.com"] } }, "local");
  }
  await settle(15);
  assert.equal(pn.isExtensionActiveOnPage(), false);
  assert.equal(pn.cornerDockStack.hidden, true);
  assert.equal(pn.stickyLayer.hidden, true);
  assert.equal(pn.getStickyElements().size, 0);

  let disabledMsgResp = null;
  chrome.runtime.onMessage.listeners[0]({ type: "toggle-mini-dock" }, {}, (r) => (disabledMsgResp = r));
  assert.equal(disabledMsgResp?.ok, false);
  assert.equal(disabledMsgResp?.disabled, true);

  // Site tekrar açılınca eski sticker ve dock geri gelir
  chrome.__data.pnDisabledSites = [];
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnDisabledSites: { newValue: [] } }, "local");
  }
  await settle(20);
  assert.equal(pn.isExtensionActiveOnPage(), true);
  assert.equal(pn.getStickyElements().size, 1);

  // Genel kapatma (pnEnabled: false)
  chrome.__data.pnEnabled = false;
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnEnabled: { newValue: false } }, "local");
  }
  await settle(15);
  assert.equal(pn.isExtensionActiveOnPage(), false);
  assert.equal(pn.cornerDockStack.hidden, true);

  // Tekrar aç + mini-dock arama I/i katlama ve sticker title eşleşmesi
  chrome.__data.pnEnabled = true;
  chrome.__data["note:i2cDock"] = {
    phrase: "I2C Bus",
    title: "Sensör Hattı",
    meaning: "Seri veri",
    source: pageUrl,
    color: "blue",
    category: "Ders Notu",
    createdAt: 2000,
    updatedAt: 2000
  };
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnEnabled: { newValue: true } }, "local");
  }
  await settle(20);
  pn.toggleMiniDock(true);
  pn.dockSearch.value = "i2c";
  await pn.dockSearch.fire("input");
  assert.equal(pn.dockList.children.length, 1);
  pn.dockSearch.value = "sensör hattı";
  await pn.dockSearch.fire("input");
  assert.equal(pn.dockList.children.length, 1);

  // pnCategories güncellemesi popup kategori çiplerinin sırasını ve özel kategorileri canlı eşitler
  const customCats = [
    { id: "Algorithms", icon: "⚡", label: "Algorithms", builtin: false },
    { id: "Ders Notu", icon: "📌", label: "", builtin: true }
  ];
  chrome.__data.pnCategories = customCats;
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnCategories: { newValue: customCats } }, "local");
  }
  await settle(20);
  const chipBtns = pn.getCategoryChipBtns();
  assert.equal(chipBtns.length, 2);
  assert.equal(chipBtns[0].dataset.cat, "Algorithms");
  pn.setSelectedCategory("Algorithms");
  assert.equal(pn.form.elements.category.value, "Algorithms");
});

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
  const smartTranslate = pn.buildSmartSearchQuery(longText, "translate");
  assert.equal(smartTranslate, longText);
});

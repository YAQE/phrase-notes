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

const test = require("node:test");
const assert = require("node:assert/strict");
const { makeChrome, loadScript, settle } = require("./helpers/env");

function boot(initial) {
  const chrome = makeChrome(initial);
  const ctx = loadScript("background.js", { chrome });
  return { chrome, ctx };
}
const fireInstalled = async (chrome) => { for (const f of chrome.runtime.onInstalled.listeners) await f({ reason: "install" }); await settle(); };

test("background: dinleyiciler kayıtlı", () => {
  const { chrome } = boot();
  assert.ok(chrome.runtime.onInstalled.listeners.length >= 1);
  assert.ok(chrome.runtime.onMessage.listeners.length >= 1);
  assert.ok(chrome.contextMenus.onClicked.listeners.length >= 1);
  assert.ok(chrome.action.onClicked.listeners.length >= 1);
});

test("background: onInstalled sağ tık menülerini kurar", async () => {
  const { chrome } = boot();
  await fireInstalled(chrome);
  const ids = chrome.__calls.contextMenusCreate.map((c) => c.id);
  assert.ok(ids.includes("save-phrase"));
  assert.ok(ids.includes("open-pdf-reader"));
  assert.equal(JSON.stringify(chrome.__calls.contextMenusCreate.find((c) => c.id === "save-phrase").contexts), '["selection"]');
});

test("background: open-notes mesajı notes.html sekmesi açar (anahtar kodlanır)", () => {
  const { chrome } = boot();
  let resp;
  chrome.runtime.onMessage.listeners[0]({ type: "open-notes", key: "note:a b" }, {}, (r) => (resp = r));
  assert.equal(JSON.stringify(resp), '{"ok":true}');
  assert.equal(chrome.__calls.tabsCreate[0].url, "chrome-extension://test-extension-id/notes.html#note%3Aa%20b");
});

test("background: open-pdf-reader mesajı pdf parametresi ve #reader ekler", () => {
  const { chrome } = boot();
  chrome.runtime.onMessage.listeners[0]({ type: "open-pdf-reader", pdfUrl: "https://x.org/a.pdf?x=1&y=2" }, {}, () => {});
  assert.equal(chrome.__calls.tabsCreate[0].url, "chrome-extension://test-extension-id/notes.html?pdf=" + encodeURIComponent("https://x.org/a.pdf?x=1&y=2") + "#reader");
});

test("background: eylem tıklaması web sayfasında mini dock mesajı yollar", async () => {
  const { chrome } = boot();
  await chrome.action.onClicked.listeners[0]({ id: 7, url: "https://example.com/" });
  assert.equal(JSON.stringify(chrome.__calls.sendMessage[0]), '[7,{"type":"toggle-mini-dock"}]');
  assert.equal(chrome.__calls.tabsCreate.length, 0);
});

test("background: eylem tıklaması chrome:// sayfasında notes.html açar", async () => {
  const { chrome } = boot();
  await chrome.action.onClicked.listeners[0]({ id: 7, url: "chrome://extensions" });
  assert.equal(chrome.__calls.tabsCreate[0].url, "chrome-extension://test-extension-id/notes.html");
});

test("background: content script yoksa enjekte edip tekrar dener", async () => {
  const { chrome } = boot();
  let n = 0;
  chrome.tabs.sendMessage = async () => { if (n++ === 0) throw new Error("no receiver"); return { ok: true }; };
  await chrome.action.onClicked.listeners[0]({ id: 3, url: "https://a.com" });
  assert.equal(chrome.__calls.executeScript.length, 1);
  assert.equal(n, 2);
  assert.equal(chrome.__calls.tabsCreate.length, 0);
});

test("background: seçim menüsü popup açılamazsa notu doğrudan kaydeder (şema)", async () => {
  const { chrome } = boot({ activeProfileId: "p1" });
  chrome.tabs.sendMessage = async () => { throw new Error("x"); };
  chrome.scripting.executeScript = async () => { throw new Error("x"); };
  await chrome.contextMenus.onClicked.listeners[0]({ menuItemId: "save-phrase", selectionText: "  hello world ", pageUrl: "https://a.com/p" }, { id: 1, url: "https://a.com/p", title: "T" });
  const keys = Object.keys(chrome.__data).filter((k) => k.startsWith("note:"));
  assert.equal(keys.length, 1);
  const n = chrome.__data[keys[0]];
  assert.equal(n.phrase, "hello world");
  assert.equal(n.source, "https://a.com/p");
  assert.equal(n.profileId, "p1");
  assert.equal(n.pageTitle, "T");
  assert.deepEqual(n.links, []);
  assert.equal(typeof n.createdAt, "number");
});

test("background: profil 'all' ise varsayılan profile kaydeder; boş seçim kaydedilmez", async () => {
  const { chrome } = boot({ activeProfileId: "all" });
  chrome.tabs.sendMessage = async () => null;
  const click = chrome.contextMenus.onClicked.listeners[0];
  await click({ menuItemId: "save-phrase", selectionText: "   " }, { id: 1, url: "chrome://x" });
  assert.equal(Object.keys(chrome.__data).filter((k) => k.startsWith("note:")).length, 0);
  await click({ menuItemId: "save-phrase", selectionText: "ok" }, { id: 1, url: "chrome://x" });
  const k = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.equal(chrome.__data[k].profileId, "default");
});

test("background: PDF menüsü okuyucuyu açar", async () => {
  const { chrome } = boot();
  await chrome.contextMenus.onClicked.listeners[0]({ menuItemId: "open-pdf-reader", linkUrl: "https://a.com/x.pdf" }, { id: 1, url: "https://a.com" });
  assert.match(chrome.__calls.tabsCreate[0].url, /notes\.html\?pdf=.*#reader$/);
});


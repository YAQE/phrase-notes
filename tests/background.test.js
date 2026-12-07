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

test("background: translate-text Google Translate yanıtını ayrıştırır, önbelleğe alır ve MyMemory'ye geri düşer", async () => {
  let fetchCalls = 0;
  const mockFetch = async (url) => {
    fetchCalls++;
    if (String(url).includes("translate.googleapis.com")) {
      return {
        ok: true,
        async json() {
          return [
            [["ivmeölçer", "accelerometer", null, null, 1]],
            [["isim", ["akselerometre", "ivme ölçer"]]],
            "en"
          ];
        }
      };
    }
    return { ok: false };
  };
  const chrome = makeChrome();
  loadScript("background.js", { chrome, extra: { fetch: mockFetch } });

  const resp1 = await new Promise((resolve) => {
    const keep = chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "accelerometer", targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
    assert.equal(keep, true);
  });
  assert.equal(resp1.ok, true);
  assert.equal(resp1.translation, "ivmeölçer");
  assert.equal(resp1.detectedLang, "en");
  assert.equal(JSON.stringify(resp1.alternatives), JSON.stringify(["akselerometre", "ivme ölçer"]));
  assert.equal(fetchCalls, 1);

  // Aynı kelime ikinci kez önbellekten gelir (fetch çağrılmaz)
  const resp2 = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "Accelerometer", targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
  });
  assert.equal(resp2.ok, true);
  assert.equal(resp2.translation, "ivmeölçer");
  assert.equal(fetchCalls, 1);

  // Birincil başarısızsa MyMemory yedeği çalışır
  const fallbackFetch = async (url) => {
    if (String(url).includes("translate.googleapis.com")) throw new Error("down");
    return {
      ok: true,
      async json() {
        return { responseData: { translatedText: "jiroskop" } };
      }
    };
  };
  const chrome2 = makeChrome();
  loadScript("background.js", { chrome: chrome2, extra: { fetch: fallbackFetch } });
  const resp3 = await new Promise((resolve) => {
    chrome2.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "gyroscope", targetLang: "tr" },
      {},
      resolve
    );
  });
  assert.equal(resp3.ok, true);
  assert.equal(resp3.translation, "jiroskop");
});

test("background: save-vocab-translation sağ tık menüsü kurulur ve PDF sekmesinde çeviriyle doğrudan kaydeder", async () => {
  const chrome = makeChrome({ pnTargetLang: "tr", activeProfileId: "default" });
  chrome.tabs.sendMessage = async () => { throw new Error("no content script"); };
  chrome.scripting.executeScript = async () => { throw new Error("cannot inject into pdf"); };
  const mockFetch = async () => ({
    ok: true,
    async json() {
      return [[["ivmeölçer", "accelerometer"]], [["isim", ["akselerometre"]]], "en"];
    }
  });
  loadScript("background.js", { chrome, extra: { fetch: mockFetch } });

  await fireInstalled(chrome);
  const ids = chrome.__calls.contextMenusCreate.map((c) => c.id);
  assert.ok(ids.includes("save-vocab-translation"));

  await chrome.contextMenus.onClicked.listeners[0](
    { menuItemId: "save-vocab-translation", selectionText: "accelerometer", pageUrl: "https://example.com/imu.pdf" },
    { id: 9, url: "https://example.com/imu.pdf", title: "IMU Datasheet" }
  );
  const key = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.ok(key);
  const saved = chrome.__data[key];
  assert.equal(saved.phrase, "accelerometer");
  assert.equal(saved.meaning, "ivmeölçer");
  assert.equal(saved.isVocab, true);
  assert.equal(saved.color, "yellow");
  assert.equal(saved.category, "Kelime / İfade");
  assert.equal(saved.sourceLang, "en");
  assert.equal(saved.targetLang, "tr");
});

test("background: translate-text aksansız Türkçe kelimede (bilgisayar) detectedLang === targetLang görünce otomatik en'e çevirir", async () => {
  const calls = [];
  const mockFetch = async (url) => {
    const s = String(url);
    calls.push(s);
    if (s.includes("tl=tr")) {
      return {
        ok: true,
        async json() {
          return [[["bilgisayar", "bilgisayar"]], null, "tr"];
        }
      };
    }
    if (s.includes("sl=tr") && s.includes("tl=en")) {
      return {
        ok: true,
        async json() {
          return [[["computer", "bilgisayar"]], [["isim", ["PC"]]], "tr"];
        }
      };
    }
    return { ok: false };
  };
  const chrome = makeChrome();
  loadScript("background.js", { chrome, extra: { fetch: mockFetch } });

  const resp = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "bilgisayar", targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
  });
  assert.equal(resp.ok, true);
  assert.equal(resp.translation, "computer");
  assert.equal(resp.detectedLang, "tr");
  assert.equal(resp.targetLang, "en");
  assert.equal(calls.length, 2);

  // İkinci çağrı önbellekten gelir
  const resp2 = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "bilgisayar", targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
  });
  assert.equal(resp2.translation, "computer");
  assert.equal(calls.length, 2);
});


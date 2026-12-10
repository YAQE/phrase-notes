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

test("background: translate-text kelime türü (pos) ve örnek cümle (dt=ex) HTML temizliği ile döner", async () => {
  const calls = [];
  const mockFetch = async (url) => {
    calls.push(String(url));
    return {
      ok: true,
      async json() {
        const arr = [];
        arr[0] = [["dayanıklı", "resilient"]];
        arr[1] = [["sıfat", ["esnek", "sağlam"]]];
        arr[2] = "en";
        arr[13] = [[
          ["A very long example sentence that exceeds the one hundred and forty character limit so it should be skipped by extractBestExample in favor of a shorter one."],
          ["She is remarkably <b>resilient</b> under pressure."]
        ]];
        return arr;
      }
    };
  };
  const chrome = makeChrome({ pnTargetLang: "tr" });
  chrome.tabs.sendMessage = async () => { throw new Error("no content script"); };
  chrome.scripting.executeScript = async () => { throw new Error("cannot inject into pdf"); };
  loadScript("background.js", { chrome, extra: { fetch: mockFetch } });

  const resp = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: "resilient", targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
  });
  assert.equal(resp.ok, true);
  assert.equal(resp.translation, "dayanıklı");
  assert.equal(resp.pos, "adjective");
  assert.equal(resp.example, "She is remarkably resilient under pressure.");
  assert.ok(calls[0].includes("dt=ex"));

  await chrome.contextMenus.onClicked.listeners[0](
    { menuItemId: "save-vocab-translation", selectionText: "resilient", pageUrl: "https://example.com/p.pdf" },
    { id: 4, url: "https://example.com/p.pdf", title: "Paper" }
  );
  const key = Object.keys(chrome.__data).find((k) => k.startsWith("note:"));
  assert.ok(key);
  assert.equal(chrome.__data[key].example, "She is remarkably resilient under pressure.");
  assert.equal(chrome.__data[key].pos, "adjective");
});

test("background: translate-text >350 karakterlik çok cümleli paragrafı tam çevirir ve dt=t kullanır", async () => {
  const calls = [];
  const longPara =
    "First sentence explains the ESP-NOW wireless protocol in detail for embedded engineers. " +
    "Second sentence describes low-power peer-to-peer communication without a router or handshake. " +
    "Third sentence shows how packets are acknowledged reliably across sensors and microcontrollers in industrial telemetry setups.";
  assert.ok(longPara.length > 300);

  const mockFetch = async (url) => {
    calls.push(String(url));
    return {
      ok: true,
      async json() {
        return [
          [
            ["İlk cümle ESP-NOW protokolünü açıklar. ", "First sentence..."],
            ["İkinci cümle düşük güçlü iletişimi anlatır. ", "Second sentence..."],
            ["Üçüncü cümle paket onayını gösterir.", "Third sentence..."]
          ],
          null,
          "en"
        ];
      }
    };
  };
  const chrome = makeChrome({ pnTargetLang: "tr" });
  loadScript("background.js", { chrome, extra: { fetch: mockFetch } });

  const resp = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0](
      { type: "translate-text", text: longPara, targetLang: "tr", sourceLang: "auto" },
      {},
      resolve
    );
  });
  assert.equal(resp.ok, true);
  assert.ok(resp.translation.includes("İlk cümle"));
  assert.ok(resp.translation.includes("Üçüncü cümle"));
  assert.equal(calls.length, 1);
  assert.ok(calls[0].includes("&dt=t&"));
  assert.equal(calls[0].includes("dt=bd"), false);
});

test("background: ON/OFF badge ('OFF' / '') ve toggle-mini-dock-tab mesajı çalışır", async () => {
  const { chrome } = boot({
    pnEnabled: true,
    pnDisabledSites: ["muted.example.com"]
  });
  chrome.tabs.query = async () => [
    { id: 10, url: "https://muted.example.com/page" },
    { id: 11, url: "https://active.example.org/docs" }
  ];

  // storage onChanged ile badge güncellemesi
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnDisabledSites: { newValue: ["muted.example.com"] } }, "local");
  }
  await settle(15);
  assert.ok(chrome.__calls.badge.some(([k, o]) => k === "text" && o.tabId === 10 && o.text === "OFF"));
  assert.ok(chrome.__calls.badge.some(([k, o]) => k === "text" && o.tabId === 11 && o.text === ""));

  // Global kapatılınca aktif site de OFF rozeti alır
  chrome.__calls.badge.length = 0;
  chrome.__data.pnEnabled = false;
  for (const l of chrome.storage.onChanged.listeners) {
    l({ pnEnabled: { newValue: false } }, "local");
  }
  await settle(15);
  assert.ok(chrome.__calls.badge.some(([k, o]) => k === "text" && o.tabId === 11 && o.text === "OFF"));

  // toggle-mini-dock-tab mesajı ilgili sekmeye toggle-mini-dock yollar
  const dockResp = await new Promise((resolve) => {
    chrome.runtime.onMessage.listeners[0]({ type: "toggle-mini-dock-tab", tabId: 11 }, {}, resolve);
  });
  assert.equal(dockResp.ok, true);
  assert.equal(JSON.stringify(chrome.__calls.sendMessage[0]), '[11,{"type":"toggle-mini-dock"}]');
});

test("popup.js: genel ON/OFF ve site bazlı ON/OFF anahtarları storage'ı günceller ve sayıları hesaplar", async () => {
  const { makeEl, makeDocument } = require("./helpers/env");
  const doc = makeDocument();
  const ids = [
    "status-pill", "lang-toggle-btn", "global-toggle", "global-sub",
    "site-card", "site-host", "site-sub", "site-toggle",
    "non-web-note", "stat-site", "stat-total", "open-dock-btn", "open-panel-btn"
  ];
  const elMap = Object.fromEntries(ids.map((id) => [id, makeEl("div")]));
  elMap["global-toggle"] = makeEl("input");
  elMap["site-toggle"] = makeEl("input");
  elMap["open-dock-btn"] = makeEl("button");
  elMap["open-panel-btn"] = makeEl("button");
  elMap["lang-toggle-btn"] = makeEl("button");
  doc.getElementById = (id) => elMap[id] || null;
  doc.querySelectorAll = () => [];

  const chrome = makeChrome({
    pnEnabled: true,
    pnDisabledSites: [],
    pnLang: "tr",
    "note:1": { phrase: "a", source: "https://www.docs.example.com/1", createdAt: 1000 },
    "note:2": { phrase: "b", source: "https://other.example.org/x", createdAt: 1100 }
  });
  chrome.tabs.query = async () => [{ id: 5, url: "https://docs.example.com/2" }];

  const ctx = loadScript("popup.js", { chrome, extra: { document: doc } });
  await settle(20);
  const pop = ctx.__phraseNotesPopup;
  assert.ok(pop);
  assert.equal(pop.getState().currentHost, "docs.example.com");
  assert.equal(pop.getState().siteNotesCount, 1);
  assert.equal(pop.getState().totalNotesCount, 2);
  assert.equal(elMap["global-toggle"].checked, true);
  assert.equal(elMap["site-toggle"].checked, true);

  // Site bazlı kapat
  await pop.setSiteEnabled(false);
  assert.deepEqual(chrome.__data.pnDisabledSites, ["docs.example.com"]);
  assert.equal(elMap["open-dock-btn"].disabled, true);

  // Tekrar aç
  await pop.setSiteEnabled(true);
  assert.deepEqual(chrome.__data.pnDisabledSites, []);
  assert.equal(elMap["open-dock-btn"].disabled, false);

  // Genel kapat
  await pop.setGlobalEnabled(false);
  assert.equal(chrome.__data.pnEnabled, false);
  assert.equal(elMap["site-toggle"].disabled, true);
  assert.equal(elMap["open-dock-btn"].disabled, true);
});


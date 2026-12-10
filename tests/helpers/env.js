// Bağımlılıksız chrome.* + DOM mock'ları ve kaynak dosyaları vm içinde yükleyen yardımcılar.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..", "..");

// ---------- Basit DOM elemanı mock'u ----------
function makeEl(tag = "div") {
  const listeners = {};
  const classes = new Set();
  const base = {
    __isMock: true,
    tagName: String(tag).toUpperCase(),
    id: "",
    hidden: false,
    value: "",
    textContent: "",
    innerHTML: "",
    className: "",
    disabled: false,
    checked: false,
    files: null,
    href: "",
    dataset: {},
    style: new Proxy({}, { get: (t, k) => (k === "setProperty" ? () => {} : t[k]), set: (t, k, v) => ((t[k] = v), true) }),
    children: [],
    childNodes: [],
    attributes: {},
    listeners,
    classList: {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (c, force) => {
        const on = force === undefined ? !classes.has(c) : !!force;
        on ? classes.add(c) : classes.delete(c);
        return on;
      },
      contains: (c) => classes.has(c),
    },
    addEventListener(type, fn) {
      (listeners[type] ||= []).push(fn);
    },
    removeEventListener() {},
    async fire(type, ev = {}) {
      for (const fn of listeners[type] || []) await fn({ target: base, preventDefault() {}, stopPropagation() {}, ...ev });
    },
    setAttribute(k, v) { base.attributes[k] = String(v); },
    getAttribute(k) { return k in base.attributes ? base.attributes[k] : null; },
    removeAttribute(k) { delete base.attributes[k]; },
    hasAttribute(k) { return k in base.attributes; },
    appendChild(c) { base.children.push(c); base.childNodes.push(c); return c; },
    append(...cs) { cs.forEach((c) => base.appendChild(c)); },
    prepend(...cs) { cs.forEach((c) => base.children.unshift(c)); },
    replaceChildren(...cs) { base.children.length = 0; base.childNodes.length = 0; cs.forEach((c) => base.appendChild(c)); },
    remove() {},
    focus() {}, blur() {}, click() { base.clicked = true; }, scrollIntoView() {}, select() {},
    closest() { return null; },
    contains() { return false; },
    matches() { return false; },
    getBoundingClientRect: () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }),
    querySelector: (sel) => cache(base.__q, sel),
    querySelectorAll: () => [],
    getElementById: (id) => cache(base.__q, '#' + id),
    cloneNode: () => makeEl(tag),
    insertAdjacentElement() {}, insertBefore(c) { return base.appendChild(c); },
    attachShadow() { return makeEl("shadow"); },
  };
  base.__q = {};
  base.elements = new Proxy({}, { get: (t, k) => (typeof k === 'string' ? cache(base.__q, 'elements.' + k) : undefined) });
  for (const p of ["parentElement", "parentNode", "nextElementSibling", "previousElementSibling", "firstElementChild", "lastElementChild", "offsetParent"]) {
    let v; Object.defineProperty(base, p, { get: () => (v ||= makeEl(p)), set: (x) => (v = x), configurable: true });
  }
  base.content = { querySelectorAll: () => [], querySelector: () => null, cloneNode: () => makeEl("fragment"), firstElementChild: null };
  return base;
}
function cache(store, sel) {
  return (store[sel] ||= makeEl(sel));
}

function makeDocument() {
  const store = {};
  const byId = {};
  const doc = {
    __store: store,
    readyState: "complete",
    activeElement: null,
    body: makeEl("body"),
    documentElement: makeEl("html"),
    head: makeEl("head"),
    title: "",
    createElement: (t) => makeEl(t),
    createElementNS: (_n, t) => makeEl(t),
    createTextNode: (t) => ({ textContent: t }),
    createTreeWalker: () => ({ nextNode: () => null, currentNode: null }),
    createDocumentFragment: () => makeEl("fragment"),
    querySelector: (sel) => cache(store, sel),
    querySelectorAll: () => [],
    getElementById: (id) => byId[id] || null,
    addEventListener: () => {},
    removeEventListener: () => {},
    execCommand: () => true,
  };
  return doc;
}

// ---------- chrome.* mock'u ----------
function makeChrome(initial = {}) {
  const data = { ...initial };
  const calls = { tabsCreate: [], contextMenusCreate: [], executeScript: [], sendMessage: [], badge: [] };
  const ev = () => {
    const ls = [];
    return { listeners: ls, addListener: (f) => ls.push(f), removeListener() {}, hasListener: () => false };
  };
  const pick = (keys) => {
    if (keys == null) return { ...data };
    if (typeof keys === "string") keys = [keys];
    if (Array.isArray(keys)) return Object.fromEntries(keys.filter((k) => k in data).map((k) => [k, data[k]]));
    return Object.fromEntries(Object.keys(keys).map((k) => [k, k in data ? data[k] : keys[k]]));
  };
  const chrome = {
    __data: data,
    __calls: calls,
    runtime: {
      id: "test-extension-id",
      lastError: null,
      onInstalled: ev(),
      onStartup: ev(),
      onMessage: ev(),
      getURL: (p) => "chrome-extension://test-extension-id/" + p,
      sendMessage: async () => ({ ok: true }),
    },
    storage: {
      onChanged: ev(),
      local: {
        get: async (keys) => pick(keys),
        set: async (obj) => { Object.assign(data, JSON.parse(JSON.stringify(obj))); },
        remove: async (keys) => { [].concat(keys).forEach((k) => delete data[k]); },
        clear: async () => { for (const k of Object.keys(data)) delete data[k]; },
      },
    },
    contextMenus: {
      onClicked: ev(),
      removeAll: (cb) => cb && cb(),
      create: (o) => { calls.contextMenusCreate.push(o); },
    },
    action: {
      onClicked: ev(),
      setBadgeText: async (o) => { calls.badge.push(["text", o]); },
      setBadgeBackgroundColor: async (o) => { calls.badge.push(["bg", o]); },
      setBadgeTextColor: async (o) => { calls.badge.push(["fg", o]); },
    },
    commands: { onCommand: ev() },
    tabs: {
      query: async () => [],
      create: async (o) => { calls.tabsCreate.push(o); return { id: 1, ...o }; },
      sendMessage: async (id, msg) => { calls.sendMessage.push([id, msg]); return { ok: true }; },
      onActivated: ev(),
      onUpdated: ev(),
    },
    scripting: { executeScript: async (o) => { calls.executeScript.push(o); } },
  };
  return chrome;
}

// Gerçek yükleme sırasını taklit eder: notes.html script sırası / manifest content_scripts sırası.
function scriptsFor(name) {
  if (name === "popup.js") {
    return ["i18n.js", "popup.js"];
  }
  if (name === "i18n.js" || name === "background.js" || name === "notes-i18n.js") {
    if (name === "background.js") {
      const bg = readSrc(name); const m = bg.match(/importScripts\(([^)]*)\)/);
      return [...(m ? [...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]) : []), name];
    }
    return [name];
  }
  let list;
  if (name === "notes.js") list = [...readSrc("notes.html").matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]).filter((s) => !s.startsWith("lib/"));
  else list = (JSON.parse(readSrc("manifest.json")).content_scripts[0].js || []);
  if (!list.includes(name)) list.push(name);
  return list.slice(0, list.indexOf(name) + 1);
}

function readSrc(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

// Kaynağı vm bağlamında çalıştırır; üst düzey function/var bildirimleri ctx üzerinde görünür.
// const/let bildirimleri için ctx.eval('ad') kullan.
function loadScript(name, { chrome = makeChrome(), extra = {}, location } = {}) {
  const document = makeDocument();
  const window = { addEventListener() {}, dispatchEvent() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), getSelection: () => ({ toString: () => "", rangeCount: 0 }), innerWidth: 1280, innerHeight: 800, getComputedStyle: () => ({ getPropertyValue: () => "" }) };
  const loc = location || { search: "", hash: "", href: "chrome-extension://test-extension-id/notes.html" };
  const blobs = [];
  const sandbox = {
    chrome, document, window, location: loc,
    navigator: { clipboard: { writeText: async (t) => { sandbox.__clipboard = t; } }, userAgent: "node-test" },
    console, setTimeout: (f) => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    requestAnimationFrame: (f) => 0, queueMicrotask,
    URL, URLSearchParams, Blob: class { constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type; blobs.push(this); } },
    CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } },
    Event: class { constructor(t) { this.type = t; } },
    MutationObserver: class { observe() {} disconnect() {} },
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    FileReader: class {},
    crypto: { randomUUID: () => require("node:crypto").randomUUID() },
    NodeFilter: { SHOW_TEXT: 4, FILTER_ACCEPT: 1, FILTER_REJECT: 2, FILTER_SKIP: 3 },
    Intl, JSON, Date, Math, Promise,
    __blobs: blobs,
    ...extra,
  };
  for (const k of Object.keys(window)) if (!(k in sandbox)) sandbox[k] = window[k];
  Object.assign(sandbox, { addEventListener() {}, removeEventListener() {}, dispatchEvent() {}, scrollTo() {}, open() {}, alert() {}, confirm: () => true, prompt: () => null });
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  sandbox.URL = Object.assign(URL, { createObjectURL: () => "blob:mock", revokeObjectURL() {} });
  const ctx = vm.createContext(sandbox);
  for (const dep of scriptsFor(name)) vm.runInContext(readSrc(dep), ctx, { filename: dep });
  ctx.eval = (src) => vm.runInContext(src, ctx);
  return ctx;
}

const tick = () => new Promise((r) => setImmediate(r));
async function settle(n = 10) { for (let i = 0; i < n; i++) await tick(); }

module.exports = { ROOT, makeEl, makeDocument, makeChrome, loadScript, readSrc, tick, settle };






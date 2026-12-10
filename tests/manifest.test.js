const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { ROOT } = require("./helpers/env");

const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
const exists = (p) => fs.existsSync(path.join(ROOT, p));

test("manifest: MV3 ve zorunlu alanlar", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.ok(manifest.name && manifest.name.length <= 75, "name");
  assert.match(manifest.version, /^\d+(\.\d+){0,3}$/);
  assert.ok(manifest.description && manifest.description.length <= 132, "description <=132 karakter (mağaza sınırı)");
});

test("manifest: service worker dosyası var", () => {
  assert.ok(manifest.background && exists(manifest.background.service_worker));
});

test("manifest: content script dosyaları var ve match pattern geçerli", () => {
  assert.ok(Array.isArray(manifest.content_scripts) && manifest.content_scripts.length);
  for (const cs of manifest.content_scripts) {
    for (const j of cs.js || []) assert.ok(exists(j), j + " yok");
    for (const c of cs.css || []) assert.ok(exists(c), c + " yok");
    for (const m of cs.matches) assert.match(m, /^(\*|https?|file|ftp):\/\/[^/]*\/.*$/, "geçersiz pattern: " + m);
  }
});

test("manifest: izinler bilinen MV3 izinleri", () => {
  const known = new Set(["activeTab", "alarms", "contextMenus", "storage", "unlimitedStorage", "scripting", "tabs", "commands", "clipboardWrite", "downloads", "notifications", "sidePanel"]);
  for (const p of manifest.permissions || []) assert.ok(known.has(p), "bilinmeyen izin: " + p);
  assert.ok(!("host_permissions" in manifest) || Array.isArray(manifest.host_permissions));
  assert.ok(!manifest.permissions.includes("<all_urls>"), "<all_urls> host_permissions'a ait");
});

test("manifest: kullanılan API'ler için izin var", () => {
  const bg = fs.readFileSync(path.join(ROOT, manifest.background.service_worker), "utf8");
  const perms = new Set(manifest.permissions || []);
  const need = { contextMenus: /chrome\.contextMenus|api\.contextMenus/, storage: /\.storage\./, scripting: /\.scripting\./ };
  for (const [perm, re] of Object.entries(need)) if (re.test(bg)) assert.ok(perms.has(perm), `background.js ${perm} kullanıyor ama izin yok`);
});

test("manifest: action ve (varsa) ikonlar/komutlar geçerli", () => {
  assert.ok(manifest.action);
  const files = [];
  if (manifest.icons) files.push(...Object.values(manifest.icons));
  if (manifest.action.default_icon) files.push(...(typeof manifest.action.default_icon === "string" ? [manifest.action.default_icon] : Object.values(manifest.action.default_icon)));
  if (manifest.action.default_popup) files.push(manifest.action.default_popup);
  for (const f of files) assert.ok(exists(f), f + " yok");
  for (const [name, c] of Object.entries(manifest.commands || {})) {
    if (name === "_execute_action") continue;
    assert.ok(c.description, name + " açıklaması yok");
  }
});

test("manifest: web_accessible_resources / CSP dosyaları var", () => {
  for (const w of manifest.web_accessible_resources || []) for (const r of w.resources) if (!r.includes("*")) assert.ok(exists(r), r + " yok");
  if (manifest.options_page) assert.ok(exists(manifest.options_page));
});

test("proje: notes.html'in referans verdiği yerel dosyalar var", () => {
  const html = fs.readFileSync(path.join(ROOT, "notes.html"), "utf8");
  const refs = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|data:|chrome-extension:|\/\/)/.test(u));
  assert.ok(refs.includes("notes.js"));
  for (const r of refs) assert.ok(exists(r), `notes.html -> ${r} yok`);
});

test("proje: notes.html ve popup.html inline script/handler içermez (MV3 CSP)", () => {
  for (const h of ["notes.html", "popup.html"]) {
    const html = fs.readFileSync(path.join(ROOT, h), "utf8");
    assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/i.test(html), h + " inline <script> var");
    assert.ok(!/\son(click|change|input|load|submit)=/i.test(html), h + " inline event handler var");
  }
});

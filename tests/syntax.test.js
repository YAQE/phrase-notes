const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { ROOT } = require("./helpers/env");

const files = ["background.js", "content.js", "notes.js", "popup.js"].filter((f) => fs.existsSync(path.join(ROOT, f)));
for (const f of files) {
  test(`node --check ${f}`, () => {
    const r = spawnSync(process.execPath, ["--check", path.join(ROOT, f)], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
  });
}

test("manifest.json geçerli JSON", () => {
  JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.json"), "utf8"));
});

test("kaynaklarda eval / new Function yok (MV3 CSP)", () => {
  for (const f of files) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.ok(!/(^|[^.\w])eval\s*\(/.test(src), f + " eval kullanıyor");
    assert.ok(!/new Function\s*\(/.test(src), f + " new Function kullanıyor");
  }
});

test("kaynaklarda uzak (CDN) script yüklenmiyor", () => {
  for (const f of [...files, "notes.html", "popup.html"].filter((p) => fs.existsSync(path.join(ROOT, p)))) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.ok(!/<script[^>]+src=["']https?:/i.test(src), f + " uzak script yüklüyor");
    assert.ok(!/importScripts\(\s*["']https?:/.test(src), f + " uzak importScripts");
  }
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetDir = path.join(root, "asset");

const FILES = {
  soft: "deep_sex_questions_soft.json",
  medium: "deep_sex_questions_medium.json",
  hard: "deep_sex_questions_hard.json",
};

const EXPECTED_CATS = [
  "DESIRE",
  "BOUNDARY",
  "TRUST",
  "REALITY",
  "FUTURE",
  "UNFILTERED",
];

for (const [key, file] of Object.entries(FILES)) {
  test(`deck ${key} is valid`, () => {
    const full = path.join(assetDir, file);
    assert.ok(fs.existsSync(full), `${file} exists`);
    const data = JSON.parse(fs.readFileSync(full, "utf8"));
    assert.equal(data.meta?.set, key);
    assert.ok(data.meta?.name_th);
    assert.ok(data.categories && typeof data.categories === "object");
    for (const cat of EXPECTED_CATS) {
      assert.ok(Array.isArray(data.categories[cat]), `${key}.${cat} is array`);
      assert.ok(data.categories[cat].length > 0, `${key}.${cat} has cards`);
      for (const q of data.categories[cat]) {
        assert.equal(typeof q, "string");
        assert.ok(q.trim().length > 0);
      }
    }
  });
}

test("public UI files exist", () => {
  for (const f of ["index.html", "styles.css", "app.js"]) {
    assert.ok(fs.existsSync(path.join(root, "public", f)), f);
  }
});

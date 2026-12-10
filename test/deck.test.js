import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assetDir = path.join(root, "asset");

const ADULT_FILES = {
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

for (const [key, file] of Object.entries(ADULT_FILES)) {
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

test("normal deeptalk couples deck is valid", () => {
  const file = "deeptalk_couples_questions.json";
  const full = path.join(assetDir, file);
  assert.ok(fs.existsSync(full), `${file} exists`);
  const data = JSON.parse(fs.readFileSync(full, "utf8"));
  assert.ok(data.meta, "has meta");
  assert.ok(data.categories && typeof data.categories === "object");

  const keys = Object.keys(data.categories);
  assert.ok(keys.length > 0, "has categories");

  let total = 0;
  for (const [id, value] of Object.entries(data.categories)) {
    assert.ok(value && typeof value === "object", `${id} is object`);
    assert.ok(typeof value.name_th === "string" && value.name_th.trim(), `${id}.name_th`);
    assert.ok(Array.isArray(value.questions), `${id}.questions is array`);
    assert.ok(value.questions.length > 0, `${id}.questions not empty`);
    for (const q of value.questions) {
      assert.equal(typeof q, "string");
      assert.ok(q.trim().length > 0);
    }
    total += value.questions.length;
  }
  assert.ok(total >= 10, "enough normal questions");
});

test("public UI files exist", () => {
  for (const f of ["index.html", "styles.css", "app.js"]) {
    assert.ok(fs.existsSync(path.join(root, "public", f)), f);
  }
});

test("UI mentions both modes", () => {
  const html = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
  assert.ok(html.includes("view-mode"), "mode select view");
  assert.ok(html.includes("view-normal"), "normal play view");
  assert.ok(html.includes("view-play"), "adult play view");

  const js = fs.readFileSync(path.join(root, "public", "app.js"), "utf8");
  assert.ok(js.includes("deeptalk_couples_questions.json"), "loads normal deck");
  assert.ok(js.includes("deep_sex_questions_soft.json"), "loads adult decks");
});

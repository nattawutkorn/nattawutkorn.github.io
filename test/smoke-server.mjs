import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = 34567;
const child = spawn(process.execPath, ["src/index.js"], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: ["ignore", "pipe", "pipe"],
});

let out = "";
child.stdout.on("data", (d) => {
  out += d.toString();
});
child.stderr.on("data", (d) => {
  out += d.toString();
});

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

try {
  await sleep(600);
  const sets = await fetch(`http://127.0.0.1:${port}/api/sets`).then((r) => r.json());
  if (!sets.sets || sets.sets.length < 3) throw new Error("sets failed");
  const ids = sets.sets.map((s) => s.id);
  if (!ids.includes("soft") || !ids.includes("normal")) throw new Error("missing soft/normal sets");

  const deck = await fetch(`http://127.0.0.1:${port}/api/deck/soft`).then((r) => r.json());
  if (!deck.categories?.DESIRE?.length) throw new Error("deck failed");

  const staticDeck = await fetch(
    `http://127.0.0.1:${port}/asset/deep_sex_questions_soft.json`,
  ).then((r) => r.json());
  if (!staticDeck.categories?.DESIRE?.length) throw new Error("static asset failed");

  const normalDeck = await fetch(
    `http://127.0.0.1:${port}/asset/deeptalk_couples_questions.json`,
  ).then((r) => r.json());
  if (!normalDeck.categories?.feelings_and_closeness?.questions?.length) {
    throw new Error("normal static asset failed");
  }

  const html = await fetch(`http://127.0.0.1:${port}/`).then((r) => r.text());
  if (!html.includes("ใจใกล้กัน") && !html.includes("Truth or Deep")) {
    throw new Error("html failed");
  }
  if (!html.includes("view-mode") || !html.includes("btn-mode-normal")) {
    throw new Error("html missing mode select");
  }
  if (!html.includes("./app.js") || !html.includes("./styles.css")) {
    throw new Error("html should use relative asset paths");
  }
  console.log("smoke ok");
  process.exitCode = 0;
} catch (err) {
  console.error("smoke failed:", err.message, "\nserver:", out);
  process.exitCode = 1;
} finally {
  child.kill("SIGTERM");
}

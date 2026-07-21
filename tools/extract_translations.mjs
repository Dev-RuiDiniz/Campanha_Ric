#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.argv[2];
if (!root) throw new Error("Usage: extract_translations.mjs <site-publico-dir>");

const assets = path.join(root, "assets");
const candidates = fs.readdirSync(assets)
  .filter((name) => name.endsWith(".js"))
  .map((name) => path.join(assets, name));

const sourcePath = candidates.find((file) => {
  const text = fs.readFileSync(file, "utf8");
  return text.includes('localStorage.getItem("nt_lang")') && text.includes("en:{");
});

if (!sourcePath) throw new Error("Public translation bundle was not found.");
const source = fs.readFileSync(sourcePath, "utf8");

function extractObject(language) {
  const marker = `${language}:{`;
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`Language ${language} was not found.`);
  const start = markerIndex + marker.length - 1;
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === "\\") escaped = true;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  throw new Error(`Language ${language} object is incomplete.`);
}

for (const language of ["nl", "en"]) {
  const objectLiteral = extractObject(language);
  const translations = vm.runInNewContext(`(${objectLiteral})`, Object.create(null), { timeout: 1000 });
  const target = path.join(root, language, "translations.json");
  fs.writeFileSync(target, `${JSON.stringify(translations, null, 2)}\n`, "utf8");
  process.stdout.write(`${language}: ${Object.keys(translations).length} translations -> ${target}\n`);
}

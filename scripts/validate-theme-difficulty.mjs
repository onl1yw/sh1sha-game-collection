import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "vite";

const evidenceDirectory = "scripts/word-difficulty/data";
const method = JSON.parse(await readFile(join(evidenceDirectory, "method.json"), "utf8"));
const editorial = JSON.parse(await readFile("scripts/word-difficulty/editorial.json", "utf8"));
const records = new Map();
const errors = [];
for (const file of await readdir(evidenceDirectory)) {
  if (!/^words-\d+\.json$/.test(file)) continue;
  for (const record of JSON.parse(await readFile(join(evidenceDirectory, file), "utf8"))) {
    if (records.has(record.key)) errors.push(`Duplicate evidence: ${record.key}`);
    if (
      !Number.isFinite(record.score) || record.score < 0 || record.score > 100
      || !Number.isFinite(record.modelScore)
      || !["gameplay", "rubert"].includes(record.source)
      || record.truncated !== false
      || (record.source === "gameplay" && !(record.attempts > 0 && record.uncertainty >= 0))
      || (record.source === "rubert" && record.score !== record.modelScore)
    ) errors.push(`Invalid scoring evidence: ${record.key}`);
    records.set(record.key, record);
  }
}
if (records.size !== method.uniqueWords) errors.push("Evidence count does not match method.json");
const server = await createServer({ appType: "custom", logLevel: "silent", server: { middlewareMode: true } });
let checked = 0;
try {
  const { isThemeDifficulty } = await server.ssrLoadModule("/src/shared/lib/themeDifficulty.ts");
  for (const gameDirectory of await readdir("public/games", { withFileTypes: true })) {
    if (!gameDirectory.isDirectory()) continue;
    const game = gameDirectory.name;
    const directory = join("public/games", game, "themes");
    let manifest;
    try {
      manifest = JSON.parse(await readFile(join(directory, "manifest.json"), "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    for (const entry of manifest.themes) {
      if (entry.difficulty === undefined) continue;
      const prefix = `${game}/${entry.id}`;
      const difficulty = entry.difficulty;
      if (!isThemeDifficulty(difficulty)) {
        errors.push(`${prefix}: invalid metadata`);
        continue;
      }
      if (difficulty.editorialLevel !== editorial[entry.id]?.level) {
        errors.push(`${prefix}: editorial level disagrees with the recorded decision`);
      }
      const raw = await readFile(join(directory, entry.file));
      if (createHash("sha256").update(raw).digest("hex") !== difficulty.contentHash) {
        errors.push(`${prefix}: content changed; rerun difficulty audit or remove stale metadata`);
      }
      const theme = JSON.parse(raw);
      const words = theme.words ?? theme.groups.flatMap((group) => group.items);
      const keys = [...new Set(words.map(normalize))];
      if (keys.some((key) => !records.has(key))) {
        errors.push(`${prefix}: missing word-level evidence`);
        continue;
      }
      const evidence = keys.map((key) => records.get(key));
      const mean = evidence.reduce((sum, row) => sum + row.score, 0) / evidence.length;
      const rated = evidence.filter((row) => row.source === "gameplay").length;
      const limited = keys.filter((key) => method.entityPacks.includes(entry.id)
        || !/^[а-яе]+(?:-[а-яе]+)?$/.test(key)).length;
      const provisional = rated < keys.length / 2 || limited > keys.length / 4;
      if (Math.abs(mean - difficulty.score) > 0.050001
        || rated !== difficulty.ratedWords
        || keys.length - rated !== difficulty.estimatedWords
        || provisional !== difficulty.provisional) {
        errors.push(`${prefix}: aggregate disagrees with word-level evidence`);
      }
      checked++;
    }
  }
} finally {
  await server.close();
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Validated ${checked} pack difficulty estimates against ${records.size} word scores.`);
}

function normalize(word) {
  return word.normalize("NFC").trim().toLocaleLowerCase("ru").replace(/\s+/g, " ").replaceAll("ё", "е");
}

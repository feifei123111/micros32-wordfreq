// Top-10 word frequency: one linear scan over the input text, a Map for
// counts (safe for words like "constructor"), then a single pass over the
// distinct words keeping only the best ten, ordered by count descending
// and word ascending in byte order.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inputName = readdirSync("/input")[0];
const text = readFileSync(`/input/${inputName}`, "latin1");

const counts = new Map<string, number>();
const len = text.length;
let i = 0;
while (i < len) {
  const code = text.charCodeAt(i);
  if (code >= 97 && code <= 122) {
    const start = i;
    i++;
    while (i < len) {
      const c = text.charCodeAt(i);
      if (c < 97 || c > 122) break;
      i++;
    }
    const word = text.slice(start, i);
    counts.set(word, (counts.get(word) ?? 0) + 1);
  } else {
    i++;
  }
}

// Keep the best ten without sorting every distinct word. `best` stays
// sorted best-first; a candidate enters only if it beats the current
// tenth entry (higher count, or equal count and lexicographically first).
type Entry = { word: string; count: number };
const best: Entry[] = [];

function ranksBefore(a: Entry, b: Entry): boolean {
  if (a.count !== b.count) return a.count > b.count;
  return a.word < b.word;
}

for (const [word, count] of counts) {
  // Polish pass: reject against tenth place before allocating an Entry,
  // so the common case (a word that never cracks the top ten) is free.
  if (best.length === 10) {
    const tenth = best[9];
    if (count < tenth.count || (count === tenth.count && word > tenth.word)) {
      continue;
    }
  }
  const candidate: Entry = { word, count };
  let pos = best.length;
  while (pos > 0 && ranksBefore(candidate, best[pos - 1])) pos--;
  best.splice(pos, 0, candidate);
  if (best.length > 10) best.length = 10;
}

mkdirSync("/output", { recursive: true });
const outName = inputName.endsWith(".in")
  ? inputName.slice(0, -3) + ".out"
  : inputName + ".out";
writeFileSync(
  `/output/${outName}`,
  best.map((e) => `${e.word} ${e.count}`).join("\n") + (best.length ? "\n" : ""),
);

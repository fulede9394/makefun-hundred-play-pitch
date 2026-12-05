// The Hundred-Play Pitch Jam — entry generator.
// Writes a four-line game pitch to entry.txt inside the output
// directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The pitch and its limits live in one config object, so the entry, its
// line count and its character/word caps are easy to audit together.
const pitchEntry = {
  // Four lines: the name, one sentence on why it is fun, the first
  // thirty seconds, and what makes every run different.
  lines: [
    "Name: Spillway",
    "Hook: You are the last dam keeper on a river that hates you, and every storm wants your town underwater.",
    "Core loop: In the first thirty seconds you read the rain gauge, crank open a sluice gate, and watch the reservoir needle fall just as the mill wheel downstream starts turning.",
    "Why replay: Every storm brings a different river layout, a different downstream town with its own flood line, and one wild card — a lightning strike that kills a gate, a beaver dam in the channel, a festival on the banks that must stay dry — so no two floods ever play the same.",
  ],
  fileName: "entry.txt",
  expectedLines: 4,
  minChars: 1,
  maxChars: 800,
  maxWords: 120,
};

// Counts words the way a reader would: split on whitespace, drop the
// bare em-dash separators and any empties, so punctuation is not a word.
function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0 && w !== "—").length;
}

// A valid pitch is non-blank, within the character and word caps, and
// exactly four lines, one for each part the brief asks for.
function validate(text: string): boolean {
  if ([...text].length < pitchEntry.minChars) return false;
  if ([...text].length > pitchEntry.maxChars) return false;
  if (countWords(text) > pitchEntry.maxWords) return false;
  if (text.trim().length === 0) return false;
  const lines = text.split("\n");
  if (lines.length !== pitchEntry.expectedLines) return false;
  // Guard: a blank line would break the four-part shape the judge reads.
  if (lines.some((line) => line.trim().length === 0)) return false;
  return true;
}

async function buildPitch(): Promise<string> {
  const text = pitchEntry.lines.join("\n");
  if (!validate(text)) {
    throw new Error("Entry failed validation: check lines, length and word count");
  }
  return text;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildPitch();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, pitchEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});

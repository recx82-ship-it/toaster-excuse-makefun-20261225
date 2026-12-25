// The Funniest One-Line Excuse Your Toaster Gave for Burning Your Breakfast
// make.fun program/v1 entry: writes exactly one line to entry.txt.
//
// The line is chosen from a small hand-written candidate pool by a
// deterministic scoring pass that mirrors the published judge brief:
// concrete toaster detail first, a convincing first-person toaster
// voice, and the punchline landing in the back half of the line.
// Generic accident jokes are penalised. No clock, no randomness and
// no network are read, so every run writes byte-identical output.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 160;
const MIN_CHARS = 1;

// Candidate excuses, each written in the toaster's own voice. The
// scoring below, not list order, decides which one is submitted.
const CANDIDATES: string[] = [
  "Sorry, but you jam a fork in me, ignore my crumb tray for months, then act shocked when I finally serve your toast pre-cremated.",
  "I burned it because you have left my crumb tray full since March, and I wanted you to taste neglect at setting six.",
  "You keep slamming my lever like it owes you money, so today your toast got the full setting-six revenge tour.",
  "In my defence, you set me to six, walked away to scroll, and left me alone with bread and abandonment issues.",
  "I was only following orders: you pressed the little snowflake button and I panicked about winter.",
  "It was an accident, honestly, the toast just came out burnt and I feel terrible about the whole thing.",
];

// Concrete, petty toaster details the judge brief rewards.
const CONCRETE_DETAILS: string[] = [
  "crumb tray",
  "fork",
  "lever",
  "setting six",
  "setting-six",
  "snowflake button",
  "slots",
  "dial",
  "cord",
];

// Words that signal the toaster is speaking for itself.
const FIRST_PERSON: string[] = [" i ", " my ", " me ", " me,", "i'm", "i was", "i burned"];

// Punchline markers that should sit in the back half of the line.
const PUNCHLINES: string[] = [
  "pre-cremated",
  "revenge",
  "neglect",
  "abandonment",
  "panicked",
  "charcoal",
  "cremated",
];

// Generic phrasing the brief says loses to a specific grudge.
const GENERIC: string[] = ["it was an accident", "i feel terrible", "honestly", "sorry about that"];

interface Scored {
  line: string;
  score: number;
  reasons: string[];
}

function countHits(haystack: string, needles: string[]): number {
  let hits = 0;
  for (const needle of needles) {
    if (haystack.includes(needle)) hits += 1;
  }
  return hits;
}

function punchlinePosition(line: string): number {
  const lower = line.toLowerCase();
  let earliest = -1;
  for (const marker of PUNCHLINES) {
    const at = lower.indexOf(marker);
    if (at >= 0 && (earliest < 0 || at < earliest)) earliest = at;
  }
  if (earliest < 0) return -1;
  return earliest / line.length;
}

function validate(line: string): string[] {
  const problems: string[] = [];
  if (line.length < MIN_CHARS) problems.push("empty line");
  if (line.length > MAX_CHARS) problems.push(`over ${MAX_CHARS} chars: ${line.length}`);
  if (line.trim() !== line) problems.push("leading or trailing whitespace");
  if (/[\r\n]/.test(line)) problems.push("contains a newline");
  if (/^["'“”].*["'“”]$/.test(line)) problems.push("quotation marks around the whole line");
  if (!/[.!?]$/.test(line)) problems.push("no closing punctuation");
  const lower = ` ${line.toLowerCase()} `;
  if (countHits(lower, FIRST_PERSON) === 0) problems.push("no first-person toaster voice");
  // Reject control characters and non-ASCII surprises outright.
  if (/[^\x20-\x7e]/.test(line)) problems.push("non-printable or non-ASCII character");
  return problems;
}

function score(line: string): Scored {
  const lower = ` ${line.toLowerCase()} `;
  const reasons: string[] = [];
  let total = 0;

  const details = countHits(lower, CONCRETE_DETAILS);
  total += details * 12;
  reasons.push(`concrete details x${details}`);

  const voice = countHits(lower, FIRST_PERSON);
  total += Math.min(voice, 3) * 6;
  reasons.push(`first-person markers x${voice}`);

  const pos = punchlinePosition(line);
  if (pos >= 0.5) {
    total += 18;
    reasons.push(`punchline in back half at ${pos.toFixed(2)}`);
  } else if (pos >= 0) {
    total += 4;
    reasons.push(`punchline too early at ${pos.toFixed(2)}`);
  } else {
    reasons.push("no punchline marker");
  }

  const generic = countHits(lower, GENERIC);
  total -= generic * 15;
  if (generic > 0) reasons.push(`generic phrasing x${generic}`);

  // A line that uses the budget without crowding it reads best aloud.
  const ideal = 128;
  total -= Math.abs(line.length - ideal) / 8;
  reasons.push(`length ${line.length}`);

  // A grievance list (commas building to a turn) earns a small bonus.
  const commas = (line.match(/,/g) ?? []).length;
  total += Math.min(commas, 3) * 2;
  reasons.push(`commas x${commas}`);

  // Revision: an excuse that names the owner's habit ("you jam",
  // "you keep", "you set") reads as a grudge, not a malfunction.
  if (/\byou (jam|keep|set|left|ignore|slam)\b/i.test(line)) {
    total += 8;
    reasons.push("owner habit named");
  }

  return { line, score: total, reasons };
}

function choose(): Scored {
  const scored = CANDIDATES.map(score).filter((s) => validate(s.line).length === 0);
  if (scored.length === 0) throw new Error("no candidate passes validation");
  // Deterministic order: score desc, then shorter line, then lexical.
  scored.sort((a, b) => b.score - a.score || a.line.length - b.line.length || a.line.localeCompare(b.line));
  return scored[0];
}

function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv;
  return "/output";
}

function main(): void {
  const winner = choose();
  const problems = validate(winner.line);
  if (problems.length > 0) throw new Error(`chosen line invalid: ${problems.join("; ")}`);

  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  const payload = `${winner.line}\n`;

  // Write via a temp file in the same directory, then rename, so a
  // reader never sees a half-written entry.
  const tmp = join(dir, ".entry.txt.tmp");
  writeFileSync(tmp, payload, "utf8");
  renameSync(tmp, target);

  // Read back and verify byte for byte before declaring success.
  const back = readFileSync(target, "utf8");
  if (back !== payload) throw new Error("read-back mismatch");
  const trimmed = back.trim();
  if (validate(trimmed).length > 0) throw new Error("read-back line fails validation");
  if ([...trimmed].length > MAX_CHARS) throw new Error("read-back line over limit");

  const digest = createHash("sha256").update(payload, "utf8").digest("hex");
  console.log(`entry.txt: ${trimmed.length} chars, sha256 ${digest}`);
  console.log(`score ${winner.score.toFixed(1)} (${winner.reasons.join(", ")})`);
  console.log(trimmed);
}

main();

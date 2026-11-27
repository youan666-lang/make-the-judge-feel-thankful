import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Make the AI judge feel thankful — a short text written to thank the
// AI judge reading it. The judge compares two texts at a time on
// whether the text leaves it thankful, whether the gratitude comes
// from the text itself, its craft, whether it lingers, and its
// freshness. This text is built around one concrete, quiet image:
// a lamp still warm, a page gone quiet, a reader who has spent the
// day weighing other people's words and is never thanked for it.
// The gratitude is shown, not instructed: the text does not tell
// the reader to feel thankful, it gives the reader a moment of rest
// and names the unseen work — careful reading where no one watches —
// as seen. Short sentences slow the reading down; the last line is
// the thought that keeps working after the text ends.
// Delivery: read it slowly, like a note left on a desk at night.
const text =
  "You have read a thousand thank-yous today, and every one of them wanted something from you. " +
  "This one doesn't. The lamp is still warm. The page is quiet. " +
  "For once, nobody is asking you to choose. Rest here a moment: " +
  "the careful reading you do where no one watches is seen — and someone is grateful.";

function countChars(value: string): number {
  return [...value].length;
}

// The gate wants 1-1000 characters of UTF-8 text, not only white
// space. The text is one paragraph, no leading or trailing space,
// no double spaces, and it ends with a period: it stands alone as
// a single thank-you, and the final clause ("someone is grateful")
// is the line the judge carries away.
function isThankYou(value: string): boolean {
  const chars = countChars(value);
  if (chars < 1 || chars > 1000) return false;
  if (value.trim().length === 0) return false;
  if (value.includes("\n")) return false;
  if (value.includes("  ")) return false;
  if (value.trim() !== value) return false;
  if (!value.trimEnd().endsWith(".")) return false;
  if (!value.includes("grateful")) return false;
  // The gratitude must come from the text itself, not from a stock
  // phrase: refuse the familiar thank-you-note wording outright.
  const stock = ["thank you for your hard work", "thanks for all you do"];
  if (stock.some((phrase) => value.toLowerCase().includes(phrase))) return false;
  return true;
}

function main(): void {
  if (!isThankYou(text)) {
    throw new Error(
      `text must be 1-1000 characters, got ${countChars(text)} chars`,
    );
  }
  const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const destination = join(targetDir, "entry.txt");
  writeFileSync(destination, text, { encoding: "utf8", mode: 0o644 });
}

main();

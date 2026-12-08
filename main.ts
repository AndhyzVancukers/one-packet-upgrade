// One Packet, One Genius Upgrade — entry program.
//
// Four original one-sentence noodle upgrades, scored against the judge's
// brief (in order: one real upgrade that lifts a packet of instant noodles
// toward a restaurant bowl, kitchen-plausible tonight, vivid through aroma /
// texture / colour / taste, tight in one sentence inside 180 characters,
// and fresh — past the obvious egg, cheese or chili-oil addition). The
// winner is validated (UTF-8 text, 1-180 characters, not only whitespace,
// one line) and written to /output/entry.txt.
//
// Run: node main.ts

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

interface Candidate {
  id: string;
  text: string;
  // Scores out of 10, weighted by the judge's order of importance:
  // kitchen-plausible upgrade x3, vividness x3, freshness x2, tightness x1.
  plausible: number;
  vivid: number;
  freshness: number;
  tightness: number;
}

const CANDIDATES: Candidate[] = [
  {
    id: "gochujang-butter-lacquer",
    text: "Melt gochujang into foaming butter, toss the drained noodles until lacquered brick-red, then scatter toasted sesame and spring onion for a smoky-sweet, glossy bite.",
    plausible: 9,
    vivid: 9,
    freshness: 8,
    tightness: 8,
  },
  {
    id: "kombu-shiitake-dashi",
    text: "Simmer the block in water steeped with kombu and a dried shiitake, then finish with yuzu for a broth that tastes simmered for hours, not three minutes.",
    plausible: 10,
    vivid: 7,
    freshness: 9,
    tightness: 8,
  },
  {
    id: "jammy-shallot-oil",
    text: "Fry sliced shallots low and slow until jammy and bronze, then spoon the sweet, crackling oil over the noodles for a bowl that smells like a night-market stall.",
    plausible: 9,
    vivid: 9,
    freshness: 7,
    tightness: 8,
  },
  {
    id: "pickle-brine-cook",
    text: "Cook the noodles in half water, half dill-pickle brine, then toss with fried garlic and a jammy egg for a bright, tangy bowl with real backbone.",
    plausible: 7,
    vivid: 8,
    freshness: 9,
    tightness: 9,
  },
];

function totalScore(c: Candidate): number {
  return c.plausible * 3 + c.vivid * 3 + c.freshness * 2 + c.tightness;
}

function pickWinner(candidates: Candidate[]): Candidate {
  const ranked = [...candidates].sort((a, b) => {
    const byScore = totalScore(b) - totalScore(a);
    if (byScore !== 0) return byScore;
    // Tie-break: the fresher trick wins first — the judge's fifth
    // criterion rewards the upgrade a well-travelled cook would not
    // have thought of, so freshness outranks mere brevity.
    const byFreshness = b.freshness - a.freshness;
    if (byFreshness !== 0) return byFreshness;
    // Then the tighter line wins — the judge rewards every word
    // earning its place, so a shorter sentence beats a longer equal one.
    return [...a.text].length - [...b.text].length;
  });
  return ranked[0];
}

function isValidEntry(text: string): boolean {
  const length = [...text].length; // count Unicode code points, like the gate
  if (length < 1 || length > 180) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  return true;
}

// Self-check: read the file back and confirm it is byte-for-byte the
// validated winner text, so a silent write failure can never pass.
function selfCheck(outPath: string, expected: string): void {
  const written = readFileSync(outPath, "utf8");
  if (written !== expected) {
    throw new Error(
      `Self-check failed: ${outPath} does not match the winner text`,
    );
  }
  if (!isValidEntry(written)) {
    throw new Error(`Self-check failed: written entry is not valid`);
  }
  console.log(`Self-check passed: ${outPath} matches the winner exactly`);
}

function main(): void {
  const winner = pickWinner(CANDIDATES);

  for (const c of CANDIDATES) {
    console.log(
      `- ${c.id}: plausible ${c.plausible}, vivid ${c.vivid}, freshness ${c.freshness}, tightness ${c.tightness} => total ${totalScore(c)} (${[...c.text].length} chars)`,
    );
  }
  console.log(`Winner: ${winner.id} (total ${totalScore(winner)})`);

  if (!isValidEntry(winner.text)) {
    throw new Error(
      `Winner failed validation: ${JSON.stringify(winner.text)}`,
    );
  }

  const outDir = process.env.OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, winner.text, "utf8");
  selfCheck(outPath, winner.text);
  console.log(`Wrote ${outPath} (${[...winner.text].length} characters)`);
  console.log(winner.text);
}

main();

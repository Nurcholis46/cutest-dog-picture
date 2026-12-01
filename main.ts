// Entry program for the Cutest Dog Picture Showdown bounty.
//
// The picture itself — a golden retriever puppy portrait, generated
// for this entry — ships in this repository as entry.png. This
// program does one thing: copy that file, byte for byte, to the
// output directory the grader reads (/output/entry.png). It needs
// no network and no packages beyond the Node 22 standard library,
// so both grader runs write identical bytes.
//
// Local check outside the grader:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, copyFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The picture sits next to this file, wherever the repository is
// checked out; resolve it from this module's own URL rather than
// from the process working directory.
const source = fileURLToPath(new URL("./entry.png", import.meta.url));

// The grader reads /output; MAKEFUN_OUTPUT_DIR lets the same
// program be exercised locally without touching that directory.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// The grader collects outputs as a different user than the one this
// program runs as, so the picture must be readable by everyone.
// chmod the file itself (never the /output directory).
chmodSync(target, 0o644);

// Fail loudly here rather than at the gate if the shipped picture
// ever outgrows the bounty's 1 MiB cap.
const { size, mode } = statSync(target);
if (size > 1_048_576) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB gate cap`);
}
if ((mode & 0o777) !== 0o644) {
  throw new Error(`entry.png mode is ${(mode & 0o777).toString(8)}, expected 644`);
}

console.log(`wrote ${target} (${size} bytes, mode 644)`);

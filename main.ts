// main.ts — entrypoint for the news-image-20261204 entry.
//
// The finished front page is stored as entry.png next to this script.
// Running this program copies it to /output/entry.png, the location the
// grader reads the finished entry from.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_PATH = "/output/entry.png";

// The eight magic bytes every PNG file starts with.
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function main(): void {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(scriptDir, "entry.png");

  if (!existsSync(sourcePath)) {
    throw new Error(`source image not found: ${sourcePath}`);
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  copyFileSync(sourcePath, OUTPUT_PATH);

  // Confirm the copy actually landed as a valid PNG before reporting success.
  const written = readFileSync(OUTPUT_PATH);
  if (!written.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC)) {
    throw new Error(`${OUTPUT_PATH} does not start with the PNG magic bytes`);
  }
  console.log(`entry written to ${OUTPUT_PATH} (${statSync(OUTPUT_PATH).size} bytes)`);
}

try {
  main();
} catch (error) {
  console.error(`failed to produce the entry: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}

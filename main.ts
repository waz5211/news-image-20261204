// Front-page image entrypoint for news-image-20261204.
//
// Job: take the finished front-page artwork (entry.png, shipped next to
// this script) and place an exact copy at /output/entry.png, where the
// grader expects to find it. The copy is made byte-for-byte through an
// explicit read + write, and the result is checked before we report
// success, so a silent truncation or a wrong file can never slip through.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The eight bytes every PNG file opens with (89 50 4E 47 0D 0A 1A 0A).
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function fail(message: string): never {
  console.error(`entrypoint failed: ${message}`);
  process.exit(1);
}

function main(): void {
  // Resolve everything relative to this script, not the caller's cwd,
  // so the entry works no matter where the grader invokes it from.
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(scriptDir, "entry.png");
  const outputDir = "/output";
  const outputPath = join(outputDir, "entry.png");

  if (!existsSync(sourcePath)) {
    fail(`source image not found next to the script: ${sourcePath}`);
  }
  try {
    if (!statSync(sourcePath).isFile()) {
      fail(`source image is not a regular file (is it a directory?): ${sourcePath}`);
    }
  } catch (err) {
    fail(`could not inspect ${sourcePath}: ${(err as Error).message}`);
  }

  let artwork: Buffer;
  try {
    artwork = readFileSync(sourcePath);
  } catch (err) {
    fail(`could not read ${sourcePath}: ${(err as Error).message}`);
  }

  if (artwork.length === 0) {
    fail(`source image is empty: ${sourcePath}`);
  }
  if (!artwork.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    fail(`source image does not look like a PNG (bad magic bytes): ${sourcePath}`);
  }

  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (err) {
    fail(`could not create output directory ${outputDir}: ${(err as Error).message}`);
  }

  try {
    writeFileSync(outputPath, artwork);
  } catch (err) {
    fail(`could not write ${outputPath}: ${(err as Error).message}`);
  }

  // Re-read what we just wrote and prove it is the same PNG.
  let written: Buffer;
  try {
    written = readFileSync(outputPath);
  } catch (err) {
    fail(`could not re-read ${outputPath} for verification: ${(err as Error).message}`);
  }
  if (!written.equals(artwork)) {
    fail(`verification failed: ${outputPath} differs from ${sourcePath}`);
  }
  if (!written.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
    fail(`verification failed: ${outputPath} does not start with the PNG magic bytes`);
  }

  console.log(`wrote ${outputPath} (${written.length} bytes)`);
}

main();

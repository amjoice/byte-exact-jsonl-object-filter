// JSONL object filter.
//
// A line ends at an LF byte (0x0A) and nowhere else: a CR stays part of
// its line, and a final line without an LF is still a line. A line is
// kept only when the whole line is one JSON value (RFC 8259 grammar,
// which is exactly what JSON.parse accepts) and that value is an
// object. Kept lines are emitted as their original bytes plus one LF;
// nothing is reformatted, reordered, or re-escaped.
//
// Grader mode (no argument): read the single .in file in
// MAKEFUN_INPUT_DIR (fallback /input) and write the matching .out file
// in MAKEFUN_OUTPUT_DIR (fallback /output), always writing the file
// even when nothing passes. Brief mode (one path argument): read that
// file and write the kept lines to standard output.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

// JSON white space inside a line: space, tab, CR. (LF ends the line,
// so it can never appear inside one.)
function isSpace(byte: number): boolean {
  return byte === 0x20 || byte === 0x09 || byte === 0x0d;
}

// Decide whether one line (without its LF) is a JSON object.
function isObjectLine(line: Buffer): boolean {
  // Cheap shape check first: after trimming JSON white space from both
  // ends, an object line must start with { and end with }. This drops
  // arrays, strings, numbers, literals, blanks, and most broken lines
  // without paying for a parse.
  let start = 0;
  let end = line.length;
  while (start < end && isSpace(line[start])) start++;
  while (end > start && isSpace(line[end - 1])) end--;
  if (end - start < 2) return false;
  if (line[start] !== OPEN_BRACE || line[end - 1] !== CLOSE_BRACE) {
    return false;
  }
  // The grammar decides the rest: escapes, number forms, control
  // characters in strings, trailing commas, a second value, and so on
  // are all settled by JSON.parse. The input is valid UTF-8, so
  // decoding the line cannot lose information.
  let value: unknown;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Filter a whole file's bytes, returning the kept lines byte-exact.
function filterBytes(data: Buffer): Buffer {
  const kept: Buffer[] = [];
  const newline = Buffer.from([LF]);
  let start = 0;
  while (start < data.length) {
    const lfIndex = data.indexOf(LF, start);
    const lineEnd = lfIndex === -1 ? data.length : lfIndex;
    const line = data.subarray(start, lineEnd);
    if (isObjectLine(line)) {
      kept.push(line, newline);
    }
    if (lfIndex === -1) break;
    start = lfIndex + 1;
  }
  // An empty file has no lines, and a file ending in LF has no extra
  // line after it; both fall out of the loop bounds above.
  return Buffer.concat(kept);
}

function main(): void {
  const argPath = process.argv[2];
  if (argPath !== undefined) {
    process.stdout.write(filterBytes(readFileSync(argPath)));
    return;
  }
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const inputs = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  for (const name of inputs) {
    const data = readFileSync(join(inputDir, name));
    const outName = name.slice(0, -".in".length) + ".out";
    writeFileSync(join(outputDir, outName), filterBytes(data));
  }
}

main();

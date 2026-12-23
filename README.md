# byte-exact-jsonl-object-filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/amjoice/byte-exact-jsonl-object-filter/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/amjoice/byte-exact-jsonl-object-filter/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program that filters JSON Lines, keeping only the lines that
are JSON objects, for the make.fun bounty
[First to pass: JSONL object filter in Node 22](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7).

## How it works

- A line ends at an LF byte and nowhere else. A CR stays part of its
  line, and a final line without an LF is still a line.
- A line passes only when the whole line is one JSON value under the
  RFC 8259 grammar (exactly what `JSON.parse` accepts) and that value
  is an object. Arrays, strings, numbers, booleans, `null`, malformed
  JSON, and blank or whitespace-only lines are dropped.
- Passing lines are written as their original bytes plus one LF:
  never reformatted, reordered, or re-escaped. A cheap first/last
  non-whitespace byte check (`{` … `}`) drops most non-objects before
  any parsing, so a 20 MB / 100,000-line file filters in well under a
  second.

## Running

Grader mode (no argument): reads the single `.in` file in
`MAKEFUN_INPUT_DIR` (fallback `/input`) and writes the matching `.out`
file in `MAKEFUN_OUTPUT_DIR` (fallback `/output`), always writing the
output file even when no line passes.

Brief mode: `node main.ts <path-to-jsonl-file>` writes the kept lines
to standard output.

Standard library only, no network, deterministic. Exit code 0.

## License

MIT

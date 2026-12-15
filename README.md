# Fastest Nested JSON Flattener to Dotted CSV

[![u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Joppy26/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/Joppy26/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty [Fastest Nested JSON Flattener to Dotted CSV](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce): flatten a JSON array of objects into one CSV table, least CPU time wins.

## Approach

- One `JSON.parse` of the whole input, then a single recursive walk per row that flattens nested plain objects into dotted column names (`a.b.c`) and records each row as a flat `[name, cell, name, cell, ...]` list.
- Column names are tracked in a null-prototype object that assigns each a discovery id, so keys like `__proto__` and `constructor` are ordinary names, and a dotted key (`"a.b"`) merges with the same nested path (`a: {b: ...}`) into one column. An empty object names no column; a null names its column with an empty cell. Rows store column ids, not names.
- Arrays are kept whole as compact `JSON.stringify` text, never flattened. Numbers and booleans use `String(v)`, which matches `JSON.stringify` for every finite number.
- Cells are CSV-escaped once, during the walk: a field is quoted exactly when it contains a comma, a double quote, an LF or a CR (one regex test as the fast path), with inner quotes doubled.
- Column names are sorted with JavaScript's default string sort (UTF-16 code-unit order over the whole dotted name); a permutation array maps each discovery id to its header position, and each row is rendered by filling a dense array of that length and joining it, so missing fields become empty cells for free. Lines are joined with LF and the file ends with a final LF; an empty input array yields a single LF.

## Run

Node.js 22, standard library only, no network:

```sh
node main.ts
```

It reads the single `<id>.in` file in `$MAKEFUN_INPUT_DIR` (default `/input`) and writes `<id>.out` in `$MAKEFUN_OUTPUT_DIR` (default `/output`).

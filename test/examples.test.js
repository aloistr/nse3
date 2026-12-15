/*
 * Runs every @example block of index.d.ts and checks that it ends without
 * error. Each example runs in a Node.js process of its own, so that the
 * settings of one example (set_sid_mode(), set_topo(), close(), ...) do not
 * affect the next one. The console output of an example is shown only if
 * it fails.
 *
 * Ephemeris files: the folder in the environment variable SE_EPHE_PATH if
 * it is set, else the folder ephe of the Swiss Ephemeris 3 sources in
 * swisseph3/ (sepl_*.se3, sefstars.txt). The library takes SE_EPHE_PATH
 * before the path given to set_ephe_path(). The example of set_jpl_file()
 * needs the JPL file de441.eph, which is not in the repository; it is
 * skipped if that file is not in the ephemeris path.
 */
"use strict";
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
const ROOT = path.join(__dirname, "..");
const EPHE_PATH = process.env.SE_EPHE_PATH || path.join(ROOT, "swisseph3", "ephe");
const FENCE = /^\s*\*\s*```\s*$/;
// @example blocks of index.d.ts as { line, name, code, error }; name is the
// function declared after the doc comment, error is set for a malformed block
function readExamples() {
  const lines = fs.readFileSync(path.join(ROOT, "index.d.ts"), "utf8").split(/\r?\n/);
  const examples = [];
  let unnamed = [];
  let state = 0; // 0 outside an example, 1 after @example, 2 in its code block
  let ex;
  lines.forEach((l, i) => {
    let m;
    if (/^\s*\*\s*@example/.test(l)) {
      ex = { line: i + 1, name: "?", code: [], error: "" };
      examples.push(ex);
      unnamed.push(ex);
      state = 1;
    } else if (state === 1) {
      state = FENCE.test(l) ? 2 : 0;
      if (state === 0) {
        ex.error = "no ``` code block after @example";
      }
    } else if (state === 2 && FENCE.test(l)) {
      state = 0;
    } else if (state === 2 && /^\s*\*\//.test(l)) {
      ex.error = "code block of @example not closed";
      state = 0;
    } else if (state === 2) {
      ex.code.push(l.replace(/^\s*\* ?/, ""));
    } else if ((m = /^export (?:function|class) (\w+)/.exec(l)) !== null) {
      unnamed.forEach((e) => { e.name = m[1]; });
      unnamed = [];
    }
  });
  return examples;
}
// true if a file of this name is in one of the folders of the ephemeris path
function inEphePath(fname) {
  return EPHE_PATH.split(path.delimiter).some((dir) => dir !== "" && fs.existsSync(path.join(dir, fname)));
}
const examples = readExamples();
test("index.d.ts has @example blocks", () => {
  assert.ok(examples.length > 0, "no @example found in index.d.ts");
});
for (const ex of examples) {
  test(`example of ${ex.name}() at index.d.ts:${ex.line}`, (t) => {
    assert.strictEqual(ex.error, "", ex.error);
    const code = ex.code.join("\n");
    const jpl = /set_jpl_file\("([^"]+)"\)/.exec(code);
    if (jpl !== null && !inEphePath(jpl[1])) {
      t.skip(`${jpl[1]} not in the ephemeris path ${EPHE_PATH}`);
      return;
    }
    // the examples call the functions without prefix, as after
    // const { calc, constants, ... } = require("swisseph3")
    const src = `Object.assign(globalThis, require("swisseph3"));\n${code}\n`;
    const r = spawnSync(process.execPath, ["-"], {
      cwd: ROOT,
      env: { ...process.env, SE_EPHE_PATH: EPHE_PATH },
      input: src,
      encoding: "utf8",
      timeout: 60000,
    });
    assert.ok(r.error === undefined, `could not run node: ${r.error}`);
    assert.strictEqual(r.status, 0, `exit status ${r.status} ${r.signal || ""}\n`
      + `--- code:\n${code}\n--- output:\n${r.stdout}${r.stderr}`);
  });
}

/*
 * Runs examples/chart_example.js (the Swiss Ephemeris birth chart,
 * 1997-09-30 14:00 UT, Zollikon) and compares its output with
 * chart_example.txt, which is the same as the output of chart_example.py of
 * pyswisseph3.
 *
 * The comparison is exact. The example rounds longitudes to 1 arcsec and
 * orbs to 0.01 degree; no printed value lies within 0.04 arcsec or 0.000005
 * degree of a rounding boundary, so differences in the last digits of a
 * double between platforms cannot change the output.
 *
 * EPHE_PATH (read by chart_example.js) is this folder, which holds no
 * ephemeris files: the planets come from the ephemeris compiled into the
 * library, and the output shows no local path. SE_EPHE_PATH is removed from
 * the environment, because the library would take it instead.
 */
"use strict";
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
test("examples/chart_example.js prints the reference chart", () => {
  const env = { ...process.env, EPHE_PATH: __dirname };
  delete env.SE_EPHE_PATH;
  const r = spawnSync(process.execPath, [path.join(__dirname, "..", "examples", "chart_example.js")], {
    env,
    encoding: "utf8",
    timeout: 60000,
  });
  assert.ok(r.error === undefined, `could not run node: ${r.error}`);
  assert.strictEqual(r.status, 0, `exit status ${r.status}\n${r.stdout}${r.stderr}`);
  const expected = fs.readFileSync(path.join(__dirname, "chart_example.txt"), "utf8");
  // on Windows git may check out the reference file with CRLF line ends
  assert.strictEqual(r.stdout.replace(/\r\n/g, "\n"), expected.replace(/\r\n/g, "\n"));
});

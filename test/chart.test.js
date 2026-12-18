/*
 * Runs examples/chart.js and examples/asteroids.js (the examples of the
 * documentation on https://www.astro.com/swisseph/bindings/node/) and
 * compares their output with chart.txt and asteroids.txt. Longitudes are
 * rounded to 1 arcsec (chart) or 0.0001 degree (asteroids), the Julian day
 * to 6 decimals; no printed value is close to a rounding boundary. The chart
 * values are the same as in chart_example.txt.
 * SE_EPHE_PATH is removed from the environment: the planets come from the
 * ephemeris compiled into the library.
 */
"use strict";
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const test = require("node:test");
test("examples/chart.js prints the reference chart", () => {
  const env = { ...process.env };
  delete env.SE_EPHE_PATH;
  const r = spawnSync(process.execPath, [path.join(__dirname, "..", "examples", "chart.js")], {
    env,
    encoding: "utf8",
    timeout: 60000,
  });
  assert.ok(r.error === undefined, `could not run node: ${r.error}`);
  assert.strictEqual(r.status, 0, `exit status ${r.status}\n${r.stdout}${r.stderr}`);
  const expected = fs.readFileSync(path.join(__dirname, "chart.txt"), "utf8");
  assert.strictEqual(r.stdout.replace(/\r\n/g, "\n"), expected.replace(/\r\n/g, "\n"));
});
test("examples/asteroids.js prints the six built-in asteroids", () => {
  const env = { ...process.env };
  delete env.SE_EPHE_PATH;
  const r = spawnSync(process.execPath, [path.join(__dirname, "..", "examples", "asteroids.js")], {
    env,
    encoding: "utf8",
    timeout: 60000,
  });
  assert.ok(r.error === undefined, `could not run node: ${r.error}`);
  assert.strictEqual(r.status, 0, `exit status ${r.status}\n${r.stdout}${r.stderr}`);
  const expected = fs.readFileSync(path.join(__dirname, "asteroids.txt"), "utf8");
  assert.strictEqual(r.stdout.replace(/\r\n/g, "\n"), expected.replace(/\r\n/g, "\n"));
});

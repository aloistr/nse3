/*
 * The package loads with import (index.mjs): the default export and the
 * named exports give the same functions and constants as require() (index.js).
 */
import assert from "node:assert";
import { createRequire } from "node:module";
import test from "node:test";
import sweph, * as named from "swisseph3";
const require = createRequire(import.meta.url);
const cjs = require("swisseph3");
test("import gives the same functions and constants as require()", () => {
  const names = Object.keys(cjs).filter((k) => typeof cjs[k] === "function");
  assert.ok(names.length > 0, "require() gives no functions");
  for (const k of names) {
    assert.strictEqual(sweph[k], cjs[k], `default export: ${k}`);
    assert.strictEqual(named[k], cjs[k], `named export: ${k}`);
  }
  assert.strictEqual(named.constants, cjs.constants, "named export: constants");
  assert.strictEqual(sweph.constants, cjs.constants, "default export: constants");
});

/*
 * House cusps are indexed as in the C library: houses[0] is 0 and house n is
 * houses[n], 13 elements; with house system "G" (Gauquelin sectors) 37
 * elements, sectors 1 to 36 in houses[1] to houses[36]. The same holds for
 * housesSpeed. For Placidus and "G" the C library sets cusp 1 to the
 * Ascendant and cusp 10 to the MC, so houses[1] and houses[10] must be equal
 * to points[SE_ASC] and points[SE_MC] of the same call (and the speeds to
 * pointsSpeed); with a shifted index they are not.
 */
"use strict";
const assert = require("node:assert");
const test = require("node:test");
const swe = require("swisseph3");
const c = swe.constants;
const JD_UT = 2450722.083333; // 1997-09-30 14:00 UT
const LAT = 47 + 20 / 60; // Zollikon, 47n20 8e35
const LON = 8 + 35 / 60;
// ARMC and true obliquity of the same moment, for houses_armc() and houses_armc_ex2()
const ARMC = swe.houses_ex2(JD_UT, 0, LAT, LON, "P").data.points[c.SE_ARMC];
const EPS = swe.calc_ut(JD_UT, c.SE_ECL_NUT, 0).data[0];
const CALLS = {
  houses: (hsys) => swe.houses(JD_UT, LAT, LON, hsys),
  houses_ex: (hsys) => swe.houses_ex(JD_UT, 0, LAT, LON, hsys),
  houses_ex2: (hsys) => swe.houses_ex2(JD_UT, 0, LAT, LON, hsys),
  houses_armc: (hsys) => swe.houses_armc(ARMC, LAT, EPS, hsys),
  houses_armc_ex2: (hsys) => swe.houses_armc_ex2(ARMC, LAT, EPS, hsys),
};
// cusps: houses or housesSpeed; asc, mc: the same quantity of the Ascendant and the MC
function checkCusps(cusps, n, asc, mc, what) {
  assert.ok(Array.isArray(cusps), `${what} is not an array`);
  assert.strictEqual(cusps.length, n, `${what}.length`);
  assert.strictEqual(cusps[0], 0, `${what}[0]`);
  assert.strictEqual(cusps[1], asc, `${what}[1] is not the Ascendant`);
  assert.strictEqual(cusps[10], mc, `${what}[10] is not the MC`);
}
for (const [name, call] of Object.entries(CALLS)) {
  for (const [hsys, n] of [["P", 13], ["G", 37]]) {
    test(`${name}() with house system ${hsys}: ${n} cusps, house 1 in [1]`, () => {
      const r = call(hsys);
      assert.strictEqual(r.flag, c.OK, `flag ${r.flag} ${r.error || ""}`);
      const d = r.data;
      checkCusps(d.houses, n, d.points[c.SE_ASC], d.points[c.SE_MC], "houses");
      if (name.endsWith("_ex2")) {
        checkCusps(d.housesSpeed, n, d.pointsSpeed[c.SE_ASC], d.pointsSpeed[c.SE_MC], "housesSpeed");
      }
    });
  }
}

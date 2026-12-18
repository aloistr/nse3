#!/usr/bin/env node
/*
 * The six asteroids built into Swiss Ephemeris 3 (Chiron, Pholus, Ceres,
 * Pallas, Juno, Vesta): no ephemeris files are needed for 1200 - 2400 CE.
 * Date of the chart example: 30 Sep 1997, 14:00 UT.
 * This file is shown on https://www.astro.com/swisseph/bindings/node/ and
 * run by test/chart.test.js, which compares its output with
 * test/asteroids.txt.
 */
"use strict";
const swe = require("swisseph3");
const c = swe.constants;
swe.set_ephe_path(null);
const jd = swe.julday(1997, 9, 30, 14.0, c.SE_GREG_CAL);
const ASTEROIDS = [c.SE_CHIRON, c.SE_PHOLUS, c.SE_CERES, c.SE_PALLAS,
  c.SE_JUNO, c.SE_VESTA];
for (const ipl of ASTEROIDS) {
  const r = swe.calc_ut(jd, ipl, c.SEFLG_SWIEPH | c.SEFLG_SPEED); // swe_calc_ut()
  if (r.flag === c.ERR) {
    throw new Error(r.error);
  }
  const name = swe.get_planet_name(ipl);
  console.log(`${name.padEnd(8)} ${r.data[0].toFixed(4).padStart(9)}${r.data[3] < 0 ? " R" : ""}`);
}

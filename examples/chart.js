#!/usr/bin/env node
/*
 * A birth chart with swisseph3, the Node.js binding of Swiss Ephemeris 3:
 * the usual planets (geocentric, tropical) and the Placidus houses.
 * Swiss Ephemeris birth chart: 30 Sep 1997, 14:00 UT, Zollikon, Switzerland
 * (47n20, 8e35). No ephemeris files are needed for 1200 - 2400 CE.
 * This file is shown on https://www.astro.com/swisseph/bindings/node/ and
 * run by test/chart.test.js, which compares its output with test/chart.txt.
 */
"use strict";
const swe = require("swisseph3");
const c = swe.constants;
const SIGNS = ["Ari", "Tau", "Gem", "Cnc", "Leo", "Vir",
  "Lib", "Sco", "Sgr", "Cap", "Aqr", "Psc"];
// ecliptic longitude -> "7 Lib 10'30\"" (rounded to 1 arcsec, swe_split_deg())
function fmt(lon) {
  const s = swe.split_deg(lon, c.SE_SPLIT_DEG_ZODIACAL | c.SE_SPLIT_DEG_ROUND_SEC);
  const mm = String(s.minute).padStart(2, "0");
  const ss = String(s.second).padStart(2, "0");
  return `${String(s.degree).padStart(2)} ${SIGNS[s.sign]} ${mm}'${ss}"`;
}
// null: built-in ephemeris, or files in the default path (swe_set_ephe_path())
swe.set_ephe_path(null);
// birth time in UT -> Julian day (swe_julday()); 14:00 UT = 14.0 hours
const jd = swe.julday(1997, 9, 30, 14.0, c.SE_GREG_CAL);
console.log(`Julian day (UT): ${jd.toFixed(6)}`);
// planets: geocentric, tropical (the default), with speed for retrograde
const PLANETS = [c.SE_SUN, c.SE_MOON, c.SE_MERCURY, c.SE_VENUS, c.SE_MARS,
  c.SE_JUPITER, c.SE_SATURN, c.SE_URANUS, c.SE_NEPTUNE, c.SE_PLUTO,
  c.SE_MEAN_NODE];
const flags = c.SEFLG_SWIEPH | c.SEFLG_SPEED;
for (const ipl of PLANETS) {
  const r = swe.calc_ut(jd, ipl, flags); // swe_calc_ut()
  if (r.flag === c.ERR) {
    throw new Error(r.error);
  }
  const [lon, , , lonSpeed] = r.data;
  const name = swe.get_planet_name(ipl); // swe_get_planet_name()
  console.log(`${name.padEnd(10)} ${fmt(lon)}${lonSpeed < 0 ? " R" : ""}`);
}
// houses: Placidus ("P"); cusps[1] is house 1 ... cusps[12] is house 12
const lat = 47 + 20 / 60; // north positive
const lon = 8 + 35 / 60; // east positive
const h = swe.houses(jd, lat, lon, "P"); // swe_houses()
if (h.flag === c.ERR) {
  throw new Error(h.error);
}
const cusps = h.data.houses;
for (let i = 1; i <= 12; i++) {
  console.log(`House ${String(i).padStart(2)}   ${fmt(cusps[i])}`);
}
console.log(`Ascendant  ${fmt(h.data.points[c.SE_ASC])}`);
console.log(`MC         ${fmt(h.data.points[c.SE_MC])}`);

#!/usr/bin/env node
/*
 * Minimal natal chart calculation with swisseph3 (Node.js binding of Swiss
 * Ephemeris 3). JavaScript version of chart_example.py of pyswisseph3.
 * It uses the constant names of the C library (SE_SUN, SEFLG_SPEED, ...).
 * The house cusps are indexed as in the C library: houses[1] is house 1,
 * houses[0] is unused (0).
 *
 *   npm install swisseph3
 *   node chart_example.js [date [time [lat [lon [place]]]]]
 *
 *   date  YYYY-MM-DD (Gregorian calendar)
 *   time  HH:MM or HH:MM:SS in UTC (no time zones)
 *   lat   geographic latitude, degrees and minutes: 47n20 (s for south)
 *   lon   geographic longitude, degrees and minutes: 8e35 (w for west)
 *         (decimal degrees also work, north and east positive: 47.3333)
 *   place name of the place, only for the output; in quotes if it has spaces
 *         (default: Zollikon, Switzerland with the default coordinates,
 *         else none)
 *
 * Missing arguments are taken from the built-in example, the Swiss Ephemeris
 * birth chart: 30 Sept 1997, 16:00 local time = 14:00 UTC, Zollikon,
 * Switzerland (47n20, 8e35), https://www.astro.com/swisseph/swephchart_e.htm
 *   node chart_example.js 1997-09-30 14:00 47n20 8e35 "Zollikon, Switzerland"
 *
 * When an astronomical telescope is built, the moment of 'first light' is
 * celebrated. For the Swiss Ephemeris, we use the 'first laser light', the
 * burning of the first CDROM for a licensed customer, as the appropriate
 * moment of birth.
 *
 * Swiss Ephemeris 3 has the planets of 1200-2400 compiled into the library;
 * for this period no ephemeris files are needed. The script reports whether
 * the compiled-in data or a file in EPHE_PATH was used.
 */
"use strict";
const path = require("path");
const swe = require("swisseph3");
const c = swe.constants;
const EPHE_PATH = process.env.EPHE_PATH || "/usr/share/sweph/ephe"; // adjust, or set EPHE_PATH; directory with sepl_*.se3 etc.
const SIGNS = ["Ari", "Tau", "Gem", "Cnc", "Leo", "Vir",
  "Lib", "Sco", "Sgr", "Cap", "Aqr", "Psc"];
const PLANETS = [c.SE_SUN, c.SE_MOON, c.SE_MERCURY, c.SE_VENUS, c.SE_MARS,
  c.SE_JUPITER, c.SE_SATURN, c.SE_URANUS, c.SE_NEPTUNE,
  c.SE_PLUTO, c.SE_MEAN_NODE, c.SE_CHIRON];
// aspect name, angle, orb
const ASPECTS = [["Conjunction", 0, 8], ["Opposition", 180, 8], ["Trine", 120, 7],
  ["Square", 90, 7], ["Sextile", 60, 5]];
const DEFAULTS = ["1997-09-30", "14:00", "47n20", "8e35"];
// right-aligned number with leading spaces or zeros
function pad(n, width, ch = " ") {
  return String(n).padStart(width, ch);
}
// ecliptic longitude -> '15°23'07" Ari'
function fmtLon(lon) {
  const sign = Math.floor(lon / 30);
  const d = lon % 30;
  let deg = Math.floor(d);
  const m = (d - deg) * 60;
  let mi = Math.floor(m);
  let sec = Math.round((m - mi) * 60);
  if (sec === 60) {
    sec = 0;
    mi += 1;
  }
  if (mi === 60) {
    mi = 0;
    deg += 1;
  }
  return `${pad(deg, 2)}°${pad(mi, 2, "0")}'${pad(sec, 2, "0")}" ${SIGNS[sign]}`;
}
// '47n20' or '8e35' (degrees, letter, minutes) or decimal -> degrees;
// pos/neg are the letters of the positive and negative direction
function parseCoord(s, pos, neg) {
  s = s.toLowerCase();
  for (const [letter, sign] of [[pos, 1], [neg, -1]]) {
    if (s.includes(letter)) {
      const [deg, minute] = s.split(letter);
      if (!/^\d+$/.test(deg) || !/^\d*$/.test(minute)) {
        throw new Error("bad coordinate");
      }
      return sign * (parseInt(deg, 10) + (minute ? parseInt(minute, 10) : 0) / 60);
    }
  }
  const x = Number(s);
  if (s === "" || Number.isNaN(x)) {
    throw new Error("bad coordinate");
  }
  return x;
}
// degrees -> '47n20' / '8e35' (rounded to the minute)
function fmtCoord(x, pos, neg) {
  const m = Math.round(Math.abs(x) * 60);
  return `${Math.floor(m / 60)}${x >= 0 ? pos : neg}${pad(m % 60, 2, "0")}`;
}
// date and time in UTC -> Julian Day (UT)
function julianDayUt(year, month, day, hour, minute, second = 0) {
  const h = hour + minute / 60 + second / 3600;
  return swe.julday(year, month, day, h, c.SE_GREG_CAL);
}
function planetPositions(jdUt) {
  const flags = c.SEFLG_SWIEPH | c.SEFLG_SPEED;
  const result = new Map();
  for (const p of PLANETS) {
    const r = swe.calc_ut(jdUt, p, flags);
    if (r.flag === c.ERR) { // e.g. outside 1200-2400 without sepl_*.se3
      console.log(`  skipped ${swe.get_planet_name(p)}: ${r.error}`);
      continue;
    }
    result.set(swe.get_planet_name(p), {
      lon: r.data[0], lat: r.data[1], speed: r.data[3], retflag: r.flag,
    });
  }
  return result;
}
// house cusps (houses[1] to houses[12]; houses[0] is 0), Ascendant and MC
function houseCusps(jdUt, lat, lon, hsys = "P") {
  const r = swe.houses(jdUt, lat, lon, hsys);
  return { cusps: r.data.houses, asc: r.data.points[c.SE_ASC], mc: r.data.points[c.SE_MC] };
}
function findAspects(pos) {
  const names = [...pos.keys()];
  const found = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = names[i];
      const b = names[j];
      let diff = Math.abs(pos.get(a).lon - pos.get(b).lon) % 360;
      if (diff > 180) {
        diff = 360 - diff;
      }
      for (const [asp, angle, orb] of ASPECTS) {
        if (Math.abs(diff - angle) <= orb) {
          found.push([a, asp, b, diff - angle]);
        }
      }
    }
  }
  return found;
}
function usage(msg) {
  if (msg) {
    console.error(`error: ${msg}`);
  }
  console.error("usage: node chart_example.js [date [time [lat [lon [place]]]]]");
  console.error("  date YYYY-MM-DD, time HH:MM[:SS] UTC, lat 47n20, lon 8e35, place name");
  process.exit(msg ? 2 : 0);
}
// command line: date, time (UTC), latitude, longitude, place; missing ones
// default to the Swiss Ephemeris birth chart (Zollikon, 47n20 8e35)
function parseArgs() {
  const argv = process.argv.slice(2);
  if (argv.includes("-h") || argv.includes("--help")) {
    usage();
  }
  if (argv.length > 5) {
    usage("too many arguments");
  }
  const [date, time, latS, lonS] = DEFAULTS.map((d, i) => argv[i] ?? d);
  const dm = /^(\d+)-(\d+)-(\d+)$/.exec(date);
  const tm = /^(\d+):(\d+)(?::(\d+))?$/.exec(time);
  if (!dm || !tm) {
    usage("date must be YYYY-MM-DD and time HH:MM or HH:MM:SS");
  }
  let lat;
  let lon;
  try {
    lat = parseCoord(latS, "n", "s");
    lon = parseCoord(lonS, "e", "w");
  } catch (e) {
    usage("latitude like 47n20, longitude like 8e35");
  }
  const isDefault = [date, time, latS, lonS].every((v, i) => v === DEFAULTS[i]);
  let place = argv[4];
  if (place === undefined) {
    place = latS === "47n20" && lonS === "8e35" ? "Zollikon, Switzerland" : "";
  }
  return {
    year: +dm[1], month: +dm[2], day: +dm[3],
    hour: +tm[1], minute: +tm[2], second: tm[3] ? +tm[3] : 0,
    lat, lon, place,
    name: isDefault ? "Swiss Ephemeris birth chart" : "",
  };
}
function main() {
  const a = parseArgs();
  if (a.name) {
    console.log(a.name);
  }
  swe.set_ephe_path(EPHE_PATH);
  const jd = julianDayUt(a.year, a.month, a.day, a.hour, a.minute, a.second);
  console.log(`Birth: ${pad(a.year, 4, "0")}-${pad(a.month, 2, "0")}-${pad(a.day, 2, "0")}`
    + ` ${pad(a.hour, 2, "0")}:${pad(a.minute, 2, "0")}:${pad(a.second, 2, "0")} UTC`
    + `  JD(UT) = ${jd.toFixed(6)}`);
  const coord = `${fmtCoord(a.lat, "n", "s")} ${fmtCoord(a.lon, "e", "w")}`;
  console.log(a.place ? `Place: ${a.place}, ${coord}\n` : `Place: ${coord}\n`);
  const pos = planetPositions(jd);
  console.log("Planets:");
  for (const [name, d] of pos) {
    const retro = d.speed < 0 ? " R" : "";
    console.log(`  ${name.padEnd(12)} ${fmtLon(d.lon)}${retro}`);
  }
  // SE3 has the planets of 1200-2400 compiled into the library. The file
  // name of the last calculation has no directory if the compiled-in data
  // were used, and the full path if a file was read.
  const r = swe.calc_ut(jd, c.SE_SUN, c.SEFLG_SWIEPH);
  let eph;
  if (r.flag === c.ERR) {
    eph = `none (${r.error})`;
  } else {
    const file = swe.get_current_file_data(0).path;
    eph = path.dirname(file) !== "." ? `file ${file}` : `compiled into the library (${file})`;
  }
  console.log(`\n  ephemeris used: ${eph}`);
  const h = houseCusps(jd, a.lat, a.lon);
  console.log("\nHouses (Placidus):");
  console.log(`  ASC  ${fmtLon(h.asc)}`);
  console.log(`  MC   ${fmtLon(h.mc)}`);
  for (let i = 1; i <= 12; i++) {
    console.log(`  ${pad(i, 2)}   ${fmtLon(h.cusps[i])}`);
  }
  console.log("\nAspects:");
  for (const [p1, asp, p2, orb] of findAspects(pos)) {
    const o = (orb >= 0 ? "+" : "") + orb.toFixed(2);
    console.log(`  ${p1.padEnd(12)} ${asp.padEnd(12)} ${p2.padEnd(12)} orb ${o}°`);
  }
  swe.close();
}
main();

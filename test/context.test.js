/*
 * Contexts (class Context, Swiss Ephemeris 3.01 context API): every module
 * function with a context version swe_ctx_X() is a method; each context has
 * its own settings, independent of the other contexts and of the state that
 * the module functions use.
 */
"use strict";
const assert = require("node:assert");
const test = require("node:test");
const sweph = require("swisseph3");
const C = sweph.constants;
const JD = 2451545; // 2000-01-01 12:00 UT
const SID = C.SEFLG_SWIEPH | C.SEFLG_SIDEREAL;
// the module functions that use no state of the library (manual 20.2), so have no method
const STATELESS = ["julday", "revjul", "date_conversion", "utc_time_zone", "day_of_week", "degnorm", "radnorm",
  "deg_midp", "rad_midp", "difdegn", "difdeg2n", "difrad2n", "csnorm", "difcsn", "difcs2n", "csroundsec", "d2l",
  "cs2timestr", "cs2lonlatstr", "cs2degstr", "cotrans", "cotrans_sp", "refrac", "refrac_extended", "house_name",
  "get_ayanamsa_name", "version", "get_library_path"];
// a context with the ephemeris path set and the given sidereal mode
function context(sidMode) {
  const ctx = new sweph.Context();
  ctx.set_ephe_path(null);
  ctx.set_sid_mode(sidMode, 0, 0);
  return ctx;
}
test("Context has a method for every module function that uses the state", () => {
  const methods = Object.getOwnPropertyNames(sweph.Context.prototype).filter((k) => k !== "constructor").sort();
  const expected = Object.keys(sweph).filter((k) => typeof sweph[k] === "function" && k !== "Context"
    && !STATELESS.includes(k)).sort();
  assert.deepStrictEqual(methods, expected);
  assert.strictEqual(methods.length, 77);
});
test("two contexts keep their own sidereal mode", () => {
  const lahiri = context(C.SE_SIDM_LAHIRI);
  const raman = context(C.SE_SIDM_RAMAN);
  const a = lahiri.calc_ut(JD, C.SE_SUN, SID);
  const b = raman.calc_ut(JD, C.SE_SUN, SID);
  // the same calculations with the module functions
  sweph.set_sid_mode(C.SE_SIDM_LAHIRI, 0, 0);
  const a0 = sweph.calc_ut(JD, C.SE_SUN, SID);
  sweph.set_sid_mode(C.SE_SIDM_RAMAN, 0, 0);
  const b0 = sweph.calc_ut(JD, C.SE_SUN, SID);
  assert.notStrictEqual(a.flag, C.ERR, a.error);
  assert.strictEqual(a.flag, a0.flag);
  assert.deepStrictEqual(a.data, a0.data);
  assert.deepStrictEqual(b.data, b0.data);
  assert.notStrictEqual(a.data[0], b.data[0]);
  // the module setting (Raman) did not change the context with Lahiri
  assert.deepStrictEqual(lahiri.calc_ut(JD, C.SE_SUN, SID).data, a.data);
  sweph.set_sid_mode(C.SE_SIDM_FAGAN_BRADLEY, 0, 0);
});
test("the settings of a context do not change the module functions", () => {
  sweph.set_sid_mode(C.SE_SIDM_FAGAN_BRADLEY, 0, 0);
  const before = sweph.calc_ut(JD, C.SE_SUN, SID);
  const ctx = context(C.SE_SIDM_LAHIRI);
  ctx.set_topo(8.55, 47.37, 400);
  ctx.calc_ut(JD, C.SE_MOON, SID | C.SEFLG_TOPOCTR);
  assert.deepStrictEqual(sweph.calc_ut(JD, C.SE_SUN, SID).data, before.data);
});
test("a context has its own observer position", () => {
  const flags = C.SEFLG_SWIEPH | C.SEFLG_TOPOCTR;
  const zurich = new sweph.Context();
  zurich.set_ephe_path(null);
  zurich.set_topo(8.55, 47.37, 400);
  const sydney = new sweph.Context();
  sydney.set_ephe_path(null);
  sydney.set_topo(151.21, -33.87, 0);
  const z = zurich.calc_ut(JD, C.SE_MOON, flags);
  const s = sydney.calc_ut(JD, C.SE_MOON, flags);
  assert.strictEqual(z.flag, flags, z.error);
  sweph.set_topo(8.55, 47.37, 400);
  assert.deepStrictEqual(sweph.calc_ut(JD, C.SE_MOON, flags).data, z.data);
  assert.notStrictEqual(z.data[0], s.data[0]);
});
test("methods give the results of the module functions", () => {
  const ctx = new sweph.Context();
  ctx.set_ephe_path(null);
  sweph.set_sid_mode(C.SE_SIDM_FAGAN_BRADLEY, 0, 0);
  assert.deepStrictEqual(ctx.houses_ex2(JD, 0, 47.37, 8.55, "P"), sweph.houses_ex2(JD, 0, 47.37, 8.55, "P"));
  assert.deepStrictEqual(ctx.deltat_ex(JD, C.SEFLG_SWIEPH), sweph.deltat_ex(JD, C.SEFLG_SWIEPH));
  assert.deepStrictEqual(ctx.get_planet_name(C.SE_MARS), sweph.get_planet_name(C.SE_MARS));
  assert.deepStrictEqual(ctx.fixstar2_ut("Aldebaran", JD, C.SEFLG_SWIEPH), sweph.fixstar2_ut("Aldebaran", JD, C.SEFLG_SWIEPH));
  assert.deepStrictEqual(ctx.solcross_ut(0, JD, C.SEFLG_SWIEPH), sweph.solcross_ut(0, JD, C.SEFLG_SWIEPH));
  assert.strictEqual(ctx.get_tid_acc(), sweph.get_tid_acc());
});
test("close() resets the context, which stays usable", () => {
  const ctx = context(C.SE_SIDM_LAHIRI);
  const a = ctx.calc_ut(JD, C.SE_SUN, SID);
  ctx.close();
  ctx.set_ephe_path(null);
  const b = ctx.calc_ut(JD, C.SE_SUN, SID);
  assert.notStrictEqual(b.flag, C.ERR, b.error);
  // close() resets the sidereal mode to the default (Fagan/Bradley)
  sweph.set_sid_mode(C.SE_SIDM_FAGAN_BRADLEY, 0, 0);
  assert.deepStrictEqual(b.data, sweph.calc_ut(JD, C.SE_SUN, SID).data);
  assert.notStrictEqual(a.data[0], b.data[0]);
});
test("methods check their arguments as the module functions do", () => {
  const ctx = new sweph.Context();
  assert.throws(() => ctx.calc_ut(JD), { name: "TypeError", message: "Expecting 3 arguments: tjd, ipl, iflag" });
  assert.throws(() => sweph.calc_ut(JD), { name: "TypeError", message: "Expecting 3 arguments: tjd, ipl, iflag" });
});

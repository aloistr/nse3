## Node.js binding for Swiss Ephemeris 3

The npm package `swisseph3`
contains the Swiss Ephemeris 3.02.00 C library of Astrodienst AG and calls it
through Node's N-API, with TypeScript declarations and ESM exports.

```
npm install swisseph3
```

```js
const swe = require("swisseph3"); // or: import swe from "swisseph3";
swe.set_ephe_path(null);
const jd = swe.julday(1997, 9, 30, 14.0, swe.constants.SE_GREG_CAL); // 30 Sep 1997, 14:00 UT
const sun = swe.calc_ut(jd, swe.constants.SE_SUN, swe.constants.SEFLG_SPEED);
console.log(sun.data[0]); // ecliptic longitude of the Sun, about 187.44
```

An ordinary chart needs no data files: the planets, the Moon and the six main
asteroids for 1200 - 2400 CE are built into the library.

The functions have the names of the C functions without the prefix `swe_`
(`calc_ut()` calls `swe_calc_ut()`), and the same parameters. Each function
page names the C function and the chapter of the
[Swiss Ephemeris 3 programmer's documentation](https://www.astro.com/swisseph/swephprg3.htm)
(swephprg3); the astronomical background is in the
[general documentation](https://www.astro.com/swisseph/swisseph3.htm) (swisseph3).

## Calculating a chart

- [A complete chart](./chart.md): Julian day, planets (geocentric, tropical),
  houses with `cusps[1]` to `cusps[12]`; a tested example.
- The functions a chart needs, with their C functions (group "Chart" in
  the navigation):
  {@link julday} (swe_julday), {@link utc_to_jd} (swe_utc_to_jd),
  {@link revjul} (swe_revjul), {@link set_ephe_path} (swe_set_ephe_path),
  {@link calc_ut} (swe_calc_ut), {@link calc} (swe_calc),
  {@link get_planet_name} (swe_get_planet_name), {@link houses} (swe_houses),
  {@link houses_ex} (swe_houses_ex), {@link house_name} (swe_house_name),
  {@link split_deg} (swe_split_deg), {@link degnorm} (swe_degnorm),
  {@link close} (swe_close), {@link version} (swe_version).

## Asteroids

- [The six built-in asteroids](./asteroids.md): Chiron, Pholus, Ceres,
  Pallas, Juno and Vesta, without data files.

## More

- [House cusp numbering](./house-cusps.md): `cusps[1]` is house 1, as in C.
- [Dates and times](./dates.md): UT, TT, time zones, Julian day.
- [Ephemeris files](./ephemeris-files.md): outside 1200 - 2400 CE, and
  for other asteroids.
- [Contexts](./contexts.md): several independent settings in one program;
  threads.
- [Errors](./errors.md): `flag`, `error` and exceptions.

## Other functions

- [Other functions](./other-functions.md): sidereal zodiac, topocentric
  positions, crossings, nodes and apsides, other house functions, time and
  Delta T, degree helpers, the C constants, and the astronomical functions
  that astrology programs rarely need (eclipses, fixed stars, visibility,
  heliacal events, heliocentric crossings, house cusp speeds). Numbered
  asteroids: see [Asteroids](./asteroids.md).

## Links

- Package on npm: https://www.npmjs.com/package/swisseph3
- Source on GitHub: https://github.com/aloistr/nse3
- Swiss Ephemeris 3 on GitHub: https://github.com/aloistr/swisseph3
- All Swiss Ephemeris bindings: [/swisseph/bindings/](/swisseph/bindings/)

swisseph3 is based on [sweph](https://github.com/timotejroiko/sweph) by
Timotej Rojko. License: the binding code and the Swiss Ephemeris are under
the same dual license, AGPL-3.0 or the Swiss Ephemeris Professional License
(for owners of such a license from Astrodienst AG); see the file `LICENSE`.

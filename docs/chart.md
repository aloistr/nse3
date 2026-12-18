---
title: A complete chart
group: Guide
---
# A complete chart

The Swiss Ephemeris birth chart: 30 Sep 1997, 14:00 UT, Zollikon,
Switzerland (47n20, 8e35). The program computes the Julian day, the usual
planets (geocentric and tropical, which are the defaults) with retrograde
motion, and the Placidus house cusps with Ascendant and MC. It needs no
ephemeris files. It is `examples/chart.js` of the package; the test suite
runs it and compares its output with the output below.

{@includeCode ../examples/chart.js}

Output:

{@includeCode ../test/chart.txt}

The steps:

1. {@link set_ephe_path}`(null)` (swe_set_ephe_path()) initialises the
   library; call it first. With `null`, the planets come from the built-in
   ephemeris for 1200 - 2400 CE, or from files in the default path. See
   [Ephemeris files](./ephemeris-files.md).
2. {@link julday} (swe_julday()) turns a date and a time in UT into a Julian
   day. For a local time, convert it to UT first; see
   [Dates and times](./dates.md).
3. {@link calc_ut} (swe_calc_ut()) returns `flag`, `error` and `data`:
   `data[0]` is the ecliptic longitude, `data[1]` the latitude, `data[2]`
   the distance in AU, `data[3]` the speed in longitude in degrees per day
   (with `SEFLG_SPEED`; negative = retrograde). swephprg3 chapter 3.
4. {@link houses} (swe_houses()) returns the house cusps in `data.houses`,
   `cusps[1]` to `cusps[12]` as in C, and Ascendant, MC etc. in
   `data.points` (index `SE_ASC`, `SE_MC`). See
   [House cusp numbering](./house-cusps.md); swephprg3 chapter 15.
5. {@link split_deg} (swe_split_deg()) splits a longitude into sign,
   degrees, minutes and seconds.

The house system is a letter: `"P"` Placidus, `"K"` Koch, `"W"` whole sign,
`"E"` equal, `"R"` Regiomontanus, `"C"` Campanus, `"O"` Porphyry and more;
{@link house_name} gives the name of a letter. Placidus and Koch cannot be
computed within the polar circles; then `houses()` returns `flag` = `ERR`
(-1) and Porphyry cusps.

Sidereal positions: {@link set_sid_mode} and the flag `SEFLG_SIDEREAL`
for planets, {@link houses_ex} with the same flag for the houses; see
[Other functions](./other-functions.md).

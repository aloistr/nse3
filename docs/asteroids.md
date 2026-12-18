---
title: Asteroids
group: Guide
---
# Asteroids

Six asteroids are built into Swiss Ephemeris 3 like the planets: Chiron,
Pholus, Ceres, Pallas, Juno and Vesta. For 1200 - 2400 CE they need no data
files; outside this range they come from the same planetary files
`sepl*.se3` as the planets (see [Ephemeris files](./ephemeris-files.md)).
They are computed with {@link calc_ut} (swe_calc_ut()) like a planet, with
the body numbers `SE_CHIRON` (15), `SE_PHOLUS` (16), `SE_CERES` (17),
`SE_PALLAS` (18), `SE_JUNO` (19) and `SE_VESTA` (20).

This is `examples/asteroids.js` of the package, tested like the chart
example:

{@includeCode ../examples/asteroids.js}

Output (ecliptic longitude in degrees, R = retrograde):

{@includeCode ../test/asteroids.txt}

## Numbered asteroids

All other asteroids need their own files in the ephemeris path (e.g.
`se00433.se1` or the short file `se00433s.se1` for 433 Eros, in the
subfolder `ast0`), and are computed with the body number
`SE_AST_OFFSET + number`, e.g. `constants.SE_AST_OFFSET + 433`. Which
asteroids are available, where the files are and how accurate they are is
described in the Swiss Ephemeris 3 documentation:

- [swisseph3](https://www.astro.com/swisseph/swisseph3.htm) chapter 2.3
  "Asteroids" and 2.3.1 "Which asteroids are available";
- [swephprg3](https://www.astro.com/swisseph/swephprg3.htm) chapter 3.2.1
  "Additional Asteroids, Comets, Interstellar Objects".

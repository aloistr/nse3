---
title: House cusp numbering
group: Guide
---
# House cusp numbering

The house cusps are indexed as in the C library: `data.houses[1]` is the
cusp of house 1, ... `data.houses[12]` the cusp of house 12, and
`data.houses[0]` is 0 (13 elements). With the house system `"G"`
(Gauquelin sectors) there are 37 elements, sectors 1 to 36 in `[1]` to
`[36]`. This holds for {@link houses}, {@link houses_ex},
{@link houses_ex2}, {@link houses_armc} and {@link houses_armc_ex2}, and for
the cusp speeds in `data.housesSpeed` of the `_ex2` functions.

```js
const h = swe.houses(jd, lat, lon, "P");
for (let i = 1; i <= 12; i++) {
  console.log(i, h.data.houses[i]);
}
const asc = h.data.points[swe.constants.SE_ASC]; // ascmc[0]
const mc = h.data.points[swe.constants.SE_MC];   // ascmc[1]
```

`data.points` holds the array `ascmc` of the C function: Ascendant, MC,
ARMC, Vertex, equatorial ascendant, two co-ascendants and the polar
ascendant, with the indices `SE_ASC` (0) to `SE_POLASC` (7).

The predecessor sweph (for Swiss Ephemeris 2) put house 1 into
`data.houses[0]`; a program that moves from sweph to swisseph3 must change
this (see the README of the package).

swephprg3 chapter 15 "House cusp calculation".

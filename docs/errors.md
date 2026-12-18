---
title: Errors
group: Guide
---
# Errors

Most calculation functions return an object with `flag`, `error` and
`data`, like the return value, the string `serr` and the output arrays of
the C function.

- `flag` is `constants.ERR` (-1) on a fatal error, e.g. a date outside the
  ephemeris range or a missing file. Then `error` holds the message and the
  values in `data` are 0.
- On success, {@link calc_ut} and {@link calc} return in `flag` the flag
  bits of the computation done. It is usually the `iflag` given, but the
  library may remove incompatible flags or add some (e.g. `SEFLG_NONUT`
  with `SEFLG_SIDEREAL`). `error` may then hold a warning.
- Functions that return `OK` (0) or `ERR` (-1) in C, such as
  {@link utc_to_jd}, return the same in `flag`.
- {@link houses} returns `flag` = `ERR` when the house system cannot be
  computed (Placidus, Koch and Gauquelin sectors within the polar circles);
  the cusps are then Porphyry cusps.

```js
swe.set_ephe_path("/home/me/ephe");
const jd = swe.julday(3000, 1, 1, 0, swe.constants.SE_GREG_CAL);
const r = swe.calc_ut(jd, swe.constants.SE_MARS, swe.constants.SEFLG_SWIEPH);
if (r.flag === swe.constants.ERR) {
  console.log(r.error); // SwissEph file 'sepl_30.se3' not found in PATH '/home/me/ephe/'
}
```

Wrong arguments, e.g. a string where a number is expected or a missing
argument, throw a JavaScript `TypeError` with a message that names the
argument.

swephprg3 chapter 3.5 "Error handling and return values".

---
title: Dates and times
group: Guide
---
# Dates and times

The functions take a Julian day number. Most functions exist in two forms:
with the suffix `_ut` they take the Julian day in Universal Time (UT), the
form without it takes Terrestrial Time (TT, also called ET). For a chart,
use UT: {@link calc_ut} and {@link houses}.

- {@link julday} (swe_julday()): year, month, day and hour (a decimal number,
  14:30 = 14.5) in UT -> Julian day. The last parameter is the calendar:
  `SE_GREG_CAL` (1) Gregorian, `SE_JUL_CAL` (0) Julian.
- {@link revjul} (swe_revjul()): Julian day -> year, month, day, hour.
- {@link utc_time_zone} (swe_utc_time_zone()): local civil time -> UTC.
  The time zone offset is positive east of Greenwich; Swiss Ephemeris has no
  time zone data, take the offset from e.g. the tz database.
- {@link utc_to_jd} (swe_utc_to_jd()): UTC -> Julian day in TT
  (`data[0]`) and in UT (`data[1]`), with the leap seconds since 1972. It
  matters only when birth times are accurate to better than one second.
- {@link deltat_ex} (swe_deltat_ex()): Delta T = TT - UT, in days.

```js
// 30 Sep 1997, 16:00 local time in Zollikon (CEST = UTC + 2 h)
const u = swe.utc_time_zone(1997, 9, 30, 16, 0, 0, 2);   // 14:00 UTC
const r = swe.utc_to_jd(u.year, u.month, u.day, u.hour, u.minute, u.second,
  swe.constants.SE_GREG_CAL);
if (r.flag === swe.constants.ERR) {
  throw new Error(r.error);
}
const [jdTT, jdUT] = r.data;
const sun = swe.calc_ut(jdUT, swe.constants.SE_SUN, swe.constants.SEFLG_SPEED);
```

Other time functions (sidereal time, equation of time, local mean time,
Delta T settings) are on the page [Other functions](./other-functions.md).

swephprg3 chapter 9 "Date and time conversion functions" and chapter 10
"Delta T-related functions"; chapter 9.5 on year numbering (the year 1 BCE
is year 0).

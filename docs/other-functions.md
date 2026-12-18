---
title: Other functions
group: Guide
---
# Other functions

All functions that an ordinary chart does not need. Each name links to its
page, which names the C function and the chapter of the
[programmer's documentation](https://www.astro.com/swisseph/swephprg3.htm)
(swephprg3). In the function list they are in groups of the same names.

Numbered asteroids (body number `SE_AST_OFFSET + number`, with their own files):
see [Asteroids](./asteroids.md), swisseph3 chapters 2.3 and 2.3.1 and
swephprg3 chapter 3.2.1.

The C constants (`SE_SUN`, `SEFLG_SPEED`, `SE_SIDM_LAHIRI`, ...) are the
properties of {@link constants}, with the names and values of the C header
`swephexp.h`.

## Sidereal zodiac

Sidereal positions: set the mode with `set_sid_mode()` and add `SEFLG_SIDEREAL` to the flags of `calc_ut()` and `houses_ex()`. swisseph3 chapter 2.8, swephprg3 chapter 12.

- {@link get_ayanamsa_ex_ut} (swe_get_ayanamsa_ex_ut())
- {@link get_ayanamsa_ex} (swe_get_ayanamsa_ex())
- {@link get_ayanamsa_name} (swe_get_ayanamsa_name())
- {@link get_ayanamsa_ut} (swe_get_ayanamsa_ut())
- {@link get_ayanamsa} (swe_get_ayanamsa())
- {@link set_sid_mode} (swe_set_sid_mode())

## Topocentric and planetocentric positions

Topocentric positions: `set_topo()` and the flag `SEFLG_TOPOCTR`. swephprg3 chapters 11 and 3.1.

- {@link calc_pctr} (swe_calc_pctr())
- {@link set_topo} (swe_set_topo())

## Crossings of the Sun and the Moon

When the Sun or the Moon crosses a longitude, e.g. for solar and lunar returns. swephprg3 chapter 4.

- {@link mooncross_node_ut} (swe_mooncross_node_ut())
- {@link mooncross_node} (swe_mooncross_node())
- {@link mooncross_ut} (swe_mooncross_ut())
- {@link mooncross} (swe_mooncross())
- {@link solcross_ut} (swe_solcross_ut())
- {@link solcross} (swe_solcross())

## Nodes, apsides and orbital elements

swephprg3 chapter 7.

- {@link get_orbital_elements} (swe_get_orbital_elements())
- {@link nod_aps_ut} (swe_nod_aps_ut())
- {@link nod_aps} (swe_nod_aps())
- {@link orbit_max_min_true_distance} (swe_orbit_max_min_true_distance())

## Other house functions

Houses from ARMC, the house position of a planet, Gauquelin sectors. swephprg3 chapters 15 and 16.

- {@link gauquelin_sector} (swe_gauquelin_sector())
- {@link house_pos} (swe_house_pos())
- {@link houses_armc} (swe_houses_armc())

## Time and Delta T

See also [Dates and times](./dates.md). swephprg3 chapters 9, 10 and 17.

- {@link date_conversion} (swe_date_conversion())
- {@link day_of_week} (swe_day_of_week())
- {@link deltat_ex} (swe_deltat_ex())
- {@link deltat} (swe_deltat())
- {@link get_tid_acc} (swe_get_tid_acc())
- {@link jdet_to_utc} (swe_jdet_to_utc())
- {@link jdut1_to_utc} (swe_jdut1_to_utc())
- {@link lat_to_lmt} (swe_lat_to_lmt())
- {@link lmt_to_lat} (swe_lmt_to_lat())
- {@link set_delta_t_userdef} (swe_set_delta_t_userdef())
- {@link set_tid_acc} (swe_set_tid_acc())
- {@link sidtime} (swe_sidtime())
- {@link sidtime0} (swe_sidtime0())
- {@link time_equ} (swe_time_equ())
- {@link utc_time_zone} (swe_utc_time_zone())

## Ephemeris files and settings

See also [Ephemeris files](./ephemeris-files.md). swephprg3 chapter 2.

- {@link get_current_file_data} (swe_get_current_file_data())
- {@link get_denum} (swe_get_denum())
- {@link get_library_path} (swe_get_library_path())
- {@link get_astro_models} (swe_get_astro_models())
- {@link set_interpolate_nut} (swe_set_interpolate_nut())
- {@link set_jpl_file} (swe_set_jpl_file())
- {@link set_astro_models} (swe_set_astro_models())

## Degrees, centiseconds and coordinates

swephprg3 chapters 18.6 and 18.7.

- {@link cotrans_sp} (swe_cotrans_sp())
- {@link cotrans} (swe_cotrans())
- {@link cs2degstr} (swe_cs2degstr())
- {@link cs2lonlatstr} (swe_cs2lonlatstr())
- {@link cs2timestr} (swe_cs2timestr())
- {@link csnorm} (swe_csnorm())
- {@link csroundsec} (swe_csroundsec())
- {@link d2l} (swe_d2l())
- {@link deg_midp} (swe_deg_midp())
- {@link difcs2n} (swe_difcs2n())
- {@link difcsn} (swe_difcsn())
- {@link difdeg2n} (swe_difdeg2n())
- {@link difrad2n} (swe_difrad2n())
- {@link difdegn} (swe_difdegn())
- {@link rad_midp} (swe_rad_midp())
- {@link radnorm} (swe_radnorm())

## Astronomical functions - rarely needed in astrology programs

### Eclipses and occultations

swephprg3 chapter 8.1 - 8.11.

- {@link lun_eclipse_how} (swe_lun_eclipse_how())
- {@link lun_eclipse_when_loc} (swe_lun_eclipse_when_loc())
- {@link lun_eclipse_when} (swe_lun_eclipse_when())
- {@link lun_occult_when_glob} (swe_lun_occult_when_glob())
- {@link lun_occult_when_loc} (swe_lun_occult_when_loc())
- {@link lun_occult_where} (swe_lun_occult_where())
- {@link sol_eclipse_how} (swe_sol_eclipse_how())
- {@link sol_eclipse_when_glob} (swe_sol_eclipse_when_glob())
- {@link sol_eclipse_when_loc} (swe_sol_eclipse_when_loc())
- {@link sol_eclipse_where} (swe_sol_eclipse_where())

### Fixed stars

The fixed stars are built in; a file `sefstars.txt` in the ephemeris path has priority. swephprg3 chapter 6.

- {@link fixstar_mag} (swe_fixstar_mag())
- {@link fixstar_ut} (swe_fixstar_ut())
- {@link fixstar} (swe_fixstar())
- {@link fixstar2_mag} (swe_fixstar2_mag())
- {@link fixstar2_ut} (swe_fixstar2_ut())
- {@link fixstar2} (swe_fixstar2())

### Rising, setting, horizon

swephprg3 chapters 8.12 - 8.16.

- {@link azalt_rev} (swe_azalt_rev())
- {@link azalt} (swe_azalt())
- {@link refrac_extended} (swe_refrac_extended())
- {@link refrac} (swe_refrac())
- {@link rise_trans_true_hor} (swe_rise_trans_true_hor())
- {@link rise_trans} (swe_rise_trans())
- {@link set_lapse_rate} (swe_set_lapse_rate())

### Phenomena, visibility, heliacal events

swisseph3 chapter 4.2, swephprg3 chapters 8.13 and 8.17 - 8.19.

- {@link heliacal_pheno_ut} (swe_heliacal_pheno_ut())
- {@link heliacal_ut} (swe_heliacal_ut())
- {@link pheno_ut} (swe_pheno_ut())
- {@link pheno} (swe_pheno())
- {@link vis_limit_mag} (swe_vis_limit_mag())

### Heliocentric crossings

swephprg3 chapter 4.

- {@link helio_cross_ut} (swe_helio_cross_ut())
- {@link helio_cross} (swe_helio_cross())

### House cusps with speeds

The `_ex2` house functions return also the speeds of the cusps and of Ascendant, MC etc. in `data.housesSpeed` and `data.pointsSpeed`. swephprg3 chapter 15.

- {@link houses_armc_ex2} (swe_houses_armc_ex2())
- {@link houses_ex2} (swe_houses_ex2())

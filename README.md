# swisseph3

Node.js bindings for Swiss Ephemeris 3 (SE 3.00) by Astrodienst AG  
Based on [sweph](https://github.com/timotejroiko/sweph) by Timotej Rojko, the Node.js bindings for Swiss Ephemeris 2

* 100% API coverage
* Built-in Typescript declarations and ESM exports
* Built-in intellisense documentation
* Built with Node's N-API
* Built-in DE441 ephemeris for 1200 CE - 2400 CE, no ephemeris files needed in that range

<!-- TODO: links to the SE3 documentation once it is public -->
[Official programmer's documentation for the Swiss Ephemeris by Astrodienst AG](https://www.astro.com/swisseph/swephprg.htm)  
[Official guide for the Swiss Ephemeris by Astrodienst AG](https://www.astro.com/ftp/swisseph/doc/swisseph.htm)  
[swisseph3 on GitHub](https://github.com/aloistr/nse3)

## Installation

```
npm install swisseph3
```

```js
const swe = require("swisseph3");
// or
import swe from "swisseph3";
```

## Migration from sweph

The functions and their parameters are the same as in sweph; Swiss Ephemeris 3 has the same 107 API functions with the same prototypes as Swiss Ephemeris 2.10.04. One result differs: the house cusps (see below). An application written for sweph can use swisseph3 by installing it under the alias `sweph`:

```
npm install sweph@npm:swisseph3
```

Then `require("sweph")` and `import ... from "sweph"` load swisseph3. The alias applies only to your own project, not to other packages that depend on sweph.

Change of swisseph3 against sweph:

* **House cusps indexed as in the C library.** In `houses()`, `houses_ex()`, `houses_ex2()`, `houses_armc()` and `houses_armc_ex2()`, `data.houses[1]` is house 1 ... `data.houses[12]` is house 12, and `data.houses[0]` is 0 (13 elements; with house system `G` 37 elements, sectors 1 ... 36 in `[1]` ... `[36]`). The same holds for `data.housesSpeed`. In sweph, house 1 was in `data.houses[0]`. pyswisseph3 uses the same indexing.

Check the following changes of Swiss Ephemeris 3 before switching:

* **Moshier ephemeris removed.** `SEFLG_MOSEPH` is now equal to `SEFLG_SWIEPH`. Without ephemeris files, calculations work for 1200 CE - 2400 CE (built-in DE441 ephemeris); outside this range the ephemeris files `sepl*.se3` are needed.
* **New ephemeris files.** SE3 reads the planetary files `sepl*.se3` and no longer reads `sepl*.se1`, `semo*.se1` or `seas*.se1`. Files for single asteroids and planetary moons keep the suffix `.se1`.
* **Removed constants.** `SE3_DE_NUMBER`, `SE_FNAME_DFT3` and `SE_TIDAL_MOSEPH` no longer exist. In JavaScript they are `undefined`; TypeScript reports them as errors.
* **New constants.** `SEMOD_PREC_VONDRAK_OWEN` (12, the new default precession model) and `SE_BIT_ASTROLOGICAL_RISING`.
* **Changed results.**
  * Precession: smooth transition from Vondrak (2011) to Owen (1990) before 0 CE and after 4000 CE; ecliptic longitudes change by up to 237 arcsec at -12000.
  * Delta T: updated from Morrison et al. (2021) for -720 to 1962 and from the JPL Horizons formula before -720; changes up to 190 s between -700 and 1300.
  * Heliocentric positions (`SEFLG_HELCTR`) include the aberration caused by the motion of the Sun around the barycentre (up to about 0.01 arcsec), as JPL Horizons does; add `SEFLG_NOABERR` to get astrometric positions as in SE2.
  * `fixstar()` returns speeds like `fixstar2()`; the distance speed of fixed stars is computed analytically.

The complete list is in chapter "Changes from version 2.10.03 to version 3.00.00" of the Swiss Ephemeris 3 programmer's documentation.

## Versioning

Numbering is 0.x until the first release.

**Current Version: 0.1.0** (Swiss Ephemeris 3.00.00)

## Documentation

This library is fully typed and documented via intellisense. To access its documentation simply hover over its functions in your favorite code editor:

![docs_example](docs.gif)

## Ephemeris files

Swiss Ephemeris 3 contains a built-in ephemeris from JPL's DE441 for the time range 1200 CE - 2400 CE. Within this range no ephemeris files are needed.

For the complete time range of DE441, 13000 BCE - 17000 CE, the planetary ephemeris files are needed. Each file covers 600 years and contains the planets, the Moon and the asteroids Ceres, Pallas, Juno, Vesta, Chiron and Pholus; there are 51 such files, 124 MB in total. Names: `sepl_18.se3` covers 1800 CE - 2400 CE, `seplm06.se3` covers 600 BCE - 0 BCE, and so on.

<!-- TODO: download location of the .se3 files -->
Download location: to be announced.

Files for single asteroids (`se*.se1`) and planetary moons (`sepm*.se1`) keep the suffix `.se1`.

To use the files, download them, store them in some folder, then call `set_ephe_path()` to point the library to that folder. Asteroid files should be placed in `astxxx` subfolders. Files for planetary moons should be placed in a `sat` subfolder.

## Contributing

If you find any inaccuracy or bug in this library, feel free to open an issue or a pull request.

## Limitations

* While worker_threads are supported, the underlying C library is single threaded and contains process-wide settings. Functions such as `set_ephe_path()` or `set_sid_mode()` will affect the entire process, including all worker_threads. While you can still use worker_threads as long as you don't change settings from other threads in the middle of calculations, true thread-safe multithreading can only be achieved using child_process.

* This library is a C/C++ add-on designed for Node.JS only, it will not work in browsers, other JS engines or in any other environment that does not support native C/C++ add-ons made with Node's N-API. Prebuilt binaries are included for supported platforms. If no matching prebuild is available for the target system, installation falls back to a native build and requires the necessary build tools, such as `python`, `make` and `gcc` on Linux, `xcode` on Mac, `visual c++ build tools` on Windows, and/or other equivalent solutions.

## Licensing

<!-- TODO: licensing to be settled with Timotej Rojko before any release -->

The Swiss Ephemeris C library included in this package is made available by Astrodienst AG under a dual licensing system: the GNU Affero General Public License (AGPL) or the Swiss Ephemeris Professional License. See the file `swisseph3/LICENSE`.

The binding code from sweph is licensed under `AGPL-3.0`. If you own a professional license for the Swiss Ephemeris, you may use it under `LGPL-3.0`.

## Copyright

Copyright © 2021-2026, Timotej Valentin Rojko

Modified by Astrodienst AG for Swiss Ephemeris 3, 30-nov-2026.

# swisseph3

Node.js bindings for Swiss Ephemeris 3 (SE 3.02) by Astrodienst AG  
Based on [sweph](https://github.com/timotejroiko/sweph) by Timotej Rojko, the Node.js bindings for Swiss Ephemeris 2

* 100% API coverage
* Built-in Typescript declarations and ESM exports
* Built-in intellisense documentation
* Built with Node's N-API
* Built-in DE441 ephemeris for 1200 CE - 2400 CE, no ephemeris files needed in that range
* Contexts: several independent states of the library in one program, each with its own settings

[Swiss Ephemeris 3 documentation by Astrodienst AG](https://github.com/aloistr/swisseph3/tree/main/doc): `swephprg3.htm` (programming interface) and `swisseph3.htm` (general documentation)  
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

The functions and their parameters are the same as in sweph; Swiss Ephemeris 3 has the same 107 API functions with the same prototypes as Swiss Ephemeris 2.10.04. One result differs: the house cusps (see below). To switch an application from sweph to swisseph3, install swisseph3 and change the package name where it is loaded; the variable name can stay:

```js
const sweph = require("swisseph3");  // was: require("sweph")
import sweph from "swisseph3";       // was: from "sweph"
```

sweph and swisseph3 can be installed in the same project, for example to compare results.

If the code cannot be changed, swisseph3 can be installed under the alias `sweph`:

```
npm install sweph@npm:swisseph3
```

Then `require("sweph")` and `import ... from "sweph"` load swisseph3. The alias takes the name `sweph` in your project, so the original sweph package cannot be installed there at the same time. The alias applies only to your own project, not to other packages that depend on sweph.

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

The complete list is in chapter 28.7 "Changes from version 2.10.03 to version 3.00.00" of the Swiss Ephemeris 3 programmer's documentation; the changes of the later versions 3.00.01, 3.01.00, 3.01.01 and 3.02.00 are in chapters 28.6, 28.5, 28.4 and 28.3.

## Contexts

Since Swiss Ephemeris 3.01 a program can keep several independent states of the library, called contexts (chapter 20 of the programmer's documentation). Each context has its own settings (ephemeris path, observer position, sidereal mode etc.), its own open files and its own saved results. This helps when one program computes with several settings, e.g. a server that computes for several observers or sidereal modes: with one context per setting, the settings need not be set again before every calculation.

```js
const { Context, constants } = require("swisseph3");

const lahiri = new Context();
lahiri.set_ephe_path(null);
lahiri.set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);

const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SIDEREAL;
const sun = lahiri.calc_ut(2451545, constants.SE_SUN, flags);
```

Every function that uses the state of the library is a method of `Context`, with the same parameters and results (77 functions). The functions without state, such as `julday()`, `degnorm()` or `house_name()`, are called as before. The module functions keep working as before and are not affected by the settings of a context. A context is freed by the garbage collector; `close()` closes its files and frees its memory at once, after which `set_ephe_path()` must be called again.

## Versioning

The version is the number of the Swiss Ephemeris release that the package contains. npm does not allow leading zeros, so on npm the version is written without them: swisseph3 3.2.0 contains Swiss Ephemeris 3.02.00. A release of the binding alone, with the same Swiss Ephemeris, takes the next patch number: swisseph3 3.2.1 contains Swiss Ephemeris 3.02.00. Versions 0.0.1 to 0.0.3 were pre-releases.

**Current Version: 3.2.1** (Swiss Ephemeris 3.02.00)

## Documentation

Documentation of swisseph3, with a complete chart example: https://www.astro.com/swisseph/bindings/node/

This library is fully typed and documented via intellisense. To access its documentation simply hover over its functions in your favorite code editor:

![docs_example](docs.gif)

## Ephemeris files

Swiss Ephemeris 3 contains a built-in ephemeris from JPL's DE441 for the time range 1200 CE - 2400 CE. Within this range no ephemeris files are needed.

For the complete time range of DE441, 13000 BCE - 17000 CE, the planetary ephemeris files are needed. Each file covers 600 years and contains the planets, the Moon and the asteroids Ceres, Pallas, Juno, Vesta, Chiron and Pholus; there are 51 such files, 124 MB in total. Names: `sepl_18.se3` covers 1800 CE - 2400 CE, `seplm06.se3` covers 600 BCE - 0 BCE, and so on.

Download location: [folder `ephe` of the Swiss Ephemeris 3 repository](https://github.com/aloistr/swisseph3/tree/main/ephe).

Files for single asteroids (`se*.se1`) and planetary moons (`sepm*.se1`) keep the suffix `.se1`. Swiss Ephemeris 3 reads the same asteroid files as Swiss Ephemeris 2; download them as described in the readme of the [Swiss Ephemeris 2 repository](https://github.com/aloistr/swisseph).

To use the files, download them, store them in some folder, then call `set_ephe_path()` to point the library to that folder. Asteroid files should be placed in `astxxx` subfolders. Files for planetary moons should be placed in a `sat` subfolder.

## Contributing

If you find any inaccuracy or bug in this library, feel free to open an issue or a pull request.

## Limitations

* Settings such as `set_ephe_path()`, `set_sid_mode()` or `set_topo()` apply only to the thread that makes them: Swiss Ephemeris 3 keeps its state per thread. Each of the worker_threads therefore has its own settings, and worker_threads can compute at the same time. To use several settings in one thread, use contexts (see above). A context must not be used by two threads at the same time.

* This library is a C/C++ add-on designed for Node.JS only, it will not work in browsers, other JS engines or in any other environment that does not support native C/C++ add-ons made with Node's N-API. Prebuilt binaries are included for supported platforms. If no matching prebuild is available for the target system, installation falls back to a native build and requires the necessary build tools, such as `python`, `make` and `gcc` on Linux, `xcode` on Mac, `visual c++ build tools` on Windows, and/or other equivalent solutions.

## Licensing

The binding code of swisseph3 (everything in this package except the Swiss Ephemeris C library in `swisseph3/`) is licensed under the same dual license as the Swiss Ephemeris: the GNU Affero General Public License (`AGPL-3.0`) or the Swiss Ephemeris Professional License. To use it under the Swiss Ephemeris Professional License, you must own such a license from Astrodienst AG. See the file `LICENSE`.

The Swiss Ephemeris C library included in this package is made available by Astrodienst AG under the same dual license. See the file `swisseph3/LICENSE`.

## Copyright

Copyright © 2021-2026, Timotej Valentin Rojko

Modified by Astrodienst AG for Swiss Ephemeris 3, 30-nov-2026.

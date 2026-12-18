---
title: Contexts
group: Guide
---
# Contexts and threads

Swiss Ephemeris 3 keeps its settings (ephemeris path, sidereal mode,
observer position for topocentric positions etc.), its open files and its
saved results per thread. Settings made with the module functions, such as
{@link set_ephe_path} or {@link set_sid_mode}, apply to the thread that makes
them. Each of the `worker_threads` of Node.js therefore has its own
settings, and worker threads can compute at the same time.

To use several settings in one thread, use contexts (since Swiss Ephemeris
3.01). A {@link Context} is an independent state of the library with its
own settings, files and saved results; it calls the C functions
`swe_ctx_*` (e.g. `swe_ctx_calc_ut()`). Every function that uses the state
of the library is a method of `Context`, with the same parameters and
results (77 functions). The functions without state, such as
{@link julday}, {@link degnorm} or {@link house_name}, are called as module
functions. The module functions are not affected by the settings of a
context.

```js
const { Context, constants } = require("swisseph3");
const lahiri = new Context();
lahiri.set_ephe_path(null);
lahiri.set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SIDEREAL;
const sun = lahiri.calc_ut(2451545, constants.SE_SUN, flags);
```

A context is freed by the garbage collector (swe_ctx_free()). Its method
`close()` closes its files and frees its memory at once; then
`set_ephe_path()` must be called again. A context must not be used by two
threads at the same time.

Contexts help with clean code more than with speed: a server that computes
for several users or sidereal modes need not set the settings again before
each calculation, and the settings of one user cannot leak into the
calculation of another.

swephprg3 chapter 20 "Contexts: several independent states (since
3.01.00)".

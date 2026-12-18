---
title: Ephemeris files
group: Guide
---
# Ephemeris files

Swiss Ephemeris 3 contains a built-in ephemeris from JPL's DE441 for
1200 - 2400 CE: the planets, the Moon and the asteroids Chiron, Pholus,
Ceres, Pallas, Juno and Vesta. Within this range no files are needed. The
fixed stars and the fictitious bodies of `seorbel.txt` are built in as
well.

Files are needed for:

- dates outside 1200 - 2400 CE (DE441 covers 13000 BCE - 17000 CE): the
  planetary files `sepl*.se3`, one per 600 years, e.g. `sepl_18.se3` for
  1800 - 2400 CE and `seplm06.se3` for 600 - 0 BCE; 51 files, 124 MB (the
  asteroids in them have shorter ranges, e.g. Chiron 675 - 4650 CE);
- other asteroids: `se*.se1` in the subfolders `ast0`, `ast1`, ... (see
  [Asteroids](./asteroids.md));
- planetary moons: `sepm*.se1` in the subfolder `sat`.

Download the planetary files from the folder `ephe` of
https://github.com/aloistr/swisseph3/tree/main/ephe . Store them in a folder
and pass it to {@link set_ephe_path} (swe_set_ephe_path()) before the first
calculation:

```js
swe.set_ephe_path("/home/me/ephe"); // a folder, or a list separated by ":" (";" on Windows)
```

With `set_ephe_path(null)` the default path is used (on Linux and macOS
`.:/home/ephe/:ephe/`, on Windows `\sweph\ephe\`). A planetary file found
in the path is used instead of the built-in data;
{@link get_current_file_data}`(0)` returns in `path` its name with the directory, the
built-in data only the bare name, e.g. `sepl_18.se3`. If the environment variable `SE_EPHE_PATH`
is set and not empty, the library takes it instead of the argument of
`set_ephe_path()`.

{@link close} (swe_close()) closes the files and frees the memory; after
it, call `set_ephe_path()` again before the next calculation.
{@link get_library_path} returns the path of the library.

swephprg3 chapter 2 "The ephemeris files and file-related functions".

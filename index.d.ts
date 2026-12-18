/**
 * swisseph3: Node.js binding for Swiss Ephemeris 3 by Astrodienst AG, based on sweph by
 * Timotej Rojko.
 *
 * Documentation: https://www.astro.com/swisseph/bindings/node/ (made with TypeDoc from this
 * file and the guide pages in docs/; the @group tags below sort the functions on those pages).
 * Swiss Ephemeris 3 programmer's documentation: https://www.astro.com/swisseph/swephprg3.htm
 *
 * ```
 * const swe = require("swisseph3"); // or: import swe from "swisseph3";
 * swe.set_ephe_path(null);
 * const jd = swe.julday(1997, 9, 30, 14.0, swe.constants.SE_GREG_CAL); // 30 Sep 1997, 14:00 UT
 * const sun = swe.calc_ut(jd, swe.constants.SE_SUN, swe.constants.SEFLG_SPEED);
 * const h = swe.houses(jd, 47.3333, 8.5833, "P"); // h.data.houses[1] is house 1
 * ```
 * @packageDocumentation
 * @document docs/chart.md
 * @document docs/asteroids.md
 * @document docs/house-cusps.md
 * @document docs/dates.md
 * @document docs/ephemeris-files.md
 * @document docs/contexts.md
 * @document docs/errors.md
 * @document docs/other-functions.md
 */

/*
┌──────────────────────────────────────────────────┬────────────┬──────────────────────────────────────────────────┐
│┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│ Interfaces │┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│
└──────────────────────────────────────────────────┴────────────┴──────────────────────────────────────────────────┘
*/

interface Flag {
	/**
	 * Status flag returned by the function  
	 * Use it to check if the function succeeded, failed, or to check output type  
	 */
	flag: number;
}

interface Error {
	/**
	 * Error message  
	 * An error message will be available here when the flag indicates failure  
	 */
	error: string;
}

interface Name {
	/**
	 * Star name  
	 * The full star name as it appears in the sefstars.txt file  
	 */
	name: string;
}

interface GetCurrentFileData {
	/**
	 * Path to ephemeris file  
	 */
	path: string;
	/**
	 * Ephemeris start date for this file  
	 */
	start: number;
	/**
	 * Ephemeris end date for this file  
	 */
	end: number;
	/**
	 * JPL ephemeris version used to generate the file  
	 */
	denum: number;
}

interface GetOrbitalElements extends Flag, Error {
	/**
	 * Array of orbital/kepler elements  
	 */
	data: OrbitalElementsData;
}

interface Calc extends Error, Flag {
	/**
	 * Array of values returned by the calculation  
	 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
	 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
	 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
	 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
	 * If target object ID is `SE_ECL_NUT`, then the values will contain obliquity and nutation data instead  
	 */
	data: CalcData;
}

interface DateConversion extends Flag {
	/**
	 * Julian day value  
	 */
	data: number;
}

interface DeltaT extends Error {
	/**
	 * Delta T value  
	 */
	data: number;
}

interface FixStar extends Flag, Name, Error {
	/**
	 * Array of values returned by the calculation  
	 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
	 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
	 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
	 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
	 */
	data: CalcData2;
}

interface FixStarMag extends Flag, Name, Error {
	/**
	 * Magnitude value  
	 */
	data: number;
}

interface GauquelinSector extends Flag, Error {
	/**
	 * Gauquelin Sector  
	 */
	data: number;
}

interface Ayanamsa extends Flag, Error {
	/**
	 * Ayanamsa Value  
	 */
	data: number;
}

interface HeliacalPheno extends Flag, Error {
	/**
	 * Array of values used by heliacal calculations  
	 */
	data: HeliacalPhenoData;
}

interface Heliacal extends Flag, Error {
	/**
	 * Event times of the heliacal phenomenon  
	 */
	data: HeliacalData;
}

interface HousePosition extends Error {
	/**
	 * House position including fraction  
	 * From 1.0 to 12.999999 for normal houses and 1.0 to 36.9999999 for gauquelin sectors  
	 */
	data: number
}

interface Houses<T> extends Flag {
	/**
	 * Calculated positions for the houses and other points  
	 */
	data: HouseData<T>
}

interface HousesEx<T> extends Flag, Error {
	/**
	 * Calculated positions for the houses and other points  
	 * Also includes momentary motion speeds  
	 */
	data: HouseExData<T>
}

interface HouseData<T> {
	/**
	 * Longitude positions for the houses  
	 * cusps[0] = 0, house 1 in cusps[1] .. house 12 in cusps[12] (13 elements);  
	 * house system G (Gauquelin sectors): 37 elements, sectors 1 .. 36 in cusps[1] .. [36]  
	 */
	houses: T extends 37 ? GauquelinHousesList : HousesList,
	/**
	 * Longitude positions for other points of interest in the great circles  
	 */
	points: PointsList
}

interface HouseExData<T> extends HouseData<T> {
	/**
	 * Momentary motion speeds of the houses  
	 */
	housesSpeed: T extends 37 ? GauquelinHousesSpeeds : HousesSpeeds,
	/**
	 * Momentary motion speeds of other points of interest  
	 */
	pointsSpeed: PointsSpeeds
}

interface DateObject {
	/**
	 * Full year  
	 */
	year: number;
	/**
	 * Month (1-12)  
	 */
	month: number;
	/**
	 * Day (1-31)  
	 */
	day: number;
	/**
	 * Hour including fraction (0-23.99999)  
	 */
	hour: number;
}

interface DateObject2 extends DateObject {
	/**
	 * Hour (0-23)  
	 */
	hour: number;
	/**
	 * Minute (0-59)  
	 */
	minute: number;
	/**
	 * Second including fraction (0-59.99999)  
	 */
	second: number;
}

interface LocalApparentTime extends Flag, Error {
	/**
	 * Local apparent time in julian day in universal time  
	 */
	data: number
}

interface LocalMeanTime extends Flag, Error {
	/**
	 * Local mean time in julian day in universal time  
	 */
	data: number
}

interface OrbitMaxMinTrueDistance extends Flag, Error {
	/**
	 * Orbital maximum and minimum possible distances  
	 */
	data: {
		/**
		 * Maximum possible distance
		 */
		max: number,
		/**
		 * Minimum possible distance
		 */
		min: number,
		/**
		 * Current true distance
		 */
		true: number
	}
}

interface LunEclipseHow extends Flag, Error {
	/**
	 * Array of data about the lunar eclipse  
	 */
	data: LunEclipseAttributes
}

interface LunEclipseWhenLoc extends Flag, Error {
	/**
	 * Array of eclipse timings  
	 */
	data: EclipseTimes2,
	/**
	 * Array of additional data about the lunar eclipse  
	 */
	attributes: LunEclipseAttributes
}

interface LunEclipseWhen extends Flag, Error {
	/**
	 * Array of eclipse timings  
	 */
	data: EclipseTimes
}

interface EclipseWhenGlob extends Flag, Error {
	/**
	 * Array of eclipse timings  
	 */
	data: EclipseTimes3
}

interface LunOccultWhenLoc extends Flag, Error {
	/**
	 * Array of eclipse timings  
	 */
	data: EclipseTimes4,
	/**
	 * Array of additional data about the lunar eclipse  
	 */
	attributes: EclipseAttributes
}

interface LunOccultWhere extends Flag, Error {
	/**
	 * Array of eclipse coordinates  
	 */
	data: EclipseCoords,
	/**
	 * Array of additional data about the eclipse  
	 */
	attributes: LunEclipseAttributes2
}

interface NodAps extends Flag, Error {
	/**
	 * Object containing ascending node, descending node, aphelion and perihelion values  
	 * Depending on the specific object and the method flag used, the values can be either "mean" or "osculating"  
	 */
	data: {
		/**
		 * Array of ascending node values returned by the calculation  
		 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
		 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
		 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
		 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
		 */
		ascending: CalcData2;
		/**
		 * Array of descending node values returned by the calculation  
		 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
		 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
		 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
		 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
		 */
		descending: CalcData2;
		/**
		 * Array of perihelion node values returned by the calculation  
		 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
		 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
		 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
		 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
		 */
		perihelion: CalcData2;
		/**
		 * Array of aphelion values returned by the calculation  
		 * By default the values are in ecliptic coordinates (longitude, latitude, distance)  
		 * If `SEFLG_SPEED` or `SEFLG_SPEED3` are used, the daily speeds for each value are also retured, otherwise they are 0  
		 * If `SEFLG_EQUATORIAL` is used, the values are in equatorial coordinates instead (right ascension, declination, distance)  
		 * If `SELFG_XYZ` is used, the values are in cartesian coordinates instead (X, Y, Z)  
		 * if `SE_NODBIT_FOPOINT` is used, the values are the object's second focus instead  
		 */
		aphelion: CalcData2;
	};
}

interface Pheno extends Flag, Error {
	/**
	 * Array containing data for planetary phenomena  
	 */
	data: PhenoData;
}

interface RefracExtended {
	/**
	 * Converted altitude value  
	 */
	data: number;
	/**
	 * Array containing additional output from altitude conversion  
	 */
	extended: RefracExtendedData;
}

interface RiseTrans extends Flag, Error {
	/**
	 * Time of transit in julian days in universal time  
	 */
	data: number;
}

interface SolEclipseHow extends Flag, Error {
	/**
	 * Array of data about the solar eclipse  
	 */
	data: EclipseAttributes2;
}

interface SolEclipseWhenLoc extends Flag, Error {
	/**
	 * Array of eclipse timings  
	 */
	data: EclipseTimes4;
	/**
	 * Array of additional data about the solar eclipse  
	 */
	attributes: EclipseAttributes2;
}

interface SolEclipseWhere extends Flag, Error {
	/**
	 * Array of eclipse coordinates  
	 */
	data: EclipseCoords;
	/**
	 * Array of additional data about the solar eclipse  
	 */
	attributes: EclipseAttributes2;
}

interface SplitDeg {
	/**
	 * Degrees value  
	 */
	degree: number;
	/**
	 * Minutes value  
	 */
	minute: number;
	/**
	 * Seconds value  
	 */
	second: number;
	/**
	 * Seconds fraction value  
	 */
	fraction: number;
	/**
	 * Zodiac sign or nakshatra number  
	 */
	sign: number;
}

interface TimeEqu extends Flag, Error {
	/**
	 * Value of the equation of time (difference between LMT and LAT)  
	 */
	data: number;
}

interface UtcToJd extends Flag, Error {
	/**
	 * Array containing julian day in both ephemeris and universal time  
	 */
	data: JdEtUt;
}

interface VisLimitMag extends Flag, Error {
	/**
	 * Array containing the altitude, azimuth and magnitude data of the object along with the altitude and azimuth of the sun and the moon  
	 */
	data: VisLimitMagData;
}

interface Cross extends Error {
	/**
	 * Date when the next crossing happens in julian days  
	 * The julian day value is in universal time when using the `_ut` variant of the function, otherwise its in ephemeris/terrestrial time  
	 */
	date: number;
}

interface NodeCross extends Cross {
	/**
	 * xlon: ecliptic longitude of the Moon at the crossing, i.e. of the node (swe_mooncross_node() in sweph.c)
	 */
	longitude: number;
	/**
	 * xla: ecliptic latitude of the Moon at the crossing (close to 0) (swe_mooncross_node() in sweph.c)
	 */
	latitude: number;
}

/*
┌──────────────────────────────────────────────────┬───────────┬──────────────────────────────────────────────────┐
│┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│   Types   │┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│
└──────────────────────────────────────────────────┴───────────┴──────────────────────────────────────────────────┘
*/

type OrbitalElementsData = [
	/**
	 * Semimajor axis
	 */
	a: number,
	/**
	 * Eccentricity
	 */
	e: number,
	/**
	 * Inclination
	 */
	i: number,
	/**
	 * Longitude of ascending node
	 */
	Ω: number,
	/**
	 * Argument of periapsis
	 */
	ω: number,
	/**
	 * Longitude of periapsis
	 */
	ϖ: number,
	/**
	 * Mean anomaly at epoch
	 */
	M0: number,
	/**
	 * True anomaly at epoch
	 */
	v0: number,
	/**
	 * Eccentric anomaly at epoch
	 */
	E0: number,
	/**
	 * Mean longitude at epoch
	 */
	L0: number,
	/**
	 * Sidereal orbital period in tropical years
	 */
	sidereal_period: number,
	/**
	 * Mean daily motion
	 */
	daily_motion: number,
	/**
	 * Tropical period in years
	 */
	tropical_period: number,
	/**
	 * Synodic period in days  
	 * Negative, if inner planet (Venus, Mercury, Aten asteroids) or Moon
	 */
	synodic_period: number,
	/**
	 * Time of perihelion passage
	 */
	perihelion_passage: number,
	/**
	 * Perihelion distance
	 */
	perihelion_distance: number,
	/**
	 * Aphelion distance
	 */
	aphelion_distance: number
]

type CalcData = [
	/**
	 * (`λ`) Ecliptic longitude  
	 * (`α`) Equatorial right ascension if `SEFLG_EQUATORIAL`  
	 * (`x`) Cartesian X if `SEFLG_XYZ`  
	 * (`ε`) True obliquity of the ecliptic if object ID is `SE_ECL_NUT`
	 */
	lon: number,
	/**
	 * (`β`) Ecliptic latitude  
	 * (`δ`) Equatorial declination if `SEFLG_EQUATORIAL`  
	 * (`y`) Cartesian Y if `SEFLG_XYZ`  
	 * (`ε`) Mean obliquity of the ecliptic if object ID is `SE_ECL_NUT`
	 */
	lat: number,
	/**
	 * (`au`) Distance in AU  
	 * (`z`) Cartesian Z if `SEFLG_XYZ`  
	 * (`Δψ`) Nutation in longitude if oject ID is `SE_ECL_NUT`
	 */
	dist: number,
	/**
	 * (`λs`) Ecliptic longitude daily speed  
	 * (`αs`) Equatorial right ascension daily speed if `SEFLG_EQUATORIAL`  
	 * (`xs`) Cartesian daily speed if `SEFLG_XYZ`  
	 * (`Δε`) Nutation in obliquity if oject ID is `SE_ECL_NUT`
	 */
	lonSpd: number,
	/**
	 * (`βs`) Ecliptic latitude daily speed  
	 * (`δs`) Equatorial declination daily speed if `SEFLG_EQUATORIAL`  
	 * (`ys`) Cartesian Y daily speed if `SEFLG_XYZ` 
	 */
	latSpd: number,
	/**
	 * (`aus`) Distance daily speed in AU  
	 * (`zs`) Cartesian Z daily speed if `SEFLG_XYZ`
	 */
	distSpd: number
]

type CalcData2 = [
	/**
	 * (`λ`) Ecliptic longitude  
	 * (`α`) Equatorial right ascension if `SEFLG_EQUATORIAL`  
	 * (`x`) Cartesian X if `SEFLG_XYZ`
	 */
	lon: number,
	/**
	 * (`β`) Ecliptic latitude  
	 * (`δ`) Equatorial declination if `SEFLG_EQUATORIAL`  
	 * (`y`) Cartesian Y if `SEFLG_XYZ`
	 */
	lat: number,
	/**
	 * (`au`) Distance in AU  
	 * (`z`) Cartesian Z if `SEFLG_XYZ`
	 */
	dist: number,
	/**
	 * (`λs`) Ecliptic longitude daily speed  
	 * (`αs`) Equatorial right ascension daily speed if `SEFLG_EQUATORIAL`  
	 * (`xs`) Cartesian daily speed if `SEFLG_XYZ`
	 */
	lonSpd: number,
	/**
	 * (`βs`) Ecliptic latitude daily speed  
	 * (`δs`) Equatorial declination daily speed if `SEFLG_EQUATORIAL`  
	 * (`ys`) Cartesian Y daily speed if `SEFLG_XYZ` 
	 */
	latSpd: number,
	/**
	 * (`aus`) Distance daily speed in AU  
	 * (`zs`) Cartesian Z daily speed if `SEFLG_XYZ`
	 */
	distSpd: number
]

type HeliacalPhenoData = [
	/**
	 * Topocentric altitude of object in degrees (unrefracted)
	 */
	AltO: number,
	/**
	 * Apparent altitude of object in degrees (refracted)
	 */
	AppAltO: number,
	/**
	 * Geocentric altitude of object in degrees
	 */
	GeoAltO: number,
	/**
	 * Azimuth of object in degrees
	 */
	AziO: number,
	/**
	 * Topocentric altitude of Sun in degrees
	 */
	AltS: number,
	/**
	 * Azimuth of Sun in degrees
	 */
	AziS:number,
	/**
	 * Actual topocentric arcus visionis in degrees
	 */
	TAVact: number,
	/**
	 * Actual (geocentric) arcus visionis in degrees
	 */
	ARCVact: number,
	/**
	 * Actual difference between object's and sun's azimuth in degrees
	 */
	DAZact: number,
	/**
	 * Actual longitude difference between object and sun in degrees
	 */
	ARCLact: number,
	/**
	 * Extinction coefficient
	 */
	kact: number,
	/**
	 * Smallest topocentric arcus visionis in degrees
	 */
	minTAV: number,
	/**
	 * First time object is visible:number, according to VR in JD
	 */
	TfirstVR: number,
	/**
	 * optimum time the object is visible:number, according to VR in JD
	 */
	TbVR: number,
	/**
	 * last time object is visible:number, according to VR in JD
	 */
	TlastVR: number,
	/**
	 * best time the object is visible:number, according to Yallop in JD
	 */
	TbYallop: number,
	/**
	 * crescent width of Moon in degrees
	 */
	WMoon: number,
	/**
	 * q-test value of Yallop
	 */
	qYal: number,
	/**
	 * q-test criterion of Yallop
	 */
	qCrit: number,
	/**
	 * parallax of object in degrees
	 */
	ParO: number,
	/**
	 * magnitude of object
	 */
	Magn: number,
	/**
	 * rise/set time of object in JD
	 */
	RiseO: number,
	/**
	 * rise/set time of Sun in JD
	 */
	RiseS: number,
	/**
	 * rise/set time of object minus rise/set time of Sun in JD
	 */
	Lag: number,
	/**
	 * visibility duration in JD
	 */
	TvisVR: number,
	/**
	 * crescent length of Moon in degrees
	 */
	LMoon: number,
	/**
	 * CVAact in degrees
	 */
	CVAact: number,
	/**
	 * Illum in percentage
	 */
	Illum: number,
	/**
	 * CVAact in degrees
	 */
	CVAact: number,
	/**
	 * MSk
	 */
	MSk: number
]

type HeliacalData = [
	/**
	 * Start visibility in JD
	 */
	vis_start: number,
	/**
	 * Optimum visibility in JD (zero if hel_flag >= SE_HELFLAG_AV)
	 */
	vis_opt: number,
	/**
	 * End of visibility in JD (zero if hel_flag >= SE_HELFLAG_AV)
	 */
	vis_end: number
]

type AzaltRev = [
	/**
	 * (λ) Ecliptic longitude if SE_HOR2ECL  
	 * (α) Equatorial right ascension if SE_HOR2EQU
	 */
	lon: number,
	/**
	 * (β) Ecliptic latitude if SE_HOR2ECL  
	 * (δ) Equatorial declination if SE_HOR2EQU
	 */
	lat: number
]

type Azalt = [
	/**
	 * Azimuth
	 */
	az: number,
	/**
	 * True altitude
	 */
	alt: number,
	/**
	 * Apparent altitude (with refraction)
	 */
	ap: number
]

type CoTransSp = [
	...cotrans: CoTrans,
	/**
	 * Daily speed for lon
	 */
	lonSpd: number,
	/**
	 * Daily speed for lat
	 */
	latSpd: number,
	/**
	 * Daily speed for dist (unchanged)
	 */
	distSpd: number
]

type CoTrans = [
	/**
	 * (λ) Ecliptic longitude or (α) Equatorial right ascension
	 */
	lon: number,
	/**
	 * (β) Ecliptic latitude or (δ) Equatorial declination
	 */
	lat: number,
	/**
	 * Distance in AU (unchanged)
	 */
	dist: number,
]

type HouseSystems = "B" | "Y" | "X" | "H" | "C" | "F" | "A" | "E" | "D" | "N" | "G" | "I" | "i" | "K" | "U" | "M" | "P" | "T" | "O" | "L" | "Q" | "R" | "S" | "V" | "W";

type HousesList = [
	/**
	 * cusps[0] is always 0; the houses follow in cusps[1] .. [12], as in the C library
	 */
	cusp_0: number,
	/**
	 * house 1
	 */
	house_1: number,
	/**
	 * house 2
	 */
	house_2: number,
	/**
	 * house 3
	 */
	house_3: number,
	/**
	 * house 4
	 */
	house_4: number,
	/**
	 * house 5
	 */
	house_5: number,
	/**
	 * house 6
	 */
	house_6: number,
	/**
	 * house 7
	 */
	house_7: number,
	/**
	 * house 8
	 */
	house_8: number,
	/**
	 * house 9
	 */
	house_9: number,
	/**
	 * house 10
	 */
	house_10: number,
	/**
	 * house 11
	 */
	house_11: number,
	/**
	 * house 12
	 */
	house_12: number,
]

type PointsList = [
	/**
	 * Longitude of the Ascendant
	 */
	asc: number,
	/**
	 * Longitude of the Midheaven
	 */
	mc: number,
	/**
	 * Right Ascension of the Midheaven
	 */
	armc: number,
	/**
	 * Longitude of the Vertex
	 */
	vertex: number,
	/**
	 * Longitude of the Equatorial Ascendant
	 */
	equasc: number,
	/**
	 * Longitude of the Co-ascendant (W. Koch)
	 */
	coasc1: number,
	/**
	 * Longitude of the Co-ascendant (M. Munkasey)
	 */
	coasc2: number,
	/**
	 * Longitude of the Polar Ascendant (M. Munkasey)
	 */
	polasc: number
]

type HousesSpeeds = [
	/**
	 * always 0; the speeds of the houses follow in [1] .. [12], as in the C library
	 */
	cusp_0_speed: number,
	/**
	 * momentary speed of house 1
	 */
	house_1_speed: number,
	/**
	 * momentary speed of house 2
	 */
	house_2_speed: number,
	/**
	 * momentary speed of house 3
	 */
	house_3_speed: number,
	/**
	 * momentary speed of house 4
	 */
	house_4_speed: number,
	/**
	 * momentary speed of house 5
	 */
	house_5_speed: number,
	/**
	 * momentary speed of house 6
	 */
	house_6_speed: number,
	/**
	 * momentary speed of house 7
	 */
	house_7_speed: number,
	/**
	 * momentary speed of house 8
	 */
	house_8_speed: number,
	/**
	 * momentary speed of house 9
	 */
	house_9_speed: number,
	/**
	 * momentary speed of house 10
	 */
	house_10_speed: number,
	/**
	 * momentary speed of house 11
	 */
	house_11_speed: number,
	/**
	 * momentary speed of house 12
	 */
	house_12_speed: number,
]

type PointsSpeeds = [
	/**
	 * Momentary speed of the Ascendant
	 */
	asc_speed: number,
	/**
	 * Momentary speed of the Midheaven
	 */
	mc_speed: number,
	/**
	 * Momentary speed in Right Ascension of the Midheaven
	 */
	armc_speed: number,
	/**
	 * Momentary speed of the Vertex
	 */
	vertex_speed: number,
	/**
	 * Momentary speed of the Equatorial Ascendant
	 */
	equasc_speed: number,
	/**
	 * Momentary speed of the Co-ascendant (W. Koch)
	 */
	coasc1_speed: number,
	/**
	 * Momentary speed of the Co-ascendant (M. Munkasey)
	 */
	coasc2_speed: number,
	/**
	 * Momentary speed of the Polar Ascendant (M. Munkasey)
	 */
	polasc_speed: number
]

type GauquelinHousesList = [
	...houses: HousesList,
	/**
	 * Gauquelin sector 13 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_13: number,
	/**
	 * Gauquelin sector 14 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_14: number,
	/**
	 * Gauquelin sector 15 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_15: number,
	/**
	 * Gauquelin sector 16 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_16: number,
	/**
	 * Gauquelin sector 17 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_17: number,
	/**
	 * Gauquelin sector 18 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_18: number,
	/**
	 * Gauquelin sector 19 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_19: number,
	/**
	 * Gauquelin sector 20 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_20: number,
	/**
	 * Gauquelin sector 21 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_21: number,
	/**
	 * Gauquelin sector 22 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_22: number,
	/**
	 * Gauquelin sector 23 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_23: number,
	/**
	 * Gauquelin sector 24 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_24: number,
	/**
	 * Gauquelin sector 25 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_25: number,
	/**
	 * Gauquelin sector 26 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_26: number,
	/**
	 * Gauquelin sector 27 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_27: number,
	/**
	 * Gauquelin sector 28 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_28: number,
	/**
	 * Gauquelin sector 29 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_29: number,
	/**
	 * Gauquelin sector 30 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_30: number,
	/**
	 * Gauquelin sector 31 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_31: number,
	/**
	 * Gauquelin sector 32 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_32: number,
	/**
	 * Gauquelin sector 33 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_33: number,
	/**
	 * Gauquelin sector 34 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_34: number,
	/**
	 * Gauquelin sector 35 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_35: number,
	/**
	 * Gauquelin sector 36 (with house system G: 36 sectors in cusps[1] .. [36], numbered in clockwise direction)
	 */
	house_36: number,
]

type GauquelinHousesSpeeds = [
	...houses: HousesSpeeds,
	/**
	 * momentary speed of Gauquelin sector 13
	 */
	house_13_speed: number,
	/**
	 * momentary speed of Gauquelin sector 14
	 */
	house_14_speed: number,
	/**
	 * momentary speed of Gauquelin sector 15
	 */
	house_15_speed: number,
	/**
	 * momentary speed of Gauquelin sector 16
	 */
	house_16_speed: number,
	/**
	 * momentary speed of Gauquelin sector 17
	 */
	house_17_speed: number,
	/**
	 * momentary speed of Gauquelin sector 18
	 */
	house_18_speed: number,
	/**
	 * momentary speed of Gauquelin sector 19
	 */
	house_19_speed: number,
	/**
	 * momentary speed of Gauquelin sector 20
	 */
	house_20_speed: number,
	/**
	 * momentary speed of Gauquelin sector 21
	 */
	house_21_speed: number,
	/**
	 * momentary speed of Gauquelin sector 22
	 */
	house_22_speed: number,
	/**
	 * momentary speed of Gauquelin sector 23
	 */
	house_23_speed: number,
	/**
	 * momentary speed of Gauquelin sector 24
	 */
	house_24_speed: number,
	/**
	 * momentary speed of Gauquelin sector 25
	 */
	house_25_speed: number,
	/**
	 * momentary speed of Gauquelin sector 26
	 */
	house_26_speed: number,
	/**
	 * momentary speed of Gauquelin sector 27
	 */
	house_27_speed: number,
	/**
	 * momentary speed of Gauquelin sector 28
	 */
	house_28_speed: number,
	/**
	 * momentary speed of Gauquelin sector 29
	 */
	house_29_speed: number,
	/**
	 * momentary speed of Gauquelin sector 30
	 */
	house_30_speed: number,
	/**
	 * momentary speed of Gauquelin sector 31
	 */
	house_31_speed: number,
	/**
	 * momentary speed of Gauquelin sector 32
	 */
	house_32_speed: number,
	/**
	 * momentary speed of Gauquelin sector 33
	 */
	house_33_speed: number,
	/**
	 * momentary speed of Gauquelin sector 34
	 */
	house_34_speed: number,
	/**
	 * momentary speed of Gauquelin sector 35
	 */
	house_35_speed: number,
	/**
	 * momentary speed of Gauquelin sector 36
	 */
	house_36_speed: number,
]

type EclipseTimes = [
	/**
	 * time of maximum eclipse in jd
	 */
	eclipse_max: number,
	/**
	 * Unused
	 */
	_: number,
	/**
	 * time of partial phase start
	 */
	partial_start: number,
	/**
	 * time of partial phase end
	 */
	partial_end: number,
	/**
	 * time of totality start
	 */
	total_start: number,
	/**
	 * time of totality end
	 */
	total_end: number,
	/**
	 * time of penumbral phase start
	 */
	penumbral_start: number,
	/**
	 * time of penumbral phase end
	 */
	penumbral_end: number
]

type EclipseTimes2 = [
	...times: EclipseTimes,
	/**
	 * Time of moonrise, if it occurs during the eclipse
	 */
	rise: number,
	/**
	 * Time of moonset, if it occurs during the eclipse
	 */
	set: number,
]

type EclipseTimes3 = [
	/**
	 * time of maximum eclipse in jd
	 */
	eclipse_max: number,
	/**
	 * time when eclipse takes place at local apparent noon
	 */
	local_noon: number,
	/**
	 * time of eclipse start
	 */
	eclipse_start: number,
	/**
	 * time of eclipse end
	 */
	eclipse_end: number,
	/**
	 * time of totality start
	 */
	total_start: number,
	/**
	 * time of totality end
	 */
	total_end: number,
	/**
	 * time of center line start
	 */
	center_start: number,
	/**
	 * time of center line end
	 */
	center_end: number,
	/**
	 * time when annular-total eclipse becomes total
	 */
	annular_total: number,
	/**
	 * time when annular-total eclipse becomes annular again
	 */
	total_annular: number
]

type EclipseTimes4 = [
	/**
	 * Time of maximum eclipse
	 */
	max_eclipse: number,
	/**
	 * Time of first contact
	 */
	first_contact: number,
	/**
	 * Time of second contact
	 */
	second_contact: number,
	/**
	 * Time of third contact
	 */
	third_contact: number,
	/**
	 * Time of fourth contact
	 */
	fourth_contact: number,
	/**
	 * Time of sunrise between first and forth contact
	 */
	sunrise: number,
	/**
	 * Time of sunset between first and forth contact
	 */
	sunset: number
]

type EclipseCoords = [
	/**
	 * Geographic longitude of central line
	 */
	central_long: number,
	/**
	 * Geographic latitude of central line
	 */
	central_lat: number,
	/**
	 * Geographic longitude of northern limit of umbra
	 */
	north_umbra_long: number,
	/**
	 * Geographic latitude of northern limit of umbra
	 */
	north_umbra_lat: number,
	/**
	 * Geographic longitude of southern limit of umbra
	 */
	south_umbra_long: number,
	/**
	 * Geographic latitude of southern limit of umbra
	 */
	south_umbra_lat: number,
	/**
	 * Geographic longitude of northern limit of penumbra
	 */
	north_penumbra_long: number,
	/**
	 * Geographic latitude of northern limit of penumbra
	 */
	north_penumbra_lat: number,
	/**
	 * Geographic longitude of southern limit of penumbra
	 */
	south_penumbra_long: number,
	/**
	 * Geographic latitude of southern limit of penumbra
	 */
	south_penumbra_lat: number
]

type EclipseAttributes = [
	/**
	 * Fraction of solar diameter covered by moon (magnitude)
	 */
	solar_diameter: number,
	/**
	 * Ratio of lunar diameter to solar one
	 */
	lunar_diameter: number,
	/**
	 * Fraction of solar disc covered by moon (obscuration)
	 */
	solar_disc: number,
	/**
	 * Diameter of core shadow in km
	 */
	core_shadow: number,
	/**
	 * Azimuth of sun at tjd
	 */
	sun_azimuth: number,
	/**
	 * True altitude of sun above horizon at tjd
	 */
	true_altitude: number,
	/**
	 * Apparent altitude of sun above horizon at tjd
	 */
	mean_altitude: number,
	/**
	 * Elongation of moon in degrees
	 */
	elongation: number
]

type EclipseAttributes2 = [
	...attr: EclipseAttributes,
	/**
	 * Eclipse magnitude (same as solar_diameter or lunar_diameter depending on the eclipse type)
	 */
	mag: number,
	/**
	 * Saros series number (if available, otherwise -99999999)
	 */
	saros: number,
	/**
	 * Saros series member number (if available, otherwise -99999999)
	 */
	saros_member: number
]

type LunEclipseAttributes = [
	/**
	 * Umbral magnitude at jd
	 */
	umbral: number,
	/**
	 * Penumbral magnitude
	 */
	penumbral: number,
	/**
	 * Unused
	 */
	_: number,
	/**
	 * Unused
	 */
	_: number,
	/**
	 * Azimuth of the moon at jd
	 */
	azimuth: number,
	/**
	 * True altitude of the moon above horizon at jd
	 */
	true_altitude: number,
	/**
	 * Apparent altitude of the moon above horizon at jd
	 */
	apparent_altitude: number,
	/**
	 * Distance of the moon from opposition in degrees
	 */
	distance: number,
	/**
	 * Eclipse magnitude (same as umbral magnitude)
	 */
	mag: number,
	/**
	 * Saros series number (if available, otherwise -99999999)
	 */
	saros: number,
	/**
	 * Saros series member number (if available, otherwise -99999999)
	 */
	saros_member: number
]

type LunEclipseAttributes2 = [
	/**
	 * Fraction of object's diameter covered by moon (magnitude)
	 */
	object_diameter: number,
	/**
	 * Ratio of lunar diameter to object's diameter
	 */
	lunar_diameter: number,
	/**
	 * Fraction of object's disc covered by moon (obscuration)
	 */
	object_disc: number,
	/**
	 * Diameter of core shadow in km
	 */
	core_shadow: number,
	/**
	 * Azimuth of object at tjd
	 */
	object_azimuth: number,
	/**
	 * True altitude of object above horizon at tjd
	 */
	true_altitude: number,
	/**
	 * Apparent altitude of object above horizon at tjd
	 */
	apparent_altitude: number,
	/**
	 * Angular distance of moon from object in degrees
	 */
	angular_distance: number,
]

type PhenoData = [
	/**
	 * Phase angle (Earth-planet-sun)
	 */
	phase_angle: number,
	/**
	 * Phase (illumined fraction of disc)
	 */
	phase: number,
	/**
	 * Elongation of planet
	 */
	elongation: number,
	/**
	 * Apparent diameter of disc
	 */
	diameter: number,
	/**
	 * Apparent magnitude
	 */
	magnitude: number,
	/**
	 * Geocentric horizontal parallax (Moon only)
	 */
	parallax: number
]

type RefracExtendedData = [
	/**
	 * True altitude if possible, otherwise input value
	 */
	true_altitude: number,
	/**
	 * Apparent altitude if possible, otherwise input value
	 */
	apparent_altitude: number,
	/**
	 * Refraction value
	 */
	refraction: number,
	/**
	 * Dip of the horizon
	 */
	dip: number
]

type JdEtUt = [
	/**
	 * Julian day in ephemeris/terrestrial time
	 */
	et: number,
	/**
	 * Julian day in universal time
	 */
	ut: number
]

type VisLimitMagData = [
	/**
	 * Limiting visual magnitude (object is visible if this value is bigger than the object's magnitude value)
	 */
	visual_mag: number,
	/**
	 * Altitude of the object
	 */
	obj_altitude: number,
	/**
	 * Azimuth of the object
	 */
	obj_azimuth: number,
	/**
	 * Altitude of the sun
	 */
	sun_altitude: number,
	/**
	 * Azimuth of the sun
	 */
	sun_azimuth: number,
	/**
	 * Altitude of the moon
	 */
	moon_altitude: number,
	/**
	 * Azimuth of the moon
	 */
	moon_azimuth: number,
	/**
	 * The object's magnitude
	 */
	magnitude: number
]

/*
┌──────────────────────────────────────────────────┬───────────┬──────────────────────────────────────────────────┐
│┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│ Functions │┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│
└──────────────────────────────────────────────────┴───────────┴──────────────────────────────────────────────────┘
*/

/**
 * Computes either ecliptical or equatorial coordinates from azimuth and true altitude
 * (swe_azalt_rev()).
 *
 * The function swe_azalt_rev() is not precisely the reverse of swe_azalt(). If only an
 * apparent altitude is given, the true altitude has to be computed first with the
 * function swe_refrac() (refrac()). For the definition of the azimuth and true altitude,
 * see chapter 8.14 on swe_azalt().
 *
 * SE3 programmer's documentation: chapter 8.15, "swe_azalt_rev()".
 * @param tjd_ut Julian day number, UT
 * @param calc_flag either SE_HOR2ECL (0) or SE_HOR2EQU (1)
 * @param geopos array of 3 doubles for geograph. pos. of observer: longitude, latitude, height above sea in meters
 * @param xin array of 2 doubles for azimuth and true altitude of planet
 * @returns
 * ```
 * Array<number> [ // xout: array of 2 doubles for either ecliptic or equatorial coordinates, depending on calc_flag
 *   lon, // ecliptic longitude with SE_HOR2ECL; right ascension with SE_HOR2EQU
 *   lat, // ecliptic latitude with SE_HOR2ECL; declination with SE_HOR2EQU
 * ]
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * // azimuth and true altitude of the Moon on 1997-09-30 14:00 UT in Zollikon (see azalt())
 * const xout = azalt_rev(2450722.083333, constants.SE_HOR2ECL, [8.5833, 47.3333, 0], [61.68926347666388, 26.516547552622036]);
 * console.log(`longitude: ${xout[0]}`); // 175.3105252818041
 * console.log(`latitude: ${xout[1]}`); // 0.509658007648201
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function azalt_rev(tjd_ut: number, calc_flag: number, geopos: [longitude: number, latitude: number, elevation: number], xin: [azimuth: number, true_altitude: number]): AzaltRev;

/**
 * Computes the horizontal coordinates (azimuth and altitude) of a planet or a star from
 * either ecliptical or equatorial coordinates (swe_azalt()).
 *
 * The apparent altitude of a body depends on the atmospheric pressure and temperature.
 * If only the true altitude is required, these parameters can be neglected.
 * If atpress is given the value 0, the function estimates the pressure from the
 * geographical altitude given in geopos[2]. If geopos[2] (altitude) is 0, atpress
 * will be estimated for sea level.
 *
 * SE3 programmer's documentation: chapter 8.14, "swe_azalt(), horizontal coordinates, azimuth, altitude".
 * @param tjd_ut Julian day number, UT
 * @param calc_flag SE_ECL2HOR (0) or SE_EQU2HOR (1)
 * @param geopos array of 3 doubles: geographic longitude, latitude, height above sea in meters
 * @param atpress atmospheric pressure in mbar (hPa)
 * @param attemp atmospheric temperature in degrees Celsius
 * @param xin array of 3 doubles: position of body in either ecliptical or equatorial
 * coordinates, depending on calc_flag. With SE_ECL2HOR: xin[0] = ecl. long., xin[1] = ecl. lat.;
 * with SE_EQU2HOR: xin[0] = right ascension, xin[1] = declination; xin[2] = distance (not required)
 * @returns
 * ```
 * Array<number> [ // xaz: array of 3 doubles
 *   az, // xaz[0] = azimuth, i.e. position degree, measured from the south point to west
 *   alt, // xaz[1] = true altitude above horizon in degrees
 *   ap, // xaz[2] = apparent (refracted) altitude above horizon in degrees
 * ]
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const moon = calc_ut(tjd_ut, constants.SE_MOON, constants.SEFLG_SWIEPH);
 * if (moon.flag === constants.ERR) { throw new Error(moon.error); }
 * const xaz = azalt(tjd_ut, constants.SE_ECL2HOR, [8.5833, 47.3333, 0], 1013.25, 15, [moon.data[0], moon.data[1], moon.data[2]]);
 * console.log(`azimuth: ${xaz[0]}`); // 61.68926347666388
 * console.log(`true altitude: ${xaz[1]}`); // 26.516547552622036
 * console.log(`apparent altitude: ${xaz[2]}`); // 26.548494157228824
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function azalt(tjd_ut: number, calc_flag: number, geopos: [longitude: number, latitude: number, elevation: number], atpress: number, attemp: number, xin: [lon_or_ra: number, lat_or_dec: number, distance: number]): Azalt;

/**
 * Computes planetocentric positions of planets (swe_calc_pctr()).
 *
 * swe_calc_pctr() calculates planetocentric positions of planets, i. e. positions as
 * observed from some different planet, e.g. Jupiter-centric ephemerides. The function
 * can actually calculate any object as observed from any other object, e.g. also the
 * position of some asteroid as observed from another asteroid or from a planetary moon.
 *
 * SE3 programmer's documentation: chapter 3.1, "The call parameters".
 * @param tjd_et input julian day number in TT
 * @param ipl target object
 * @param iplctr center object
 * @param iflag flag bits, as with swe_calc()
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 if the function call was successful: flag bits that indicate
 *                 // what kind of computation has been done; -1 (ERR) on a fatal error
 *   error: string, // serr: error message (with ERR) or warning
 *   data: Array<number> [ // xxret: position and speed, as with swe_calc()
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = calc_pctr(2451545.0, constants.SE_SATURN, constants.SE_JUPITER, flags); // Saturn seen from Jupiter
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Longitude: ${result.data[0]}`); // 56.47856112892569
 * ```
 * @group Topocentric and planetocentric positions
 */
export function calc_pctr(tjd_et: number, ipl: number, iplctr: number, iflag: number): Calc;

/**
 * Computes positions of planets, asteroids, lunar nodes and apogees (swe_calc_ut()).
 *
 * swe_calc_ut() and swe_calc() work exactly the same way except that swe_calc() requires
 * Terrestrial Time (TT) (former Ephemeris Time (ET)) as a parameter whereas swe_calc_ut()
 * expects Universal Time (UT). For common astrological calculations, you will only need
 * swe_calc_ut() and will not have to think about the conversion between Universal Time
 * and Terrestrial Time.
 *
 * Before calling any Swiss Ephemeris function, it is strongly recommended to call
 * set_ephe_path(), also set_ephe_path(null) if you use the built-in ephemeris.
 *
 * SE3 programmer's documentation: chapter 3, "Planetary Positions".
 * @param tjd_ut Julian day, Universal Time
 * @param ipl body number
 * @param iflag a 32 bit integer containing bit flags that indicate what kind of computation is wanted
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 if the function call was successful: flag bits that indicate
 *                 // what kind of computation has been done (usually equal to iflag; incompatible
 *                 // flags may be removed, some flags may be added); -1 (ERR) on a fatal error
 *   error: string, // serr: error message (with ERR) or warning
 *   data: Array<number> [ // xx: position and speed (all 0 with ERR)
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * Speeds are computed only with SEFLG_SPEED.
 * With ipl = SE_ECL_NUT: data[0] = true obliquity of the Ecliptic (includes nutation),
 * data[1] = mean obliquity of the Ecliptic, data[2] = nutation in longitude,
 * data[3] = nutation in obliquity, data[4] = data[5] = 0.
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = calc_ut(2450722.083333, constants.SE_MOON, flags); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Longitude: ${result.data[0]}`); // 175.3105252818041
 * ```
 * @group Chart
 */
export function calc_ut(tjd_ut: number, ipl: number, iflag: number): Calc;

/**
 * Computes positions of planets, asteroids, lunar nodes and apogees (swe_calc()).
 *
 * Same as calc_ut(), but swe_calc() requires Terrestrial Time (TT) (former Ephemeris
 * Time (ET)): tjd_et = tjd_ut + deltat(tjd_ut).
 *
 * SE3 programmer's documentation: chapter 3, "Planetary Positions".
 * @param tjd_et Julian day, Terrestrial time (Ephemeris time)
 * @param ipl body number
 * @param iflag a 32 bit integer containing bit flags that indicate what kind of computation is wanted
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 if the function call was successful: flag bits that indicate
 *                 // what kind of computation has been done (usually equal to iflag; incompatible
 *                 // flags may be removed, some flags may be added); -1 (ERR) on a fatal error
 *   error: string, // serr: error message (with ERR) or warning
 *   data: Array<number> [ // xx: position and speed (all 0 with ERR)
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * Speeds are computed only with SEFLG_SPEED.
 * With ipl = SE_ECL_NUT: data[0] = true obliquity of the Ecliptic (includes nutation),
 * data[1] = mean obliquity of the Ecliptic, data[2] = nutation in longitude,
 * data[3] = nutation in obliquity, data[4] = data[5] = 0.
 * @example
 * ```
 * set_ephe_path(null);
 * const result = calc(2451545.0, constants.SE_ECL_NUT, 0);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`true obliquity: ${result.data[0]}`); // 23.437676720534085
 * ```
 * @group Chart
 */
export function calc(tjd_et: number, ipl: number, iflag: number): Calc;

/**
 * Closes the Swiss Ephemeris (swe_close()).
 *
 * At the end of your computations you can release all resources (open files and
 * allocated memory) used by the Swiss Ephemeris.
 *
 * After swe_close(), no Swiss Ephemeris functions should be used unless you call
 * set_ephe_path() again and, if required, set_jpl_file().
 *
 * SE3 programmer's documentation: chapter 2.3, "swe_close()".
 * @example
 * ```
 * set_ephe_path(null);
 * console.log(calc(2451545.0, constants.SE_MARS, constants.SEFLG_SWIEPH).data[0]); // 327.9627294785954
 * close();
 * set_ephe_path(null); // required before further calls
 * console.log(calc(2451545.0, constants.SE_MARS, constants.SEFLG_SWIEPH).data[0]); // 327.9627294785954
 * ```
 * @group Chart
 */
export function close(): void;

/**
 * Coordinate transformation of position and speed, from ecliptic to equator or
 * vice-versa (swe_cotrans_sp()).
 *
 * equator -> ecliptic: eps must be positive;
 * ecliptic -> equator: eps must be negative.
 * eps, long., lat., and speeds in long. and lat. are in degrees.
 *
 * SE3 programmer's documentation: chapter 18.6.2, "swe_cotrans_sp(): coordinate
 * transformation of position and speed, from ecliptic to equator or vice-versa".
 * @param xpo 6 numbers, input: long., lat., dist. and speeds in long., lat. and dist.
 * @param eps obliquity of ecliptic, in degrees
 * @returns
 * ```
 * Array<number> [ // xpn: position and speed in new coordinate system
 *   lon, // longitude or right ascension, in degrees
 *   lat, // latitude or declination, in degrees
 *   dist, // distance (unchanged)
 *   lonSpd, // speed in longitude or right ascension (deg/day)
 *   latSpd, // speed in latitude or declination (deg/day)
 *   distSpd, // speed in distance (unchanged)
 * ]
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const eps = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data[0]; // true obliquity
 * const moon = calc_ut(tjd_ut, constants.SE_MOON, constants.SEFLG_SPEED).data;
 * const result = cotrans_sp(moon, -eps); // ecliptic -> equator
 * console.log(`right ascension: ${result[0]}`); // 175.89821165706226
 * console.log(`speed in right ascension: ${result[3]}`); // 11.265082430291955
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function cotrans_sp(xpo: [lon: number, lat: number, dist: number, lonSpd: number, latSpd: number, distSpd: number], eps: number): CoTransSp;

/**
 * Coordinate transformation, from ecliptic to equator or vice-versa (swe_cotrans()).
 *
 * equator -> ecliptic: eps must be positive;
 * ecliptic -> equator: eps must be negative.
 * eps, longitude and latitude are in positive degrees.
 *
 * SE3 programmer's documentation: chapter 18.6.1, "swe_cotrans(): coordinate transformation,
 * from ecliptic to equator or vice-versa".
 * @param xpo 3 numbers: long., lat., dist. to be converted; distance remains unchanged,
 * can be set to 1.00
 * @param eps obliquity of ecliptic, in degrees
 * @returns
 * ```
 * Array<number> [ // xpn: result of the conversion
 *   lon, // longitude or right ascension, in degrees
 *   lat, // latitude or declination, in degrees
 *   dist, // distance (unchanged)
 * ]
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const eps = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data[0]; // true obliquity
 * const moon = calc_ut(tjd_ut, constants.SE_MOON, 0).data;
 * const result = cotrans([moon[0], moon[1], moon[2]], -eps); // ecliptic -> equator
 * console.log(`right ascension: ${result[0]}`); // 175.89821165706226
 * console.log(`declination: ${result[1]}`); // 2.331301271288569
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function cotrans(xpo: [lon: number, lat: number, dist: number], eps: number): CoTrans;

/**
 * Converts centiseconds to a degrees string (swe_cs2degstr()).
 *
 * A centisecond is 100th of an arc second. Functions for calculations in centiseconds are
 * no longer used in the Swiss Ephemeris, but still available.
 * The string gives degrees within the sign (0 .. 30), with leading zeros of the degrees
 * suppressed. It is rounded to seconds; a value below a multiple of 30 degrees is never
 * rounded up to it (to the next sign). Values < 0 wrap like values >= 30 degrees, e.g.
 * -1 degree -> 29 deg 00'00 (swe_cs2degstr() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.11, "Centiseconds -> degrees string".
 * @param csec arc in centiseconds (C: t)
 * @returns
 * ```
 * string // e.g. " 6°30'55"
 * ```
 * @example
 * ```
 * console.log(cs2degstr(2345464)); // " 6°30'55"
 * console.log(cs2degstr(10799950)); // "29°59'59" (29 deg 59'59.50" is not rounded up to the next sign)
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function cs2degstr(csec: number): string;

/**
 * Converts centiseconds to a longitude or latitude string (swe_cs2lonlatstr()).
 *
 * A centisecond is 100th of an arc second. Functions for calculations in centiseconds are
 * no longer used in the Swiss Ephemeris, but still available.
 * The string has the form dddEmm'ss, with pchar or mchar in place of E. It is rounded to
 * seconds; zero seconds are cut off (swe_cs2lonlatstr() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.10, "Centiseconds -> longitude or latitude string".
 * @param csec arc in centiseconds (C: t)
 * @param pchar character for positive values, e.g. "N" or "E" (only the first character is used)
 * @param mchar character for negative values, e.g. "S" or "W" (only the first character is used)
 * @returns
 * ```
 * string // e.g. "6N30'55"
 * ```
 * @example
 * ```
 * console.log(cs2lonlatstr(2345464, "N", "S")); // "6N30'55"
 * console.log(cs2lonlatstr(-2345464, "N", "S")); // "6S30'55"
 * console.log(cs2lonlatstr(3600000, "E", "W")); // "10E00"
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function cs2lonlatstr(csec: number, pchar: string, mchar: string): string;

/**
 * Converts centiseconds to a time string (swe_cs2timestr()).
 *
 * The string has the form hh:mm:ss with sep in place of ":". It does not suppress zeros
 * in hours or minutes. It is rounded to seconds; times < 0 wrap into 0 .. 24h like
 * times >= 24h (swe_cs2timestr() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.9, "Centiseconds -> time string".
 * @param csec time in centiseconds (C: t)
 * @param sep separator character (only the first character is used)
 * @param suppresszero if true, zero seconds are omitted (C: suppressZero)
 * @returns
 * ```
 * string // e.g. "14:30:50"
 * ```
 * @example
 * ```
 * console.log(cs2timestr(5225000, ":", false)); // "14:30:50"
 * console.log(cs2timestr(5220000, ":", true)); // "14:30"
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function cs2timestr(csec: number, sep: string, suppresszero: boolean): string;

/**
 * Normalizes an argument in centiseconds into the interval [0 .. DEG360] (swe_csnorm()).
 *
 * A centisecond is 100th of an arc second; DEG360 = 129600000 centiseconds. The result
 * is >= 0 and < DEG360 (swe_csnorm() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.1, "Normalize argument into interval [0..DEG360]".
 * @param csec arc in centiseconds, 32-bit integer (C: p)
 * @returns
 * ```
 * number // arc in centiseconds, 0 .. 129599999
 * ```
 * @example
 * ```
 * console.log(csnorm(-360000)); // 129240000 (-1 degree -> 359 degrees)
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function csnorm(csec: number): number;

/**
 * Rounds centiseconds to seconds, but at 29.5959 always down (swe_csroundsec()).
 *
 * A centisecond is 100th of an arc second. A value that would be rounded up to the next
 * sign (to a multiple of 30 degrees) is rounded down instead.
 *
 * SE3 programmer's documentation: chapter 18.7.6, "Round second, but at 29.5959 always down".
 * @param csec arc in centiseconds (C: x)
 * @returns
 * ```
 * number // arc in centiseconds, rounded to seconds
 * ```
 * @example
 * ```
 * console.log(csroundsec(2345464)); // 2345500
 * console.log(csroundsec(10799950)); // 10799900 (29 deg 59'59.50" -> 29 deg 59'59")
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function csroundsec(csec: number): number;

/**
 * Converts a double to a long integer with rounding, no overflow check (swe_d2l()).
 *
 * Halves are rounded away from zero (swe_d2l() in swephlib.c). The result is a 32-bit
 * integer.
 *
 * SE3 programmer's documentation: chapter 18.7.7, "Double to long with rounding, no overflow check".
 * @param x value to be rounded
 * @returns
 * ```
 * number // rounded value, 32-bit integer
 * ```
 * @example
 * ```
 * console.log(d2l(546546.7868)); // 546547
 * console.log(d2l(-2.5)); // -3
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function d2l(x: number): number;

/**
 * Computes a Julian day number from year, month, day, and hour, and checks in addition
 * whether the date is legal (swe_date_conversion()).
 *
 * For illegal dates like 32 January 1993 it returns ERR but still converts the date
 * correctly, i.e. like 1 Feb 1993 (swe_date_conversion() in swedate.c).
 *
 * SE3 programmer's documentation: chapter 9.1, "Calendar date and Julian day: swe_julday(), swe_date_conversion(), swe_revjul()".
 * @param y year (astronomical year numbering)
 * @param m month
 * @param d day
 * @param hour hours (decimal, with fraction)
 * @param c calendar 'g'[regorian] | 'j'[ulian]; only the first character is used, any
 * character other than 'g' gives the Julian calendar (swedate.c)
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1) for an illegal date
 *   data: number, // tjd: Julian day number
 * }
 * ```
 * @example
 * ```
 * const result = date_conversion(1997, 9, 30, 14, "g"); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error("illegal date"); }
 * console.log(result.data); // 2450722.0833333335
 * const bad = date_conversion(1997, 2, 30, 14, "g");
 * console.log(bad.flag); // -1
 * ```
 * @group Time and Delta T
 */
export function date_conversion(y: number, m: number, d: number, hour: number, c: "g" | "j" | (string & {})): DateConversion;

/**
 * Computes the day of week of a Julian day number (swe_day_of_week()).
 *
 * SE3 programmer's documentation: chapter 18.7.8, "Day of week".
 * @param jd Julian day number
 * @returns
 * ```
 * number // Monday = 0, ... Sunday = 6
 * ```
 * @example
 * ```
 * const dow = day_of_week(2450722.083333); // 1997-09-30
 * console.log(dow); // 1 (Tuesday)
 * ```
 * @group Time and Delta T
 */
export function day_of_week(jd: number): number;

/**
 * Computes the midpoint of the arc from x0 to x1 in degrees (swe_deg_midp() in swephlib.c).
 *
 * The result is x0 + swe_difdeg2n(x1, x0) / 2, normalized to 0 ... 360, i.e. the midpoint
 * of the shorter arc between the two points. Not described in the SE3 programmer's
 * documentation.
 *
 * Source: swe_deg_midp() in swephlib.c, prototype in swephexp.h.
 * @param x1 second point in degrees
 * @param x0 first point in degrees
 * @returns
 * ```
 * number // midpoint in degrees, 0 ... 360
 * ```
 * @example
 * ```
 * console.log(deg_midp(10, 350)); // 0
 * console.log(deg_midp(200, 10)); // 285
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function deg_midp(x1: number, x0: number): number;

/**
 * Normalizes degrees to the range 0 ... 360 (swe_degnorm()).
 *
 * The result is >= 0 and < 360 (swe_degnorm() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.6.4, "swe_degnorm(): normalize degrees to the range 0 ... 360".
 * @param x angle in degrees
 * @returns
 * ```
 * number // angle in degrees, 0 ... 360
 * ```
 * @example
 * ```
 * console.log(degnorm(-10)); // 350
 * console.log(degnorm(720)); // 0
 * ```
 * @group Chart
 */
export function degnorm(x: number): number;

/**
 * Provides Delta T for a given Julian day number, consistent with the ephemeris flag
 * (swe_deltat_ex()).
 *
 * tjd_tt = tjd_ut + swe_deltat_ex(tjd_ut, ephe_flag, serr). To calculate UT from TT, you
 * need an iteration. You can avoid this complication by using functions such as
 * swe_calc_ut() or swe_fixstar2_ut(), which have a "_ut" in their names.
 * The calculation of Delta T depends on the tidal acceleration of the Moon, which depends
 * on the ephemeris chosen. The old function swe_deltat() makes an unsafe guess of what
 * ephemeris is being used. It is therefore safer to use the function swe_deltat_ex().
 *
 * SE3 programmer's documentation: chapter 10.1, "swe_deltat_ex()".
 * @param tjd Julian day in UT
 * @param ephe_flag ephemeris flag (one of SEFLG_SWIEPH, SEFLG_JPLEPH; SEFLG_MOSEPH = SEFLG_SWIEPH
 * in SE3, the Moshier ephemeris was removed)
 * @returns
 * ```
 * Object {
 *   error: string, // serr: warning message
 *   data: number, // Delta T in days
 * }
 * ```
 * If the function is called with SEFLG_SWIEPH before calling set_ephe_path(), or with
 * SEFLG_JPLEPH before calling set_jpl_file(), then it returns a warning.
 * @example
 * ```
 * set_ephe_path(null);
 * const result = deltat_ex(2450722.083333, constants.SEFLG_SWIEPH); // 1997-09-30 14:00 UT
 * console.log(`Delta T in seconds: ${result.data * 86400}`); // 62.80490766534815
 * ```
 * @group Time and Delta T
 */
export function deltat_ex(tjd: number, ephe_flag: number): DeltaT;

/**
 * Provides Delta T for a given Julian day number; SE's older Delta T function (swe_deltat()).
 *
 * For correct values of Delta T, it is better to use the newer function swe_deltat_ex()
 * (deltat_ex()). This function is safe only: if your software consistently uses the same
 * ephemeris flag; if your software consistently uses the same ephemeris files (with
 * SEFLG_SWIEPH); if you first call swe_set_ephe_path() (with SEFLG_SWIEPH) and
 * swe_set_jpl_file() (with SEFLG_JPLEPH).
 *
 * SE3 programmer's documentation: chapter 10.2, "swe_deltat()".
 * @param tjd Julian day in UT
 * @returns
 * ```
 * number // Delta T in days; Ephemeris time (ET) = Universal time (UT) + swe_deltat(UT)
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const dt = deltat(2450722.083333); // 1997-09-30 14:00 UT
 * console.log(`Delta T in seconds: ${dt * 86400}`); // 62.80490766534815
 * ```
 * @group Time and Delta T
 */
export function deltat(tjd: number): number;

/**
 * Distance in centisecs p1 - p2 normalized to [-180..180] (swe_difcs2n()).
 *
 * A centisecond is 100th of an arc second. The result is >= -180 degrees and
 * < 180 degrees, i.e. -64800000 .. 64799999 centiseconds (swe_difcs2n() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.4, "Distance in centisecs p1 - p2 normalized to [-180..180]".
 * @param p1 first arc in centiseconds
 * @param p2 second arc in centiseconds
 * @returns
 * ```
 * number // p1 - p2 in centiseconds, -64800000 .. 64799999
 * ```
 * @example
 * ```
 * console.log(difcs2n(155, 160)); // -5
 * console.log(difcs2n(100, 129599900)); // 200
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function difcs2n(p1: number, p2: number): number;

/**
 * Distance in centisecs p1 - p2 normalized to [0..360] (swe_difcsn()).
 *
 * A centisecond is 100th of an arc second. The result is >= 0 and < 360 degrees,
 * i.e. 0 .. 129599999 centiseconds (swe_difcsn() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.2, "Distance in centisecs p1 - p2 normalized to [0..360]".
 * @param p1 first arc in centiseconds
 * @param p2 second arc in centiseconds
 * @returns
 * ```
 * number // p1 - p2 in centiseconds, 0 .. 129599999
 * ```
 * @example
 * ```
 * console.log(difcsn(155, 160)); // 129599995
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function difcsn(p1: number, p2: number): number;

/**
 * Distance in degrees p1 - p2 normalized to [-180..180] (swe_difdeg2n()).
 *
 * The result is >= -180 and < 180 (swe_difdeg2n() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.5, "Distance in degrees".
 * @param p1 first angle in degrees
 * @param p2 second angle in degrees
 * @returns
 * ```
 * number // p1 - p2 in degrees, -180 ... 180
 * ```
 * @example
 * ```
 * console.log(difdeg2n(120, 130)); // -10
 * console.log(difdeg2n(10, 350)); // 20
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function difdeg2n(p1: number, p2: number): number;

/**
 * Distance in radians p1 - p2 normalized to [-PI..PI] (swe_difrad2n() in swephlib.c).
 *
 * The result is >= -PI and < PI. Not described in the SE3 programmer's documentation;
 * it is the radian version of swe_difdeg2n() (chapter 18.7.5).
 *
 * Source: swe_difrad2n() in swephlib.c, prototype in swephexp.h.
 * @param p1 first angle in radians
 * @param p2 second angle in radians
 * @returns
 * ```
 * number // p1 - p2 in radians, -PI ... PI
 * ```
 * @example
 * ```
 * console.log(difrad2n(Math.PI / 2, 0)); // 1.5707963267948966
 * console.log(difrad2n(0.1, 2 * Math.PI - 0.1)); // 0.1999999999999993
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function difrad2n(p1: number, p2: number): number;

/**
 * Distance in degrees p1 - p2 normalized to [0..360] (swe_difdegn()).
 *
 * The result is swe_degnorm(p1 - p2), >= 0 and < 360 (swe_difdegn() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.7.3, "Distance in degrees".
 * @param p1 first angle in degrees
 * @param p2 second angle in degrees
 * @returns
 * ```
 * number // p1 - p2 in degrees, 0 ... 360
 * ```
 * @example
 * ```
 * console.log(difdegn(120, 130)); // 350
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function difdegn(p1: number, p2: number): number;

/**
 * Calculates the magnitude of a fixed star (swe_fixstar_mag()).
 *
 * The function returns OK or ERR. The magnitude value is returned in the parameter mag.
 * Strictly speaking, the magnitudes returned by this function are valid for the year
 * 2000 only. Variations in brightness due to the star's variability or due to the
 * increase or decrease of the star's distance cannot be taken into account.
 *
 * SE3 programmer's documentation: chapter 6.3, "swe_fixstar2_mag(), swe_fixstar_mag()".
 * @param star name of fixed star, as with fixstar()
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   name: string, // star: returned name of found star, e.g. "Aldebaran,alTau"
 *   data: number // mag: magnitude of the star
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = fixstar_mag("Aldebaran");
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data}`); // Aldebaran,alTau: 0.86
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar_mag(star: string): FixStarMag;

/**
 * Computes fixed star positions, from UT (swe_fixstar_ut()).
 *
 * The function swe_fixstar_ut() does exactly the same as swe_fixstar() except that it
 * expects Universal Time rather than Terrestrial Time (Ephemeris Time) as an input value.
 * For new projects, we recommend using the new functions swe_fixstar2_ut() and
 * swe_fixstar2(); they are a lot faster if a great number of fixed star calculations
 * are done, but their behavior is not exactly identical.
 *
 * The fixed stars functions only work if the fixed stars data file sefstars.txt is found
 * in the ephemeris path. Search modes for star:
 * - a traditional name: the function returns the first star in the file sefstars.txt
 *   whose traditional name fits the requested name. All names are mapped to lower case
 *   before comparison and white spaces are removed. If star has n characters, only the
 *   first n characters of the traditional name field are compared ("aldeb" finds Aldebaran).
 * - a comma, followed by a nomenclature name, e.g. ",alTau". Letter case is observed in
 *   the comparison for nomenclature names.
 * - a positive number (in ASCII string format, e.g. "234"): the n-th star of the fixed
 *   star file is returned.
 *
 * Distances are given in AU (to convert them to lightyears or parsec, multiply with
 * constants.SE_AUNIT_TO_LIGHTYEAR or SE_AUNIT_TO_PARSEC). The daily motions of the fixed
 * stars contain components of precession, nutation, aberration, parallax and the proper
 * motions of the stars. Barycentric positions have not been implemented.
 *
 * SE3 programmer's documentation: chapter 6.2, "swe_fixstar2_ut(), swe_fixstar2(), swe_fixstar_ut(), swe_fixstar()".
 * @param star name of fixed star to be searched
 * @param tjd_ut Julian day in Universal Time
 * @param iflag an integer containing several flags that indicate what kind of computation is wanted (see calc())
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 (flag bits, as with swe_calc()) on success; -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   name: string, // star: returned name of found star, "traditional_name,nomenclature_name",
 *                 // e.g. "Aldebaran,alTau" (the search string, if no star was found)
 *   data: Array<number> [ // xx: position and speed, as with swe_calc()
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = fixstar_ut("aldeb", 2450722.083333, constants.SEFLG_SWIEPH); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data[0]}`); // Aldebaran,alTau: 69.75934174429129
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar_ut(star: string, tjd_ut: number, iflag: number): FixStar;

/**
 * Computes fixed star positions, from TT (swe_fixstar()).
 *
 * The function swe_fixstar_ut() does exactly the same as swe_fixstar() except that it
 * expects Universal Time rather than Terrestrial Time (Ephemeris Time) as an input value.
 * For new projects, we recommend using the new functions swe_fixstar2_ut() and
 * swe_fixstar2(); they are a lot faster if a great number of fixed star calculations
 * are done, but their behavior is not exactly identical.
 *
 * The fixed stars functions only work if the fixed stars data file sefstars.txt is found
 * in the ephemeris path. Search modes for star:
 * - a traditional name: the function returns the first star in the file sefstars.txt
 *   whose traditional name fits the requested name. All names are mapped to lower case
 *   before comparison and white spaces are removed. If star has n characters, only the
 *   first n characters of the traditional name field are compared ("aldeb" finds Aldebaran).
 * - a comma, followed by a nomenclature name, e.g. ",alTau". Letter case is observed in
 *   the comparison for nomenclature names.
 * - a positive number (in ASCII string format, e.g. "234"): the n-th star of the fixed
 *   star file is returned.
 *
 * Distances are given in AU (to convert them to lightyears or parsec, multiply with
 * constants.SE_AUNIT_TO_LIGHTYEAR or SE_AUNIT_TO_PARSEC). The daily motions of the fixed
 * stars contain components of precession, nutation, aberration, parallax and the proper
 * motions of the stars. Barycentric positions have not been implemented.
 *
 * SE3 programmer's documentation: chapter 6.2, "swe_fixstar2_ut(), swe_fixstar2(), swe_fixstar_ut(), swe_fixstar()".
 * @param star name of fixed star to be searched
 * @param tjd_et Julian day in Terrestrial Time (Ephemeris Time)
 * @param iflag an integer containing several flags that indicate what kind of computation is wanted (see calc())
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 (flag bits, as with swe_calc()) on success; -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   name: string, // star: returned name of found star, "traditional_name,nomenclature_name",
 *                 // e.g. "Aldebaran,alTau" (the search string, if no star was found)
 *   data: Array<number> [ // xx: position and speed, as with swe_calc()
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = fixstar("Spica", 2451545.0, flags);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data[0]}`); // Spica,alVir: 203.83614804453896
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar(star: string, tjd_et: number, iflag: number): FixStar;

/**
 * Calculates the magnitude of a fixed star; faster function if many stars are calculated (swe_fixstar2_mag()).
 *
 * The function returns OK or ERR. The magnitude value is returned in the parameter mag.
 * The new function swe_fixstar2_mag() (since SE 2.07) is more efficient if great numbers
 * of fixed stars are calculated. Strictly speaking, the magnitudes returned by this
 * function are valid for the year 2000 only. Variations in brightness due to the star's
 * variability or due to the increase or decrease of the star's distance cannot be taken
 * into account. E.g. the current magnitude of Sirius is -1.46. In 3000 BCE it was -1.44.
 *
 * SE3 programmer's documentation: chapter 6.3, "swe_fixstar2_mag(), swe_fixstar_mag()".
 * @param star name of fixed star, as with fixstar2()
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   name: string, // star: returned name of found star, e.g. "Sirius,alCMa"
 *   data: number // mag: magnitude of the star
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = fixstar2_mag("Sirius");
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data}`); // Sirius,alCMa: -1.46
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar2_mag(star: string): FixStarMag;

/**
 * Computes fixed star positions, from UT; faster function if many stars are calculated (swe_fixstar2_ut()).
 *
 * The function swe_fixstar2_ut() does the same as swe_fixstar2() except that it expects
 * Universal Time as input time. The functions swe_fixstar2_ut() and swe_fixstar2() were
 * introduced with SE 2.07. They do the same as swe_fixstar_ut() and swe_fixstar() except
 * that they are a lot faster and have a slightly different behavior. For new projects,
 * we recommend using them.
 *
 * The fixed stars functions only work if the fixed stars data file sefstars.txt is found
 * in the ephemeris path. Search modes for star:
 * - a traditional name: all names are mapped to lower case before comparison and white
 *   spaces are removed. The search string must match the complete star name. If you want
 *   to use a partial string, you have to add the wildcard character '%' to the search
 *   string, e.g. "aldeb%". The '%' can only be used at the end of the search string and
 *   only with the traditional star name, not with nomenclature names.
 * - a comma, followed by a nomenclature name, e.g. ",alTau". Letter case is observed in
 *   the comparison for nomenclature names.
 * - a positive number (in ASCII string format, e.g. "234"): the numbering of stars
 *   follows a sorted list of nomenclature names.
 *
 * Distances are given in AU (to convert them to lightyears or parsec, multiply with
 * constants.SE_AUNIT_TO_LIGHTYEAR or SE_AUNIT_TO_PARSEC). The daily motions of the fixed
 * stars contain components of precession, nutation, aberration, parallax and the proper
 * motions of the stars. Barycentric positions have not been implemented.
 *
 * SE3 programmer's documentation: chapter 6.2, "swe_fixstar2_ut(), swe_fixstar2(), swe_fixstar_ut(), swe_fixstar()".
 * @param star name of fixed star to be searched
 * @param tjd_ut Julian day in Universal Time
 * @param iflag an integer containing several flags that indicate what kind of computation is wanted (see calc())
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 (flag bits, as with swe_calc()) on success; -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   name: string, // star: returned name of found star, "traditional_name,nomenclature_name",
 *                 // e.g. "Aldebaran,alTau" (the search string, if no star was found)
 *   data: Array<number> [ // xx: position and speed, as with swe_calc()
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = fixstar2_ut("Aldebaran", 2450722.083333, flags); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data[0]}`); // Aldebaran,alTau: 69.75934174429129
 * console.log(`light years: ${result.data[2] * constants.SE_AUNIT_TO_LIGHTYEAR}`); // 66.64371599805129
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar2_ut(star: string, tjd_ut: number, iflag: number): FixStar;

/**
 * Computes fixed star positions, from TT; faster function if many stars are calculated (swe_fixstar2()).
 *
 * The functions swe_fixstar2_ut() and swe_fixstar2() were introduced with SE 2.07. They
 * do the same as swe_fixstar_ut() and swe_fixstar() except that they are a lot faster
 * and have a slightly different behavior. For new projects, we recommend using them.
 *
 * The fixed stars functions only work if the fixed stars data file sefstars.txt is found
 * in the ephemeris path. Search modes for star:
 * - a traditional name: all names are mapped to lower case before comparison and white
 *   spaces are removed. The search string must match the complete star name. If you want
 *   to use a partial string, you have to add the wildcard character '%' to the search
 *   string, e.g. "aldeb%". The '%' can only be used at the end of the search string and
 *   only with the traditional star name, not with nomenclature names.
 * - a comma, followed by a nomenclature name, e.g. ",alTau". Letter case is observed in
 *   the comparison for nomenclature names.
 * - a positive number (in ASCII string format, e.g. "234"): the numbering of stars
 *   follows a sorted list of nomenclature names.
 *
 * Distances are given in AU (to convert them to lightyears or parsec, multiply with
 * constants.SE_AUNIT_TO_LIGHTYEAR or SE_AUNIT_TO_PARSEC). The daily motions of the fixed
 * stars contain components of precession, nutation, aberration, parallax and the proper
 * motions of the stars. Barycentric positions have not been implemented.
 *
 * SE3 programmer's documentation: chapter 6.2, "swe_fixstar2_ut(), swe_fixstar2(), swe_fixstar_ut(), swe_fixstar()".
 * @param star name of fixed star to be searched
 * @param tjd_et Julian day in Terrestrial Time (Ephemeris Time)
 * @param iflag an integer containing several flags that indicate what kind of computation is wanted (see calc())
 * @returns
 * ```
 * Object {
 *   flag: number, // return code: >= 0 (flag bits, as with swe_calc()) on success; -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   name: string, // star: returned name of found star, "traditional_name,nomenclature_name",
 *                 // e.g. "Aldebaran,alTau" (the search string, if no star was found)
 *   data: Array<number> [ // xx: position and speed, as with swe_calc()
 *     lon, // longitude; right ascension with SEFLG_EQUATORIAL; x with SEFLG_XYZ
 *     lat, // latitude; declination with SEFLG_EQUATORIAL; y with SEFLG_XYZ
 *     dist, // distance in AU; z with SEFLG_XYZ
 *     lonSpd, // speed in longitude (deg/day); speed in right ascension; dx with SEFLG_XYZ
 *     latSpd, // speed in latitude (deg/day); speed in declination; dy with SEFLG_XYZ
 *     distSpd, // speed in distance (AU/day); dz with SEFLG_XYZ
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = fixstar2(",alTau", 2451545.0, flags);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`${result.name}: ${result.data[0]}`); // Aldebaran,alTau: 69.79031730256814
 * ```
 * @group Rarely needed: fixed stars
 */
export function fixstar2(star: string, tjd_et: number, iflag: number): FixStar;

/**
 * Computes the Gauquelin sector position of a planet or fixed star (swe_gauquelin_sector()).
 *
 * The sector position is a value between 1.0 and 36.9999999. Gauquelin sectors are
 * numbered in clockwise direction.
 * The function returns an error in a number of cases, for example circumpolar bodies with
 * imeth = 2.
 *
 * Methods (imeth):
 * 0 = sector positions from ecliptical longitude AND latitude (same as house_pos() with
 *     hsys "G", which is more efficient);
 * 1 = sector positions computed from ecliptical longitudes without ecliptical latitudes;
 * 2 = from rising and setting times, the rising and setting of the disk center is used;
 * 3 = as 2, taking into account atmospheric refraction;
 * 4 = from rising and setting times, the rising and setting of the disk edge is used;
 * 5 = as 4, taking into account atmospheric refraction.
 *
 * SE3 programmer's documentation: chapter 16.1, "Calculating the Gauquelin sector position
 * of a planet with swe_house_pos() or swe_gauquelin_sector()".
 * @param tjd_ut input time (UT)
 * @param ipl planet number, if planet, or moon; ipl is ignored if starname is set
 * @param starname star name, if star; otherwise null
 * @param iflag flag for ephemeris and SEFLG_TOPOCTR
 * @param imeth method 0 .. 5, see above
 * @param geopos geographic longitude, latitude, height of observer
 * @param atpress atmospheric pressure in mbar, only useful with imeth = 3 (and 5);
 * if 0, default = 1013.25 mbar is used
 * @param attemp atmospheric temperature in degrees Celsius, only useful with imeth = 3 (and 5)
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   data: number // dgsect: Gauquelin sector position, 1.0 .. 36.9999999
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = gauquelin_sector(2450722.083333, constants.SE_MOON, null, constants.SEFLG_SWIEPH, 0, geopos, 0, 0); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`sector: ${result.data}`); // 15.061520465394935
 * ```
 * @group Other house functions
 */
export function gauquelin_sector(tjd_ut: number, ipl: number, starname: string | null, iflag: number, imeth: number, geopos: [longitude: number, latitude: number, elevation: number], atpress: number, attemp: number): GauquelinSector;

/**
 * Computes the ayanamsha, i.e. the distance of the tropical vernal point from the sidereal
 * zero point of the zodiac, for a date in UT (swe_get_ayanamsa_ex_ut()).
 *
 * ayanamsha = pos_trop - pos_sid. The ayanamsha is provided with or without nutation
 * depending on the parameter iflag. If iflag contains SEFLG_NONUT the ayanamsha value is
 * calculated without nutation, otherwise it is calculated including nutation.
 * It is not recommended to use the ayanamsha functions for calculating sidereal planetary
 * positions from tropical positions. For sidereal planets, please use calc_ut() or calc()
 * with the flag SEFLG_SIDEREAL. Before calling this function, you have to set the
 * sidereal mode with set_sid_mode(), unless you want the default sidereal mode, which is
 * the Fagan/Bradley ayanamsha. This function uses a Delta T consistent with the ephemeris
 * flag specified.
 *
 * SE3 programmer's documentation: chapter 12.2, "swe_get_ayanamsa_ex_ut(), swe_get_ayanamsa_ex(), swe_get_ayanamsa_ut() and swe_get_ayanamsa()".
 * @param tjd_ut Julian day number in UT
 * @param iflag ephemeris flag (one of SEFLG_SWIEPH, SEFLG_JPLEPH) plus some other optional SEFLG_...
 * @returns
 * ```
 * Object {
 *   flag: number, // either the ephemeris flag used or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: number, // daya: ayanamsha value
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const result = get_ayanamsa_ex_ut(2450722.083333, constants.SEFLG_SWIEPH); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`ayanamsha: ${result.data}`); // 23.824522996763704
 * ```
 * @group Sidereal zodiac
 */
export function get_ayanamsa_ex_ut(tjd_ut: number, iflag: number): Ayanamsa;

/**
 * Computes the ayanamsha, i.e. the distance of the tropical vernal point from the sidereal
 * zero point of the zodiac, for a date in TT (ET) (swe_get_ayanamsa_ex()).
 *
 * ayanamsha = pos_trop - pos_sid. The ayanamsha is provided with or without nutation
 * depending on the parameter iflag. If iflag contains SEFLG_NONUT the ayanamsha value is
 * calculated without nutation, otherwise it is calculated including nutation.
 * It is not recommended to use the ayanamsha functions for calculating sidereal planetary
 * positions from tropical positions. For sidereal planets, please use calc_ut() or calc()
 * with the flag SEFLG_SIDEREAL. Before calling this function, you have to set the
 * sidereal mode with set_sid_mode(), unless you want the default sidereal mode, which is
 * the Fagan/Bradley ayanamsha. The function swe_get_ayanamsa_ex() does not depend on
 * Delta T.
 *
 * SE3 programmer's documentation: chapter 12.2, "swe_get_ayanamsa_ex_ut(), swe_get_ayanamsa_ex(), swe_get_ayanamsa_ut() and swe_get_ayanamsa()".
 * @param tjd_et Julian day number in ET/TT
 * @param iflag ephemeris flag (one of SEFLG_SWIEPH, SEFLG_JPLEPH) plus some other optional SEFLG_...
 * @returns
 * ```
 * Object {
 *   flag: number, // either the ephemeris flag used or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: number, // daya: ayanamsha value
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const result = get_ayanamsa_ex(2451545.0, constants.SEFLG_SWIEPH); // J2000
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`ayanamsha: ${result.data}`); // 23.853222456319372
 * ```
 * @group Sidereal zodiac
 */
export function get_ayanamsa_ex(tjd_et: number, iflag: number): Ayanamsa;

/**
 * Returns the name of the ayanamsha (swe_get_ayanamsa_name()).
 *
 * SE_SIDBIT_... bits in isidmode are ignored. For a number that is not a predefined
 * sidereal mode (e.g. SE_SIDM_USER), swe_get_ayanamsa_name() returns NULL (sweph.c), and
 * this function throws a TypeError "Invalid ayanamsa".
 *
 * SE3 programmer's documentation: chapter 12.1, "swe_set_sid_mode()".
 * @param isidmode sidereal mode, e.g. SE_SIDM_LAHIRI
 * @returns
 * ```
 * string // name of the ayanamsha, e.g. "Fagan/Bradley", "Lahiri", "True Citra"
 * ```
 * @example
 * ```
 * const name = get_ayanamsa_name(constants.SE_SIDM_LAHIRI);
 * console.log(name); // Lahiri
 * ```
 * @group Sidereal zodiac
 */
export function get_ayanamsa_name(isidmode: number): string;

/**
 * Computes the ayanamsha without nutation for a date in UT (swe_get_ayanamsa_ut()).
 *
 * The functions swe_get_ayanamsa_ex_ut() and swe_get_ayanamsa_ex() are better than the
 * older functions swe_get_ayanamsa_ut() and swe_get_ayanamsa(). Before calling this
 * function, you have to set the sidereal mode with set_sid_mode(), unless you want the
 * default sidereal mode, which is the Fagan/Bradley ayanamsha.
 *
 * SE3 programmer's documentation: chapter 12.2, "swe_get_ayanamsa_ex_ut(), swe_get_ayanamsa_ex(), swe_get_ayanamsa_ut() and swe_get_ayanamsa()".
 * @param tjd_ut input: Julian day number in UT
 * @returns
 * ```
 * number // ayanamsha value without nutation
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const aya = get_ayanamsa_ut(2450722.083333); // 1997-09-30 14:00 UT
 * console.log(aya); // 23.825620301997105
 * ```
 * @group Sidereal zodiac
 */
export function get_ayanamsa_ut(tjd_ut: number): number;

/**
 * Computes the ayanamsha without nutation for a date in TT (ET) (swe_get_ayanamsa()).
 *
 * The functions swe_get_ayanamsa_ex_ut() and swe_get_ayanamsa_ex() are better than the
 * older functions swe_get_ayanamsa_ut() and swe_get_ayanamsa(). Before calling this
 * function, you have to set the sidereal mode with set_sid_mode(), unless you want the
 * default sidereal mode, which is the Fagan/Bradley ayanamsha.
 *
 * SE3 programmer's documentation: chapter 12.2, "swe_get_ayanamsa_ex_ut(), swe_get_ayanamsa_ex(), swe_get_ayanamsa_ut() and swe_get_ayanamsa()".
 * @param tjd_et input: Julian day number in ET/TT
 * @returns
 * ```
 * number // ayanamsha value without nutation
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const aya = get_ayanamsa(2451545.0); // J2000
 * console.log(aya); // 23.8570923254552
 * ```
 * @group Sidereal zodiac
 */
export function get_ayanamsa(tjd_et: number): number;

/**
 * Returns the file name, start and end date of an ephemeris file (swe_get_current_file_data()).
 *
 * This function can be used to find out the start and end date of an *.se3 or *.se1
 * ephemeris file after a call of swe_calc(). The function returns data from internal
 * file structures used in the last call to swe_calc() or swe_fixstar(). Data returned
 * are (currently) 0 with JPL files and fixed star files. Thus, the function is only
 * useful for ephemerides of planets or asteroids that are based on *.se3/*.se1 files.
 *
 * SE3 programmer's documentation: chapter 2.7, "swe_get_current_file_data()".
 * @param ifno file type:
 * 0 = planet file sepl_xxx, or jpl file;
 * 1 = unused in SE3, was moon file in SE2;
 * 2 = unused in SE3, was seas_* file in SE2;
 * 3 = other asteroid or planetary moon file, if such an object was computed;
 * 4 = star file
 * @returns
 * ```
 * Object {
 *   path: string, // full file pathname, or "" if no data (NULL in C)
 *   start: number, // tfstart: start date of file
 *   end: number, // tfend: end date of file
 *   denum: number // denum: jpl ephemeris number from which file was derived
 * }
 * ```
 * start, end and denum are zero for a jpl file or a star file.
 * @example
 * ```
 * set_ephe_path(null);
 * calc(2451545.0, constants.SE_VENUS, constants.SEFLG_SWIEPH); // opens the planet file
 * const fd = get_current_file_data(0);
 * console.log(fd.path, fd.start, fd.end, fd.denum); // /home/ephe/sepl_18.se3 2378496.5 2597651.3591467496 441
 * ```
 * @group Ephemeris files and settings
 */
export function get_current_file_data(ifno: number): GetCurrentFileData;

/**
 * Returns the number of the JPL ephemeris (DE number) of the current planet file (swe_get_denum()).
 *
 * The function is not described in the programmer's documentation. According to the
 * C source, it returns the JPL ephemeris number from which the open Swiss Ephemeris
 * planet file was derived, or SE_DE_NUMBER (441) if no planet file is open or the
 * file has no such number.
 *
 * C source: swe_get_denum() and swi_get_denum() in sweph.c.
 * @returns
 * ```
 * number // JPL ephemeris number, e.g. 441
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * calc(2451545.0, constants.SE_MARS, constants.SEFLG_SWIEPH);
 * console.log(get_denum()); // 441
 * ```
 * @group Ephemeris files and settings
 */
export function get_denum(): number;

/**
 * Returns the library path of the DLL or executable (swe_get_library_path()).
 *
 * The function returns the path in which the executable resides. If it is running with
 * a DLL, then it contains the path of the DLL. In this Node.js binding, it is the path
 * of the compiled addon sweph.node, which contains the Swiss Ephemeris (the C source in
 * sweph.c: "Returns the path of the library (of the executable, if statically linked),
 * with symbolic links resolved").
 *
 * SE3 programmer's documentation: chapter 2.6, "swe_get_library_path()".
 * @returns
 * ```
 * string // spath: path of the library
 * ```
 * @example
 * ```
 * console.log(get_library_path()); // e.g. /home/projects/nse3dev/build/Release/sweph.node
 * ```
 * @group Ephemeris files and settings
 */
export function get_library_path(): string;

/**
 * Sets the astronomical models like set_astro_models() and returns a description of them
 * (swe_get_astro_models() in swephlib.c).
 *
 * Function for inhouse testing only; it allows to test old models of precession,
 * nutation, etc. (swephexp.h, swephlib.c). Not described in the SE3 programmer's
 * documentation.
 * The text lists the JPL ephemeris number, the tidal acceleration of the Moon, the
 * models of Delta T, precession, nutation, frame bias and sidereal time, and the
 * corresponding swetest parameter -amod. If samod contains "+", all available models
 * are listed.
 *
 * Source: swe_get_astro_models() in swephlib.c, prototype in swephexp.h.
 * @param samod "" (models of the current version), an SE version, e.g. "SE2.06", or a
 * list of model numbers "D,P,P,N,B,J,J,S" (see set_astro_models()); add "+" for the list
 * of all models
 * @param iflag ephemeris flags (SEFLG_SWIEPH, SEFLG_JPLEPH, SEFLG_JPLHOR, SEFLG_JPLHOR_APPROX);
 * used for the JPL ephemeris number and the description
 * @returns
 * ```
 * string // sdet: description of the astronomical models, several lines
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const sdet = get_astro_models("SE2.06", 0); // also sets the models of SE 2.06
 * console.log(sdet.split("\n")[1]); // Delta T (long-term): Stephenson/Morrison/Hohenkerk 2016 (before 1955)
 * set_astro_models("", 0); // back to the models of the current version
 * ```
 * @group Ephemeris files and settings
 */
export function get_astro_models(samod: string, iflag: number): string;

/**
 * Calculates osculating elements (Kepler elements) and orbital periods (swe_get_orbital_elements()).
 *
 * This function calculates osculating elements (Kepler elements) and orbital periods for
 * a planet, the Earth-Moon barycenter, or an asteroid. The elements are calculated
 * relative to the mean ecliptic J2000. The function returns error, if called for the
 * Sun, the lunar nodes, or the apsides.
 *
 * The elements define the orbital ellipse under the premise that it is a two-body system
 * and there are no perturbations from other celestial bodies. The resulting elements are
 * particularly bad for the Moon, which is strongly perturbed by the Sun. It is not
 * recommended to calculate ephemerides using Kepler elements.
 *
 * Important: This function should not be used for ephemerides of the perihelion or
 * aphelion of a planet; the perihelion is not measured on the ecliptic, but on the orbit
 * of the planet itself, and the nodes are always calculated relative to the mean equinox
 * 2000. For ecliptic positions of a perihelion or aphelion or a node, use nod_aps() or
 * nod_aps_ut().
 *
 * SE3 programmer's documentation: chapter 7.2, "swe_get_orbital_elements() (Kepler elements and orbital data)".
 * @param tjd_et Julian day number, in TT (ET)
 * @param ipl object number
 * @param iflag can contain: ephemeris flag SEFLG_JPLEPH, SEFLG_SWIEPH;
 * center: Sun: SEFLG_HELCTR (assumed as default) or SS Barycentre: SEFLG_BARYCTR (rel. to
 * solar system barycentre, only possible for planets beyond Jupiter); for elements of the
 * Moon, the calculation is geocentric; sum all masses inside the orbit to be computed
 * (method of Astronomical Almanac): SEFLG_ORBEL_AA; reference ecliptic: SEFLG_J2000
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   data: Array<number> [ // dret[0] .. [16] (all 0 with ERR)
 *     a, // dret[0] semimajor axis (a)
 *     e, // dret[1] eccentricity (e)
 *     in, // dret[2] inclination (in)
 *     OM, // dret[3] longitude of ascending node (upper case omega OM)
 *     om, // dret[4] argument of periapsis (lower case omega om)
 *     peri, // dret[5] longitude of periapsis (peri)
 *     M0, // dret[6] mean anomaly at epoch (M0)
 *     N0, // dret[7] true anomaly at epoch (N0)
 *     E0, // dret[8] eccentric anomaly at epoch (E0)
 *     LM, // dret[9] mean longitude at epoch (LM)
 *     sidereal_period, // dret[10] sidereal orbital period in tropical years
 *     daily_motion, // dret[11] mean daily motion
 *     tropical_period, // dret[12] tropical period in years
 *     synodic_period, // dret[13] synodic period in days,
 *                     // negative, if inner planet (Venus, Mercury, Aten asteroids) or Moon
 *     perihelion_passage, // dret[14] time of perihelion passage
 *     perihelion_distance, // dret[15] perihelion distance
 *     aphelion_distance // dret[16] aphelion distance
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = get_orbital_elements(2451545.0, constants.SE_MARS, constants.SEFLG_SWIEPH);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`a: ${result.data[0]}`); // 1.5236790485467604
 * console.log(`e: ${result.data[1]}`); // 0.09331513678983484
 * console.log(`synodic period: ${result.data[13]}`); // 779.9494039805967
 * ```
 * @group Nodes, apsides and orbital elements
 */
export function get_orbital_elements(tjd_et: number, ipl: number, iflag: number): GetOrbitalElements;

/**
 * Finds a planetary or asteroid name, when the planet number is given (swe_get_planet_name()).
 *
 * If an asteroid name is wanted, the name is first looked for in the asteroid file.
 * Because many asteroids have no names yet (or have only a preliminary designation like
 * 1968 HB), and because the Minor Planet Center of the IAU add new names quite often,
 * there is also the file seasnam.txt, a file that contains a list of all named asteroids
 * and is usually more up to date. If a preliminary designation is found, a name is
 * looked for in this file. The file seasnam.txt can be updated by the user (download
 * https://www.minorplanetcenter.net/iau/lists/MPNames.html, rename it as seasnam.txt and
 * move it into your ephemeris directory).
 *
 * SE3 programmer's documentation: chapter 5, "The function swe_get_planet_name()".
 * @param ipl planet number
 * @returns
 * ```
 * string // spname: name of the planet or asteroid
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * console.log(get_planet_name(constants.SE_PLUTO)); // Pluto
 * console.log(get_planet_name(constants.SE_AST_OFFSET + 433)); // Eros
 * ```
 * @group Chart
 */
export function get_planet_name(ipl: number): string;

/**
 * Returns the value of the tidal acceleration currently used in swe_deltat()
 * (swe_get_tid_acc()).
 *
 * SE3 programmer's documentation: chapter 10.3, "swe_set_tid_acc(), swe_get_tid_acc()".
 * @returns
 * ```
 * number // tidal acceleration
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const acceleration = get_tid_acc();
 * console.log(acceleration); // -25.936 (SE_TIDAL_DE441)
 * ```
 * @group Time and Delta T
 */
export function get_tid_acc(): number;

/**
 * Provides data that are relevant for the calculation of heliacal risings and settings
 * (swe_heliacal_pheno_ut()).
 *
 * This function does not provide data of heliacal risings and settings, just some
 * additional data mostly used for test purposes. To calculate heliacal risings and
 * settings, please use the function swe_heliacal_ut() (heliacal_ut()).
 *
 * SE3 programmer's documentation: chapter 8.19, "Heliacal details: swe_heliacal_pheno_ut()".
 * @param tjd_ut Julian day number of hel. event as calculated by swe_heliacal_ut()
 * @param dgeo geographic position (details under heliacal_ut())
 * @param datm atmospheric conditions (details under heliacal_ut())
 * @param dobs observer description (details under heliacal_ut())
 * @param objectname name string of fixed star or planet
 * @param event_type event type (details under heliacal_ut())
 * @param helflag calculation flag, bitmap (details under heliacal_ut())
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error string
 *   data: Array<number> [ // darr[0] .. [29]
 *     AltO, // 0: [deg] topocentric altitude of object (unrefracted)
 *     AppAltO, // 1: [deg] apparent altitude of object (refracted)
 *     GeoAltO, // 2: [deg] geocentric altitude of object
 *     AziO, // 3: [deg] azimuth of object
 *     AltS, // 4: [deg] topocentric altitude of Sun
 *     AziS, // 5: [deg] azimuth of Sun
 *     TAVact, // 6: [deg] actual topocentric arcus visionis
 *     ARCVact, // 7: [deg] actual (geocentric) arcus visionis
 *     DAZact, // 8: [deg] actual difference between object's and sun's azimuth
 *     ARCLact, // 9: [deg] actual longitude difference between object and sun
 *     kact, // 10: [-] extinction coefficient
 *     minTAV, // 11: [deg] smallest topocentric arcus visionis
 *     TfirstVR, // 12: [JDN] first time object is visible, according to VR
 *     TbVR, // 13: [JDN] optimum time the object is visible, according to VR
 *     TlastVR, // 14: [JDN] last time object is visible, according to VR
 *     TbYallop, // 15: [JDN] best time the object is visible, according to Yallop
 *     WMoon, // 16: [deg] crescent width of Moon
 *     qYal, // 17: [-] q-test value of Yallop
 *     qCrit, // 18: [-] q-test criterion of Yallop
 *     ParO, // 19: [deg] parallax of object
 *     Magn, // 20: [-] magnitude of object
 *     RiseO, // 21: [JDN] rise/set time of object
 *     RiseS, // 22: [JDN] rise/set time of Sun
 *     Lag, // 23: [JDN] rise/set time of object minus rise/set time of Sun
 *     TvisVR, // 24: [JDN] visibility duration
 *     LMoon, // 25: [deg] crescent length of Moon
 *     CVAact, // 26: [deg] CVAact
 *     Illum, // 27: [%] Illum
 *     CVAact, // 28: [deg] CVAact
 *     MSk, // 29: [-] MSk
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const dgeo = [8.5833, 47.3333, 500]; // Zollikon
 * const datm = [1013.25, 15, 40, 0];
 * const dobs = [36, 1, 0, 0, 0, 0];
 * // heliacal rising of Venus as found by heliacal_ut()
 * const result = heliacal_pheno_ut(2450833.76418876, dgeo, datm, dobs, "venus", constants.SE_HELIACAL_RISING, constants.SEFLG_SWIEPH);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`AltO: ${result.data[0]}`); // 1.0647815833076129
 * console.log(`AziO: ${result.data[3]}`); // 113.6583661439023
 * ```
 * @group Rarely needed: phenomena, visibility, heliacal events
 */
export function heliacal_pheno_ut(tjd_ut: number, dgeo: [longitude: number, latitude: number, elevation: number], datm: [pressure: number, temperature: number, humidity: number, meteorological_range: number], dobs: [age: number, sellen_ratio: number, optical_type: number, optical_magnification: number, optical_aperture: number, optical_transmission: number], objectname: string, event_type: number, helflag: number): HeliacalPheno;

/**
 * Calculates the Julian day of the next heliacal phenomenon after a given start date
 * (swe_heliacal_ut()).
 *
 * It works between geographic latitudes 60s - 60n. The user must be aware that strange
 * phenomena occur especially for high geographic latitudes and circumpolar objects and
 * that the function swe_heliacal_ut() may not always be able to handle them correctly.
 * Special cases can best be researched using the function swe_vis_limit_mag()
 * (vis_limit_mag()).
 *
 * SE3 programmer's documentation: chapter 8.17, "Heliacal risings etc.: swe_heliacal_ut()".
 * @param tjdstart Julian day number of start date for the search of the heliacal event (UT)
 * @param dgeo geographic position: dgeo[0] = geographic longitude, dgeo[1] = geographic
 * latitude, dgeo[2] = geographic altitude (eye height) in meters
 * @param datm atmospheric conditions: datm[0] = atmospheric pressure in mbar (hPa),
 * datm[1] = atmospheric temperature in degrees Celsius, datm[2] = relative humidity in %,
 * datm[3]: if >= 1, Meteorological Range [km]; if 1 > datm[3] > 0, the total atmospheric
 * coefficient (ktot); if 0, the other atmospheric parameters determine ktot.
 * If all these values are 0, the software sets the defaults: pressure 1013.25,
 * temperature 15, relative humidity 40, modified depending on the altitude of the
 * observer above sea level.
 * @param dobs observer description: dobs[0] = age of observer in years (default = 36),
 * dobs[1] = Snellen ratio of observers eyes (default = 1 = normal). Only relevant if the
 * flag SE_HELFLAG_OPTICAL_PARAMS is set: dobs[2] = 0 monocular, 1 binocular;
 * dobs[3] = telescope magnification: 0 = default to naked eye (binocular), 1 = naked eye;
 * dobs[4] = optical aperture (telescope diameter) in mm; dobs[5] = optical transmission
 * @param objectname name string of fixed star or planet
 * @param event_type event type: SE_HELIACAL_RISING (1): morning first (exists for all
 * visible planets and stars); SE_HELIACAL_SETTING (2): evening last (exists for all visible
 * planets and stars); SE_EVENING_FIRST (3): evening first (exists for Mercury, Venus, and
 * the Moon); SE_MORNING_LAST (4): morning last (exists for Mercury, Venus, and the Moon)
 * @param helflag calculation flag, bitmap: contains ephemeris flag, like iflag in
 * swe_calc() etc. In addition it can contain the bits SE_HELFLAG_OPTICAL_PARAMS (512):
 * use this with calculations for optical instruments (unless this bit is set, the values
 * of dobs[2-5] are ignored); SE_HELFLAG_NO_DETAILS (1024): provide the date, but not
 * details like visibility start, optimum, and end; SE_HELFLAG_VISLIM_DARK (4096): function
 * behaves as if the Sun were at the nadir; SE_HELFLAG_VISLIM_NOMOON (8192): function
 * behaves as if the Moon were at the nadir. Other SE_HELFLAG_ bits were made for mere test
 * purposes; please do not use them.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error string
 *   data: Array<number> [ // dret[0] .. [2]
 *     vis_start, // dret[0] = start visibility (Julian day number)
 *     vis_opt, // dret[1] = optimum visibility (Julian day number), zero if helflag >= SE_HELFLAG_AV
 *     vis_end, // dret[2] = end of visibility (Julian day number), zero if helflag >= SE_HELFLAG_AV
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const dgeo = [8.5833, 47.3333, 500]; // Zollikon
 * const datm = [1013.25, 15, 40, 0];
 * const dobs = [36, 1, 0, 0, 0, 0];
 * const result = heliacal_ut(2450722.083333, dgeo, datm, dobs, "venus", constants.SE_HELIACAL_RISING, constants.SEFLG_SWIEPH);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`start visibility: ${result.data[0]}`); // 2450833.7641782844 (1998-01-20)
 * ```
 * @group Rarely needed: phenomena, visibility, heliacal events
 */
export function heliacal_ut(tjdstart: number, dgeo: [longitude: number, latitude: number, elevation: number], datm: [pressure: number, temperature: number, humidity: number, meteorological_range: number], dobs: [age: number, sellen_ratio: number, optical_type: number, optical_magnification: number, optical_aperture: number, optical_transmission: number], objectname: string, event_type: number, helflag: number): Heliacal;

/**
 * Finds the heliocentric crossing of a planet over a position x2cross, from UT (swe_helio_cross_ut()).
 *
 * There are currently no functions for geocentric crossings of other planets. Their
 * movement is more complex because they can become stationary and retrograde and make
 * multiple crossings in a short period of time. There are however functions for
 * heliocentric crossings.
 *
 * Only objects which have a heliocentric orbit are possible. The C source adds: "This
 * should only be used for rough house entry or exit times."
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param ipl planet number
 * @param x2cross heliocentric longitude to be crossed
 * @param tjd_ut start time, Julian day, Universal Time
 * @param iflag flag bits, as with swe_calc() (SEFLG_HELCTR is added by the function)
 * @param dir dir >= 0 indicates search forward in time, dir < 0 indicates search backward
 * in time. It is recommended to use dir = 1 or dir = -1.
 * @returns
 * ```
 * Object {
 *   flag: number, // return value: OK (0), or < 0 (ERR) on error
 *   error: string, // serr: error details
 *   date: number // jx: crossing time, in Universal Time (invalid with ERR)
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = helio_cross_ut(constants.SE_MARS, 0, 2450722.083333, constants.SEFLG_SWIEPH, 1); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2450858.936559335
 * ```
 * @group Rarely needed: heliocentric crossings
 */
export function helio_cross_ut(ipl: number, x2cross: number, tjd_ut: number, iflag: number, dir: number): Cross & Flag;

/**
 * Finds the heliocentric crossing of a planet over a position x2cross, from TT (swe_helio_cross()).
 *
 * There are currently no functions for geocentric crossings of other planets. Their
 * movement is more complex because they can become stationary and retrograde and make
 * multiple crossings in a short period of time. There are however functions for
 * heliocentric crossings.
 *
 * Only objects which have a heliocentric orbit are possible. The C source adds: "This
 * should only be used for rough house entry or exit times."
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param ipl planet number
 * @param x2cross heliocentric longitude to be crossed
 * @param tjd_et start time, Julian day, Ephemeris Time
 * @param iflag flag bits, as with swe_calc() (SEFLG_HELCTR is added by the function)
 * @param dir dir >= 0 indicates search forward in time, dir < 0 indicates search backward
 * in time. It is recommended to use dir = 1 or dir = -1.
 * @returns
 * ```
 * Object {
 *   flag: number, // return value: OK (0), or < 0 (ERR) on error
 *   error: string, // serr: error details
 *   date: number // jx: crossing time, in Ephemeris Time (invalid with ERR)
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = helio_cross(constants.SE_MARS, 0, 2451545.0, constants.SEFLG_SWIEPH, -1); // previous crossing
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2450858.9372889316
 * ```
 * @group Rarely needed: heliocentric crossings
 */
export function helio_cross(ipl: number, x2cross: number, tjd_et: number, iflag: number, dir: number): Cross & Flag;

/**
 * Returns the name of the house method (swe_house_name()).
 *
 * The name has at most 40 characters. A letter that is not in the list of house methods
 * gives "Placidus", like the house functions, which give Placidus houses for it.
 * Only the first character of hsys is used.
 *
 * SE3 programmer's documentation: chapter 15.1, "swe_house_name()"; list of house
 * methods: chapter 15.4.
 * @param hsys house method, one-letter case sensitive code (list: chapter 15.4)
 * @returns
 * ```
 * string // name of the house method
 * ```
 * @example
 * ```
 * console.log(house_name("P")); // Placidus
 * console.log(house_name("Koch")); // Koch (only the first character "K" is used)
 * console.log(house_name("Z")); // Placidus (unknown letter)
 * ```
 * @group Chart
 */
export function house_name(hsys: HouseSystems | string & {}): string;

/**
 * Computes the house position of a given body for a given ARMC (swe_house_pos()).
 *
 * The function returns a value between 1.0 and 12.999999, indicating in which house a
 * planet is and how far from its cusp it is. With house system "G" (Gauquelin sectors),
 * a value between 1.0 and 36.9999999 is returned. Note that, while all other house
 * systems number house cusps in counterclockwise direction, Gauquelin sectors are
 * numbered in clockwise direction.
 *
 * With Koch houses, the function sometimes returns 0, if the computation was not
 * possible. This happens most often in polar regions, but it can happen at latitudes
 * below 66 deg 33' as well, e.g. if a body has a high declination and falls within the
 * circumpolar sky. The user must decide how to deal with this situation.
 *
 * You can use the house positions returned by this function for house horoscopes (or
 * "mundane" positions): mund_pos = (hpos - 1) * 30.
 *
 * Currently, geometrically correct house positions are provided for the following house
 * methods: P Placidus, K Koch, C Campanus, R Regiomontanus, U Krusinski, A/E Equal,
 * V Vehlow, W Whole Signs, D Equal/MC, N Equal/Zodiac, O Porphyry, B Alcabitius,
 * X Meridian, F Carter, M Morinus, T Polich/Page, H Horizon, G Gauquelin.
 * A simplified house position (distance_from_cusp / house_size) is currently provided for
 * the following house methods: Y APC houses, L Pullen SD, Q Pullen SR, I Sunshine,
 * S Sripati.
 *
 * This function requires TROPICAL positions in xpin. For sidereal house positions, see
 * chapter 16.
 *
 * SE3 programmer's documentation: chapter 16, "House position of a planet: swe_house_pos()".
 * @param armc ARMC, in degrees
 * @param geolat geographic latitude, in degrees
 * @param eps ecliptic obliquity, in degrees
 * @param hsys house method, one-letter case sensitive code (list: chapter 15.4).
 * Only the first character of hsys is used.
 * @param xpin array of 2 numbers: ecliptic longitude and latitude of the planet, in degrees
 * @returns
 * ```
 * Object {
 *   error: string, // serr: error or warning message
 *   data: number // house position: 1.0 .. 12.999999, with hsys G 1.0 .. 36.9999999;
 *                // 0 if the computation was not possible (Koch)
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT, Zollikon 47.3333 N, 8.5833 E
 * const armc = degnorm(sidtime(tjd_ut) * 15 + 8.5833);
 * const eps = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data[0]; // true obliquity
 * const moon = calc_ut(tjd_ut, constants.SE_MOON, 0).data;
 * const result = house_pos(armc, 47.3333, eps, "P", [moon[0], moon[1]]);
 * if (result.error) { console.log(result.error); }
 * console.log(`house position: ${result.data}`); // 8.312826511535022
 * ```
 * @group Other house functions
 */
export function house_pos(armc: number, geolat: number, eps: number, hsys: HouseSystems | string & {}, xpin: [longitude: number, latitude: number]): HousePosition;

/**
 * Computes house cusps, ascendant and MC from a given ARMC, with their speeds (swe_houses_armc_ex2()).
 *
 * The functions houses(), houses_ex() and houses_ex2() are most comfortable, as long as
 * houses are to be calculated for a given date and geographic position. Sometimes,
 * however, one will need to compute houses from a given ARMC, e.g. with the composite
 * horoscope, which has no date, only a composite ARMC which is computed from two natal
 * ARMCs. In this case, the function swe_houses_armc() or swe_houses_armc_ex2() can be
 * used. Since these functions require the ecliptic obliquity eps, you will probably want
 * to calculate a composite value for this parameter also. To do this, one has to call
 * swe_calc() with ipl = SE_ECL_NUT for both birth dates and then calculate the average
 * of both eps.
 * The speeds ("daily motions") of the house cusps and additional points are the motions
 * caused by the rotation of the Earth (of the ARMC), with the obliquity and, for the
 * Sunshine houses (I, i), the declination of the Sun held fixed.
 *
 * "Sunshine" or Makransky houses require a special handling: the house system requires
 * as a parameter the declination of the Sun (decl). For house cusps of a composite chart,
 * one has to calculate the composite declination of the Sun (= average of the
 * declinations of the natal Suns).
 *
 * Placidus and Koch house cusps as well as Gauquelin sectors cannot be computed beyond
 * the polar circle. In such cases, Porphyry houses are returned with the error code ERR.
 *
 * SE3 programmer's documentation: chapter 15.3, "swe_houses_armc() and
 * swe_houses_armc_ex2()"; explanations: chapter 15.4.
 * @param armc ARMC, in degrees
 * @param geolat geographic latitude, in degrees (northern latitude is positive, southern latitude is negative)
 * @param eps ecliptic obliquity, in degrees
 * @param hsys house method, one-letter case sensitive code, e.g. "P" Placidus, "K" Koch,
 * "O" Porphyrius, "R" Regiomontanus, "C" Campanus, "A" or "E" Equal (cusp 1 is Ascendant),
 * "W" Whole sign, "G" Gauquelin sector (complete list: chapter 15.4).
 * A letter that is not in the list gives Placidus houses, without an error message.
 * Only the first character of hsys is used.
 * @param [decl] declination of the Sun, in degrees, for the Sunshine houses ("I", "i") only;
 * passed to C in ascmc[9]; if omitted, 99 is passed, and the C library uses the declination
 * of its last call with one (0 if there was none) (swe_houses_armc_ex2() in swehouse.c);
 * outside -24 .. 24 the function returns ERR with all values 0
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: Object {
 *     houses: Array<number> [ // cusps: 13 elements (37 for hsys G)
 *       cusp_0: number, // cusps[0] is always 0
 *       house_1: number, // cusps[1] = house 1
 *       house_2: number, // cusps[2] = house 2
 *       ... // up to cusps[12] = house 12; with hsys G: Gauquelin sector cusps 1 .. 36
 *           // in cusps[1] .. [36], numbered in clockwise direction (13 .. 36 are 0 with ERR)
 *     ],
 *     points: Array<number> [ // ascmc[0] .. [7]; index with SE_ASC ... SE_POLASC
 *       asc: number, // ascmc[0] = Ascendant
 *       mc: number, // ascmc[1] = MC
 *       armc: number, // ascmc[2] = ARMC
 *       vertex: number, // ascmc[3] = Vertex
 *       equasc: number, // ascmc[4] = "equatorial ascendant"
 *       coasc1: number, // ascmc[5] = "co-ascendant" (Walter Koch)
 *       coasc2: number, // ascmc[6] = "co-ascendant" (Michael Munkasey)
 *       polasc: number, // ascmc[7] = "polar ascendant" (M. Munkasey)
 *     ],
 *     housesSpeed: Array<number> [ // cusp_speed: like cusps (deg/day)
 *       ...
 *     ],
 *     pointsSpeed: Array<number> [ // ascmc_speed: like ascmc (deg/day)
 *       ...
 *     ]
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT, Zollikon 47.3333 N, 8.5833 E
 * const armc = degnorm(sidtime(tjd_ut) * 15 + 8.5833);
 * const eps = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data[0]; // true obliquity
 * const result = houses_armc_ex2(armc, 47.3333, eps, "P");
 * if (result.flag === constants.ERR) { console.log(result.error); }
 * console.log(`house 1: ${result.data.houses[1]}`); // 290.43564149288403
 * console.log(`speed of house 1: ${result.data.housesSpeed[1]}`); // 421.7091494297186
 * ```
 * @group Rarely needed: house cusps with speeds
 */
export function houses_armc_ex2(armc: number, geolat: number, eps: number, hsys: "G", decl?: number): HousesEx<37>;
export function houses_armc_ex2(armc: number, geolat: number, eps: number, hsys: HouseSystems, decl?: number): HousesEx<13>;
export function houses_armc_ex2(armc: number, geolat: number, eps: number, hsys: string, decl?: number): HousesEx<13> | HousesEx<37>;

/**
 * Computes house cusps, ascendant and MC from a given ARMC (swe_houses_armc()).
 *
 * The functions houses(), houses_ex() and houses_ex2() are most comfortable, as long as
 * houses are to be calculated for a given date and geographic position. Sometimes,
 * however, one will need to compute houses from a given ARMC, e.g. with the composite
 * horoscope, which has no date, only a composite ARMC which is computed from two natal
 * ARMCs. In this case, the function swe_houses_armc() or swe_houses_armc_ex2() can be
 * used. Since these functions require the ecliptic obliquity eps, you will probably want
 * to calculate a composite value for this parameter also. To do this, one has to call
 * swe_calc() with ipl = SE_ECL_NUT for both birth dates and then calculate the average
 * of both eps.
 *
 * "Sunshine" or Makransky houses require a special handling: the house system requires
 * as a parameter the declination of the Sun (decl). For house cusps of a composite chart,
 * one has to calculate the composite declination of the Sun (= average of the
 * declinations of the natal Suns).
 *
 * Placidus and Koch house cusps as well as Gauquelin sectors cannot be computed beyond
 * the polar circle. In such cases, Porphyry houses are returned with the error code ERR.
 *
 * SE3 programmer's documentation: chapter 15.3, "swe_houses_armc() and
 * swe_houses_armc_ex2()"; explanations: chapter 15.4.
 * @param armc ARMC, in degrees
 * @param geolat geographic latitude, in degrees (northern latitude is positive, southern latitude is negative)
 * @param eps ecliptic obliquity, in degrees
 * @param hsys house method, one-letter case sensitive code, e.g. "P" Placidus, "K" Koch,
 * "O" Porphyrius, "R" Regiomontanus, "C" Campanus, "A" or "E" Equal (cusp 1 is Ascendant),
 * "W" Whole sign, "G" Gauquelin sector (complete list: chapter 15.4).
 * A letter that is not in the list gives Placidus houses, without an error message.
 * Only the first character of hsys is used.
 * @param [decl] declination of the Sun, in degrees, for the Sunshine houses ("I", "i") only;
 * passed to C in ascmc[9]; if omitted, 99 is passed, and the C library uses the declination
 * of its last call with one (0 if there was none) (swe_houses_armc_ex2() in swehouse.c);
 * outside -24 .. 24 the function returns ERR with all values 0
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   data: Object {
 *     houses: Array<number> [ // cusps: 13 elements (37 for hsys G)
 *       cusp_0: number, // cusps[0] is always 0
 *       house_1: number, // cusps[1] = house 1
 *       house_2: number, // cusps[2] = house 2
 *       ... // up to cusps[12] = house 12; with hsys G: Gauquelin sector cusps 1 .. 36
 *           // in cusps[1] .. [36], numbered in clockwise direction (13 .. 36 are 0 with ERR)
 *     ],
 *     points: Array<number> [ // ascmc[0] .. [7]; index with SE_ASC ... SE_POLASC
 *       asc: number, // ascmc[0] = Ascendant
 *       mc: number, // ascmc[1] = MC
 *       armc: number, // ascmc[2] = ARMC
 *       vertex: number, // ascmc[3] = Vertex
 *       equasc: number, // ascmc[4] = "equatorial ascendant"
 *       coasc1: number, // ascmc[5] = "co-ascendant" (Walter Koch)
 *       coasc2: number, // ascmc[6] = "co-ascendant" (Michael Munkasey)
 *       polasc: number, // ascmc[7] = "polar ascendant" (M. Munkasey)
 *     ]
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT, Zollikon 47.3333 N, 8.5833 E
 * const armc = degnorm(sidtime(tjd_ut) * 15 + 8.5833);
 * const eps = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data[0]; // true obliquity
 * const result = houses_armc(armc, 47.3333, eps, "P");
 * if (result.flag === constants.ERR) { console.log("Porphyry houses"); }
 * console.log(`house 1: ${result.data.houses[1]}`); // 290.43564149288403
 * console.log(`MC: ${result.data.points[constants.SE_MC]}`); // 230.37722732691338
 * ```
 * @group Other house functions
 */
export function houses_armc(armc: number, geolat: number, eps: number, hsys: "G", decl?: number): Houses<37>;
export function houses_armc(armc: number, geolat: number, eps: number, hsys: HouseSystems, decl?: number): Houses<13>;
export function houses_armc(armc: number, geolat: number, eps: number, hsys: string, decl?: number): Houses<13> | Houses<37>;

/**
 * Computes tropical or sidereal positions of house cusps, ascendant and MC (swe_houses_ex()).
 *
 * The extended house functions swe_houses_ex() and swe_houses_ex2() do exactly the same
 * calculations as swe_houses(). The difference is that the extended functions have a
 * parameter iflag, which can be set to SEFLG_SIDEREAL, if sidereal house positions are
 * wanted. The house function returns data based on the true equator and equinox of date.
 * If the flag SEFLG_NONUT is set, then the house cusps will be based on the mean equator
 * and equinox of date. However, we recommend to use the true equator and equinox.
 * For the speeds of the house cusps, use houses_ex2().
 *
 * Before calling it for sidereal house positions, the sidereal mode can be set by calling
 * set_sid_mode(). If this is not done, the default sidereal mode, i.e. the Fagan/Bradley
 * ayanamsha, will be used.
 *
 * Placidus and Koch house cusps as well as Gauquelin sectors cannot be computed beyond
 * the polar circle. In such cases, Porphyry houses are returned with the error code ERR.
 *
 * SE3 programmer's documentation: chapter 15.4, "swe_houses_ex() and swe_houses_ex2()".
 * @param tjd_ut Julian day number, UT
 * @param iflag 0 or SEFLG_SIDEREAL or SEFLG_RADIANS or SEFLG_NONUT
 * @param geolat geographic latitude, in degrees (northern latitude is positive, southern latitude is negative)
 * @param geolon geographic longitude, in degrees (eastern longitude is positive, western longitude is negative)
 * @param hsys house method, one-letter case sensitive code, e.g. "P" Placidus, "K" Koch,
 * "O" Porphyrius, "R" Regiomontanus, "C" Campanus, "A" or "E" Equal (cusp 1 is Ascendant),
 * "W" Whole sign, "G" Gauquelin sector (complete list: chapter 15.4).
 * A letter that is not in the list gives Placidus houses, without an error message.
 * Only the first character of hsys is used.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1), e.g. Porphyry houses beyond the polar circle
 *   data: Object {
 *     houses: Array<number> [ // cusps: 13 elements (37 for hsys G, 13 if G fails with ERR)
 *       cusp_0: number, // cusps[0] is always 0
 *       house_1: number, // cusps[1] = house 1
 *       house_2: number, // cusps[2] = house 2
 *       ... // up to cusps[12] = house 12; with hsys G: Gauquelin sector cusps 1 .. 36
 *           // in cusps[1] .. [36], numbered in clockwise direction
 *     ],
 *     points: Array<number> [ // ascmc[0] .. [7]; index with SE_ASC ... SE_POLASC
 *       asc: number, // ascmc[0] = Ascendant
 *       mc: number, // ascmc[1] = MC
 *       armc: number, // ascmc[2] = ARMC
 *       vertex: number, // ascmc[3] = Vertex
 *       equasc: number, // ascmc[4] = "equatorial ascendant"
 *       coasc1: number, // ascmc[5] = "co-ascendant" (Walter Koch)
 *       coasc2: number, // ascmc[6] = "co-ascendant" (Michael Munkasey)
 *       polasc: number, // ascmc[7] = "polar ascendant" (M. Munkasey)
 *     ]
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * // sidereal houses, default sidereal mode Fagan/Bradley; 1997-09-30 14:00 UT, Zollikon
 * const result = houses_ex(2450722.083333, constants.SEFLG_SIDEREAL, 47.3333, 8.5833, "P");
 * if (result.flag === constants.ERR) { console.log("Porphyry houses"); }
 * console.log(`house 1: ${result.data.houses[1]}`); // 265.7279108557203
 * console.log(`MC: ${result.data.points[constants.SE_MC]}`); // 205.6694966897497
 * ```
 * @group Chart
 */
export function houses_ex(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: "G"): Houses<37>;
export function houses_ex(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: HouseSystems): Houses<13>;
export function houses_ex(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: string): Houses<13> | Houses<37>;

/**
 * Computes house cusps, ascendant and MC, with their speeds (swe_houses_ex2()).
 *
 * The extended house functions swe_houses_ex() and swe_houses_ex2() do exactly the same
 * calculations as swe_houses(). The difference is that the extended functions have a
 * parameter iflag, which can be set to SEFLG_SIDEREAL, if sidereal house positions are
 * wanted. The house function returns data based on the true equator and equinox of date.
 * If the flag SEFLG_NONUT is set, then the house cusps will be based on the mean equator
 * and equinox of date. However, we recommend to use the true equator and equinox.
 * The function swe_houses_ex2() also provides the speeds ("daily motions") of the house
 * cusps and additional points. They are the motions caused by the rotation of the Earth
 * (of the ARMC), with the obliquity and, for the Sunshine houses (I, i), the declination
 * of the Sun held fixed.
 *
 * Before calling it for sidereal house positions, the sidereal mode can be set by calling
 * set_sid_mode(). If this is not done, the default sidereal mode, i.e. the Fagan/Bradley
 * ayanamsha, will be used.
 *
 * SE3 programmer's documentation: chapter 15.4, "swe_houses_ex() and swe_houses_ex2()".
 * @param tjd_ut Julian day number, UT
 * @param iflag 0 or SEFLG_SIDEREAL or SEFLG_RADIANS or SEFLG_NONUT
 * @param geolat geographic latitude, in degrees (northern latitude is positive, southern latitude is negative)
 * @param geolon geographic longitude, in degrees (eastern longitude is positive, western longitude is negative)
 * @param hsys house method, one-letter case sensitive code, e.g. "P" Placidus, "K" Koch,
 * "O" Porphyrius, "R" Regiomontanus, "C" Campanus, "A" or "E" Equal (cusp 1 is Ascendant),
 * "W" Whole sign, "G" Gauquelin sector (complete list: chapter 15.4).
 * A letter that is not in the list gives Placidus houses, without an error message.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: Object {
 *     houses: Array<number> [ // cusps: 13 elements (37 for hsys G)
 *       cusp_0: number, // cusps[0] is always 0
 *       house_1: number, // cusps[1] = house 1
 *       house_2: number, // cusps[2] = house 2
 *       ... // up to cusps[12] = house 12; with hsys G: Gauquelin sector cusps 1 .. 36
 *           // in cusps[1] .. [36], numbered in clockwise direction
 *     ],
 *     points: Array<number> [ // ascmc[0] .. [7]; index with SE_ASC ... SE_POLASC
 *       asc: number, // ascmc[0] = Ascendant
 *       mc: number, // ascmc[1] = MC
 *       armc: number, // ascmc[2] = ARMC
 *       vertex: number, // ascmc[3] = Vertex
 *       equasc: number, // ascmc[4] = "equatorial ascendant"
 *       coasc1: number, // ascmc[5] = "co-ascendant" (Walter Koch)
 *       coasc2: number, // ascmc[6] = "co-ascendant" (Michael Munkasey)
 *       polasc: number, // ascmc[7] = "polar ascendant" (M. Munkasey)
 *     ],
 *     housesSpeed: Array<number> [ // cusp_speed: like cusps
 *       ...
 *     ],
 *     pointsSpeed: Array<number> [ // ascmc_speed: like ascmc
 *       ...
 *     ]
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = houses_ex2(2450722.083333, 0, 47.3333, 8.5833, "P"); // 1997-09-30 14:00 UT, Zollikon
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`house 1: ${result.data.houses[1]}`); // 290.43564149288403
 * console.log(`MC: ${result.data.points[constants.SE_MC]}`); // 230.37722732691338
 * ```
 * @group Rarely needed: house cusps with speeds
 */
export function houses_ex2(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: "G"): HousesEx<37>;
export function houses_ex2(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: HouseSystems): HousesEx<13>;
export function houses_ex2(tjd_ut: number, iflag: number, geolat: number, geolon: number, hsys: string): HousesEx<13> | HousesEx<37>;

/**
 * Computes house cusps, ascendant and MC (swe_houses()).
 *
 * The house function returns data based on the true equator and equinox of date.
 * For sidereal house positions or speeds, use houses_ex() or houses_ex2().
 *
 * Placidus and Koch house cusps as well as Gauquelin sectors cannot be computed beyond
 * the polar circle. In such cases, swe_houses() switches to Porphyry houses (each
 * quadrant is divided into three equal parts) and returns the error code ERR.
 *
 * SE3 programmer's documentation: chapter 15.2, "swe_houses()"; cusps, ascmc and house
 * methods: chapter 15.4, "swe_houses_ex() and swe_houses_ex2()".
 * @param tjd_ut Julian day number, UT
 * @param geolat geographic latitude, in degrees (northern latitude is positive, southern latitude is negative)
 * @param geolon geographic longitude, in degrees (eastern longitude is positive, western longitude is negative)
 * @param hsys house method, one-letter case sensitive code, e.g. "P" Placidus, "K" Koch,
 * "O" Porphyrius, "R" Regiomontanus, "C" Campanus, "A" or "E" Equal (cusp 1 is Ascendant),
 * "W" Whole sign, "G" Gauquelin sector (complete list: chapter 15.4).
 * A letter that is not in the list gives Placidus houses, without an error message.
 * Only the first character of hsys is used.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1), e.g. Porphyry houses beyond the polar circle
 *   data: Object {
 *     houses: Array<number> [ // cusps: 13 elements (37 for hsys G, 13 if G fails with ERR)
 *       cusp_0: number, // cusps[0] is always 0
 *       house_1: number, // cusps[1] = house 1
 *       house_2: number, // cusps[2] = house 2
 *       ... // up to cusps[12] = house 12; with hsys G: Gauquelin sector cusps 1 .. 36
 *           // in cusps[1] .. [36], numbered in clockwise direction
 *     ],
 *     points: Array<number> [ // ascmc[0] .. [7]; index with SE_ASC ... SE_POLASC
 *       asc: number, // ascmc[0] = Ascendant
 *       mc: number, // ascmc[1] = MC
 *       armc: number, // ascmc[2] = ARMC
 *       vertex: number, // ascmc[3] = Vertex
 *       equasc: number, // ascmc[4] = "equatorial ascendant"
 *       coasc1: number, // ascmc[5] = "co-ascendant" (Walter Koch)
 *       coasc2: number, // ascmc[6] = "co-ascendant" (Michael Munkasey)
 *       polasc: number, // ascmc[7] = "polar ascendant" (M. Munkasey)
 *     ]
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = houses(2450722.083333, 47.3333, 8.5833, "P"); // 1997-09-30 14:00 UT, Zollikon
 * if (result.flag === constants.ERR) { console.log("Porphyry houses"); }
 * console.log(`house 1: ${result.data.houses[1]}`); // 290.43564149288403
 * console.log(`MC: ${result.data.points[constants.SE_MC]}`); // 230.37722732691338
 * ```
 * @group Chart
 */
export function houses(tjd_ut: number, geolat: number, geolon: number, hsys: "G"): Houses<37>;
export function houses(tjd_ut: number, geolat: number, geolon: number, hsys: HouseSystems): Houses<13>;
export function houses(tjd_ut: number, geolat: number, geolon: number, hsys: string): Houses<13> | Houses<37>;

/**
 * Converts a Julian day number in TT (ET) into year, month, day, hour, min, sec in UTC
 * (swe_jdet_to_utc()).
 *
 * Before 1 jan 1972 UTC, the output is UT1; from 1972 on, the output is UTC
 * (swe_jdet_to_utc() in swedate.c). In case of leap seconds, the output time may be
 * 60.9999 seconds. To get local civil time, apply utc_time_zone() with -d_timezone.
 *
 * SE3 programmer's documentation: chapter 9.2, "UTC and Julian day: swe_utc_time_zone(), swe_utc_to_jd(), swe_jdet_to_utc(), swe_jdut1_to_utc()".
 * @param tjd_et Julian day number in TT (ET)
 * @param gregflag Gregorian calendar: 1 (SE_GREG_CAL), Julian calendar: 0 (SE_JUL_CAL)
 * @returns
 * ```
 * Object {
 *   year: number, // iyear
 *   month: number, // imonth
 *   day: number, // iday
 *   hour: number, // ihour
 *   minute: number, // imin
 *   second: number, // dsec: second is a decimal
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const utc = jdet_to_utc(2450722.08406463, constants.SE_GREG_CAL); // TT of 1997-09-30 14:00 UTC
 * console.log(utc.year, utc.month, utc.day, utc.hour, utc.minute); // 1997 9 30 14 0
 * console.log(utc.second); // 0.00001341104507446289
 * ```
 * @group Time and Delta T
 */
export function jdet_to_utc(tjd_et: number, gregflag: number): DateObject2;

/**
 * Converts a Julian day number in UT (UT1) into year, month, day, hour, min, sec in UTC
 * (swe_jdut1_to_utc()).
 *
 * Before 1 jan 1972 UTC, the output is UT1; from 1972 on, the output is UTC
 * (swe_jdut1_to_utc() in swedate.c). In case of leap seconds, the output time may be
 * 60.9999 seconds. To get local civil time, apply utc_time_zone() with -d_timezone.
 *
 * SE3 programmer's documentation: chapter 9.2, "UTC and Julian day: swe_utc_time_zone(), swe_utc_to_jd(), swe_jdet_to_utc(), swe_jdut1_to_utc()".
 * @param tjd_ut Julian day number in UT (UT1)
 * @param gregflag Gregorian calendar: 1 (SE_GREG_CAL), Julian calendar: 0 (SE_JUL_CAL)
 * @returns
 * ```
 * Object {
 *   year: number, // iyear
 *   month: number, // imonth
 *   day: number, // iday
 *   hour: number, // ihour
 *   minute: number, // imin
 *   second: number, // dsec: second is a decimal
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const utc = jdut1_to_utc(2450722.0833377214, constants.SE_GREG_CAL); // UT1 of 1997-09-30 14:00 UTC
 * console.log(utc.year, utc.month, utc.day, utc.hour, utc.minute); // 1997 9 30 14 0
 * console.log(utc.second); // 0.00001341104507446289
 * ```
 * @group Time and Delta T
 */
export function jdut1_to_utc(tjd_ut: number, gregflag: number): DateObject2;

/**
 * Computes a Julian day number from year, month, day, and hour (swe_julday()).
 *
 * The Julian day number tells for a given date the number of days that have passed since
 * 1 Jan -4712 at noon. E.g. the 1.1.1900 corresponds to the Julian day number 2415020.5.
 * Midnight has always a JD with fraction 0.5 because traditionally the astronomical day
 * started at noon. The date conversion functions use the astronomical year numbering
 * (year 0 = 1 BCE, year -1 = 2 BCE).
 *
 * SE3 programmer's documentation: chapter 9.1, "Calendar date and Julian day: swe_julday(), swe_date_conversion(), swe_revjul()".
 * @param year year (astronomical year numbering)
 * @param month month
 * @param day day
 * @param hour hours (decimal, with fraction)
 * @param gregflag tells the function whether the input date is Julian calendar
 * (SE_JUL_CAL = 0) or Gregorian calendar (SE_GREG_CAL = 1). Usually, you will set
 * gregflag = SE_GREG_CAL.
 * @returns
 * ```
 * number // Julian day number
 * ```
 * @example
 * ```
 * const tjd_ut = julday(1997, 9, 30, 14, constants.SE_GREG_CAL); // 1997-09-30 14:00 UT
 * console.log(tjd_ut); // 2450722.0833333335
 * ```
 * @group Chart
 */
export function julday(year: number, month: number, day: number, hour: number, gregflag: number): number

/**
 * Converts Local Apparent Time (LAT) to Local Mean Time (LMT) (swe_lat_to_lmt()).
 *
 * If a historical date was noted in Local Apparent Time, it must first be converted to
 * Local Mean Time by applying the equation of time, before it can be used to compute
 * Universal Time (for the houses) and finally Ephemeris Time (for the planets).
 *
 * SE3 programmer's documentation: chapter 9.4, "Mean solar time versus True solar time: swe_time_equ(), swe_lmt_to_lat(), swe_lat_to_lmt()".
 * @param tjd_lat Julian day number, Local Apparent Time
 * @param geolon geographic longitude, where eastern longitudes are positive, western ones negative
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: number, // tjd_lmt: Julian day number, Local Mean Time
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = lat_to_lmt(2450722.083333, 8.5833); // Zollikon
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`LMT: ${result.data}`); // 2450722.076340331
 * ```
 * @group Time and Delta T
 */
export function lat_to_lmt(tjd_lat: number, geolon: number): LocalMeanTime;

/**
 * Converts Local Mean Time (LMT) to Local Apparent Time (LAT) (swe_lmt_to_lat()).
 *
 * In the centuries before mechanical clocks were used, when the reckoning of time was
 * mostly based on sun dials, the True Solar Time was used, also called Local Apparent Time.
 *
 * SE3 programmer's documentation: chapter 9.4, "Mean solar time versus True solar time: swe_time_equ(), swe_lmt_to_lat(), swe_lat_to_lmt()".
 * @param tjd_lmt Julian day number, Local Mean Time
 * @param geolon geographic longitude, where eastern longitudes are positive, western ones negative
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: number, // tjd_lat: Julian day number, Local Apparent Time
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = lmt_to_lat(2450722.083333, 8.5833); // Zollikon
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`LAT: ${result.data}`); // 2450722.0903272443
 * ```
 * @group Time and Delta T
 */
export function lmt_to_lat(tjd_lmt: number, geolon: number): LocalApparentTime;

/**
 * Computes the attributes of a lunar eclipse at a given time (swe_lun_eclipse_how()).
 *
 * SE3 programmer's documentation: chapter 8.11, "swe_lun_eclipse_how ()".
 * @param tjd_ut time, Jul. day UT
 * @param ifl ephemeris flag
 * @param geopos input array, geogr. longitude, latitude, height above sea (m).
 * Eastern longitude is positive, western longitude is negative,
 * northern latitude is positive, southern latitude is negative.
 * The height must be between -500 and 25000 m, else ERR (swecl.c).
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // SE_ECL_TOTAL or SE_ECL_PENUMBRAL or SE_ECL_PARTIAL;
 *                 // 0 if there is no eclipse, or (swecl.c) if the moon is below the horizon at geopos
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // attr[0] .. [10]
 *     umbral, // attr[0]: umbral magnitude at tjd
 *     penumbral, // attr[1]: penumbral magnitude
 *     _, // attr[2]: -
 *     _, // attr[3]: -
 *     azimuth, // attr[4]: azimuth of moon at tjd
 *     true_altitude, // attr[5]: true altitude of moon above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of moon above horizon at tjd
 *     distance, // attr[7]: distance of moon from opposition in degrees
 *     mag, // attr[8]: eclipse magnitude (= attr[0])
 *     saros, // attr[9]: saros series number (if available; otherwise -99999999)
 *     saros_member, // attr[10]: saros series member number (if available; otherwise -99999999)
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = lun_eclipse_how(2451564.696882648, constants.SEFLG_SWIEPH, geopos); // 2000-01-21 04:44 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 4 = SE_ECL_TOTAL
 * console.log(`umbral magnitude: ${result.data[0]}`); // 1.3248729946379374
 * console.log(`moon altitude: ${result.data[6]}`); // 22.36685960478542
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_eclipse_how(tjd_ut: number, ifl: number, geopos: [longitude: number, latitude: number, elevation: number]): LunEclipseHow;

/**
 * Finds the next lunar eclipse observable from a given geographic position
 * (swe_lun_eclipse_when_loc()).
 *
 * SE3 programmer's documentation: chapter 8.9, "swe_lun_eclipse_when_loc ()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ifl ephemeris flag
 * @param geopos 3 doubles for geogr. longitude, latitude, height above sea (m).
 * Eastern longitude is positive, western longitude is negative,
 * northern latitude is positive, southern latitude is negative.
 * The height must be between -500 and 25000 m, else ERR (swecl.c).
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error; else SE_ECL_TOTAL or SE_ECL_PENUMBRAL or
 *                 // SE_ECL_PARTIAL, plus (swecl.c) SE_ECL_VISIBLE, SE_ECL_MAX_VISIBLE,
 *                 // SE_ECL_PARTBEG_VISIBLE, SE_ECL_PARTEND_VISIBLE, SE_ECL_TOTBEG_VISIBLE,
 *                 // SE_ECL_TOTEND_VISIBLE, SE_ECL_PENUMBBEG_VISIBLE, SE_ECL_PENUMBEND_VISIBLE
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [9]
 *     eclipse_max, // tret[0]: time of maximum eclipse
 *     _, // tret[1]: -
 *     partial_start, // tret[2]: time of partial phase begin (indices consistent with solar eclipses)
 *     partial_end, // tret[3]: time of partial phase end
 *     total_start, // tret[4]: time of totality begin
 *     total_end, // tret[5]: time of totality end
 *     penumbral_start, // tret[6]: time of penumbral phase begin
 *     penumbral_end, // tret[7]: time of penumbral phase end
 *     rise, // tret[8]: time of moonrise, if it occurs during the eclipse
 *     set, // tret[9]: time of moonset, if it occurs during the eclipse
 *   ],
 *   attributes: Array<number> [ // attr[0] .. [10]
 *     umbral, // attr[0]: umbral magnitude at tjd
 *     penumbral, // attr[1]: penumbral magnitude
 *     _, // attr[2]: -
 *     _, // attr[3]: -
 *     azimuth, // attr[4]: azimuth of moon at tjd
 *     true_altitude, // attr[5]: true altitude of moon above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of moon above horizon at tjd
 *     distance, // attr[7]: distance of moon from opposition in degrees
 *     mag, // attr[8]: umbral magnitude at tjd (= attr[0])
 *     saros, // attr[9]: saros series number (if available; otherwise -99999999)
 *     saros_member, // attr[10]: saros series member number (if available; otherwise -99999999)
 *   ]
 * }
 * ```
 * A time is 0 if the phase does not take place; times of phases before moonrise or after
 * moonset are set to 0, and if the maximum is not visible, tret[0] is the time of moonrise
 * or moonset (swecl.c).
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = lun_eclipse_when_loc(2450722.083333, constants.SEFLG_SWIEPH, geopos, false);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 8640 = PENUMBRAL|VISIBLE|MAX_VISIBLE|PENUMBBEG_VISIBLE
 * console.log(`maximum: ${result.data[0]}`); // 2450885.6806215136 (1998-03-13 04:20 UT)
 * console.log(`moonset: ${result.data[9]}`); // 2450885.7449153163 (05:53 UT)
 * console.log(`penumbral magnitude: ${result.attributes[1]}`); // 0.7089567111244267
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_eclipse_when_loc(tjd_start: number, ifl: number, geopos: [longitude: number, latitude: number, elevation: number], backward: boolean): LunEclipseWhenLoc;

/**
 * Finds the next lunar eclipse globally (swe_lun_eclipse_when()).
 *
 * Recommended values for ifltype: 0 (any lunar eclipse, no matter which type),
 * SE_ECL_TOTAL (total lunar eclipse), SE_ECL_PARTIAL (partial lunar eclipse),
 * SE_ECL_PENUMBRAL (penumbral lunar eclipse).
 *
 * SE3 programmer's documentation: chapter 8.10, "swe_lun_eclipse_when ()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ifl ephemeris flag
 * @param ifltype eclipse type wanted: SE_ECL_TOTAL etc. or 0, if any eclipse type
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // SE_ECL_TOTAL or SE_ECL_PENUMBRAL or SE_ECL_PARTIAL
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [7]
 *     eclipse_max, // tret[0]: time of maximum eclipse
 *     _, // tret[1]: -
 *     partial_start, // tret[2]: time of partial phase begin (indices consistent with solar eclipses)
 *     partial_end, // tret[3]: time of partial phase end
 *     total_start, // tret[4]: time of totality begin
 *     total_end, // tret[5]: time of totality end
 *     penumbral_start, // tret[6]: time of penumbral phase begin
 *     penumbral_end, // tret[7]: time of penumbral phase end
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = lun_eclipse_when(2450722.083333, constants.SEFLG_SWIEPH, constants.SE_ECL_TOTAL, false);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 4 = SE_ECL_TOTAL
 * console.log(`maximum: ${result.data[0]}`); // 2451564.696882648 (2000-01-21 04:44 UT)
 * console.log(`totality: ${result.data[4]} - ${result.data[5]}`); // 2451564.670127136 - 2451564.7236252637
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_eclipse_when(tjd_start: number, ifl: number, ifltype: number, backward: boolean): LunEclipseWhen;

/**
 * Finds the next occultation of a planet or star by the moon globally, not for a particular
 * geographic location (swe_lun_occult_when_glob()).
 *
 * The same function can also be used for global solar eclipses instead of
 * sol_eclipse_when_glob(), but is less efficient.
 *
 * The function will search for an occultation until it finds one. For bodies with ecliptical
 * latitudes > 5, the function may search unsuccessfully until it reaches the end of the
 * ephemeris. The C option SE_ECL_ONE_TRY (only one conjunction of the moon with the body is
 * tested; in C it is or'ed to backward) cannot be used in this binding, because backward is
 * a boolean.
 *
 * SE3 programmer's documentation: chapter 8.7, "swe_lun_occult_when_glob()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ipl planet number of occulted body
 * @param starname name of occulted star. Must be null or "", if a planetary occultation is to
 * be calculated. For use of this field, see fixstar2().
 * @param ifl ephemeris flag
 * @param ifltype eclipse type wanted: SE_ECL_TOTAL etc. (see sol_eclipse_when_glob()) or 0, if any type
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // 0 (if no occultation / eclipse has been found);
 *                 // SE_ECL_TOTAL or SE_ECL_ANNULAR or SE_ECL_PARTIAL or SE_ECL_ANNULAR_TOTAL,
 *                 // plus SE_ECL_CENTRAL or SE_ECL_NONCENTRAL
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [9]
 *     eclipse_max, // tret[0]: time of maximum eclipse
 *     local_noon, // tret[1]: time, when eclipse takes place at local apparent noon
 *     eclipse_start, // tret[2]: time of eclipse begin
 *     eclipse_end, // tret[3]: time of eclipse end
 *     total_start, // tret[4]: time of totality begin
 *     total_end, // tret[5]: time of totality end
 *     center_start, // tret[6]: time of center line begin
 *     center_end, // tret[7]: time of center line end
 *     annular_total, // tret[8]: time when annular-total eclipse becomes total, not implemented so far
 *     total_annular, // tret[9]: time when annular-total eclipse becomes annular again,
 *                    // not implemented so far
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = lun_occult_when_glob(2450722.083333, 0, "Regulus", constants.SEFLG_SWIEPH, 0, false);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 6 = SE_ECL_TOTAL | SE_ECL_NONCENTRAL
 * console.log(`maximum: ${result.data[0]}`); // 2450965.6301965336 (1998-06-01 03:07 UT)
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_occult_when_glob(tjd_start: number, ipl: number, starname: string | null, ifl: number, ifltype: number, backward: boolean): EclipseWhenGlob;

/**
 * Finds the next occultation of a planet or star by the moon for a given geographic
 * position (swe_lun_occult_when_loc()).
 *
 * The same function can also be used for local solar eclipses instead of
 * sol_eclipse_when_loc(), but is less efficient.
 *
 * Occultations of some stars may be very rare or do not occur at all. Usually the function
 * searches an event until it finds one or reaches the end of the ephemeris. For bodies with
 * ecliptical latitudes > 5, the function may search unsuccessfully until it reaches the end
 * of the ephemeris. The C option SE_ECL_ONE_TRY (only one conjunction of the moon with the
 * body is tested; in C it is or'ed to backward) cannot be used in this binding, because
 * backward is a boolean.
 *
 * In order to find events in a particular time range (tjd_start < tjd < tjd_stop), you can
 * write a loop and call the function as long as date tjd < tjd_stop. After each call,
 * increase the tjd = tret[0] + 2.
 *
 * SE3 programmer's documentation: chapter 8.6, "swe_lun_occult_when_loc()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ipl planet number of occulted body
 * @param starname name of occulted star. Must be null or "", if a planetary occultation is to
 * be calculated. For use of this field, see fixstar2().
 * @param ifl ephemeris flag
 * @param geopos 3 doubles for geogr. longitude, latitude, height above sea (m).
 * Eastern longitude is positive, western longitude is negative,
 * northern latitude is positive, southern latitude is negative.
 * The height must be between -500 and 25000 m, else ERR (swecl.c).
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // 0 (if no occultation/no eclipse found);
 *                 // else SE_ECL_TOTAL or SE_ECL_ANNULAR or SE_ECL_PARTIAL, plus SE_ECL_VISIBLE,
 *                 // SE_ECL_MAX_VISIBLE, SE_ECL_1ST_VISIBLE, SE_ECL_2ND_VISIBLE,
 *                 // SE_ECL_3RD_VISIBLE, SE_ECL_4TH_VISIBLE; these return values (except the
 *                 // SE_ECL_ANNULAR) also appear with occultations; with occultations also
 *                 // SE_ECL_OCC_BEG_DAYLIGHT, SE_ECL_OCC_END_DAYLIGHT (swephexp.h: occultation
 *                 // begins / ends during the day)
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [6]
 *     max_eclipse, // tret[0]: time of maximum eclipse
 *     first_contact, // tret[1]: time of first contact
 *     second_contact, // tret[2]: time of second contact
 *     third_contact, // tret[3]: time of third contact
 *     fourth_contact, // tret[4]: time of forth contact
 *     rise, // tret[5]: time of rising of the occulted body between first and forth contact (swecl.c)
 *     set, // tret[6]: time of setting of the occulted body between first and forth contact (swecl.c)
 *   ],
 *   attributes: Array<number> [ // attr[0] .. [7]
 *     object_diameter, // attr[0]: fraction of solar diameter covered by moon (magnitude)
 *     lunar_diameter, // attr[1]: ratio of lunar diameter to solar one
 *     object_disc, // attr[2]: fraction of solar disc covered by moon (obscuration);
 *                  // with total eclipses the ratio of the disc areas (more than 1)
 *     core_shadow, // attr[3]: diameter of core shadow in km
 *     azimuth, // attr[4]: azimuth of sun at tjd
 *     true_altitude, // attr[5]: true altitude of sun above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of sun above horizon at tjd
 *     elongation, // attr[7]: elongation of moon in degrees
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = lun_occult_when_loc(2450722.083333, constants.SE_VENUS, null, constants.SEFLG_SWIEPH, geopos, false);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 32644
 * console.log(`maximum: ${result.data[0]}`); // 2453146.993313474 (2004-05-21 11:50 UT)
 * console.log(`first contact: ${result.data[1]}`); // 2453146.9643773925
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_occult_when_loc(tjd_start: number, ipl: number, starname: string | null, ifl: number, geopos: [longitude: number, latitude: number, elevation: number], backward: boolean): LunOccultWhenLoc;

/**
 * Finds the geographic position where, for a given time, an occultation of a planet or star
 * by the moon is central or maximal (swe_lun_occult_where()).
 *
 * Similar to sol_eclipse_where(), this function can be used to find out the geographic
 * position, where, for a given time, a central eclipse is central or where a non-central
 * eclipse is maximal. With occultations, it tells us, at which geographic location the
 * occulted body is in the middle of the lunar disc or closest to it. Because occultations
 * are always visible from a very large area, this is not very interesting information.
 *
 * SE3 programmer's documentation: chapter 8.8, "swe_lun_occult_where ()".
 * @param tjd_ut time, Jul. day UT
 * @param ipl planet number
 * @param starname star name, must be null or "" if not a star
 * @param ifl ephemeris flag
 * @returns
 * ```
 * Object {
 *   flag: number, // -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // 0 if there is no solar eclipse (occultation) at tjd;
 *                 // SE_ECL_TOTAL, SE_ECL_ANNULAR, SE_ECL_TOTAL | SE_ECL_CENTRAL,
 *                 // SE_ECL_TOTAL | SE_ECL_NONCENTRAL, SE_ECL_ANNULAR | SE_ECL_CENTRAL,
 *                 // SE_ECL_ANNULAR | SE_ECL_NONCENTRAL, SE_ECL_PARTIAL
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // geopos[0] .. [9]; eastern longitudes and northern latitudes are positive
 *     central_long, // geopos[0]: geographic longitude of central line
 *     central_lat, // geopos[1]: geographic latitude of central line
 *     north_umbra_long, // geopos[2]: geographic longitude of northern limit of umbra (not implemented so far)
 *     north_umbra_lat, // geopos[3]: geographic latitude of northern limit of umbra (not implemented so far)
 *     south_umbra_long, // geopos[4]: geographic longitude of southern limit of umbra (not implemented so far)
 *     south_umbra_lat, // geopos[5]: geographic latitude of southern limit of umbra (not implemented so far)
 *     north_penumbra_long, // geopos[6]: geographic longitude of northern limit of penumbra (not implemented so far)
 *     north_penumbra_lat, // geopos[7]: geographic latitude of northern limit of penumbra (not implemented so far)
 *     south_penumbra_long, // geopos[8]: geographic longitude of southern limit of penumbra (not implemented so far)
 *     south_penumbra_lat, // geopos[9]: geographic latitude of southern limit of penumbra (not implemented so far)
 *   ],
 *   attributes: Array<number> [ // attr[0] .. [7]
 *     object_diameter, // attr[0]: fraction of object's diameter covered by moon (magnitude)
 *     lunar_diameter, // attr[1]: ratio of lunar diameter to object's diameter
 *     object_disc, // attr[2]: fraction of object's disc covered by moon (obscuration);
 *                  // with total occultations the ratio of the disc areas (more than 1)
 *     core_shadow, // attr[3]: diameter of core shadow in km
 *     object_azimuth, // attr[4]: azimuth of object at tjd
 *     true_altitude, // attr[5]: true altitude of object above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of object above horizon at tjd
 *     angular_distance, // attr[7]: angular distance of moon from object in degrees
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const glob = lun_occult_when_glob(2450722.083333, constants.SE_VENUS, null, constants.SEFLG_SWIEPH, 0, false);
 * if (glob.flag === constants.ERR) { throw new Error(glob.error); }
 * const result = lun_occult_where(glob.data[0], constants.SE_VENUS, null, constants.SEFLG_SWIEPH); // 1998-03-24 18:59 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 5 = SE_ECL_TOTAL | SE_ECL_CENTRAL
 * console.log(`longitude: ${result.data[0]}`); // -148.65920724605226
 * console.log(`latitude: ${result.data[1]}`); // -8.658058762139442
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function lun_occult_where(tjd_ut: number, ipl: number, starname: string | null, ifl: number): LunOccultWhere;

/**
 * Finds the crossing of the Moon over its true node, i.e. crossing through the ecliptic, from UT (swe_mooncross_node_ut()).
 *
 * Returns the time of next crossing, in Universal Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The position of the Moon at the moment of crossing is returned in xlon and xlat, with
 * xlat very close to zero.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param tjd_ut start time, Julian day, Universal Time
 * @param iflag flag bits, as with swe_calc()
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Universal Time; < tjd_ut on error
 *   error: string, // serr: error details
 *   longitude: number, // xlon: longitude of the Moon at the moment of crossing
 *   latitude: number // xlat: latitude of the Moon at the moment of crossing, very close to zero
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const result = mooncross_node_ut(tjd_ut, constants.SEFLG_SWIEPH);
 * if (result.date < tjd_ut) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2450735.442541974
 * console.log(`Longitude: ${result.longitude}`); // 349.5005482153466
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function mooncross_node_ut(tjd_ut: number, iflag: number): NodeCross;

/**
 * Finds the crossing of the Moon over its true node, i.e. crossing through the ecliptic, from TT (swe_mooncross_node()).
 *
 * Returns the time of next crossing, in Ephemeris Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The position of the Moon at the moment of crossing is returned in xlon and xlat, with
 * xlat very close to zero.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param tjd_et start time, Julian day, Ephemeris Time
 * @param iflag flag bits, as with swe_calc()
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Ephemeris Time; < tjd_et on error
 *   error: string, // serr: error details
 *   longitude: number, // xlon: longitude of the Moon at the moment of crossing
 *   latitude: number // xlat: latitude of the Moon at the moment of crossing, very close to zero
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_et = 2451545.0;
 * const result = mooncross_node(tjd_et, constants.SEFLG_SWIEPH);
 * if (result.date < tjd_et) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2451551.7577673383
 * console.log(`Longitude: ${result.longitude}`); // 303.65329248292187
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function mooncross_node(tjd_et: number, iflag: number): NodeCross;

/**
 * Finds the crossing of the Moon over a given ecliptic position, from UT (swe_mooncross_ut()).
 *
 * Returns the time of next crossing, in Universal Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The precision is 1 milliarcsecond, i.e. at the returned time the Moon is closer than
 * 0.001 arcsec to x2cross.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param x2cross ecliptic position (longitude) to be crossed
 * @param tjd_ut start time, Julian day, Universal Time
 * @param iflag flag bits; these can be useful: SEFLG_TRUEPOS, SEFLG_NONUT,
 * SEFLG_EQUATORIAL (x2cross is a right ascension value, a point on the equator, and not
 * on the ecliptic); the C source also mentions SEFLG_SIDEREAL (default mode
 * Fagan/Bradley; for different ayanamshas, set_sid_mode() must be called first)
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Universal Time; < tjd_ut on error
 *   error: string, // serr: error details
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const result = mooncross_ut(0, tjd_ut, constants.SEFLG_SWIEPH);
 * if (result.date < tjd_ut) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2450736.14222852
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function mooncross_ut(x2cross: number, tjd_ut: number, iflag: number): Cross;

/**
 * Finds the crossing of the Moon over a given ecliptic position, from TT (swe_mooncross()).
 *
 * Returns the time of next crossing, in Ephemeris Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The precision is 1 milliarcsecond, i.e. at the returned time the Moon is closer than
 * 0.001 arcsec to x2cross.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param x2cross ecliptic position (longitude) to be crossed
 * @param tjd_et start time, Julian day, Ephemeris Time
 * @param iflag flag bits; these can be useful: SEFLG_TRUEPOS, SEFLG_NONUT,
 * SEFLG_EQUATORIAL (x2cross is a right ascension value, a point on the equator, and not
 * on the ecliptic)
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Ephemeris Time; < tjd_et on error
 *   error: string, // serr: error details
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_et = 2451545.0;
 * const result = mooncross(0, tjd_et, constants.SEFLG_SWIEPH);
 * if (result.date < tjd_et) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2451556.284331379
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function mooncross(x2cross: number, tjd_et: number, iflag: number): Cross;

/**
 * Computes planetary nodes and apsides, from UT (swe_nod_aps_ut()).
 *
 * The functions swe_nod_aps_ut() and swe_nod_aps() compute planetary nodes and apsides
 * (perihelia, aphelia, second focal points of the orbital ellipses). Both functions do
 * exactly the same except that they expect a different time parameter (cf. calc_ut()
 * and calc()).
 *
 * The parameter iflag allows the same specifications as with the function swe_calc_ut().
 * I.e., it contains the Ephemeris flag, the heliocentric, topocentric, speed, nutation
 * flags etc. With SEFLG_J2000 the nodes are those on the ecliptic of date, given in J2000
 * coordinates (their latitude is not 0). For the node on the J2000 ecliptic use
 * get_orbital_elements().
 *
 * SE3 programmer's documentation: chapter 7.1, "swe_nod_aps_ut() and swe_nod_aps()".
 * @param tjd_ut Julian day number in UT
 * @param ipl planet number
 * @param iflag flag bits
 * @param method what kind of nodes or apsides are required:
 * SE_NODBIT_MEAN (1): mean nodes and apsides for the Moon and the planets Mercury - Neptune,
 * osculating ones for Pluto and the asteroids; this is the default method, also used if method = 0.
 * SE_NODBIT_OSCU (2): osculating nodes and apsides are calculated for all bodies.
 * SE_NODBIT_OSCU_BAR (4): osculating nodes and apsides for all bodies; with planets beyond
 * Jupiter, they are calculated from barycentric positions and speed. If this bit is combined
 * with SE_NODBIT_MEAN, mean values are given for the planets Mercury - Neptune.
 * SE_NODBIT_FOPOINT (256): the second focal point of the orbital ellipse is computed and
 * returned in the array of the aphelion. This bit can be combined with any other bit.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   data: Object {
 *     ascending: Array<number>, // xnasc: 6 position values for ascending node (cf. swe_calc())
 *     descending: Array<number>, // xndsc: 6 position values for descending node (cf. swe_calc())
 *     perihelion: Array<number>, // xperi: 6 position values for perihelion (cf. swe_calc())
 *     aphelion: Array<number>, // xaphe: 6 position values for aphelion (cf. swe_calc());
 *                              // second focal point with SE_NODBIT_FOPOINT
 *   }
 * }
 * ```
 * Each array: [lon, lat, dist, lonSpd, latSpd, distSpd], as data of calc_ut().
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = nod_aps_ut(2450722.083333, constants.SE_MARS, flags, constants.SE_NODBIT_MEAN); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Ascending node: ${result.data.ascending[0]}`); // 92.20306065265122
 * console.log(`Perihelion: ${result.data.perihelion[0]}`); // 291.25537813234445
 * ```
 * @group Nodes, apsides and orbital elements
 */
export function nod_aps_ut(tjd_ut: number, ipl: number, iflag: number, method: number): NodAps;

/**
 * Computes planetary nodes and apsides, from TT (swe_nod_aps()).
 *
 * The functions swe_nod_aps_ut() and swe_nod_aps() compute planetary nodes and apsides
 * (perihelia, aphelia, second focal points of the orbital ellipses). Both functions do
 * exactly the same except that they expect a different time parameter (cf. calc_ut()
 * and calc()).
 *
 * The parameter iflag allows the same specifications as with the function swe_calc_ut().
 * I.e., it contains the Ephemeris flag, the heliocentric, topocentric, speed, nutation
 * flags etc. With SEFLG_J2000 the nodes are those on the ecliptic of date, given in J2000
 * coordinates (their latitude is not 0). For the node on the J2000 ecliptic use
 * get_orbital_elements().
 *
 * SE3 programmer's documentation: chapter 7.1, "swe_nod_aps_ut() and swe_nod_aps()".
 * @param tjd_et Julian day number in TT
 * @param ipl planet number
 * @param iflag flag bits
 * @param method what kind of nodes or apsides are required:
 * SE_NODBIT_MEAN (1): mean nodes and apsides for the Moon and the planets Mercury - Neptune,
 * osculating ones for Pluto and the asteroids; this is the default method, also used if method = 0.
 * SE_NODBIT_OSCU (2): osculating nodes and apsides are calculated for all bodies.
 * SE_NODBIT_OSCU_BAR (4): osculating nodes and apsides for all bodies; with planets beyond
 * Jupiter, they are calculated from barycentric positions and speed. If this bit is combined
 * with SE_NODBIT_MEAN, mean values are given for the planets Mercury - Neptune.
 * SE_NODBIT_FOPOINT (256): the second focal point of the orbital ellipse is computed and
 * returned in the array of the aphelion. This bit can be combined with any other bit.
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message
 *   data: Object {
 *     ascending: Array<number>, // xnasc: 6 position values for ascending node (cf. swe_calc())
 *     descending: Array<number>, // xndsc: 6 position values for descending node (cf. swe_calc())
 *     perihelion: Array<number>, // xperi: 6 position values for perihelion (cf. swe_calc())
 *     aphelion: Array<number>, // xaphe: 6 position values for aphelion (cf. swe_calc());
 *                              // second focal point with SE_NODBIT_FOPOINT
 *   }
 * }
 * ```
 * Each array: [lon, lat, dist, lonSpd, latSpd, distSpd], as data of calc().
 * @example
 * ```
 * set_ephe_path(null);
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SPEED;
 * const result = nod_aps(2451545.0, constants.SE_MOON, flags, constants.SE_NODBIT_OSCU);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Ascending node: ${result.data.ascending[0]}`); // 123.95406242538807
 * console.log(`Perigee: ${result.data.perihelion[0]}`); // 72.9941980683549
 * ```
 * @group Nodes, apsides and orbital elements
 */
export function nod_aps(tjd_et: number, ipl: number, iflag: number, method: number): NodAps;

/**
 * Calculates the maximum possible distance, the minimum possible distance, and the current true distance (swe_orbit_max_min_true_distance()).
 *
 * This function calculates the maximum possible distance, the minimum possible distance,
 * and the current true distance of a planet, the EMB, or an asteroid. The calculation can
 * be done either heliocentrically or geocentrically. With heliocentric calculations, it is
 * based on the momentary Kepler ellipse of the planet. With geocentric calculations, it is
 * based on the Kepler ellipses of the planet and the EMB. The geocentric calculation is
 * rather expensive.
 *
 * SE3 programmer's documentation: chapter 7.3, "swe_orbit_max_min_true_distance()".
 * @param tjd_et epoch (Julian day, TT)
 * @param ipl planet number
 * @param iflag ephemeris flag and optional heliocentric flag (SEFLG_HELCTR)
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error string
 *   data: Object {
 *     max: number, // dmax: maximum distance
 *     min: number, // dmin: minimum distance
 *     true: number // dtrue: true distance
 *   }
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = orbit_max_min_true_distance(2451545.0, constants.SE_MARS, constants.SEFLG_SWIEPH);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(result.data.max, result.data.min, result.data.true); // 2.67601398288422 0.3728185826857075 1.8496122168094007
 * ```
 * @group Nodes, apsides and orbital elements
 */
export function orbit_max_min_true_distance(tjd_et: number, ipl: number, iflag: number): OrbitMaxMinTrueDistance;

/**
 * Computes phase, phase angle, elongation, apparent diameter, apparent magnitude for the Sun,
 * the Moon, all planets and asteroids (swe_pheno_ut()).
 *
 * swe_pheno_ut() and swe_pheno() do exactly the same but expect a different time parameter:
 * swe_pheno_ut() expects Universal Time (UT).
 *
 * NOTE: the lunar magnitude is quite a complicated thing, whereas our algorithm is very simple.
 * The phase of the moon, its distance from the Earth and the sun is considered, but no other
 * factors. iflag also allows SEFLG_TRUEPOS, SEFLG_HELCTR.
 *
 * SE3 programmer's documentation: chapter 8.13, "swe_pheno_ut() and swe_pheno(), planetary phenomena".
 * @param tjd_ut time Jul. Day UT
 * @param ipl planet number
 * @param iflag ephemeris flag
 * @returns
 * ```
 * Object {
 *   flag: number, // iflag (flag bits) on success, -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   data: Array<number> [ // attr[0] .. [5]
 *     phase_angle, // attr[0]: phase angle (Earth-planet-sun)
 *     phase, // attr[1]: phase (illumined fraction of disc)
 *     elongation, // attr[2]: elongation of planet
 *     diameter, // attr[3]: apparent diameter of disc
 *     magnitude, // attr[4]: apparent magnitude
 *     parallax, // attr[5]: geocentric horizontal parallax (Moon); topocentric with
 *               // SEFLG_TOPOCTR; 0 for other bodies (swecl.c)
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = pheno_ut(2450722.083333, constants.SE_MOON, constants.SEFLG_SWIEPH); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`phase angle: ${result.data[0]}`); // 167.8249812936611
 * console.log(`phase: ${result.data[1]}`); // 0.011246029889170672
 * console.log(`parallax: ${result.data[5]}`); // 0.8996910277168182
 * ```
 * @group Rarely needed: phenomena, visibility, heliacal events
 */
export function pheno_ut(tjd_ut: number, ipl: number, iflag: number): Pheno;

/**
 * Computes phase, phase angle, elongation, apparent diameter, apparent magnitude for the Sun,
 * the Moon, all planets and asteroids (swe_pheno()).
 *
 * swe_pheno_ut() and swe_pheno() do exactly the same but expect a different time parameter:
 * swe_pheno() expects Terrestrial Time (TT, ET).
 *
 * NOTE: the lunar magnitude is quite a complicated thing, whereas our algorithm is very simple.
 * The phase of the moon, its distance from the Earth and the sun is considered, but no other
 * factors. iflag also allows SEFLG_TRUEPOS, SEFLG_HELCTR.
 *
 * SE3 programmer's documentation: chapter 8.13, "swe_pheno_ut() and swe_pheno(), planetary phenomena".
 * @param tjd_et time Jul. Day TT (ET)
 * @param ipl planet number
 * @param iflag ephemeris flag
 * @returns
 * ```
 * Object {
 *   flag: number, // iflag (flag bits) on success, -1 (ERR) on error
 *   error: string, // serr: error message (with ERR) or warning
 *   data: Array<number> [ // attr[0] .. [5]
 *     phase_angle, // attr[0]: phase angle (Earth-planet-sun)
 *     phase, // attr[1]: phase (illumined fraction of disc)
 *     elongation, // attr[2]: elongation of planet
 *     diameter, // attr[3]: apparent diameter of disc
 *     magnitude, // attr[4]: apparent magnitude
 *     parallax, // attr[5]: geocentric horizontal parallax (Moon); topocentric with
 *               // SEFLG_TOPOCTR; 0 for other bodies (swecl.c)
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = pheno(2451545.0, constants.SE_VENUS, constants.SEFLG_SWIEPH); // J2000, TT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`phase: ${result.data[1]}`); // 0.7580857815953479
 * console.log(`magnitude: ${result.data[4]}`); // -4.066129868726802
 * ```
 * @group Rarely needed: phenomena, visibility, heliacal events
 */
export function pheno(tjd_et: number, ipl: number, iflag: number): Pheno;

/**
 * Computes the midpoint of the arc from x0 to x1 in radians (swe_rad_midp() in swephlib.c).
 *
 * As deg_midp(), with angles in radians: the midpoint of the shorter arc between the two
 * points, normalized to 0 ... 2 PI. Not described in the SE3 programmer's documentation.
 *
 * Source: swe_rad_midp() in swephlib.c, prototype in swephexp.h.
 * @param x1 second point in radians
 * @param x0 first point in radians
 * @returns
 * ```
 * number // midpoint in radians, 0 ... 2 PI
 * ```
 * @example
 * ```
 * console.log(rad_midp(1, 0)); // 0.5
 * console.log(rad_midp(0.1, 2 * Math.PI - 0.1)); // 0
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function rad_midp(x1: number, x0: number): number;

/**
 * Normalizes radians to the range 0 ... 2 PI (swe_radnorm()).
 *
 * The result is >= 0 and < 2 PI (swe_radnorm() in swephlib.c).
 *
 * SE3 programmer's documentation: chapter 18.6.5, "swe_radnorm(): normalize radians to the range 0 ... 2 PI".
 * @param x angle in radians
 * @returns
 * ```
 * number // angle in radians, 0 ... 2 PI
 * ```
 * @example
 * ```
 * console.log(radnorm(-1)); // 5.283185307179586
 * ```
 * @group Degrees, centiseconds and coordinates
 */
export function radnorm(x: number): number;

/**
 * Calculates either the true altitude from the apparent altitude or the apparent altitude
 * from the true altitude, also for observers above sea level (swe_refrac_extended()).
 *
 * It allows correct calculation of refraction for altitudes above sea > 0, where the ideal
 * horizon and planets that are visible may have a negative height (for swe_refrac(),
 * negative apparent heights do not exist!).
 *
 * Function returns:
 * case 1, conversion from true altitude to apparent altitude: the apparent altitude, if the
 * body is observable above the ideal horizon; the true altitude (the input value) otherwise.
 * "Ideal horizon" is the horizon as seen above an ideal sphere (e.g. as seen from an
 * airplane over the ocean with a clear sky).
 * case 2, conversion from apparent altitude to true altitude: the true altitude resulting
 * from the input apparent altitude, if this value is a plausible apparent altitude, i.e. if
 * it is a position above the ideal horizon; the input altitude otherwise.
 *
 * SE3 programmer's documentation: chapter 8.16, "swe_refrac(), swe_refrac_extended(), refraction".
 * @param inalt altitude of object above geometric horizon in degrees, where geometric horizon = plane perpendicular to gravity
 * @param geoalt altitude of observer above sea level in meters
 * @param atpress atmospheric pressure in mbar (hPa)
 * @param attemp atmospheric temperature in degrees Celsius
 * @param lapse_rate (dattemp/dgeoalt) = [deg K/m]
 * @param calc_flag either SE_TRUE_TO_APP (0) or SE_APP_TO_TRUE (1)
 * @returns
 * ```
 * Object {
 *   data: number, // return value: altitude in degrees, see case 1 and case 2 above
 *   extended: Array<number> [ // dret[0] .. [3]
 *     true_altitude, // dret[0] = true altitude, if possible; otherwise input value
 *     apparent_altitude, // dret[1] = apparent altitude, if possible; otherwise input value
 *     refraction, // dret[2] = refraction
 *     dip, // dret[3] = dip of the horizon
 *   ]
 * }
 * ```
 * The body is above the horizon if extended[0] != extended[1].
 * @example
 * ```
 * const result = refrac_extended(-0.5, 500, 1013.25, 15, 0.0065, constants.SE_TRUE_TO_APP);
 * console.log(`apparent altitude: ${result.data}`); // 0.049566081932635786
 * console.log(`dip of the horizon: ${result.extended[3]}`); // -0.6211106966975707
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function refrac_extended(inalt: number, geoalt: number, atpress: number, attemp: number, lapse_rate: number, calc_flag: number): RefracExtended;

/**
 * Calculates either the true altitude from the apparent altitude or the apparent altitude
 * from the true altitude (swe_refrac()).
 *
 * The refraction depends on the atmospheric pressure and temperature at the location of
 * the observer. For swe_refrac(), negative apparent heights do not exist; for altitudes
 * above sea > 0, use refrac_extended(). With atpress = 0, no refraction is applied
 * (swe_refrac() in swecl.c).
 *
 * SE3 programmer's documentation: chapter 8.16, "swe_refrac(), swe_refrac_extended(), refraction".
 * @param inalt altitude of object in degrees
 * @param atpress atmospheric pressure in mbar (hPa)
 * @param attemp atmospheric temperature in degrees Celsius
 * @param calc_flag either SE_TRUE_TO_APP (0) or SE_APP_TO_TRUE (1)
 * @returns
 * ```
 * number // apparent altitude (SE_TRUE_TO_APP) or true altitude (SE_APP_TO_TRUE), in degrees
 * ```
 * @example
 * ```
 * const app = refrac(0.5, 1013.25, 15, constants.SE_TRUE_TO_APP);
 * console.log(`apparent altitude: ${app}`); // 0.9108145754673302
 * const tru = refrac(0.5, 1013.25, 15, constants.SE_APP_TO_TRUE);
 * console.log(`true altitude: ${tru}`); // 0.02840663770167512
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function refrac(inalt: number, atpress: number, attemp: number, calc_flag: number): number;

/**
 * Computes year, month, day and hour from a Julian day number (swe_revjul()).
 *
 * swe_revjul() is the reverse function of swe_julday(). The date conversion functions use
 * the astronomical year numbering (year 0 = 1 BCE, year -1 = 2 BCE).
 *
 * SE3 programmer's documentation: chapter 9.1, "Calendar date and Julian day: swe_julday(), swe_date_conversion(), swe_revjul()".
 * @param tjd Julian day number
 * @param gregflag tells the function whether the output date should be given in the
 * Julian (SE_JUL_CAL = 0) or the Gregorian calendar (SE_GREG_CAL = 1)
 * @returns
 * ```
 * Object {
 *   year: number, // year
 *   month: number, // month
 *   day: number, // day
 *   hour: number, // hour (decimal, with fraction)
 * }
 * ```
 * @example
 * ```
 * const date = revjul(2450722.083333, constants.SE_GREG_CAL);
 * console.log(date); // { year: 1997, month: 9, day: 30, hour: 13.99999200180173 }
 * ```
 * @group Chart
 */
export function revjul(tjd: number, gregflag: number): DateObject;

/**
 * Computes the times of rising, setting and meridian transits for a local horizon that has
 * an altitude != 0 (swe_rise_trans_true_hor()).
 *
 * It does the same as rise_trans(), with one additional parameter horhgt for the height of
 * the local horizon at the point where the body rises or sets.
 *
 * SE3 programmer's documentation: chapter 8.12, "swe_rise_trans() and swe_rise_trans_true_hor()
 * (risings, settings, meridian transits)".
 * @param tjd_ut search after this time (UT)
 * @param ipl planet number, if planet or moon
 * @param starname star name, if star; must be null or empty, if ipl is used
 * @param epheflag ephemeris flag
 * @param rsmi integer specifying that rise, set, or one of the two meridian transits is
 * wanted: SE_CALC_RISE, SE_CALC_SET, SE_CALC_MTRANSIT, SE_CALC_ITRANSIT, plus the
 * SE_BIT_... flags (see rise_trans()). rsmi = 0 will return risings.
 * @param geopos array of three doubles containing geograph. long., lat., height of observer
 * @param atpress atmospheric pressure in mbar/hPa. If atpress is given the value 0, the
 * function estimates the pressure from the geographical altitude given in geopos[2] and attemp.
 * @param attemp atmospheric temperature in deg. C
 * @param horhgt height of local horizon in deg at the point where the body rises or sets
 * @returns
 * ```
 * Object {
 *   flag: number, // 0 if a rising, setting or transit event was found;
 *                 // -1 (ERR) if an error occurred (usually an ephemeris problem);
 *                 // -2 if a rising or setting event was not found because the object is circumpolar
 *   error: string, // serr: error message
 *   data: number, // tret: rise time etc. (Jul. day UT)
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = rise_trans_true_hor(2450722.083333, constants.SE_SUN, null, constants.SEFLG_SWIEPH,
 *   constants.SE_CALC_SET, geopos, 1013.25, 15, 2); // horizon 2 deg high
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`sunset: ${result.data}`); // 2450722.2041610726 (1997-09-30 16:54 UT)
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function rise_trans_true_hor(tjd_ut: number, ipl: number, starname: string | null, epheflag: number, rsmi: number, geopos: [longitude: number, latitude: number, elevation: number], atpress: number, attemp: number, horhgt: number): RiseTrans;

/**
 * Computes the times of rising, setting and meridian transits for all planets, asteroids,
 * the moon, and the fixed stars (swe_rise_trans()).
 *
 * The function returns a rising time of an object:
 * if at t0 the object is below the horizon and a rising takes place before the next
 * culmination of the object; if at t0 the object is above the horizon and a rising takes
 * place between the next lower and upper culminations of the object.
 * And it returns a setting time of an object, if at t0 the object is above the horizon and
 * a setting takes place before the next lower culmination of the object; if at t0 the
 * object is below the horizon and a setting takes place between the next upper and lower
 * culminations.
 *
 * The astronomical sunrise is defined as the time when the upper limb of the solar disk is
 * seen appearing at the horizon; rise_trans() by default follows this definition. For Hindu
 * rising and setting times, add (or) SE_BIT_HINDU_RISING to rsmi.
 *
 * SE3 programmer's documentation: chapter 8.12, "swe_rise_trans() and swe_rise_trans_true_hor()
 * (risings, settings, meridian transits)".
 * @param tjd_ut search after this time (UT)
 * @param ipl planet number, if planet or moon
 * @param starname star name, if star; must be null or empty, if ipl is used
 * @param epheflag ephemeris flag
 * @param rsmi integer specifying that rise, set, or one of the two meridian transits is
 * wanted: SE_CALC_RISE, SE_CALC_SET, SE_CALC_MTRANSIT (upper meridian transit),
 * SE_CALC_ITRANSIT (lower meridian transit); the following bits can be added (or'ed) to
 * SE_CALC_RISE or SE_CALC_SET: SE_BIT_DISC_CENTER (rising or setting of disc center),
 * SE_BIT_DISC_BOTTOM (lower limb of disc), SE_BIT_GEOCTR_NO_ECL_LAT (use geocentric rather
 * than topocentric position of object and ignore its ecliptic latitude),
 * SE_BIT_NO_REFRACTION (refraction is not to be considered), SE_BIT_CIVIL_TWILIGHT,
 * SE_BIT_NAUTIC_TWILIGHT, SE_BIT_ASTRO_TWILIGHT, SE_BIT_FIXED_DISC_SIZE (neglect the effect
 * of distance on disc size), SE_BIT_ASTROLOGICAL_RISING, SE_BIT_HINDU_RISING.
 * rsmi = 0 will return risings.
 * @param geopos array of three doubles containing geograph. long., lat., height of observer
 * @param atpress atmospheric pressure in mbar/hPa. If atpress is given the value 0, the
 * function estimates the pressure from the geographical altitude given in geopos[2] and attemp.
 * @param attemp atmospheric temperature in deg. C
 * @returns
 * ```
 * Object {
 *   flag: number, // 0 if a rising, setting or transit event was found;
 *                 // -1 (ERR) if an error occurred (usually an ephemeris problem);
 *                 // -2 if a rising or setting event was not found because the object is circumpolar
 *   error: string, // serr: error message
 *   data: number, // tret: rise time etc. (Jul. day UT)
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = rise_trans(2450722.083333, constants.SE_SUN, null, constants.SEFLG_SWIEPH,
 *   constants.SE_CALC_SET, geopos, 1013.25, 15);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`sunset: ${result.data}`); // 2450722.2134475214 (1997-09-30 17:07 UT)
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function rise_trans(tjd_ut: number, ipl: number, starname: string | null, epheflag: number, rsmi: number, geopos: [longitude: number, latitude: number, elevation: number], atpress: number, attemp: number): RiseTrans;

/**
 * Sets a fixed Delta T value that will be returned by swe_deltat() or swe_deltat_ex()
 * (swe_set_delta_t_userdef()).
 *
 * The same Delta T value will then be used by swe_calc_ut(), eclipse functions, heliacal
 * functions, and all functions that require UT as input time. In order to return to
 * automatic Delta T, call this function with the value SE_DELTAT_AUTOMATIC.
 *
 * SE3 programmer's documentation: chapter 10.4, "swe_set_delta_t_userdef()".
 * @param t_acc Delta T value in days, or SE_DELTAT_AUTOMATIC
 * @example
 * ```
 * set_ephe_path(null);
 * set_delta_t_userdef(63 / 86400); // Delta T = 63 seconds
 * console.log(deltat_ex(2450722.083333, constants.SEFLG_SWIEPH).data * 86400); // 63
 * set_delta_t_userdef(constants.SE_DELTAT_AUTOMATIC); // back to automatic Delta T
 * console.log(deltat_ex(2450722.083333, constants.SEFLG_SWIEPH).data * 86400); // 62.80490766534815
 * ```
 * @group Time and Delta T
 */
export function set_delta_t_userdef(t_acc: number): void;

/**
 * Sets the directory path of the ephemeris files (swe_set_ephe_path()).
 *
 * This is the first function that should be called before any other function of the
 * Swiss Ephemeris. Even if you don't want to set an ephemeris path and use the built-in
 * ephemeris, it is nevertheless recommended to call set_ephe_path(null), because this
 * function makes important initializations. If you don't do that, the Swiss Ephemeris
 * may work, but the results may be not 100% consistent.
 *
 * The argument can be a single directory name or a list of directories, which are then
 * searched in sequence (separated by ; on Windows or : on Linux). The argument of this
 * call is ignored if the environment variable SE_EPHE_PATH exists and is not empty.
 * If the path is longer than 256 bytes, swe_set_ephe_path() sets the path \SWEPH\EPHE
 * instead. If no environment variable exists and swe_set_ephe_path() is never called,
 * the built-in ephemeris path is used: "\sweph\ephe" on Windows, "/home/ephe" on Linux.
 *
 * Asteroid ephemerides are looked for in the subdirectories ast0, ast1, ast2 .. of the
 * ephemeris directory and, if not found there, in the ephemeris directory itself.
 * SE3 has sepl_12.se3 and sepl_18.se3 as its built-in default ephemerides; for the time
 * range 1200 CE to 2400 CE you need not install any ephemeris files.
 *
 * SE3 programmer's documentation: chapter 2.2, "swe_set_ephe_path()".
 * @param path directory name or list of directories, or null
 * @example
 * ```
 * set_ephe_path(null); // built-in default path; or e.g. set_ephe_path("/sweph/ephe")
 * const result = calc_ut(2450722.083333, constants.SE_SUN, constants.SEFLG_SWIEPH); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Sun: ${result.data[0]}`); // 187.4420562695678
 * ```
 * @group Chart
 */
export function set_ephe_path(path: string | null): void;

/**
 * Switches the interpolation of nutation on or off (swe_set_interpolate_nut() in swephlib.c).
 *
 * With interpolation, nutation is computed from three data points in 1-day steps;
 * the maximum error is about 3 mas (milliarcseconds). Nutation and positions computed
 * with the other setting are not reused. Default: off. Not described in the SE3
 * programmer's documentation.
 *
 * Source: swe_set_interpolate_nut() and swi_nutation() in swephlib.c, prototype in swephexp.h.
 * @param do_interpolate true = interpolate nutation, false = compute it for each date
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const exact = calc_ut(tjd_ut + 0.5, constants.SE_ECL_NUT, 0).data[2]; // nutation in longitude
 * set_interpolate_nut(true);
 * calc_ut(tjd_ut, constants.SE_ECL_NUT, 0);
 * const interp = calc_ut(tjd_ut + 0.5, constants.SE_ECL_NUT, 0).data[2];
 * set_interpolate_nut(false);
 * console.log((interp - exact) * 3600000); // 0.7342144234207503 (mas)
 * ```
 * @group Ephemeris files and settings
 */
export function set_interpolate_nut(do_interpolate: boolean): void;

/**
 * Sets the name of the JPL ephemeris file (swe_set_jpl_file()).
 *
 * If you work with the JPL ephemeris, SE uses the default file name which is defined
 * in swephexp.h as SE_FNAME_DFT. In version 3 of the Swiss Ephemeris, it has the value
 * "de441.eph". If a different JPL ephemeris file is required, call the function
 * swe_set_jpl_file() to make the file name known to the software.
 *
 * This file must reside in the ephemeris path you are using for all your ephemeris
 * files. If the file name is longer than 256 byte, swe_set_jpl_file() cuts the file
 * name to a length of 256 bytes. The error will become visible after the first call of
 * swe_calc(), when it will return error code -1, zero positions, and an error message.
 *
 * SE3 programmer's documentation: chapter 2.4, "swe_set_jpl_file()".
 * @param fname name of the JPL ephemeris file, e.g. "de431.eph"
 * @example
 * ```
 * set_ephe_path(null);
 * set_jpl_file("de441.eph"); // or constants.SE_FNAME_DE431 etc.
 * const result = calc(2451545.0, constants.SE_MARS, constants.SEFLG_JPLEPH);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`Mars: ${result.data[0]}`); // 327.9627294792487
 * ```
 * @group Ephemeris files and settings
 */
export function set_jpl_file(fname: string): void;

/**
 * Specifies the mode for sidereal computations (swe_set_sid_mode()).
 *
 * swe_calc_ut() or swe_fixstar_ut() has then to be called using the bit SEFLG_SIDEREAL.
 * If swe_set_sid_mode() is not called, the default ayanamsha according to Fagan/Bradley
 * is used. If a predefined mode is wanted, the variable sid_mode has to be set, while t0
 * and ayan_t0 are not considered, i.e. they can be 0. The predefined sidereal modes
 * include: SE_SIDM_FAGAN_BRADLEY (0), SE_SIDM_LAHIRI (1), SE_SIDM_DELUCE (2),
 * SE_SIDM_RAMAN (3), SE_SIDM_KRISHNAMURTI (5), SE_SIDM_YUKTESHWAR (7),
 * SE_SIDM_GALCENT_0SAG (17), SE_SIDM_J2000 (18), SE_SIDM_TRUE_CITRA (27),
 * SE_SIDM_TRUE_REVATI (28), SE_SIDM_TRUE_PUSHYA (29), SE_SIDM_LAHIRI_ICRC (46)
 * (complete list of 47 modes, 0 - 46: chapter 12.1).
 *
 * To define your own ayanamsha, use SE_SIDM_USER (= 255) and set the reference date (t0)
 * and the initial value of the ayanamsha (ayan_t0), where
 * ayan_t0 = tropical_position_t0 - sidereal_position_t0.
 * t0 is usually considered to be TT (ET). However, t0 can be provided as UT if
 * SE_SIDM_USER is combined with SE_SIDBIT_USER_UT (1024).
 * Further bits can be added ('ored') to sid_mode: SE_SIDBIT_ECL_T0 (256) for projection
 * onto the ecliptic of t0 (mandatory for SE_SIDM_J2000, SE_SIDM_J1900, SE_SIDM_B1950);
 * SE_SIDBIT_ECL_DATE (2048) for projection onto the ecliptic of date;
 * SE_SIDBIT_SSY_PLANE (512) for projection onto the solar system rotation plane.
 * The parameters set by swe_set_sid_mode() survive calls of the function swe_close().
 *
 * SE3 programmer's documentation: chapter 12.1, "swe_set_sid_mode()".
 * @param sid_mode sidereal mode (SE_SIDM_...), optionally plus SE_SIDBIT_... bits
 * @param t0 reference date (Julian day) for SE_SIDM_USER, otherwise 0
 * @param ayan_t0 initial value of the ayanamsha at t0 for SE_SIDM_USER, otherwise 0
 * @example
 * ```
 * set_ephe_path(null);
 * set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const result = calc_ut(2450722.083333, constants.SE_MOON, constants.SEFLG_SWIEPH | constants.SEFLG_SIDEREAL);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`sidereal longitude: ${result.data[0]}`); // 151.48600228504037
 * // user-defined ayanamsha: 25 degrees at J2000
 * set_sid_mode(constants.SE_SIDM_USER, 2451545.0, 25);
 * ```
 * @group Sidereal zodiac
 */
export function set_sid_mode(sid_mode: number, t0: number, ayan_t0: number): void;

/**
 * Sets the astronomical models (Delta T, precession, nutation, frame bias, sidereal time)
 * of an SE version or by model numbers (swe_set_astro_models() in swephlib.c).
 *
 * Function for inhouse testing of old SE versions; it allows to test old models of
 * precession, nutation, etc. (swephexp.h, swephlib.c). Not described in the SE3
 * programmer's documentation.
 * The models of versions before 2.00 come with a tidal acceleration; a later call for
 * another version sets it back to automatic. Obliquity, nutation and positions computed
 * with the previous models are not reused.
 *
 * Source: swe_set_astro_models() in swephlib.c, prototype in swephexp.h; model numbers:
 * SE_MODEL_... and SEMOD_... in swephexp.h.
 * @param samod "" = models of the current version; "SE" + version, e.g. "SE2.06"; or a
 * comma separated list of model numbers in the order D,P,P,N,B,J,J,S (Delta T, long-term
 * precession, short-term precession, nutation, frame bias, JPL Horizons mode,
 * JPL Horizons approximation mode, sidereal time; 0 = default), e.g. "5,9,9,4,3,0,0,4"
 * @param iflag ephemeris flags; used only for "SE2.00" (tidal acceleration with DE431)
 * @example
 * ```
 * set_ephe_path(null);
 * console.log(deltat(1000000.5) * 86400); // 45479.86073062179 s (-1975 Nov 8)
 * set_astro_models("SE2.06", 0);
 * console.log(deltat(1000000.5) * 86400); // 46531.305248160475 s
 * set_astro_models("", 0); // back to the models of the current version
 * ```
 * @group Ephemeris files and settings
 */
export function set_astro_models(samod: string, iflag: number): void;

/**
 * Sets the tidal acceleration to be used in swe_deltat() (swe_set_tid_acc()).
 *
 * Since Swiss Ephemeris version 2.00, this function is usually not needed, because the
 * value is automatically set according to the ephemeris files selected or available.
 * However, under certain circumstances, users may want to control the tidal acceleration
 * themselves. The values that acceleration can have are listed in swephexp.h
 * (e.g. SE_TIDAL_200, etc.). Once the function swe_set_tid_acc() has been used, the
 * automatic setting of tidal acceleration is blocked. In order to unblock it again, call
 * swe_set_tid_acc(SE_TIDAL_AUTOMATIC).
 *
 * SE3 programmer's documentation: chapter 10.3, "swe_set_tid_acc(), swe_get_tid_acc()".
 * @param t_acc tidal acceleration, e.g. SE_TIDAL_DE431 (-25.80), or SE_TIDAL_AUTOMATIC
 * @example
 * ```
 * set_tid_acc(constants.SE_TIDAL_DE431);
 * console.log(get_tid_acc()); // -25.8
 * set_tid_acc(constants.SE_TIDAL_AUTOMATIC); // back to automatic setting
 * console.log(get_tid_acc()); // -25.936
 * ```
 * @group Time and Delta T
 */
export function set_tid_acc(t_acc: number): void;

/**
 * Sets the atmospheric lapse rate used for refraction (swe_set_lapse_rate() in swecl.c).
 *
 * The lapse rate (dattemp/dgeoalt) = [deg K/m] is used by swe_azalt() for the refraction
 * (swe_refrac_extended()) and by the rising and setting calculations for the dip of the
 * horizon. Default: SE_LAPSE_RATE = 0.0065 deg K/m (sweph.h). Not described in the SE3
 * programmer's documentation; for lapse_rate see chapter 8.16, "swe_refrac(), swe_refrac_extended(), refraction".
 *
 * Source: swe_set_lapse_rate() and const_lapse_rate in swecl.c, prototype in swephexp.h.
 * @param lapse_rate (dattemp/dgeoalt) = [deg K/m]
 * @example
 * ```
 * set_lapse_rate(0.0065); // the default value SE_LAPSE_RATE
 * ```
 * @group Rarely needed: rising, setting, horizon
 */
export function set_lapse_rate(lapse_rate: number): void;

/**
 * Sets the geographic position for topocentric planet positions (swe_set_topo()).
 *
 * This function must be called before topocentric planet positions for a certain birth
 * place can be computed. Longitude and latitude refer to the WGS84 ellipsoid, as GPS
 * coordinates do. Neglecting the altitude can result in an error of about 2 arc seconds
 * with the Moon at an altitude 3000 m. After calling swe_set_topo(), add SEFLG_TOPOCTR to
 * iflag and call swe_calc() in the same way as with an ordinary computation.
 * The parameters set by swe_set_topo() survive swe_close().
 * The following functions call swe_set_topo() themselves with the place given to them and
 * do not restore the previous one: sol_eclipse_when_loc(), sol_eclipse_how(),
 * lun_occult_when_loc(), lun_eclipse_when_loc(), lun_eclipse_how(), rise_trans() and
 * rise_trans_true_hor() (except with SE_BIT_GEOCTR_NO_ECL_LAT), gauquelin_sector() with
 * methods 2 - 5, heliacal_ut(), heliacal_pheno_ut() and vis_limit_mag().
 * sol_eclipse_where(), lun_occult_where() and sol_eclipse_when_glob() set the place where
 * the eclipse or occultation is greatest. If it is not your place, call swe_set_topo() again.
 *
 * SE3 programmer's documentation: chapter 11, "The function swe_set_topo() for topocentric planet positions".
 * @param geolon geographic longitude in degrees, eastern longitude is positive, western longitude is negative
 * @param geolat geographic latitude in degrees, northern latitude is positive, southern latitude is negative
 * @param altitude height above sea in meters
 * @example
 * ```
 * set_ephe_path(null);
 * set_topo(8.5833, 47.3333, 500); // Zollikon
 * const result = calc_ut(2450722.083333, constants.SE_MOON, constants.SEFLG_SWIEPH | constants.SEFLG_TOPOCTR);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`topocentric longitude: ${result.data[0]}`); // 175.1220547736358
 * ```
 * @group Topocentric and planetocentric positions
 */
export function set_topo(geolon: number, geolat: number, altitude: number): void;

/**
 * Computes sidereal time at the Greenwich Meridian, in hours (swe_sidtime()).
 *
 * The sidereal time is computed inside the houses() function and returned via the
 * variable armc. It is measured in degrees. To get sidereal time in hours, divide armc
 * by 15. If sidereal time is required separately from house calculation, two functions
 * are available. sidtime0() requires obliquity and nutation to be given in the function
 * call; sidtime() computes them internally. Both return sidereal time at the Greenwich
 * Meridian, measured in hours.
 *
 * SE3 programmer's documentation: chapter 17, "Sidereal time with swe_sidtime() and swe_sidtime0()".
 * @param tjd_ut Julian day number, UT
 * @returns
 * ```
 * number // sidereal time at the Greenwich Meridian, in hours
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const st = sidtime(2450722.083333); // 1997-09-30 14:00 UT
 * console.log(st); // 14.623590149280508
 * ```
 * @group Time and Delta T
 */
export function sidtime(tjd_ut: number): number;

/**
 * Computes sidereal time at the Greenwich Meridian, in hours, with given obliquity and
 * nutation (swe_sidtime0()).
 *
 * If sidereal time is required separately from house calculation, two functions are
 * available. The second version, swe_sidtime0(), requires obliquity and nutation to be
 * given in the function call; the first function, swe_sidtime(), computes them
 * internally. Both return sidereal time at the Greenwich Meridian, measured in hours.
 *
 * SE3 programmer's documentation: chapter 17, "Sidereal time with swe_sidtime() and swe_sidtime0()".
 * @param tjd_ut Julian day number, UT
 * @param eps obliquity of ecliptic, in degrees
 * @param nut nutation in longitude, in degrees
 * @returns
 * ```
 * number // sidereal time at the Greenwich Meridian, in hours
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const x = calc_ut(tjd_ut, constants.SE_ECL_NUT, 0).data; // x[0] true obliquity, x[2] nutation in longitude
 * console.log(sidtime0(tjd_ut, x[0], x[2])); // 14.623590149280508, as sidtime(tjd_ut)
 * ```
 * @group Time and Delta T
 */
export function sidtime0(tjd_ut: number, eps: number, nut: number): number;

/**
 * Computes the attributes of a solar eclipse for a given tjd, geographic longitude,
 * latitude and height (swe_sol_eclipse_how()).
 *
 * SE3 programmer's documentation: chapter 8.4, "swe_sol_eclipse_how ()".
 * @param tjd_ut time, Jul. day UT
 * @param ifl ephemeris flag
 * @param geopos geogr. longitude, latitude, height above sea (m).
 * Eastern longitude is positive, western longitude is negative,
 * northern latitude is positive, southern latitude is negative.
 * The height must be between -500 and 25000 m, else ERR (swecl.c).
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // SE_ECL_TOTAL or SE_ECL_ANNULAR or SE_ECL_PARTIAL, plus SE_ECL_CENTRAL or
 *                 // SE_ECL_NONCENTRAL and SE_ECL_VISIBLE;
 *                 // 0, if no eclipse is visible at geogr. position
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // attr[0] .. [10]
 *     solar_diameter, // attr[0]: fraction of solar diameter covered by moon;
 *                     // with total/annular eclipses, it results in magnitude acc. to IMCCE
 *     lunar_diameter, // attr[1]: ratio of lunar diameter to solar one (lunar radius of the umbra, see 8.2)
 *     solar_disc, // attr[2]: fraction of solar disc covered by moon (obscuration);
 *                 // with total eclipses the ratio of the disc areas (more than 1)
 *     core_shadow, // attr[3]: diameter of core shadow in km
 *     sun_azimuth, // attr[4]: azimuth of sun at tjd
 *     true_altitude, // attr[5]: true altitude of sun above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of sun above horizon at tjd
 *     elongation, // attr[7]: elongation of moon in degrees
 *     mag, // attr[8]: magnitude acc. to NASA, as in its catalogs (see 8.2): = attr[1] for annular
 *          // and total eclipses, if central; else the fraction of solar diameter covered (about attr[0])
 *     saros, // attr[9]: saros series number (if available; otherwise -99999999)
 *     saros_member, // attr[10]: saros series member number (if available; otherwise -99999999)
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [2.7473, -11.2543, 0]; // near the eclipse maximum of 2001-06-21
 * const result = sol_eclipse_how(2452082.0025708624, constants.SEFLG_SWIEPH, geopos);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 133 = SE_ECL_TOTAL | SE_ECL_CENTRAL | SE_ECL_VISIBLE
 * console.log(`magnitude: ${result.data[8]}`); // 1.0495677994324946
 * console.log(`saros: ${result.data[9]} / ${result.data[10]}`); // 127 / 57
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function sol_eclipse_how(tjd_ut: number, ifl: number, geopos: [longitude: number, latitude: number, elevation: number]): SolEclipseHow;

/**
 * Finds the next solar eclipse globally (swe_sol_eclipse_when_glob()).
 *
 * This function requires the time parameter tjd_start in Universal Time and also yields
 * the return values (tret[]) in UT. For conversions between TT and UT, use the function
 * deltat(). UT has been chosen for the time parameters of all eclipse functions.
 *
 * ifltype specifies the eclipse type wanted. It can be a combination of the bits
 * SE_ECL_CENTRAL, SE_ECL_NONCENTRAL, SE_ECL_TOTAL, SE_ECL_ANNULAR, SE_ECL_PARTIAL,
 * SE_ECL_ANNULAR_TOTAL. Recommended values:
 * 0 (any eclipse, no matter which type);
 * SE_ECL_TOTAL | SE_ECL_CENTRAL | SE_ECL_NONCENTRAL (total eclipse; note: non-central
 * total eclipses are very rare);
 * SE_ECL_ANNULAR | SE_ECL_CENTRAL | SE_ECL_NONCENTRAL (annular eclipse);
 * SE_ECL_ANNULAR_TOTAL | SE_ECL_CENTRAL | SE_ECL_NONCENTRAL (annular-total (hybrid) eclipse);
 * SE_ECL_PARTIAL (partial eclipse).
 *
 * SE3 programmer's documentation: chapter 8.3, "swe_sol_eclipse_when_glob()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ifl ephemeris flag
 * @param ifltype eclipse type wanted: SE_ECL_TOTAL etc. or 0, if any eclipse type
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // otherwise SE_ECL_TOTAL or SE_ECL_ANNULAR or SE_ECL_PARTIAL or
 *                 // SE_ECL_ANNULAR_TOTAL, plus SE_ECL_CENTRAL or SE_ECL_NONCENTRAL
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [9]
 *     eclipse_max, // tret[0]: time of maximum eclipse
 *     local_noon, // tret[1]: time, when eclipse takes place at local apparent noon
 *     eclipse_start, // tret[2]: time of eclipse begin
 *     eclipse_end, // tret[3]: time of eclipse end
 *     total_start, // tret[4]: time of totality begin
 *     total_end, // tret[5]: time of totality end
 *     center_start, // tret[6]: time of center line begin
 *     center_end, // tret[7]: time of center line end
 *     annular_total, // tret[8]: time when annular-total eclipse becomes total, not implemented so far
 *     total_annular, // tret[9]: time when annular-total eclipse becomes annular again,
 *                    // not implemented so far
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const ifltype = constants.SE_ECL_TOTAL | constants.SE_ECL_CENTRAL | constants.SE_ECL_NONCENTRAL;
 * const result = sol_eclipse_when_glob(2451545.0, constants.SEFLG_SWIEPH, ifltype, false); // from J2000
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 5 = SE_ECL_TOTAL | SE_ECL_CENTRAL
 * console.log(`maximum: ${result.data[0]}`); // 2452082.0025708624 (2001-06-21 12:04 UT)
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function sol_eclipse_when_glob(tjd_start: number, ifl: number, ifltype: number, backward: boolean): EclipseWhenGlob;

/**
 * Finds the next solar eclipse for a given geographic position (swe_sol_eclipse_when_loc()).
 *
 * All eclipse functions use Universal Time (UT) for their time parameters and return values.
 * Note the uncertainty of Delta T for the remote past and for the future.
 *
 * SE3 programmer's documentation: chapter 8.2, "swe_sol_eclipse_when_loc()".
 * @param tjd_start start date for search, Jul. day UT
 * @param ifl ephemeris flag
 * @param geopos 3 doubles for geographic lon, lat, height (m above sea).
 * Eastern longitude is positive, western longitude is negative,
 * northern latitude is positive, southern latitude is negative.
 * The height must be between -500 and 25000 m, else ERR (swecl.c).
 * @param backward true, if backward search
 * @returns
 * ```
 * Object {
 *   flag: number, // retflag: -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // else SE_ECL_TOTAL or SE_ECL_ANNULAR or SE_ECL_PARTIAL, plus
 *                 // SE_ECL_NONCENTRAL, SE_ECL_VISIBLE, SE_ECL_MAX_VISIBLE,
 *                 // SE_ECL_1ST_VISIBLE, SE_ECL_2ND_VISIBLE, SE_ECL_3RD_VISIBLE, SE_ECL_4TH_VISIBLE
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // tret[0] .. [6]
 *     max_eclipse, // tret[0]: time of maximum eclipse
 *     first_contact, // tret[1]: time of first contact
 *     second_contact, // tret[2]: time of second contact
 *     third_contact, // tret[3]: time of third contact
 *     fourth_contact, // tret[4]: time of forth contact
 *     sunrise, // tret[5]: time of sunrise between first and forth contact
 *     sunset, // tret[6]: time of sunset between first and forth contact
 *   ],
 *   attributes: Array<number> [ // attr[0] .. [10]
 *     solar_diameter, // attr[0]: fraction of solar diameter covered by moon;
 *                     // with total/annular eclipses, it results in magnitude acc. to IMCCE
 *     lunar_diameter, // attr[1]: ratio of lunar diameter to solar one (lunar radius of the umbra)
 *     solar_disc, // attr[2]: fraction of solar disc covered by moon (obscuration);
 *                 // with total eclipses the ratio of the disc areas (more than 1)
 *     core_shadow, // attr[3]: diameter of core shadow in km
 *     sun_azimuth, // attr[4]: azimuth of sun at tjd
 *     true_altitude, // attr[5]: true altitude of sun above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of sun above horizon at tjd
 *     elongation, // attr[7]: elongation of moon in degrees
 *     mag, // attr[8]: magnitude acc. to NASA, as in its catalogs: = attr[1] for annular and
 *          // total eclipses, if central; else the fraction of solar diameter covered (about attr[0])
 *     saros, // attr[9]: saros series number (if available; otherwise -99999999)
 *     saros_member, // attr[10]: saros series member number (if available; otherwise -99999999)
 *   ]
 * }
 * ```
 * All times are Julian day numbers in UT. A time is 0 if the event does not take place
 * (e.g. 2nd and 3rd contact with a partial eclipse).
 * As in NASA's eclipse catalogs, the umbral quantities (type, attr[1], attr[3], 2nd and 3rd
 * contacts) use 0.99916 times the lunar radius, the penumbral ones (attr[0], attr[2],
 * 1st and 4th contacts) the full radius (chapter 8.2, "Lunar radius").
 * @example
 * ```
 * set_ephe_path(null);
 * const geopos = [8.5833, 47.3333, 0]; // Zollikon
 * const result = sol_eclipse_when_loc(2450722.083333, constants.SEFLG_SWIEPH, geopos, false);
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`retflag: ${result.flag}`); // 5008 = PARTIAL|VISIBLE|MAX_VISIBLE|1ST_VISIBLE|4TH_VISIBLE
 * console.log(`maximum: ${result.data[0]}`); // 2451401.9397756564 (1999-08-11 10:33 UT)
 * console.log(`magnitude: ${result.attributes[8]}`); // 0.971597956059204
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function sol_eclipse_when_loc(tjd_start: number, ifl: number, geopos: [longitude: number, latitude: number, elevation: number], backward: boolean): SolEclipseWhenLoc;

/**
 * Finds the geographic position where, for a given time, a central solar eclipse is central
 * or a non-central eclipse is maximal (swe_sol_eclipse_where()).
 *
 * If you want to draw the eclipse path of a total or annular eclipse on a map, first compute
 * the start and end time of the total or annular phase with sol_eclipse_when_glob(), then
 * call sol_eclipse_how() for several time intervals to get geographic positions on the
 * central path. The northern and southern limits of the umbra and penumbra are not
 * implemented yet.
 *
 * SE3 programmer's documentation: chapter 8.5, "swe_sol_eclipse_where ()".
 * @param tjd_ut time, Jul. day UT
 * @param ifl ephemeris flag
 * @returns
 * ```
 * Object {
 *   flag: number, // -1 (ERR) on error (e.g. if swe_calc() for sun or moon fails);
 *                 // 0 if there is no solar eclipse at tjd;
 *                 // SE_ECL_TOTAL, SE_ECL_ANNULAR, SE_ECL_TOTAL | SE_ECL_CENTRAL,
 *                 // SE_ECL_TOTAL | SE_ECL_NONCENTRAL, SE_ECL_ANNULAR | SE_ECL_CENTRAL,
 *                 // SE_ECL_ANNULAR | SE_ECL_NONCENTRAL, SE_ECL_PARTIAL
 *   error: string, // serr: error message (with ERR)
 *   data: Array<number> [ // geopos[0] .. [9]; eastern longitudes and northern latitudes are positive
 *     central_long, // geopos[0]: geographic longitude of central line
 *     central_lat, // geopos[1]: geographic latitude of central line
 *     north_umbra_long, // geopos[2]: geographic longitude of northern limit of umbra (not implemented so far)
 *     north_umbra_lat, // geopos[3]: geographic latitude of northern limit of umbra (not implemented so far)
 *     south_umbra_long, // geopos[4]: geographic longitude of southern limit of umbra (not implemented so far)
 *     south_umbra_lat, // geopos[5]: geographic latitude of southern limit of umbra (not implemented so far)
 *     north_penumbra_long, // geopos[6]: geographic longitude of northern limit of penumbra (not implemented so far)
 *     north_penumbra_lat, // geopos[7]: geographic latitude of northern limit of penumbra (not implemented so far)
 *     south_penumbra_long, // geopos[8]: geographic longitude of southern limit of penumbra (not implemented so far)
 *     south_penumbra_lat, // geopos[9]: geographic latitude of southern limit of penumbra (not implemented so far)
 *   ],
 *   attributes: Array<number> [ // attr[0] .. [10]
 *     solar_diameter, // attr[0]: fraction of solar diameter covered by the moon
 *     lunar_diameter, // attr[1]: ratio of lunar diameter to solar one (lunar radius of the umbra, see 8.2)
 *     solar_disc, // attr[2]: fraction of solar disc covered by moon (obscuration);
 *                 // with total eclipses the ratio of the disc areas (more than 1)
 *     core_shadow, // attr[3]: diameter of core shadow in km
 *     sun_azimuth, // attr[4]: azimuth of sun at tjd
 *     true_altitude, // attr[5]: true altitude of sun above horizon at tjd
 *     apparent_altitude, // attr[6]: apparent altitude of sun above horizon at tjd
 *     angular_distance, // attr[7]: angular distance of moon from sun in degrees
 *     mag, // attr[8]: magnitude acc. to NASA, as in its catalogs (see 8.2)
 *     saros, // attr[9]: saros series number (if available; otherwise -99999999)
 *     saros_member, // attr[10]: saros series member number (if available; otherwise -99999999)
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const ifltype = constants.SE_ECL_TOTAL | constants.SE_ECL_CENTRAL | constants.SE_ECL_NONCENTRAL;
 * const glob = sol_eclipse_when_glob(2451545.0, constants.SEFLG_SWIEPH, ifltype, false);
 * if (glob.flag === constants.ERR) { throw new Error(glob.error); }
 * const result = sol_eclipse_where(glob.data[0], constants.SEFLG_SWIEPH); // 2001-06-21 12:04 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`longitude: ${result.data[0]}`); // 2.747274366053452
 * console.log(`latitude: ${result.data[1]}`); // -11.254339854681358
 * console.log(`magnitude: ${result.attributes[8]}`); // 1.0495677925851186
 * ```
 * @group Rarely needed: eclipses and occultations
 */
export function sol_eclipse_where(tjd_ut: number, ifl: number): SolEclipseWhere;

/**
 * Finds the crossing of the Sun over a given ecliptic position, from UT (swe_solcross_ut()).
 *
 * Returns the time of next crossing, in Universal Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The precision is 1 milliarcsecond, i.e. at the returned time the Sun is closer than
 * 0.001 arcsec to x2cross.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param x2cross ecliptic position (longitude) to be crossed
 * @param tjd_ut start time, Julian day, Universal Time
 * @param iflag flag bits; these can be useful: SEFLG_TRUEPOS, SEFLG_NONUT,
 * SEFLG_EQUATORIAL (x2cross is a right ascension value, a point on the equator, and not
 * on the ecliptic); the C source also mentions SEFLG_HELCTR (heliocentric, Earth)
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Universal Time; < tjd_ut on error
 *   error: string, // serr: error details
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_ut = 2450722.083333; // 1997-09-30 14:00 UT
 * const result = solcross_ut(0, tjd_ut, constants.SEFLG_SWIEPH); // next vernal equinox
 * if (result.date < tjd_ut) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2450893.3295325497
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function solcross_ut(x2cross: number, tjd_ut: number, iflag: number): Cross;

/**
 * Finds the crossing of the Sun over a given ecliptic position, from TT (swe_solcross()).
 *
 * Returns the time of next crossing, in Ephemeris Time. In case of error, a value of
 * jx < tjd is returned. Because the crossing search is always forward in time,
 * returning an earlier time is an indication of error. In addition, string serr will
 * contain error details.
 *
 * The precision is 1 milliarcsecond, i.e. at the returned time the Sun is closer than
 * 0.001 arcsec to x2cross.
 *
 * SE3 programmer's documentation: chapter 4, "Functions to find crossings of planets over positions".
 * @param x2cross ecliptic position (longitude) to be crossed
 * @param tjd_et start time, Julian day, Ephemeris Time
 * @param iflag flag bits; these can be useful: SEFLG_TRUEPOS, SEFLG_NONUT,
 * SEFLG_EQUATORIAL (x2cross is a right ascension value, a point on the equator, and not
 * on the ecliptic); the C source also mentions SEFLG_HELCTR (heliocentric, Earth)
 * @returns
 * ```
 * Object {
 *   date: number, // jx: time of next crossing, in Ephemeris Time; < tjd_et on error
 *   error: string, // serr: error details
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const tjd_et = 2451545.0;
 * const result = solcross(0, tjd_et, constants.SEFLG_SWIEPH); // next vernal equinox
 * if (result.date < tjd_et) { throw new Error(result.error); }
 * console.log(`Date: ${result.date}`); // 2451623.8168811854
 * ```
 * @group Crossings of the Sun and the Moon
 */
export function solcross(x2cross: number, tjd_et: number, iflag: number): Cross;

/**
 * Splits degrees to sign/nakshatra, degrees, minutes, seconds of arc (swe_split_deg()).
 *
 * This function takes a decimal degree number as input and provides sign or nakshatra,
 * degree, minutes, seconds and fraction of second. It can also round to seconds,
 * minutes, degrees. By default there is no rounding. If rounding is required, the
 * following bits can be set in roundflag:
 * SE_SPLIT_DEG_ROUND_SEC (1), SE_SPLIT_DEG_ROUND_MIN (2), SE_SPLIT_DEG_ROUND_DEG (4);
 * SE_SPLIT_DEG_ZODIACAL (8): split into zodiac signs;
 * SE_SPLIT_DEG_NAKSHATRA (1024): split into nakshatras;
 * SE_SPLIT_DEG_KEEP_SIGN (16): don't round to next zodiac sign/nakshatra, e.g. 29.9999998
 * will be rounded to 29 deg 59'59" (or 29 deg 59' or 29 deg);
 * SE_SPLIT_DEG_KEEP_DEG (32): don't round to next degree, e.g. 10.9999999 will be rounded
 * to 10 deg 59'59" (or 10 deg 59' or 10 deg).
 *
 * SE3 programmer's documentation: chapter 18.6.6, "swe_split_deg(): split degrees to
 * sign/nakshatra, degrees, minutes, seconds of arc".
 * @param ddeg decimal degrees, ecliptic longitude
 * @param roundflag bit flags, see above; 0 = no rounding
 * @returns
 * ```
 * Object {
 *   degree: number, // ideg: degrees
 *   minute: number, // imin: minutes
 *   second: number, // isec: seconds
 *   fraction: number, // dsecfr: fraction of seconds (0 with rounding)
 *   sign: number // isgn: zodiac sign number (0 = Aries) or nakshatra number (0 .. 26);
 *                // or +/- sign (1 or -1)
 * }
 * ```
 * @example
 * ```
 * const flags = constants.SE_SPLIT_DEG_ZODIACAL | constants.SE_SPLIT_DEG_ROUND_SEC;
 * const result = split_deg(175.3105252818041, flags); // Moon 1997-09-30 14:00 UT
 * console.log(`${result.degree} ${result.minute}'${result.second}" sign ${result.sign}`); // 25 18'38" sign 5
 * ```
 * @group Chart
 */
export function split_deg(ddeg: number, roundflag: number): SplitDeg;

/**
 * Computes the equation of time, the difference between local apparent and local mean
 * time in days, E = LAT - LMT (swe_time_equ()).
 *
 * The difference between Local Mean Time and Local Apparent Time is called the equation
 * of time. This difference can become as large as 20 minutes.
 *
 * SE3 programmer's documentation: chapter 9.4, "Mean solar time versus True solar time: swe_time_equ(), swe_lmt_to_lat(), swe_lat_to_lmt()".
 * @param tjd_ut Julian day number, UT
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message or warning
 *   data: number, // e: equation of time E = LAT - LMT, in days
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const result = time_equ(2450722.083333); // 1997-09-30 14:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`E in minutes: ${result.data * 1440}`); // 10.079444482388226
 * ```
 * @group Time and Delta T
 */
export function time_equ(tjd_ut: number): TimeEqu;

/**
 * Transforms local civil time to UTC or UTC to local civil time (swe_utc_time_zone()).
 *
 * For time zones east of Greenwich, d_timezone is positive.
 * For time zones west of Greenwich, d_timezone is negative.
 * For conversion from local civil time to UTC, use +d_timezone.
 * For conversion from UTC to local civil time, use -d_timezone.
 * Note that the Swiss Ephemeris does not have any information about time zones. You have
 * to find out the time zone offset you need from other sources, e.g. from the tz database.
 * In case of leap seconds, the input or output time may be 60.9999 seconds.
 *
 * SE3 programmer's documentation: chapter 9.2, "UTC and Julian day: swe_utc_time_zone(), swe_utc_to_jd(), swe_jdet_to_utc(), swe_jdut1_to_utc()".
 * @param iyear year
 * @param imonth month
 * @param iday day
 * @param ihour hour
 * @param imin minute
 * @param dsec second (decimal)
 * @param d_timezone timezone offset of location in hours (to be found in tz database)
 * @returns
 * ```
 * Object { // iyear_out ... dsec_out
 *   year: number, // iyear_out
 *   month: number, // imonth_out
 *   day: number, // iday_out
 *   hour: number, // ihour_out
 *   minute: number, // imin_out
 *   second: number, // dsec_out: second (decimal)
 * }
 * ```
 * @example
 * ```
 * // 1997-09-30 16:00 local civil time in Zollikon (CEST, east, +2 h) to UTC
 * const utc = utc_time_zone(1997, 9, 30, 16, 0, 0, 2);
 * console.log(utc.hour, utc.minute); // 14 0
 * ```
 * @group Time and Delta T
 */
export function utc_time_zone(iyear: number, imonth: number, iday: number, ihour: number, imin: number, dsec: number, d_timezone: number): DateObject2;

/**
 * Converts a date and time in UTC into Julian day numbers in TT (ET) and UT (UT1)
 * (swe_utc_to_jd()).
 *
 * Astrologers usually will not use these functions. They are useful only if your input
 * data (usually birth data) have an accuracy better than 1 second and if you consider such
 * high accuracy relevant. UTC was introduced in 1961. Before 1972, swe_utc_to_jd() treats
 * its input time as UT1; from 1972 on, input time is treated as UTC. Past leap seconds are
 * hard coded in the Swiss Ephemeris. In 2026, the General Conference on Weights and
 * Measures (CGPM) decided that there won't be any more leap seconds in the future. The
 * last one was inserted on 31 December 2016.
 * If the date and time is in a time zone different from UTC, the time zone offset must be
 * subtracted first with utc_time_zone().
 *
 * SE3 programmer's documentation: chapter 9.2, "UTC and Julian day: swe_utc_time_zone(), swe_utc_to_jd(), swe_jdet_to_utc(), swe_jdut1_to_utc()".
 * @param iyear year
 * @param imonth month
 * @param iday day
 * @param ihour hour
 * @param imin minute
 * @param dsec second; NOTE: second is a decimal
 * @param gregflag Gregorian calendar: 1 (SE_GREG_CAL), Julian calendar: 0 (SE_JUL_CAL)
 * @returns
 * ```
 * Object {
 *   flag: number, // OK (0) or ERR (-1)
 *   error: string, // serr: error message (on error)
 *   data: Array<number> [ // dret: two doubles
 *     et, // dret[0] = Julian day in TT (ET)
 *     ut, // dret[1] = Julian day in UT (UT1)
 *   ]
 * }
 * ```
 * Calculate planets with the TT value (e.g. calc()), houses with the UT value (e.g. houses_ex2()).
 * @example
 * ```
 * set_ephe_path(null);
 * const result = utc_to_jd(1997, 9, 30, 14, 0, 0, constants.SE_GREG_CAL); // 1997-09-30 14:00 UTC
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`TT: ${result.data[0]}`); // 2450722.08406463
 * console.log(`UT1: ${result.data[1]}`); // 2450722.0833377214
 * ```
 * @group Chart
 */
export function utc_to_jd(iyear: number, imonth: number, iday: number, ihour: number, imin: number, dsec: number, gregflag: number): UtcToJd;


/**
 * Returns the version number of the Swiss Ephemeris (swe_version()).
 *
 * The function returns the version number of the Swiss Ephemeris that your software
 * is using.
 *
 * SE3 programmer's documentation: chapter 2.5, "swe_version()".
 * @returns
 * ```
 * string // svers: version number of the Swiss Ephemeris
 * ```
 * @example
 * ```
 * console.log(version()); // 3.02.00
 * ```
 * @group Chart
 */
export function version(): string;

/**
 * Determines the limiting visual magnitude in dark skies (swe_vis_limit_mag()).
 *
 * If the visual magnitude mag of an object is known for a given date (e. g. from a call
 * of function swe_pheno_ut()), and if mag is smaller than the value returned by
 * swe_vis_limit_mag(), then it is visible.
 *
 * SE3 programmer's documentation: chapter 8.18, "Magnitude limit for visibility: swe_vis_limit_mag()".
 * @param tjdut Julian day number (UT)
 * @param dgeo geographic position (details under heliacal_ut())
 * @param datm atmospheric conditions (details under heliacal_ut())
 * @param dobs observer description (details under heliacal_ut())
 * @param objectname name string of fixed star or planet
 * @param helflag calculation flag, bitmap (details under heliacal_ut())
 * @returns
 * ```
 * Object {
 *   flag: number, // -1 (ERR) on error; -2: object is below horizon; 0: OK, photopic vision;
 *                 // & 1: OK, scotopic vision; & 2: OK, near limit photopic/scotopic vision
 *   error: string, // serr: error string
 *   data: Array<number> [ // dret[0] .. [7]
 *     visual_mag, // dret[0] = limiting visual magnitude (if dret[0] > magnitude of object, then the object is visible)
 *     obj_altitude, // dret[1] = altitude of object
 *     obj_azimuth, // dret[2] = azimuth of object
 *     sun_altitude, // dret[3] = altitude of sun
 *     sun_azimuth, // dret[4] = azimuth of sun
 *     moon_altitude, // dret[5] = altitude of moon
 *     moon_azimuth, // dret[6] = azimuth of moon
 *     magnitude, // dret[7] = magnitude of object
 *   ]
 * }
 * ```
 * @example
 * ```
 * set_ephe_path(null);
 * const dgeo = [8.5833, 47.3333, 500]; // Zollikon
 * const datm = [1013.25, 15, 40, 0];
 * const dobs = [36, 1, 0, 0, 0, 0];
 * const result = vis_limit_mag(2450722.25, dgeo, datm, dobs, "venus", constants.SEFLG_SWIEPH); // 1997-09-30 18:00 UT
 * if (result.flag === constants.ERR) { throw new Error(result.error); }
 * console.log(`limiting magnitude: ${result.data[0]}`); // 0.12057102057780966
 * console.log(`magnitude of Venus: ${result.data[7]}`); // -4.167376175497876
 * ```
 * @group Rarely needed: phenomena, visibility, heliacal events
 */
export function vis_limit_mag(tjdut: number, dgeo: [longitude: number, latitude: number, elevation: number], datm: [pressure: number, temperature: number, humidity: number, meteorological_range: number], dobs: [age: number, sellen_ratio: number, optical_type: number, optical_magnification: number, optical_aperture: number, optical_transmission: number], objectname: string, helflag: number): VisLimitMag;

/*
┌──────────────────────────────────────────────────┬───────────┬──────────────────────────────────────────────────┐
│┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│ Contexts  │┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│
└──────────────────────────────────────────────────┴───────────┴──────────────────────────────────────────────────┘
*/

/**
 * ### Description
 * A context: one state of the library, with its own settings (ephemeris path, JPL file, observer position,
 * sidereal mode, tidal acceleration, Delta T set by the user, astronomical models, interpolation of the nutation,
 * lapse rate), its own open ephemeris files and its own saved results (Swiss Ephemeris 3.01, manual chapter 20).  
 * A context is independent of all other contexts and of the state that the module functions use: the settings of one
 * never change the results of another. Module functions and contexts can be used side by side.  
 * Use contexts when one program computes with several settings, e.g. a server that computes for several observers or
 * sidereal modes: with one context per setting, the settings need not be set again before every calculation.  
 * ### Methods
 * Every module function that uses the state of the library is also a method of the context, with the same parameters
 * and results; the method uses the settings of the context. The functions without state (julday(), revjul(),
 * degnorm(), house_name(), version() etc.) have no method; call them as module functions.  
 * C functions: `new Context()` calls swe_ctx_new(), the garbage collector swe_ctx_free(); each method calls the C
 * function with the prefix swe_ctx_ (e.g. `calc_ut()` calls swe_ctx_calc_ut(), `close()` swe_ctx_close()).  
 * ### Memory
 * The context is freed when the object is garbage collected. `close()` closes the files of the context and frees its
 * memory at once; the context stays usable, but its settings are reset, so call `set_ephe_path()` again before
 * further calculations with it.  
 * The garbage collector frees contexts only after the program returns to the event loop: create contexts once and
 * reuse them, rather than a new one for every calculation.  
 * A context must not be used by two threads at the same time; with worker_threads, create the contexts in the thread
 * that uses them.
 * @example
 * ```
 * const flags = constants.SEFLG_SWIEPH | constants.SEFLG_SIDEREAL;
 * const lahiri = new Context();
 * lahiri.set_ephe_path(null);
 * lahiri.set_sid_mode(constants.SE_SIDM_LAHIRI, 0, 0);
 * const raman = new Context();
 * raman.set_ephe_path(null);
 * raman.set_sid_mode(constants.SE_SIDM_RAMAN, 0, 0);
 * const a = lahiri.calc_ut(2451545, constants.SE_SUN, flags); // 2000-01-01 12:00 UT
 * if (a.flag === constants.ERR) { throw new Error(a.error); }
 * const b = raman.calc_ut(2451545, constants.SE_SUN, flags);
 * if (b.flag === constants.ERR) { throw new Error(b.error); }
 * console.log(`Sun Lahiri: ${a.data[0]}`); // 256.5156960343219
 * console.log(`Sun Raman: ${b.data[0]}`); // 257.96199734770414
 * ```
 * @group Contexts
 */
export class Context {
	/**
	 * A new context, with the settings that a new thread has; set the ephemeris path first with `set_ephe_path()`
	 */
	constructor();
	/** {@link close}() with the settings of this context */
	close: typeof close;
	/** {@link set_delta_t_userdef}() with the settings of this context */
	set_delta_t_userdef: typeof set_delta_t_userdef;
	/** {@link set_ephe_path}() with the settings of this context */
	set_ephe_path: typeof set_ephe_path;
	/** {@link set_interpolate_nut}() with the settings of this context */
	set_interpolate_nut: typeof set_interpolate_nut;
	/** {@link set_jpl_file}() with the settings of this context */
	set_jpl_file: typeof set_jpl_file;
	/** {@link set_lapse_rate}() with the settings of this context */
	set_lapse_rate: typeof set_lapse_rate;
	/** {@link set_sid_mode}() with the settings of this context */
	set_sid_mode: typeof set_sid_mode;
	/** {@link set_astro_models}() with the settings of this context */
	set_astro_models: typeof set_astro_models;
	/** {@link set_tid_acc}() with the settings of this context */
	set_tid_acc: typeof set_tid_acc;
	/** {@link set_topo}() with the settings of this context */
	set_topo: typeof set_topo;
	/** {@link get_denum}() with the settings of this context */
	get_denum: typeof get_denum;
	/** {@link get_tid_acc}() with the settings of this context */
	get_tid_acc: typeof get_tid_acc;
	/** {@link get_astro_models}() with the settings of this context */
	get_astro_models: typeof get_astro_models;
	/** {@link get_planet_name}() with the settings of this context */
	get_planet_name: typeof get_planet_name;
	/** {@link get_current_file_data}() with the settings of this context */
	get_current_file_data: typeof get_current_file_data;
	/** {@link get_orbital_elements}() with the settings of this context */
	get_orbital_elements: typeof get_orbital_elements;
	/** {@link get_ayanamsa}() with the settings of this context */
	get_ayanamsa: typeof get_ayanamsa;
	/** {@link get_ayanamsa_ut}() with the settings of this context */
	get_ayanamsa_ut: typeof get_ayanamsa_ut;
	/** {@link get_ayanamsa_ex}() with the settings of this context */
	get_ayanamsa_ex: typeof get_ayanamsa_ex;
	/** {@link get_ayanamsa_ex_ut}() with the settings of this context */
	get_ayanamsa_ex_ut: typeof get_ayanamsa_ex_ut;
	/** {@link calc}() with the settings of this context */
	calc: typeof calc;
	/** {@link calc_ut}() with the settings of this context */
	calc_ut: typeof calc_ut;
	/** {@link calc_pctr}() with the settings of this context */
	calc_pctr: typeof calc_pctr;
	/** {@link fixstar}() with the settings of this context */
	fixstar: typeof fixstar;
	/** {@link fixstar_ut}() with the settings of this context */
	fixstar_ut: typeof fixstar_ut;
	/** {@link fixstar_mag}() with the settings of this context */
	fixstar_mag: typeof fixstar_mag;
	/** {@link fixstar2}() with the settings of this context */
	fixstar2: typeof fixstar2;
	/** {@link fixstar2_ut}() with the settings of this context */
	fixstar2_ut: typeof fixstar2_ut;
	/** {@link fixstar2_mag}() with the settings of this context */
	fixstar2_mag: typeof fixstar2_mag;
	/** {@link nod_aps}() with the settings of this context */
	nod_aps: typeof nod_aps;
	/** {@link nod_aps_ut}() with the settings of this context */
	nod_aps_ut: typeof nod_aps_ut;
	/** {@link orbit_max_min_true_distance}() with the settings of this context */
	orbit_max_min_true_distance: typeof orbit_max_min_true_distance;
	/** {@link sol_eclipse_when_loc}() with the settings of this context */
	sol_eclipse_when_loc: typeof sol_eclipse_when_loc;
	/** {@link sol_eclipse_when_glob}() with the settings of this context */
	sol_eclipse_when_glob: typeof sol_eclipse_when_glob;
	/** {@link sol_eclipse_how}() with the settings of this context */
	sol_eclipse_how: typeof sol_eclipse_how;
	/** {@link sol_eclipse_where}() with the settings of this context */
	sol_eclipse_where: typeof sol_eclipse_where;
	/** {@link lun_occult_when_loc}() with the settings of this context */
	lun_occult_when_loc: typeof lun_occult_when_loc;
	/** {@link lun_occult_when_glob}() with the settings of this context */
	lun_occult_when_glob: typeof lun_occult_when_glob;
	/** {@link lun_occult_where}() with the settings of this context */
	lun_occult_where: typeof lun_occult_where;
	/** {@link lun_eclipse_when}() with the settings of this context */
	lun_eclipse_when: typeof lun_eclipse_when;
	/** {@link lun_eclipse_when_loc}() with the settings of this context */
	lun_eclipse_when_loc: typeof lun_eclipse_when_loc;
	/** {@link lun_eclipse_how}() with the settings of this context */
	lun_eclipse_how: typeof lun_eclipse_how;
	/** {@link rise_trans}() with the settings of this context */
	rise_trans: typeof rise_trans;
	/** {@link rise_trans_true_hor}() with the settings of this context */
	rise_trans_true_hor: typeof rise_trans_true_hor;
	/** {@link pheno}() with the settings of this context */
	pheno: typeof pheno;
	/** {@link pheno_ut}() with the settings of this context */
	pheno_ut: typeof pheno_ut;
	/** {@link azalt}() with the settings of this context */
	azalt: typeof azalt;
	/** {@link azalt_rev}() with the settings of this context */
	azalt_rev: typeof azalt_rev;
	/** {@link vis_limit_mag}() with the settings of this context */
	vis_limit_mag: typeof vis_limit_mag;
	/** {@link heliacal_ut}() with the settings of this context */
	heliacal_ut: typeof heliacal_ut;
	/** {@link heliacal_pheno_ut}() with the settings of this context */
	heliacal_pheno_ut: typeof heliacal_pheno_ut;
	/** {@link utc_to_jd}() with the settings of this context */
	utc_to_jd: typeof utc_to_jd;
	/** {@link jdet_to_utc}() with the settings of this context */
	jdet_to_utc: typeof jdet_to_utc;
	/** {@link jdut1_to_utc}() with the settings of this context */
	jdut1_to_utc: typeof jdut1_to_utc;
	/** {@link time_equ}() with the settings of this context */
	time_equ: typeof time_equ;
	/** {@link lmt_to_lat}() with the settings of this context */
	lmt_to_lat: typeof lmt_to_lat;
	/** {@link lat_to_lmt}() with the settings of this context */
	lat_to_lmt: typeof lat_to_lmt;
	/** {@link deltat}() with the settings of this context */
	deltat: typeof deltat;
	/** {@link deltat_ex}() with the settings of this context */
	deltat_ex: typeof deltat_ex;
	/** {@link houses}() with the settings of this context */
	houses: typeof houses;
	/** {@link houses_ex}() with the settings of this context */
	houses_ex: typeof houses_ex;
	/** {@link houses_ex2}() with the settings of this context */
	houses_ex2: typeof houses_ex2;
	/** {@link houses_armc}() with the settings of this context */
	houses_armc: typeof houses_armc;
	/** {@link houses_armc_ex2}() with the settings of this context */
	houses_armc_ex2: typeof houses_armc_ex2;
	/** {@link house_pos}() with the settings of this context */
	house_pos: typeof house_pos;
	/** {@link gauquelin_sector}() with the settings of this context */
	gauquelin_sector: typeof gauquelin_sector;
	/** {@link sidtime}() with the settings of this context */
	sidtime: typeof sidtime;
	/** {@link sidtime0}() with the settings of this context */
	sidtime0: typeof sidtime0;
	/** {@link split_deg}() with the settings of this context */
	split_deg: typeof split_deg;
	/** {@link solcross}() with the settings of this context */
	solcross: typeof solcross;
	/** {@link solcross_ut}() with the settings of this context */
	solcross_ut: typeof solcross_ut;
	/** {@link mooncross}() with the settings of this context */
	mooncross: typeof mooncross;
	/** {@link mooncross_ut}() with the settings of this context */
	mooncross_ut: typeof mooncross_ut;
	/** {@link mooncross_node}() with the settings of this context */
	mooncross_node: typeof mooncross_node;
	/** {@link mooncross_node_ut}() with the settings of this context */
	mooncross_node_ut: typeof mooncross_node_ut;
	/** {@link helio_cross}() with the settings of this context */
	helio_cross: typeof helio_cross;
	/** {@link helio_cross_ut}() with the settings of this context */
	helio_cross_ut: typeof helio_cross_ut;
}

/*
┌──────────────────────────────────────────────────┬───────────┬──────────────────────────────────────────────────┐
│┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│ Constants │┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼│
└──────────────────────────────────────────────────┴───────────┴──────────────────────────────────────────────────┘
*/

/**
 * Swisseph Constants  
 * Contains aliases and predefined constant values used in the swiss ephemeris
 * @group Constants
 */
export const constants: {
	OK: 0,
	ERR: -1,
	SE_AUNIT_TO_KM: 149597870.7,
	SE_AUNIT_TO_LIGHTYEAR: 0.000015812507409819728,
	SE_AUNIT_TO_PARSEC: 0.000004848136811095274,
	SE_JUL_CAL: 0,
	SE_GREG_CAL: 1,
	SE_ECL_NUT: -1,
	SE_SUN: 0,
	SE_MOON: 1,
	SE_MERCURY: 2,
	SE_VENUS: 3,
	SE_MARS: 4,
	SE_JUPITER: 5,
	SE_SATURN: 6,
	SE_URANUS: 7,
	SE_NEPTUNE: 8,
	SE_PLUTO: 9,
	SE_MEAN_NODE: 10,
	SE_TRUE_NODE: 11,
	SE_MEAN_APOG: 12,
	SE_OSCU_APOG: 13,
	SE_EARTH: 14,
	SE_CHIRON: 15,
	SE_PHOLUS: 16,
	SE_CERES: 17,
	SE_PALLAS: 18,
	SE_JUNO: 19,
	SE_VESTA: 20,
	SE_INTP_APOG: 21,
	SE_INTP_PERG: 22,
	SE_NPLANETS: 23,
	SE_PLMOON_OFFSET: 9000,
	SE_AST_OFFSET: 10000,
	SE_VARUNA: 30000,
	SE_FICT_OFFSET: 40,
	SE_FICT_OFFSET_1: 39,
	SE_FICT_MAX: 999,
	SE_NFICT_ELEM: 15,
	SE_COMET_OFFSET: 1000,
	SE_NALL_NAT_POINTS: 38,
	SE_CUPIDO: 40,
	SE_HADES: 41,
	SE_ZEUS: 42,
	SE_KRONOS: 43,
	SE_APOLLON: 44,
	SE_ADMETOS: 45,
	SE_VULKANUS: 46,
	SE_POSEIDON: 47,
	SE_ISIS: 48,
	SE_NIBIRU: 49,
	SE_HARRINGTON: 50,
	SE_NEPTUNE_LEVERRIER: 51,
	SE_NEPTUNE_ADAMS: 52,
	SE_PLUTO_LOWELL: 53,
	SE_PLUTO_PICKERING: 54,
	SE_VULCAN: 55,
	SE_WHITE_MOON: 56,
	SE_PROSERPINA: 57,
	SE_WALDEMATH: 58,
	SE_FIXSTAR: -10,
	SE_ASC: 0,
	SE_MC: 1,
	SE_ARMC: 2,
	SE_VERTEX: 3,
	SE_EQUASC: 4,
	SE_COASC1: 5,
	SE_COASC2: 6,
	SE_POLASC: 7,
	SE_NASCMC: 8,
	SEFLG_JPLEPH: 1,
	SEFLG_SWIEPH: 2,
	SEFLG_MOSEPH: 2,
	SEFLG_HELCTR: 8,
	SEFLG_TRUEPOS: 16,
	SEFLG_J2000: 32,
	SEFLG_NONUT: 64,
	SEFLG_SPEED3: 128,
	SEFLG_SPEED: 256,
	SEFLG_NOGDEFL: 512,
	SEFLG_NOABERR: 1024,
	SEFLG_ASTROMETRIC: 1536,
	SEFLG_EQUATORIAL: 2048,
	SEFLG_XYZ: 4096,
	SEFLG_RADIANS: 8192,
	SEFLG_BARYCTR: 16384,
	SEFLG_TOPOCTR: 32768,
	SEFLG_ORBEL_AA: 32768,
	SEFLG_TROPICAL: 0,
	SEFLG_SIDEREAL: 65536,
	SEFLG_ICRS: 131072,
	SEFLG_DPSIDEPS_1980: 262144,
	SEFLG_JPLHOR: 262144,
	SEFLG_JPLHOR_APPROX: 524288,
	SEFLG_CENTER_BODY: 1048576,
	SEFLG_TEST_PLMOON: 2228280,
	SE_SIDBITS: 256,
	SE_SIDBIT_ECL_T0: 256,
	SE_SIDBIT_SSY_PLANE: 512,
	SE_SIDBIT_USER_UT: 1024,
	SE_SIDBIT_ECL_DATE: 2048,
	SE_SIDBIT_NO_PREC_OFFSET: 4096,
	SE_SIDBIT_PREC_ORIG: 8192,
	SE_SIDM_FAGAN_BRADLEY: 0,
	SE_SIDM_LAHIRI: 1,
	SE_SIDM_DELUCE: 2,
	SE_SIDM_RAMAN: 3,
	SE_SIDM_USHASHASHI: 4,
	SE_SIDM_KRISHNAMURTI: 5,
	SE_SIDM_DJWHAL_KHUL: 6,
	SE_SIDM_YUKTESHWAR: 7,
	SE_SIDM_JN_BHASIN: 8,
	SE_SIDM_BABYL_KUGLER1: 9,
	SE_SIDM_BABYL_KUGLER2: 10,
	SE_SIDM_BABYL_KUGLER3: 11,
	SE_SIDM_BABYL_HUBER: 12,
	SE_SIDM_BABYL_ETPSC: 13,
	SE_SIDM_ALDEBARAN_15TAU: 14,
	SE_SIDM_HIPPARCHOS: 15,
	SE_SIDM_SASSANIAN: 16,
	SE_SIDM_GALCENT_0SAG: 17,
	SE_SIDM_J2000: 18,
	SE_SIDM_J1900: 19,
	SE_SIDM_B1950: 20,
	SE_SIDM_SURYASIDDHANTA: 21,
	SE_SIDM_SURYASIDDHANTA_MSUN: 22,
	SE_SIDM_ARYABHATA: 23,
	SE_SIDM_ARYABHATA_MSUN: 24,
	SE_SIDM_SS_REVATI: 25,
	SE_SIDM_SS_CITRA: 26,
	SE_SIDM_TRUE_CITRA: 27,
	SE_SIDM_TRUE_REVATI: 28,
	SE_SIDM_TRUE_PUSHYA: 29,
	SE_SIDM_GALCENT_RGILBRAND: 30,
	SE_SIDM_GALEQU_IAU1958: 31,
	SE_SIDM_GALEQU_TRUE: 32,
	SE_SIDM_GALEQU_MULA: 33,
	SE_SIDM_GALALIGN_MARDYKS: 34,
	SE_SIDM_TRUE_MULA: 35,
	SE_SIDM_GALCENT_MULA_WILHELM: 36,
	SE_SIDM_ARYABHATA_522: 37,
	SE_SIDM_BABYL_BRITTON: 38,
	SE_SIDM_TRUE_SHEORAN: 39,
	SE_SIDM_GALCENT_COCHRANE: 40,
	SE_SIDM_GALEQU_FIORENZA: 41,
	SE_SIDM_VALENS_MOON: 42,
	SE_SIDM_LAHIRI_1940: 43,
	SE_SIDM_LAHIRI_VP285: 44,
	SE_SIDM_KRISHNAMURTI_VP291: 45,
	SE_SIDM_LAHIRI_ICRC: 46,
	SE_SIDM_USER: 255,
	SE_NSIDM_PREDEF: 47,
	SE_NODBIT_MEAN: 1,
	SE_NODBIT_OSCU: 2,
	SE_NODBIT_OSCU_BAR: 4,
	SE_NODBIT_FOPOINT: 256,
	SEFLG_DEFAULTEPH: 2,
	SE_MAX_STNAME: 256,
	SE_ECL_CENTRAL: 1,
	SE_ECL_NONCENTRAL: 2,
	SE_ECL_TOTAL: 4,
	SE_ECL_ANNULAR: 8,
	SE_ECL_PARTIAL: 16,
	SE_ECL_ANNULAR_TOTAL: 32,
	SE_ECL_HYBRID: 32,
	SE_ECL_PENUMBRAL: 64,
	SE_ECL_ALLTYPES_SOLAR: 63,
	SE_ECL_ALLTYPES_LUNAR: 84,
	SE_ECL_VISIBLE: 128,
	SE_ECL_MAX_VISIBLE: 256,
	SE_ECL_1ST_VISIBLE: 512,
	SE_ECL_PARTBEG_VISIBLE: 512,
	SE_ECL_2ND_VISIBLE: 1024,
	SE_ECL_TOTBEG_VISIBLE: 1024,
	SE_ECL_3RD_VISIBLE: 2048,
	SE_ECL_TOTEND_VISIBLE: 2048,
	SE_ECL_4TH_VISIBLE: 4096,
	SE_ECL_PARTEND_VISIBLE: 4096,
	SE_ECL_PENUMBBEG_VISIBLE: 8192,
	SE_ECL_PENUMBEND_VISIBLE: 16384,
	SE_ECL_OCC_BEG_DAYLIGHT: 8192,
	SE_ECL_OCC_END_DAYLIGHT: 16384,
	SE_ECL_ONE_TRY: 32768,
	SE_CALC_RISE: 1,
	SE_CALC_SET: 2,
	SE_CALC_MTRANSIT: 4,
	SE_CALC_ITRANSIT: 8,
	SE_BIT_DISC_CENTER: 256,
	SE_BIT_DISC_BOTTOM: 8192,
	SE_BIT_GEOCTR_NO_ECL_LAT: 128,
	SE_BIT_NO_REFRACTION: 512,
	SE_BIT_CIVIL_TWILIGHT: 1024,
	SE_BIT_NAUTIC_TWILIGHT: 2048,
	SE_BIT_ASTRO_TWILIGHT: 4096,
	SE_BIT_FIXED_DISC_SIZE: 16384,
	SE_BIT_FORCE_SLOW_METHOD: 32768,
	SE_BIT_HINDU_RISING: 896,
	SE_BIT_ASTROLOGICAL_RISING: 768,
	SE_ECL2HOR: 0,
	SE_EQU2HOR: 1,
	SE_HOR2ECL: 0,
	SE_HOR2EQU: 1,
	SE_TRUE_TO_APP: 0,
	SE_APP_TO_TRUE: 1,
	SE_DE_NUMBER: 441,
	SE_FNAME_DE200: "de200.eph",
	SE_FNAME_DE403: "de403.eph",
	SE_FNAME_DE404: "de404.eph",
	SE_FNAME_DE405: "de405.eph",
	SE_FNAME_DE406: "de406.eph",
	SE_FNAME_DE431: "de431.eph",
	SE_FNAME_DE441: "de441.eph",
	SE_FNAME_DFT: "de441.eph",
	SE_STARFILE_OLD: "fixstars.cat",
	SE_STARFILE: "sefstars.txt",
	SE_ASTNAMFILE: "seasnam.txt",
	SE_FICTFILE: "seorbel.txt",
	SE_SPLIT_DEG_ROUND_SEC: 1,
	SE_SPLIT_DEG_ROUND_MIN: 2,
	SE_SPLIT_DEG_ROUND_DEG: 4,
	SE_SPLIT_DEG_ZODIACAL: 8,
	SE_SPLIT_DEG_NAKSHATRA: 1024,
	SE_SPLIT_DEG_KEEP_SIGN: 16,
	SE_SPLIT_DEG_KEEP_DEG: 32,
	SE_HELIACAL_RISING: 1,
	SE_HELIACAL_SETTING: 2,
	SE_MORNING_FIRST: 1,
	SE_EVENING_LAST: 2,
	SE_EVENING_FIRST: 3,
	SE_MORNING_LAST: 4,
	SE_ACRONYCHAL_RISING: 5,
	SE_ACRONYCHAL_SETTING: 6,
	SE_COSMICAL_SETTING: 6,
	SE_HELFLAG_LONG_SEARCH: 128,
	SE_HELFLAG_HIGH_PRECISION: 256,
	SE_HELFLAG_OPTICAL_PARAMS: 512,
	SE_HELFLAG_NO_DETAILS: 1024,
	SE_HELFLAG_SEARCH_1_PERIOD: 2048,
	SE_HELFLAG_VISLIM_DARK: 4096,
	SE_HELFLAG_VISLIM_NOMOON: 8192,
	SE_HELFLAG_VISLIM_PHOTOPIC: 16384,
	SE_HELFLAG_VISLIM_SCOTOPIC: 32768,
	SE_HELFLAG_AV: 65536,
	SE_HELFLAG_AVKIND_VR: 65536,
	SE_HELFLAG_AVKIND_PTO: 131072,
	SE_HELFLAG_AVKIND_MIN7: 262144,
	SE_HELFLAG_AVKIND_MIN9: 524288,
	SE_HELFLAG_AVKIND: 983040,
	TJD_INVALID: 99999999,
	SIMULATE_VICTORVB: 1,
	SE_PHOTOPIC_FLAG: 0,
	SE_SCOTOPIC_FLAG: 1,
	SE_MIXEDOPIC_FLAG: 2,
	SE_TIDAL_DE200: -23.8946,
	SE_TIDAL_DE403: -25.58,
	SE_TIDAL_DE404: -25.58,
	SE_TIDAL_DE405: -25.826,
	SE_TIDAL_DE406: -25.826,
	SE_TIDAL_DE421: -25.85,
	SE_TIDAL_DE422: -25.85,
	SE_TIDAL_DE430: -25.82,
	SE_TIDAL_DE431: -25.8,
	SE_TIDAL_DE441: -25.936,
	SE_TIDAL_26: -26,
	SE_TIDAL_STEPHENSON_2016: -25.85,
	SE_TIDAL_STEPHENSON_2020: -25.82,
	SE_TIDAL_DEFAULT: -25.936,
	SE_TIDAL_AUTOMATIC: 999999,
	SE_TIDAL_SWIEPH: -25.936,
	SE_TIDAL_JPLEPH: -25.936,
	SE_DELTAT_AUTOMATIC: -0.0000000001,
	SE_MODEL_DELTAT: 0,
	SE_MODEL_PREC_LONGTERM: 1,
	SE_MODEL_PREC_SHORTTERM: 2,
	SE_MODEL_NUT: 3,
	SE_MODEL_BIAS: 4,
	SE_MODEL_JPLHOR_MODE: 5,
	SE_MODEL_JPLHORA_MODE: 6,
	SE_MODEL_SIDT: 7,
	NSE_MODELS: 8,
	SEMOD_NPREC: 12,
	SEMOD_PREC_IAU_1976: 1,
	SEMOD_PREC_LASKAR_1986: 2,
	SEMOD_PREC_WILL_EPS_LASK: 3,
	SEMOD_PREC_WILLIAMS_1994: 4,
	SEMOD_PREC_SIMON_1994: 5,
	SEMOD_PREC_IAU_2000: 6,
	SEMOD_PREC_BRETAGNON_2003: 7,
	SEMOD_PREC_IAU_2006: 8,
	SEMOD_PREC_VONDRAK_2011: 9,
	SEMOD_PREC_OWEN_1990: 10,
	SEMOD_PREC_NEWCOMB: 11,
	SEMOD_PREC_VONDRAK_OWEN: 12,
	SEMOD_PREC_DEFAULT: 12,
	SEMOD_PREC_DEFAULT_SHORT: 12,
	SEMOD_NNUT: 5,
	SEMOD_NUT_IAU_1980: 1,
	SEMOD_NUT_IAU_CORR_1987: 2,
	SEMOD_NUT_IAU_2000A: 3,
	SEMOD_NUT_IAU_2000B: 4,
	SEMOD_NUT_WOOLARD: 5,
	SEMOD_NUT_DEFAULT: 4,
	SEMOD_NSIDT: 4,
	SEMOD_SIDT_IAU_1976: 1,
	SEMOD_SIDT_IAU_2006: 2,
	SEMOD_SIDT_IERS_CONV_2010: 3,
	SEMOD_SIDT_LONGTERM: 4,
	SEMOD_SIDT_DEFAULT: 4,
	SEMOD_NBIAS: 3,
	SEMOD_BIAS_NONE: 1,
	SEMOD_BIAS_IAU2000: 2,
	SEMOD_BIAS_IAU2006: 3,
	SEMOD_BIAS_DEFAULT: 3,
	SEMOD_NJPLHOR: 2,
	SEMOD_JPLHOR_LONG_AGREEMENT: 1,
	SEMOD_JPLHOR_DEFAULT: 1,
	SEMOD_NJPLHORA: 3,
	SEMOD_JPLHORA_1: 1,
	SEMOD_JPLHORA_2: 2,
	SEMOD_JPLHORA_3: 3,
	SEMOD_JPLHORA_DEFAULT: 3,
	SEMOD_NDELTAT: 6,
	SEMOD_DELTAT_STEPHENSON_MORRISON_1984: 1,
	SEMOD_DELTAT_STEPHENSON_1997: 2,
	SEMOD_DELTAT_STEPHENSON_MORRISON_2004: 3,
	SEMOD_DELTAT_ESPENAK_MEEUS_2006: 4,
	SEMOD_DELTAT_STEPHENSON_ETC_2016: 5,
	SEMOD_DELTAT_STEPHENSON_ETC_2020: 6,
	SEMOD_DELTAT_DEFAULT: 6
}

// the whole module is also the default export, as in index.js and index.mjs
// (written as a constant, not as "export * as default", so that TypeDoc keeps
// the functions at the top level; @ignore: no page of its own)
/** @ignore */
declare const _default: typeof import("./index.js");
export default _default;

// all types and interfaces used by the functions above
export type {
	Flag,
	Error,
	Name,
	GetCurrentFileData,
	GetOrbitalElements,
	Calc,
	DateConversion,
	DeltaT,
	FixStar,
	FixStarMag,
	GauquelinSector,
	Ayanamsa,
	HeliacalPheno,
	Heliacal,
	HousePosition,
	Houses,
	HousesEx,
	HouseData,
	HouseExData,
	DateObject,
	DateObject2,
	LocalApparentTime,
	LocalMeanTime,
	OrbitMaxMinTrueDistance,
	LunEclipseHow,
	LunEclipseWhenLoc,
	LunEclipseWhen,
	EclipseWhenGlob,
	LunOccultWhenLoc,
	LunOccultWhere,
	NodAps,
	Pheno,
	RefracExtended,
	RiseTrans,
	SolEclipseHow,
	SolEclipseWhenLoc,
	SolEclipseWhere,
	SplitDeg,
	TimeEqu,
	UtcToJd,
	VisLimitMag,
	Cross,
	NodeCross,
	OrbitalElementsData,
	CalcData,
	CalcData2,
	HeliacalPhenoData,
	HeliacalData,
	AzaltRev,
	Azalt,
	CoTransSp,
	CoTrans,
	HouseSystems,
	HousesList,
	PointsList,
	HousesSpeeds,
	PointsSpeeds,
	GauquelinHousesList,
	GauquelinHousesSpeeds,
	EclipseTimes,
	EclipseTimes2,
	EclipseTimes3,
	EclipseTimes4,
	EclipseCoords,
	EclipseAttributes,
	EclipseAttributes2,
	LunEclipseAttributes,
	LunEclipseAttributes2,
	PhenoData,
	RefracExtendedData,
	JdEtUt,
	VisLimitMagData
};

#include <sweph.h>

// double swe_rad_midp(double x1, double x0): midpoint of the arc from x0 to x1, in radians
constexpr std::pair<int, const char*> args[] = {
	{ 2, "Expecting 2 arguments: x1, x0" },
	{ NUMBER, "Argument 1 should be a number - x1 in radians" },
	{ NUMBER, "Argument 2 should be a number - x0 in radians" }
};

Napi::Value sweph_rad_midp(const Napi::CallbackInfo& info) {
	Napi::Env env = info.Env();
	if(!sweph_type_check(args, info)) {
		return env.Null();
	}
	double x1 = info[0].As<Napi::Number>().DoubleValue();
	double x0 = info[1].As<Napi::Number>().DoubleValue();
	return Napi::Number::New(env, swe_rad_midp(x1, x0));
}

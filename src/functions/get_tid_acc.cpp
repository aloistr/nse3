#include <sweph.h>

Napi::Number sweph_get_tid_acc(const Napi::CallbackInfo& info) {
	Napi::Env env = info.Env();
	double val = SWEPH_CALL0(get_tid_acc);
	return Napi::Number::New(env, val);
}

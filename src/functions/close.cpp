#include <sweph.h>

void sweph_close(const Napi::CallbackInfo& info) {
	SWEPH_CALL0(close);
	return;
}

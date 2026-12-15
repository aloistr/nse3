#include <sweph.h>
#include <utility>

// Context of the current call, see sweph.h
thread_local swe_ctx *sweph_ctx = NULL;

// class Context: one state of the library (SE 3.01 context API, manual chapter 20).
// Each method runs the module function of the same name with this context.
class SwephContext : public Napi::ObjectWrap<SwephContext> {
	public:
		static Napi::Function Define(Napi::Env env);
		SwephContext(const Napi::CallbackInfo& info);
		~SwephContext();
	private:
		swe_ctx *ctx;
		template <typename R, R (*F)(const Napi::CallbackInfo&)>
		Napi::Value Call(const Napi::CallbackInfo& info);
};

SwephContext::SwephContext(const Napi::CallbackInfo& info) : Napi::ObjectWrap<SwephContext>(info) {
	ctx = swe_ctx_new();
	if(ctx == NULL) {
		Napi::Error::New(info.Env(), "swe_ctx_new(): not enough memory").ThrowAsJavaScriptException();
	}
}

// the garbage collector frees the context when the object is no longer used
SwephContext::~SwephContext() {
	swe_ctx_free(ctx);
}

// run f, a module function that returns a value
template <typename R>
static Napi::Value sweph_context_run(R (*f)(const Napi::CallbackInfo&), const Napi::CallbackInfo& info) {
	return f(info);
}

// run f, a module function without return value
static Napi::Value sweph_context_run(void (*f)(const Napi::CallbackInfo&), const Napi::CallbackInfo& info) {
	f(info);
	return info.Env().Undefined();
}

// run the module function F with this context; the functions throw no C++ exceptions
// (NAPI_DISABLE_CPP_EXCEPTIONS), so sweph_ctx is always reset
template <typename R, R (*F)(const Napi::CallbackInfo&)>
Napi::Value SwephContext::Call(const Napi::CallbackInfo& info) {
	if(ctx == NULL) {
		Napi::Error::New(info.Env(), "context could not be created").ThrowAsJavaScriptException();
		return info.Env().Undefined();
	}
	sweph_ctx = ctx;
	Napi::Value ret = sweph_context_run(F, info);
	sweph_ctx = NULL;
	return ret;
}

// method name of class Context for the module function sweph_name
#define SWEPH_METHOD(name) InstanceMethod(#name, &SwephContext::Call<decltype(sweph_##name(std::declval<const Napi::CallbackInfo&>())), sweph_##name>)

// the module functions that have a context version swe_ctx_X() in swephexp.h
Napi::Function SwephContext::Define(Napi::Env env) {
	return DefineClass(env, "Context", {
		SWEPH_METHOD(close),
		SWEPH_METHOD(set_delta_t_userdef),
		SWEPH_METHOD(set_ephe_path),
		SWEPH_METHOD(set_interpolate_nut),
		SWEPH_METHOD(set_jpl_file),
		SWEPH_METHOD(set_lapse_rate),
		SWEPH_METHOD(set_sid_mode),
		SWEPH_METHOD(set_astro_models),
		SWEPH_METHOD(set_tid_acc),
		SWEPH_METHOD(set_topo),
		SWEPH_METHOD(get_denum),
		SWEPH_METHOD(get_tid_acc),
		SWEPH_METHOD(get_astro_models),
		SWEPH_METHOD(get_planet_name),
		SWEPH_METHOD(get_current_file_data),
		SWEPH_METHOD(get_orbital_elements),
		SWEPH_METHOD(get_ayanamsa),
		SWEPH_METHOD(get_ayanamsa_ut),
		SWEPH_METHOD(get_ayanamsa_ex),
		SWEPH_METHOD(get_ayanamsa_ex_ut),
		SWEPH_METHOD(calc),
		SWEPH_METHOD(calc_ut),
		SWEPH_METHOD(calc_pctr),
		SWEPH_METHOD(fixstar),
		SWEPH_METHOD(fixstar_ut),
		SWEPH_METHOD(fixstar_mag),
		SWEPH_METHOD(fixstar2),
		SWEPH_METHOD(fixstar2_ut),
		SWEPH_METHOD(fixstar2_mag),
		SWEPH_METHOD(nod_aps),
		SWEPH_METHOD(nod_aps_ut),
		SWEPH_METHOD(orbit_max_min_true_distance),
		SWEPH_METHOD(sol_eclipse_when_loc),
		SWEPH_METHOD(sol_eclipse_when_glob),
		SWEPH_METHOD(sol_eclipse_how),
		SWEPH_METHOD(sol_eclipse_where),
		SWEPH_METHOD(lun_occult_when_loc),
		SWEPH_METHOD(lun_occult_when_glob),
		SWEPH_METHOD(lun_occult_where),
		SWEPH_METHOD(lun_eclipse_when),
		SWEPH_METHOD(lun_eclipse_when_loc),
		SWEPH_METHOD(lun_eclipse_how),
		SWEPH_METHOD(rise_trans),
		SWEPH_METHOD(rise_trans_true_hor),
		SWEPH_METHOD(pheno),
		SWEPH_METHOD(pheno_ut),
		SWEPH_METHOD(azalt),
		SWEPH_METHOD(azalt_rev),
		SWEPH_METHOD(vis_limit_mag),
		SWEPH_METHOD(heliacal_ut),
		SWEPH_METHOD(heliacal_pheno_ut),
		SWEPH_METHOD(utc_to_jd),
		SWEPH_METHOD(jdet_to_utc),
		SWEPH_METHOD(jdut1_to_utc),
		SWEPH_METHOD(time_equ),
		SWEPH_METHOD(lmt_to_lat),
		SWEPH_METHOD(lat_to_lmt),
		SWEPH_METHOD(deltat),
		SWEPH_METHOD(deltat_ex),
		SWEPH_METHOD(houses),
		SWEPH_METHOD(houses_ex),
		SWEPH_METHOD(houses_ex2),
		SWEPH_METHOD(houses_armc),
		SWEPH_METHOD(houses_armc_ex2),
		SWEPH_METHOD(house_pos),
		SWEPH_METHOD(gauquelin_sector),
		SWEPH_METHOD(sidtime),
		SWEPH_METHOD(sidtime0),
		SWEPH_METHOD(split_deg),
		SWEPH_METHOD(solcross),
		SWEPH_METHOD(solcross_ut),
		SWEPH_METHOD(mooncross),
		SWEPH_METHOD(mooncross_ut),
		SWEPH_METHOD(mooncross_node),
		SWEPH_METHOD(mooncross_node_ut),
		SWEPH_METHOD(helio_cross),
		SWEPH_METHOD(helio_cross_ut)
	});
}

Napi::Function sweph_context_class(Napi::Env env) {
	return SwephContext::Define(env);
}

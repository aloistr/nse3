{
	"targets": [
		{
			"target_name": "sweph",
			"sources": [
				"src/sweph.cpp",
				"src/context.cpp",
				"src/functions.cpp"
			],
			"include_dirs": [
				"<!(node -p \"require('node-addon-api').include_dir\")",
				"src"
			],
			"dependencies": [
				"swisseph"
			],
			"defines": [
				"NAPI_DISABLE_CPP_EXCEPTIONS",
				'NAPI_VERSION=6'
			]
		},
		{
			"target_name": "swisseph",
			'type': "static_library",
			"sources": [
				"swisseph3/swecl.c",
				"swisseph3/swedate.c",
				"swisseph3/swehel.c",
				"swisseph3/swehouse.c",
				"swisseph3/swejpl.c",
				"swisseph3/swemmoon.c",
				"swisseph3/swemplan.c",
				"swisseph3/sweph.c",
				"swisseph3/swephlib.c",
				"swisseph3/swecross.c",
				"swisseph3/swefixstar.c",
				"swisseph3/swesid.c",
				"swisseph3/swefile.c",
				"swisseph3/sweapp.c",
				"swisseph3/sefstars_dat.c",
				"swisseph3/seorbel_dat.c",
				"swisseph3/sepl_18.c",
				"swisseph3/sepl_12.c"
			],
			"direct_dependent_settings": {
				"include_dirs": [
					"swisseph3"
				]
			}
		}
	]
}

import { SLOT_IDS, createLanguageRegistry, isRecord, slotFieldSpecs, validateLanguage } from "./language.js";
//#region src/core/languages.ts
/**
* Kitora's own look, read off the primitives' Tailwind classes (`packages/ui/src/button.tsx` etc.):
* every value here equals the fallback the component uses when no language is applied, which is what
* keeps the default pixel-identical. Change one only together with the component's fallback.
*/
const KITORA_LANGUAGE = {
	id: "kitora",
	label: "Kitora",
	description: "Compact, flat and crisp: the look Kitora ships with.",
	tokens: { source: "host" },
	typography: { family: "brand" },
	layout: "kitora",
	slots: {
		button: {
			heights: {
				xs: 24,
				sm: 28,
				md: 32,
				lg: 36,
				xl: 40
			},
			fontSizes: {
				xs: 12,
				sm: 13,
				md: 13,
				lg: 13,
				xl: 13
			},
			fontWeight: 500,
			corner: { role: "control" },
			fill: "flat",
			elevation: "soft",
			pressStyle: "nudge"
		},
		input: {
			height: 32,
			smallHeight: 28,
			largeHeight: 36,
			corner: { role: "control" },
			surface: {
				light: "none",
				dark: {
					token: "input",
					alpha: .3
				}
			},
			readOnly: {
				light: {
					token: "muted",
					alpha: .4
				},
				dark: {
					token: "muted",
					alpha: .4
				}
			},
			bevel: "none",
			focusRing: "solid"
		},
		tabs: {
			style: "segmented",
			height: 32,
			trackCorner: { role: "control" },
			tabCorner: { radius: "xs" },
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			selected: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .3
				}
			},
			selectedEdge: {
				light: "none",
				dark: { token: "input" }
			},
			selectedElevation: "soft"
		},
		menu: {
			corner: { role: "surface" },
			itemCorner: { role: "control" },
			surface: "solid",
			blur: 0,
			highlight: "accent",
			checkmark: "end",
			elevation: "soft"
		},
		dialog: {
			corner: { role: "surface" },
			presentation: "center",
			backdrop: .1,
			elevation: "none",
			footer: "band"
		},
		checkbox: {
			size: 16,
			smallSize: 14,
			largeSize: 20,
			corner: { px: 4 },
			surface: {
				light: "none",
				dark: {
					token: "input",
					alpha: .3
				}
			},
			edge: {
				light: { token: "input" },
				dark: { token: "input" }
			},
			fill: "flat",
			elevation: "none",
			markSize: 14,
			smallMarkSize: 12,
			largeMarkSize: 16,
			focusRing: "solid"
		},
		radio: {
			size: 16,
			surface: {
				light: "none",
				dark: {
					token: "input",
					alpha: .3
				}
			},
			edge: {
				light: { token: "input" },
				dark: { token: "input" }
			},
			fill: "flat",
			elevation: "none",
			dotSize: 8,
			focusRing: "solid"
		},
		switch: {
			widths: {
				sm: 24,
				default: 32,
				lg: 40
			},
			heights: {
				sm: 14,
				default: 18.4,
				lg: 22.4
			},
			thumbs: {
				sm: 12,
				default: 16,
				lg: 20
			},
			track: {
				light: { token: "input" },
				dark: {
					token: "input",
					alpha: .8
				}
			},
			edge: {
				light: "none",
				dark: "none"
			},
			trackOn: { token: "primary" },
			thumb: {
				light: { token: "background" },
				dark: { token: "foreground" }
			},
			thumbOn: {
				light: { token: "background" },
				dark: { token: "primary-foreground" }
			},
			thumbElevation: "none",
			focusRing: "solid"
		},
		textarea: {
			minHeight: 64,
			corner: { role: "control" },
			surface: {
				light: "none",
				dark: {
					token: "input",
					alpha: .3
				}
			},
			bevel: "none",
			focusRing: "solid"
		},
		select: {
			heights: {
				sm: 28,
				default: 32,
				lg: 36
			},
			corner: { role: "control" },
			smallCorner: { role: "control" },
			surface: {
				light: "none",
				dark: {
					token: "input",
					alpha: .3
				}
			},
			darkHover: {
				token: "input",
				alpha: .5
			},
			elevation: "none",
			focusRing: "solid"
		},
		popover: {
			corner: { role: "surface" },
			surface: "solid",
			blur: 0,
			elevation: "soft"
		},
		tooltip: {
			style: "inverse",
			corner: { radius: "md" },
			fontSize: 12,
			arrow: true,
			elevation: "none"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: 0
		},
		card: {
			corner: { role: "surface" },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: {
					token: "foreground",
					alpha: .1
				},
				dark: {
					token: "foreground",
					alpha: .1
				}
			},
			elevation: "none",
			footer: "band",
			elevated: "soft",
			hoverEdge: {
				light: {
					token: "foreground",
					alpha: .2
				},
				dark: {
					token: "foreground",
					alpha: .2
				}
			},
			hoverSurface: {
				light: { token: "accent" },
				dark: { token: "accent" }
			},
			kits: "kit"
		},
		badge: {
			height: 20,
			corner: { radius: "4xl" },
			fontSize: 12,
			fontWeight: 500
		},
		slider: {
			trackSize: 4,
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			range: { token: "primary" },
			thumbSize: 12,
			thumb: {
				light: "none",
				dark: "none"
			},
			thumbEdge: {
				light: { token: "ring" },
				dark: { token: "ring" }
			},
			thumbElevation: "none",
			focusRing: "solid"
		},
		toggle: {
			heights: {
				sm: 28,
				default: 32,
				lg: 36
			},
			corner: { role: "control" },
			smallCorner: { role: "control" },
			pressed: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			pressedElevation: "none",
			pressedEdge: {
				light: "none",
				dark: "none"
			},
			segments: "joined",
			track: {
				light: "none",
				dark: "none"
			},
			segmentCorner: { radius: "md" },
			focusRing: "solid"
		},
		progress: {
			trackSize: 4,
			ends: "round",
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			indicator: { token: "primary" },
			fill: "flat",
			bevel: "none"
		},
		otp: {
			size: 40,
			corner: { role: "control" },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .3
				}
			},
			bevel: "none",
			focusRing: "solid"
		},
		drawer: {
			corner: { role: "surface" },
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: .1,
			handle: { token: "muted" }
		},
		menubar: {
			corner: { role: "control" },
			itemCorner: { radius: "xs" },
			surface: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			edge: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			highlight: "muted",
			fontWeight: 500
		},
		navigationMenu: {
			corner: { role: "control" },
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			popupCorner: { role: "surface" },
			backdrop: .1
		},
		toolbar: {
			corner: { role: "surface" },
			surface: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			edge: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			pressed: "tint"
		},
		scrollbar: {
			size: 10,
			ends: "round",
			thumb: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			track: {
				light: "none",
				dark: "none"
			},
			thumbElevation: "none"
		},
		command: {
			corner: { role: "surface" },
			itemCorner: { role: "control" },
			surface: "solid",
			blur: 0
		},
		accordion: {
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			fontWeight: 500,
			hoverUnderline: true,
			corner: { role: "control" }
		},
		alert: {
			corner: { role: "surface" },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			elevation: "none"
		},
		avatar: {
			shape: "circle",
			squareCorner: { scale: 1.25 },
			fallback: {
				light: { token: "muted" },
				dark: { token: "muted" }
			}
		},
		skeleton: {
			corner: { radius: "md" },
			fill: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			wave: {
				light: {
					token: "background",
					alpha: .6
				},
				dark: {
					token: "background",
					alpha: .6
				}
			}
		},
		table: {
			headHeight: 40,
			headWeight: 500,
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			hover: {
				light: {
					token: "muted",
					alpha: .5
				},
				dark: {
					token: "muted",
					alpha: .5
				}
			},
			selected: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			stripe: {
				light: "none",
				dark: "none"
			},
			kits: "kit"
		},
		calendar: {
			cell: 32,
			cellCorner: { role: "control" },
			selected: { token: "primary" },
			selectedShape: "rounded",
			today: "accent",
			rangeBand: "band",
			weekdayCase: "title",
			header: "centered",
			timeItemHeight: 28
		},
		motion: { style: "subtle" },
		base: {
			radius: { scale: 1 },
			control: { radius: "sm" },
			surface: { scale: 1.25 },
			shadows: "host"
		},
		list: {
			corner: { px: 5 },
			selection: "kit",
			hover: "kit"
		},
		chip: {
			shape: "kit",
			key: "kit",
			toneText: "kit"
		},
		code: {
			palette: "kit",
			comments: "italic"
		},
		bubble: {
			shape: "kit",
			tail: "kit",
			own: "kit"
		}
	}
};
/**
* The built-ins after Kitora, each with a loader that imports its module on demand (a chunk of its own in an app's
* build). The ids and labels are here so a picker lists them before their data has loaded; a test keeps them equal to
* the data's.
*/
const BUILTIN_LANGUAGE_LOADERS = [
	{
		id: "macos",
		label: "macOS",
		load: () => import("./languages/macos.js").then((m) => m.MACOS_LANGUAGE)
	},
	{
		id: "windows",
		label: "Windows 11",
		load: () => import("./languages/windows.js").then((m) => m.WINDOWS_LANGUAGE)
	},
	{
		id: "material",
		label: "Material 3",
		load: () => import("./languages/material.js").then((m) => m.MATERIAL_LANGUAGE)
	},
	{
		id: "gnome",
		label: "GNOME",
		load: () => import("./languages/gnome.js").then((m) => m.GNOME_LANGUAGE)
	},
	{
		id: "retro",
		label: "Retro",
		load: () => import("./languages/retro.js").then((m) => m.RETRO_LANGUAGE)
	},
	{
		id: "terminal",
		label: "Terminal",
		load: () => import("./languages/terminal.js").then((m) => m.TERMINAL_LANGUAGE)
	}
];
/**
* Every built-in's id and label, default first: what a picker lists and what a saved language may not reuse, without any
* data. A literal, not derived from the loaders: a bundler cannot prove a `.map()` pure, so deriving it would keep the
* loaders (and their chunks) in every app that imports this module. A test keeps it equal to the data.
*/
const BUILTIN_LANGUAGE_CHOICES = [
	{
		id: "kitora",
		label: "Kitora"
	},
	{
		id: "macos",
		label: "macOS"
	},
	{
		id: "windows",
		label: "Windows 11"
	},
	{
		id: "material",
		label: "Material 3"
	},
	{
		id: "gnome",
		label: "GNOME"
	},
	{
		id: "retro",
		label: "Retro"
	},
	{
		id: "terminal",
		label: "Terminal"
	}
];
/**
* A fresh registry offering the built-ins (Kitora the default): Kitora's data is in it, the six others register
* through their loaders and load on `registry.load(id)` (a provider calls it when one is chosen). Register an app's own
* on it. For a registry with every built-in's data up front: `createLanguageRegistry(BUILTIN_LANGUAGES)`.
*/
function builtinLanguageRegistry() {
	return createLanguageRegistry([KITORA_LANGUAGE], {
		defaultId: KITORA_LANGUAGE.id,
		loaders: BUILTIN_LANGUAGE_LOADERS
	});
}
/**
* A language saved before a slot (or a slot field) existed, made whole: every missing slot and every
* missing slot field comes from `base` (default Kitora, so a missing field looks as Kitora's does),
* as does a size missing from a per-size field (a switch saved before the `lg` size gets the base's `lg`;
* each size is checked on its own, so the base's size fits whatever the language's other sizes are),
* and the result is validated strictly, so a field that is present but wrong still fails. For languages
* from outside the type system (a saved or imported theme, an older release): the adapter and the React
* scope use it, so a language written before this batch of slots renders instead of crashing. The
* registry stays strict (`register` rejects an incomplete language); complete first when you want it kept.
*/
function tryCompleteLanguage(input, base = KITORA_LANGUAGE) {
	if (!isRecord(input)) return {
		ok: false,
		problems: validateLanguage(input)
	};
	const given = isRecord(input.slots) ? input.slots : {};
	const slots = {};
	for (const slot of SLOT_IDS) {
		const own = given[slot];
		slots[slot] = isRecord(own) ? completeSlot(slot, base.slots[slot], own) : own === void 0 ? base.slots[slot] : own;
	}
	const completed = {
		...input,
		slots
	};
	const problems = validateLanguage(completed);
	return problems.length === 0 ? {
		ok: true,
		language: completed
	} : {
		ok: false,
		problems
	};
}
/** A slot's own fields over the base's, with each per-size field's missing sizes taken from the base's (only per-size maps: a corner or a paint is replaced whole). */
function completeSlot(slot, base, own) {
	const out = {
		...base,
		...own
	};
	const baseFields = { ...base };
	for (const [name, spec] of slotFieldSpecs(slot)) {
		const [mine, theirs] = [own[name], baseFields[name]];
		if (spec.kind === "perSize" && isRecord(mine) && isRecord(theirs)) out[name] = {
			...theirs,
			...mine
		};
	}
	return out;
}
/** {@link tryCompleteLanguage}, throwing every problem (as `register` does) when the language cannot be made valid. */
function completeLanguage(input, base = KITORA_LANGUAGE) {
	const result = tryCompleteLanguage(input, base);
	if (!result.ok) throw new Error(`Invalid design language "${String(isRecord(input) ? input.id : input)}":\n  ${result.problems.join("\n  ")}`);
	return result.language;
}
//#endregion
export { BUILTIN_LANGUAGE_CHOICES, BUILTIN_LANGUAGE_LOADERS, KITORA_LANGUAGE, builtinLanguageRegistry, completeLanguage, tryCompleteLanguage };

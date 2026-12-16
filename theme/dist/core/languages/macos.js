//#region src/core/languages/macos.ts
/**
* macOS (Sonoma-era AppKit). Colours are generated from a system-style blue, so every text pair is
* contrast-checked. The seed is deeper than AppKit's #007AFF (about 4:1 on white): brand-coloured text
* on a 10% brand tint (a soft button, a selected nav pill) needs that margin to keep 4.5:1 (axe found
* it at 0.6). In dark mode fills are light with dark labels, Kitora's dark-scheme rule. Greys are
* neutral (no tint).
*/
const MACOS_LANGUAGE = {
	id: "macos",
	label: "macOS",
	description: "System font, push buttons with a sheen, segmented tabs, translucent menus, sheets.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .5,
				c: .2,
				h: 257
			},
			neutral: {
				hue: 257,
				chroma: 0
			},
			destructiveHue: 25
		}
	},
	typography: { family: "system" },
	layout: "macos-titlebar",
	slots: {
		button: {
			heights: {
				xs: 20,
				sm: 22,
				md: 24,
				lg: 28,
				xl: 32
			},
			fontSizes: {
				xs: 11,
				sm: 12,
				md: 13,
				lg: 13,
				xl: 14
			},
			fontWeight: 400,
			corner: { px: 6 },
			fill: "gradient",
			elevation: "raised",
			pressStyle: "inset"
		},
		input: {
			height: 24,
			smallHeight: 22,
			largeHeight: 28,
			corner: { px: 6 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			readOnly: {
				light: {
					token: "muted",
					alpha: .6
				},
				dark: "none"
			},
			bevel: "inset",
			focusRing: "soft"
		},
		tabs: {
			style: "segmented",
			height: 24,
			trackCorner: { px: 7 },
			tabCorner: { px: 5 },
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			selected: {
				light: { token: "background" },
				dark: { token: "border-strong" }
			},
			selectedEdge: {
				light: { token: "muted-foreground" },
				dark: { token: "muted-foreground" }
			},
			selectedElevation: "raised"
		},
		menu: {
			corner: { px: 8 },
			itemCorner: { px: 4 },
			surface: "translucent",
			blur: 20,
			highlight: "primary",
			checkmark: "start",
			elevation: "raised"
		},
		dialog: {
			corner: { px: 10 },
			presentation: "sheet",
			backdrop: .2,
			elevation: "raised",
			footer: "plain"
		},
		checkbox: {
			size: 14,
			smallSize: 12,
			largeSize: 18,
			corner: { px: 4 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			edge: {
				light: {
					token: "muted-foreground",
					alpha: .75
				},
				dark: {
					token: "muted-foreground",
					alpha: .75
				}
			},
			fill: "gradient",
			elevation: "raised",
			markSize: 10,
			smallMarkSize: 8,
			largeMarkSize: 12,
			focusRing: "soft"
		},
		radio: {
			size: 14,
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			edge: {
				light: {
					token: "muted-foreground",
					alpha: .75
				},
				dark: {
					token: "muted-foreground",
					alpha: .75
				}
			},
			fill: "gradient",
			elevation: "raised",
			dotSize: 6,
			focusRing: "soft"
		},
		switch: {
			widths: {
				sm: 28,
				default: 38,
				lg: 46
			},
			heights: {
				sm: 16,
				default: 22,
				lg: 26
			},
			thumbs: {
				sm: 12,
				default: 18,
				lg: 22
			},
			track: {
				light: { token: "input" },
				dark: {
					token: "input",
					alpha: .8
				}
			},
			edge: {
				light: {
					token: "muted-foreground",
					alpha: .75
				},
				dark: {
					token: "muted-foreground",
					alpha: .75
				}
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
			thumbElevation: "raised",
			focusRing: "soft"
		},
		textarea: {
			minHeight: 56,
			corner: { px: 6 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			bevel: "inset",
			focusRing: "soft"
		},
		select: {
			heights: {
				sm: 22,
				default: 24,
				lg: 28
			},
			corner: { px: 6 },
			smallCorner: { px: 5 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			darkHover: {
				token: "input",
				alpha: .75
			},
			elevation: "raised",
			focusRing: "soft"
		},
		popover: {
			corner: { px: 10 },
			surface: "translucent",
			blur: 20,
			elevation: "raised"
		},
		tooltip: {
			style: "surface",
			corner: { px: 4 },
			fontSize: 11,
			arrow: false,
			elevation: "raised"
		},
		sheet: {
			surface: "translucent",
			blur: 30,
			elevation: "raised",
			backdrop: 0
		},
		card: {
			corner: { px: 10 },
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
					alpha: .12
				}
			},
			elevation: "none",
			footer: "plain",
			elevated: "raised",
			hoverEdge: {
				light: {
					token: "foreground",
					alpha: .2
				},
				dark: {
					token: "foreground",
					alpha: .24
				}
			},
			hoverSurface: {
				light: {
					token: "foreground",
					alpha: .04
				},
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			kits: "slot"
		},
		badge: {
			height: 18,
			corner: { radius: "4xl" },
			fontSize: 11,
			fontWeight: 600
		},
		slider: {
			trackSize: 4,
			track: {
				light: { token: "input" },
				dark: { token: "input" }
			},
			range: { token: "primary" },
			thumbSize: 16,
			thumb: {
				light: "none",
				dark: "none"
			},
			thumbEdge: {
				light: {
					token: "muted-foreground",
					alpha: .75
				},
				dark: {
					token: "muted-foreground",
					alpha: .75
				}
			},
			thumbElevation: "raised",
			focusRing: "soft"
		},
		toggle: {
			heights: {
				sm: 22,
				default: 24,
				lg: 28
			},
			corner: { px: 6 },
			smallCorner: { px: 5 },
			pressed: {
				light: { token: "background" },
				dark: { token: "border-strong" }
			},
			pressedElevation: "raised",
			pressedEdge: {
				light: { token: "muted-foreground" },
				dark: { token: "muted-foreground" }
			},
			segments: "track",
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			segmentCorner: { px: 5 },
			focusRing: "soft"
		},
		progress: {
			trackSize: 6,
			ends: "round",
			track: {
				light: { token: "input" },
				dark: { token: "input" }
			},
			indicator: { token: "primary" },
			fill: "gradient",
			bevel: "inset"
		},
		otp: {
			size: 36,
			corner: { px: 6 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .6
				}
			},
			bevel: "inset",
			focusRing: "soft"
		},
		drawer: {
			corner: { px: 10 },
			surface: "translucent",
			blur: 30,
			elevation: "raised",
			backdrop: .2,
			handle: {
				token: "muted-foreground",
				alpha: .4
			}
		},
		menubar: {
			corner: { px: 6 },
			itemCorner: { px: 4 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: "none",
				dark: "none"
			},
			highlight: "muted",
			fontWeight: 400
		},
		navigationMenu: {
			corner: { px: 4 },
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			popupCorner: { px: 10 },
			backdrop: .2
		},
		toolbar: {
			corner: { px: 8 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: "none",
				dark: "none"
			},
			pressed: "muted"
		},
		scrollbar: {
			size: 10,
			ends: "round",
			thumb: {
				light: {
					token: "muted-foreground",
					alpha: .5
				},
				dark: {
					token: "muted-foreground",
					alpha: .5
				}
			},
			track: {
				light: "none",
				dark: "none"
			},
			thumbElevation: "none"
		},
		command: {
			corner: { px: 12 },
			itemCorner: { px: 6 },
			surface: "translucent",
			blur: 30
		},
		accordion: {
			divider: {
				light: {
					token: "foreground",
					alpha: .1
				},
				dark: {
					token: "foreground",
					alpha: .1
				}
			},
			fontWeight: 500,
			hoverUnderline: false,
			corner: { px: 6 }
		},
		alert: {
			corner: { px: 10 },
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
					alpha: .12
				}
			},
			elevation: "none"
		},
		avatar: {
			shape: "circle",
			squareCorner: { px: 8 },
			fallback: {
				light: { token: "muted" },
				dark: { token: "muted" }
			}
		},
		skeleton: {
			corner: { px: 6 },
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
			headHeight: 28,
			headWeight: 400,
			divider: {
				light: "none",
				dark: "none"
			},
			hover: {
				light: "none",
				dark: "none"
			},
			selected: {
				light: {
					token: "primary",
					alpha: .15
				},
				dark: {
					token: "primary",
					alpha: .3
				}
			},
			stripe: {
				light: {
					token: "muted",
					alpha: .6
				},
				dark: {
					token: "foreground",
					alpha: .04
				}
			},
			kits: "slot"
		},
		calendar: {
			cell: 28,
			cellCorner: { px: 6 },
			selected: { token: "primary" },
			selectedShape: "circle",
			today: "accent",
			rangeBand: "pill",
			weekdayCase: "upper",
			header: "start",
			timeItemHeight: 22
		},
		motion: { style: "spring" },
		base: {
			radius: { px: 6 },
			control: { px: 6 },
			surface: { px: 10 },
			shadows: "crisp"
		},
		list: {
			corner: { px: 5 },
			selection: "solid",
			hover: "none"
		},
		chip: {
			shape: "pill",
			key: "raised",
			toneText: "kit"
		},
		code: {
			palette: "xcode",
			comments: "normal"
		},
		bubble: {
			shape: "round",
			tail: "soft",
			own: "primary"
		}
	}
};
//#endregion
export { MACOS_LANGUAGE };

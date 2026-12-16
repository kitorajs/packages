//#region src/core/languages/retro.ts
/** Retro (Windows 95 / classic Mac): square corners, bevelled buttons and windows, sunken fields and boxes, a navy highlight. */
const RETRO_LANGUAGE = {
	id: "retro",
	label: "Retro",
	description: "Square corners, bevelled buttons and windows, sunken fields, a navy menu highlight.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .32,
				c: .16,
				h: 265
			},
			neutral: {
				hue: 0,
				chroma: 0
			},
			destructiveHue: 25
		},
		light: {
			foreground: {
				l: 0,
				c: 0,
				h: 0
			},
			destructive: {
				l: .42,
				c: .17,
				h: 27
			},
			background: {
				l: .82,
				c: 0,
				h: 0
			},
			card: {
				l: .82,
				c: 0,
				h: 0
			},
			popover: {
				l: .82,
				c: 0,
				h: 0
			},
			secondary: {
				l: .82,
				c: 0,
				h: 0
			},
			muted: {
				l: .8,
				c: 0,
				h: 0
			},
			accent: {
				l: .8,
				c: 0,
				h: 0
			},
			"muted-foreground": {
				l: .36,
				c: 0,
				h: 0
			},
			border: {
				l: .55,
				c: 0,
				h: 0
			},
			input: {
				l: .55,
				c: 0,
				h: 0
			}
		},
		dark: {
			background: {
				l: .3,
				c: 0,
				h: 0
			},
			card: {
				l: .3,
				c: 0,
				h: 0
			},
			popover: {
				l: .3,
				c: 0,
				h: 0
			},
			secondary: {
				l: .34,
				c: 0,
				h: 0
			},
			muted: {
				l: .38,
				c: 0,
				h: 0
			},
			accent: {
				l: .38,
				c: 0,
				h: 0
			},
			"muted-foreground": {
				l: .8,
				c: 0,
				h: 0
			},
			border: {
				l: .55,
				c: 0,
				h: 0
			},
			input: {
				l: .55,
				c: 0,
				h: 0
			}
		}
	},
	typography: { family: "system" },
	layout: "retro-titlebar",
	slots: {
		button: {
			heights: {
				xs: 22,
				sm: 24,
				md: 28,
				lg: 32,
				xl: 36
			},
			fontSizes: {
				xs: 12,
				sm: 12,
				md: 13,
				lg: 13,
				xl: 14
			},
			fontWeight: 400,
			corner: { px: 0 },
			fill: "flat",
			elevation: "bevel",
			pressStyle: "inset"
		},
		input: {
			height: 26,
			smallHeight: 22,
			largeHeight: 30,
			corner: { px: 0 },
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			readOnly: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			bevel: "sunken",
			focusRing: "solid"
		},
		tabs: {
			style: "segmented",
			height: 28,
			trackCorner: { px: 0 },
			tabCorner: { px: 0 },
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			selected: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			selectedEdge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			selectedElevation: "bevel"
		},
		menu: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: "solid",
			blur: 0,
			highlight: "primary",
			checkmark: "start",
			elevation: "bevel"
		},
		dialog: {
			corner: { px: 0 },
			presentation: "center",
			backdrop: 0,
			elevation: "bevel",
			footer: "plain"
		},
		checkbox: {
			size: 14,
			smallSize: 12,
			largeSize: 18,
			corner: { px: 0 },
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			fill: "flat",
			elevation: "bevel",
			markSize: 10,
			smallMarkSize: 8,
			largeMarkSize: 12,
			focusRing: "solid"
		},
		radio: {
			size: 14,
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			fill: "flat",
			elevation: "none",
			dotSize: 6,
			focusRing: "solid"
		},
		switch: {
			widths: {
				sm: 28,
				default: 36,
				lg: 44
			},
			heights: {
				sm: 14,
				default: 18,
				lg: 22
			},
			thumbs: {
				sm: 10,
				default: 14,
				lg: 18
			},
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			trackOn: { token: "primary" },
			thumb: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			thumbOn: {
				light: { token: "primary-foreground" },
				dark: { token: "primary-foreground" }
			},
			thumbElevation: "bevel",
			focusRing: "solid"
		},
		textarea: {
			minHeight: 56,
			corner: { px: 0 },
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			bevel: "sunken",
			focusRing: "solid"
		},
		select: {
			heights: {
				sm: 22,
				default: 26,
				lg: 30
			},
			corner: { px: 0 },
			smallCorner: { px: 0 },
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			darkHover: { token: "accent" },
			elevation: "bevel",
			focusRing: "solid"
		},
		popover: {
			corner: { px: 0 },
			surface: "solid",
			blur: 0,
			elevation: "bevel"
		},
		tooltip: {
			style: "surface",
			corner: { px: 0 },
			fontSize: 12,
			arrow: false,
			elevation: "bevel"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "bevel",
			backdrop: 0
		},
		card: {
			corner: { px: 0 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: "none",
				dark: "none"
			},
			elevation: "bevel",
			footer: "plain",
			elevated: "bevel",
			hoverEdge: {
				light: { token: "primary" },
				dark: { token: "primary" }
			},
			hoverSurface: {
				light: { token: "accent" },
				dark: { token: "accent" }
			},
			kits: "slot"
		},
		badge: {
			height: 18,
			corner: { px: 0 },
			fontSize: 11,
			fontWeight: 700
		},
		slider: {
			trackSize: 4,
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			range: { token: "primary" },
			thumbSize: 14,
			thumb: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			thumbEdge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			thumbElevation: "bevel",
			focusRing: "solid"
		},
		toggle: {
			heights: {
				sm: 24,
				default: 28,
				lg: 32
			},
			corner: { px: 0 },
			smallCorner: { px: 0 },
			pressed: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			pressedElevation: "bevel",
			pressedEdge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			segments: "joined",
			track: {
				light: "none",
				dark: "none"
			},
			segmentCorner: { px: 0 },
			focusRing: "solid"
		},
		progress: {
			trackSize: 16,
			ends: "square",
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			indicator: { token: "primary" },
			fill: "flat",
			bevel: "sunken"
		},
		otp: {
			size: 32,
			corner: { px: 0 },
			surface: {
				light: { token: "primary-foreground" },
				dark: {
					token: "foreground",
					alpha: .06
				}
			},
			bevel: "sunken",
			focusRing: "solid"
		},
		drawer: {
			corner: { px: 0 },
			surface: "solid",
			blur: 0,
			elevation: "bevel",
			backdrop: 0,
			handle: "none"
		},
		menubar: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			edge: {
				light: "none",
				dark: "none"
			},
			highlight: "primary",
			fontWeight: 400
		},
		navigationMenu: {
			corner: { px: 0 },
			hover: {
				light: {
					token: "foreground",
					alpha: .12
				},
				dark: {
					token: "foreground",
					alpha: .12
				}
			},
			popupCorner: { px: 0 },
			backdrop: 0
		},
		toolbar: {
			corner: { px: 0 },
			surface: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			edge: {
				light: "none",
				dark: "none"
			},
			pressed: "sunken"
		},
		scrollbar: {
			size: 16,
			ends: "square",
			thumb: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			track: {
				light: {
					token: "primary-foreground",
					alpha: .5
				},
				dark: {
					token: "foreground",
					alpha: .12
				}
			},
			thumbElevation: "bevel"
		},
		command: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: "solid",
			blur: 0
		},
		accordion: {
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			fontWeight: 400,
			hoverUnderline: false,
			corner: { px: 0 }
		},
		alert: {
			corner: { px: 0 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: "none",
				dark: "none"
			},
			elevation: "bevel"
		},
		avatar: {
			shape: "square",
			squareCorner: { px: 0 },
			fallback: {
				light: { token: "muted" },
				dark: { token: "muted" }
			}
		},
		skeleton: {
			corner: { px: 0 },
			fill: {
				light: {
					token: "foreground",
					alpha: .12
				},
				dark: {
					token: "foreground",
					alpha: .12
				}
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
			headHeight: 24,
			headWeight: 400,
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			hover: {
				light: "none",
				dark: "none"
			},
			selected: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			stripe: {
				light: "none",
				dark: "none"
			},
			kits: "slot"
		},
		calendar: {
			cell: 24,
			cellCorner: { px: 0 },
			selected: { token: "primary" },
			selectedShape: "square",
			today: "ring",
			rangeBand: "none",
			weekdayCase: "title",
			header: "centered",
			timeItemHeight: 20
		},
		motion: { style: "none" },
		base: {
			radius: { px: 0 },
			control: { px: 0 },
			surface: { px: 0 },
			shadows: "bevel"
		},
		list: {
			corner: { px: 0 },
			selection: "solid",
			hover: "none"
		},
		chip: {
			shape: "square",
			key: "bevel",
			toneText: "ink"
		},
		code: {
			palette: "retro",
			comments: "normal"
		},
		bubble: {
			shape: "square",
			tail: "none",
			own: "kit"
		}
	}
};
//#endregion
export { RETRO_LANGUAGE };

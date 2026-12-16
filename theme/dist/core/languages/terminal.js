//#region src/core/languages/terminal.ts
/** Terminal / brutalist: a monospace face, square everything, hard full-strength edges, no shadows, a green accent. */
const TERMINAL_LANGUAGE = {
	id: "terminal",
	label: "Terminal",
	description: "Monospace, square, hard edges, no shadows, a green accent.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .5,
				c: .15,
				h: 145
			},
			neutral: {
				hue: 145,
				chroma: 0
			},
			destructiveHue: 25
		},
		light: {
			border: {
				l: .3,
				c: 0,
				h: 0
			},
			input: {
				l: .3,
				c: 0,
				h: 0
			}
		},
		dark: {
			border: {
				l: .8,
				c: 0,
				h: 0
			},
			input: {
				l: .8,
				c: 0,
				h: 0
			}
		}
	},
	typography: { family: "mono" },
	layout: "terminal-statusline",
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
				sm: 12,
				md: 13,
				lg: 13,
				xl: 14
			},
			fontWeight: 700,
			corner: { px: 0 },
			fill: "flat",
			elevation: "none",
			pressStyle: "nudge"
		},
		input: {
			height: 32,
			smallHeight: 28,
			largeHeight: 36,
			corner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			readOnly: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			bevel: "none",
			focusRing: "solid"
		},
		tabs: {
			style: "underline",
			height: 32,
			trackCorner: { px: 0 },
			tabCorner: { px: 0 },
			track: {
				light: "none",
				dark: "none"
			},
			selected: {
				light: "none",
				dark: "none"
			},
			selectedEdge: {
				light: "none",
				dark: "none"
			},
			selectedElevation: "none"
		},
		menu: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: "solid",
			blur: 0,
			highlight: "primary",
			checkmark: "start",
			elevation: "raised"
		},
		dialog: {
			corner: { px: 0 },
			presentation: "center",
			backdrop: .5,
			elevation: "raised",
			footer: "plain"
		},
		checkbox: {
			size: 16,
			smallSize: 14,
			largeSize: 20,
			corner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			fill: "flat",
			elevation: "none",
			markSize: 12,
			smallMarkSize: 10,
			largeMarkSize: 14,
			focusRing: "solid"
		},
		radio: {
			size: 16,
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			fill: "flat",
			elevation: "none",
			dotSize: 8,
			focusRing: "solid"
		},
		switch: {
			widths: {
				sm: 28,
				default: 36,
				lg: 44
			},
			heights: {
				sm: 16,
				default: 20,
				lg: 24
			},
			thumbs: {
				sm: 12,
				default: 16,
				lg: 20
			},
			track: {
				light: "none",
				dark: "none"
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
			thumbElevation: "none",
			focusRing: "solid"
		},
		textarea: {
			minHeight: 64,
			corner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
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
			corner: { px: 0 },
			smallCorner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			darkHover: { token: "accent" },
			elevation: "none",
			focusRing: "solid"
		},
		popover: {
			corner: { px: 0 },
			surface: "solid",
			blur: 0,
			elevation: "raised"
		},
		tooltip: {
			style: "inverse",
			corner: { px: 0 },
			fontSize: 12,
			arrow: false,
			elevation: "none"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "raised",
			backdrop: .5
		},
		card: {
			corner: { px: 0 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			elevation: "none",
			footer: "plain",
			elevated: "none",
			hoverEdge: {
				light: { token: "primary" },
				dark: { token: "primary" }
			},
			hoverSurface: {
				light: {
					token: "primary",
					alpha: .08
				},
				dark: {
					token: "primary",
					alpha: .12
				}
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
			thumbSize: 16,
			thumb: {
				light: { token: "background" },
				dark: { token: "background" }
			},
			thumbEdge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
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
			corner: { px: 0 },
			smallCorner: { px: 0 },
			pressed: {
				light: { token: "accent" },
				dark: { token: "accent" }
			},
			pressedElevation: "none",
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
			trackSize: 8,
			ends: "square",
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
			corner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			bevel: "none",
			focusRing: "solid"
		},
		drawer: {
			corner: { px: 0 },
			surface: "solid",
			blur: 0,
			elevation: "raised",
			backdrop: .5,
			handle: "none"
		},
		menubar: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			highlight: "primary",
			fontWeight: 700
		},
		navigationMenu: {
			corner: { px: 0 },
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			popupCorner: { px: 0 },
			backdrop: .5
		},
		toolbar: {
			corner: { px: 0 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			pressed: "tint"
		},
		scrollbar: {
			size: 10,
			ends: "square",
			thumb: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			track: {
				light: "none",
				dark: "none"
			},
			thumbElevation: "none"
		},
		command: {
			corner: { px: 0 },
			itemCorner: { px: 0 },
			surface: "solid",
			blur: 0
		},
		accordion: {
			divider: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			fontWeight: 700,
			hoverUnderline: true,
			corner: { px: 0 }
		},
		alert: {
			corner: { px: 0 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			elevation: "none"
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
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			wave: {
				light: "none",
				dark: "none"
			}
		},
		table: {
			headHeight: 32,
			headWeight: 700,
			divider: {
				light: { token: "foreground" },
				dark: { token: "foreground" }
			},
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			selected: {
				light: { token: "accent" },
				dark: { token: "accent" }
			},
			stripe: {
				light: "none",
				dark: "none"
			},
			kits: "slot"
		},
		calendar: {
			cell: 28,
			cellCorner: { px: 0 },
			selected: { token: "foreground" },
			selectedShape: "square",
			today: "bold",
			rangeBand: "none",
			weekdayCase: "title",
			header: "centered",
			timeItemHeight: 24
		},
		motion: { style: "none" },
		base: {
			radius: { px: 0 },
			control: { px: 0 },
			surface: { px: 0 },
			shadows: "flat"
		},
		list: {
			corner: { px: 0 },
			selection: "inverse",
			hover: "none"
		},
		chip: {
			shape: "square",
			key: "flat",
			toneText: "kit"
		},
		code: {
			palette: "terminal",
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
export { TERMINAL_LANGUAGE };

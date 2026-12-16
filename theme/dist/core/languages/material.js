//#region src/core/languages/material.ts
/** Material 3 (Material You): a baseline purple, pill buttons, filled fields with an active indicator, 28px dialogs, segmented buttons. */
const MATERIAL_LANGUAGE = {
	id: "material",
	label: "Material 3",
	description: "Pill buttons, filled fields with an underline indicator, rounder dialogs and cards, a large switch.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .47,
				c: .13,
				h: 295
			},
			neutral: {
				hue: 295,
				chroma: .01
			},
			destructiveHue: 25
		}
	},
	typography: { family: "brand" },
	layout: "material-appbar",
	slots: {
		button: {
			heights: {
				xs: 28,
				sm: 32,
				md: 40,
				lg: 44,
				xl: 48
			},
			fontSizes: {
				xs: 12,
				sm: 13,
				md: 14,
				lg: 14,
				xl: 15
			},
			fontWeight: 500,
			corner: { px: 20 },
			fill: "flat",
			elevation: "none",
			pressStyle: "nudge"
		},
		input: {
			height: 40,
			smallHeight: 32,
			largeHeight: 48,
			corner: { px: 4 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			readOnly: {
				light: {
					token: "muted",
					alpha: .5
				},
				dark: {
					token: "muted",
					alpha: .5
				}
			},
			bevel: "none",
			focusRing: "underline"
		},
		tabs: {
			style: "underline",
			height: 40,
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
			corner: { px: 4 },
			itemCorner: { px: 0 },
			surface: "solid",
			blur: 0,
			highlight: "accent",
			checkmark: "start",
			elevation: "soft"
		},
		dialog: {
			corner: { px: 28 },
			presentation: "center",
			backdrop: .32,
			elevation: "soft",
			footer: "plain"
		},
		checkbox: {
			size: 18,
			smallSize: 16,
			largeSize: 22,
			corner: { px: 2 },
			surface: {
				light: "none",
				dark: "none"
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
			fill: "flat",
			elevation: "none",
			markSize: 14,
			smallMarkSize: 12,
			largeMarkSize: 16,
			focusRing: "solid"
		},
		radio: {
			size: 20,
			surface: {
				light: "none",
				dark: "none"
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
			fill: "flat",
			elevation: "none",
			dotSize: 10,
			focusRing: "solid"
		},
		switch: {
			widths: {
				sm: 40,
				default: 52,
				lg: 60
			},
			heights: {
				sm: 24,
				default: 32,
				lg: 36
			},
			thumbs: {
				sm: 16,
				default: 24,
				lg: 28
			},
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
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
				light: { token: "muted-foreground" },
				dark: { token: "muted-foreground" }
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
			corner: { px: 4 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			bevel: "none",
			focusRing: "underline"
		},
		select: {
			heights: {
				sm: 32,
				default: 40,
				lg: 48
			},
			corner: { px: 4 },
			smallCorner: { px: 4 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			darkHover: { token: "accent" },
			elevation: "none",
			focusRing: "underline"
		},
		popover: {
			corner: { px: 12 },
			surface: "solid",
			blur: 0,
			elevation: "soft"
		},
		tooltip: {
			style: "inverse",
			corner: { px: 4 },
			fontSize: 12,
			arrow: false,
			elevation: "none"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: .32
		},
		card: {
			corner: { px: 12 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: "none",
				dark: "none"
			},
			elevation: "raised",
			footer: "plain",
			elevated: "raised",
			hoverEdge: {
				light: {
					token: "foreground",
					alpha: .12
				},
				dark: {
					token: "foreground",
					alpha: .12
				}
			},
			hoverSurface: {
				light: {
					token: "foreground",
					alpha: .08
				},
				dark: {
					token: "foreground",
					alpha: .08
				}
			},
			kits: "slot"
		},
		badge: {
			height: 16,
			corner: { radius: "4xl" },
			fontSize: 11,
			fontWeight: 500
		},
		slider: {
			trackSize: 4,
			track: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			range: { token: "primary" },
			thumbSize: 20,
			thumb: {
				light: { token: "primary" },
				dark: { token: "primary" }
			},
			thumbEdge: {
				light: { token: "primary" },
				dark: { token: "primary" }
			},
			thumbElevation: "soft",
			focusRing: "solid"
		},
		toggle: {
			heights: {
				sm: 32,
				default: 40,
				lg: 44
			},
			corner: { px: 20 },
			smallCorner: { px: 16 },
			pressed: {
				light: { token: "secondary" },
				dark: { token: "secondary" }
			},
			pressedElevation: "none",
			pressedEdge: {
				light: { token: "muted-foreground" },
				dark: { token: "muted-foreground" }
			},
			segments: "joined",
			track: {
				light: "none",
				dark: "none"
			},
			segmentCorner: { px: 20 },
			focusRing: "solid"
		},
		progress: {
			trackSize: 4,
			ends: "round",
			track: {
				light: { token: "secondary" },
				dark: { token: "secondary" }
			},
			indicator: { token: "primary" },
			fill: "flat",
			bevel: "none"
		},
		otp: {
			size: 48,
			corner: { px: 4 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			bevel: "none",
			focusRing: "underline"
		},
		drawer: {
			corner: { px: 28 },
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: .32,
			handle: {
				token: "muted-foreground",
				alpha: .4
			}
		},
		menubar: {
			corner: { px: 4 },
			itemCorner: { px: 4 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: "none",
				dark: "none"
			},
			highlight: "accent",
			fontWeight: 500
		},
		navigationMenu: {
			corner: { px: 4 },
			hover: {
				light: {
					token: "foreground",
					alpha: .08
				},
				dark: {
					token: "foreground",
					alpha: .08
				}
			},
			popupCorner: { px: 12 },
			backdrop: .32
		},
		toolbar: {
			corner: { px: 16 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			pressed: "tint"
		},
		scrollbar: {
			size: 8,
			ends: "round",
			thumb: {
				light: {
					token: "muted-foreground",
					alpha: .4
				},
				dark: {
					token: "muted-foreground",
					alpha: .4
				}
			},
			track: {
				light: "none",
				dark: "none"
			},
			thumbElevation: "none"
		},
		command: {
			corner: { px: 16 },
			itemCorner: { px: 8 },
			surface: "solid",
			blur: 0
		},
		accordion: {
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			fontWeight: 500,
			hoverUnderline: false,
			corner: { px: 4 }
		},
		alert: {
			corner: { px: 12 },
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
			squareCorner: { px: 8 },
			fallback: {
				light: { token: "muted" },
				dark: { token: "muted" }
			}
		},
		skeleton: {
			corner: { px: 8 },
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
			headHeight: 56,
			headWeight: 500,
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			hover: {
				light: {
					token: "foreground",
					alpha: .08
				},
				dark: {
					token: "foreground",
					alpha: .08
				}
			},
			selected: {
				light: { token: "secondary" },
				dark: { token: "secondary" }
			},
			stripe: {
				light: "none",
				dark: "none"
			},
			kits: "slot"
		},
		calendar: {
			cell: 40,
			cellCorner: { px: 18 },
			selected: { token: "primary" },
			selectedShape: "circle",
			today: "ring",
			rangeBand: "pill",
			weekdayCase: "upper",
			header: "start",
			timeItemHeight: 40
		},
		motion: { style: "spring" },
		base: {
			radius: { px: 8 },
			control: { px: 4 },
			surface: { px: 12 },
			shadows: "tonal"
		},
		list: {
			corner: { px: 8 },
			selection: "tint",
			hover: "muted"
		},
		chip: {
			shape: "kit",
			key: "flat",
			toneText: "kit"
		},
		code: {
			palette: "material",
			comments: "italic"
		},
		bubble: {
			shape: "kit",
			tail: "kit",
			own: "tinted"
		}
	}
};
//#endregion
export { MATERIAL_LANGUAGE };

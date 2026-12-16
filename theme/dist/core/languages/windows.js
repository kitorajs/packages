//#region src/core/languages/windows.ts
/**
* Windows 11 (Fluent 2, WinUI 3). Colours are generated from Windows' default accent blue (#0067C0), so every text pair is
* contrast-checked; greys are neutral. Segoe UI Variable, 32px controls with a 4px corner, fields with a 2px accent stroke
* along the bottom on focus and no ring, Mica-like translucent menus and flyouts, centred dialogs with a grey footer band,
* an underlined tab strip (the WinUI pivot), a 40x20 toggle switch with an outlined off state, 20px checkboxes and radios.
*/
const WINDOWS_LANGUAGE = {
	id: "windows",
	label: "Windows 11",
	description: "Segoe UI Variable, small square corners, an accent underline on focused fields, Mica-like menus, dialogs with a footer band.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .5,
				c: .16,
				h: 254
			},
			neutral: {
				hue: 254,
				chroma: 0
			},
			destructiveHue: 30
		}
	},
	typography: { family: "windows" },
	layout: "windows-titlebar",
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
				md: 14,
				lg: 14,
				xl: 15
			},
			fontWeight: 400,
			corner: { px: 4 },
			fill: "flat",
			elevation: "soft",
			pressStyle: "inset"
		},
		input: {
			height: 32,
			smallHeight: 28,
			largeHeight: 36,
			corner: { px: 4 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
				}
			},
			readOnly: {
				light: {
					token: "muted",
					alpha: .6
				},
				dark: "none"
			},
			bevel: "none",
			focusRing: "underline"
		},
		tabs: {
			style: "underline",
			height: 32,
			trackCorner: { px: 4 },
			tabCorner: { px: 4 },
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
			corner: { px: 8 },
			itemCorner: { px: 4 },
			surface: "translucent",
			blur: 30,
			highlight: "accent",
			checkmark: "start",
			elevation: "raised"
		},
		dialog: {
			corner: { px: 8 },
			presentation: "center",
			backdrop: .3,
			elevation: "raised",
			footer: "band"
		},
		checkbox: {
			size: 20,
			smallSize: 16,
			largeSize: 24,
			corner: { px: 4 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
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
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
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
			fill: "flat",
			elevation: "none",
			dotSize: 12,
			focusRing: "solid"
		},
		switch: {
			widths: {
				sm: 32,
				default: 40,
				lg: 48
			},
			heights: {
				sm: 16,
				default: 20,
				lg: 24
			},
			thumbs: {
				sm: 10,
				default: 12,
				lg: 16
			},
			track: {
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
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
				}
			},
			bevel: "none",
			focusRing: "underline"
		},
		select: {
			heights: {
				sm: 28,
				default: 32,
				lg: 36
			},
			corner: { px: 4 },
			smallCorner: { px: 4 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
				}
			},
			darkHover: {
				token: "input",
				alpha: .7
			},
			elevation: "soft",
			focusRing: "underline"
		},
		popover: {
			corner: { px: 8 },
			surface: "translucent",
			blur: 30,
			elevation: "raised"
		},
		tooltip: {
			style: "surface",
			corner: { px: 4 },
			fontSize: 12,
			arrow: false,
			elevation: "soft"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "raised",
			backdrop: .3
		},
		card: {
			corner: { px: 8 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: {
					token: "foreground",
					alpha: .08
				},
				dark: {
					token: "foreground",
					alpha: .1
				}
			},
			elevation: "soft",
			footer: "band",
			elevated: "raised",
			hoverEdge: {
				light: {
					token: "foreground",
					alpha: .16
				},
				dark: {
					token: "foreground",
					alpha: .2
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
			thumbSize: 20,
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
			thumbElevation: "soft",
			focusRing: "solid"
		},
		toggle: {
			heights: {
				sm: 28,
				default: 32,
				lg: 36
			},
			corner: { px: 4 },
			smallCorner: { px: 4 },
			pressed: {
				light: { token: "accent" },
				dark: { token: "accent" }
			},
			pressedElevation: "none",
			pressedEdge: {
				light: { token: "primary" },
				dark: { token: "primary" }
			},
			segments: "joined",
			track: {
				light: "none",
				dark: "none"
			},
			segmentCorner: { px: 4 },
			focusRing: "solid"
		},
		progress: {
			trackSize: 3,
			ends: "round",
			track: {
				light: { token: "input" },
				dark: { token: "input" }
			},
			indicator: { token: "primary" },
			fill: "flat",
			bevel: "none"
		},
		otp: {
			size: 40,
			corner: { px: 4 },
			surface: {
				light: { token: "background" },
				dark: {
					token: "input",
					alpha: .5
				}
			},
			bevel: "none",
			focusRing: "underline"
		},
		drawer: {
			corner: { px: 8 },
			surface: "solid",
			blur: 0,
			elevation: "raised",
			backdrop: .3,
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
			highlight: "muted",
			fontWeight: 400
		},
		navigationMenu: {
			corner: { px: 4 },
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			popupCorner: { px: 8 },
			backdrop: .3
		},
		toolbar: {
			corner: { px: 4 },
			surface: {
				light: "none",
				dark: "none"
			},
			edge: {
				light: "none",
				dark: "none"
			},
			pressed: "tint"
		},
		scrollbar: {
			size: 8,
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
			corner: { px: 8 },
			itemCorner: { px: 4 },
			surface: "translucent",
			blur: 30
		},
		accordion: {
			divider: {
				light: { token: "border" },
				dark: { token: "border" }
			},
			fontWeight: 400,
			hoverUnderline: false,
			corner: { px: 4 }
		},
		alert: {
			corner: { px: 4 },
			surface: {
				light: { token: "card" },
				dark: { token: "card" }
			},
			edge: {
				light: {
					token: "foreground",
					alpha: .08
				},
				dark: {
					token: "foreground",
					alpha: .1
				}
			},
			elevation: "none"
		},
		avatar: {
			shape: "circle",
			squareCorner: { px: 4 },
			fallback: {
				light: { token: "muted" },
				dark: { token: "muted" }
			}
		},
		skeleton: {
			corner: { px: 4 },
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
			headHeight: 32,
			headWeight: 600,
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
			cell: 40,
			cellCorner: { px: 4 },
			selected: { token: "primary" },
			selectedShape: "circle",
			today: "ring",
			rangeBand: "pill",
			weekdayCase: "title",
			header: "start",
			timeItemHeight: 32
		},
		motion: { style: "subtle" },
		base: {
			radius: { px: 4 },
			control: { px: 4 },
			surface: { px: 8 },
			shadows: "crisp"
		},
		list: {
			corner: { px: 4 },
			selection: "neutral",
			hover: "muted"
		},
		chip: {
			shape: "kit",
			key: "flat",
			toneText: "kit"
		},
		code: {
			palette: "vscode",
			comments: "normal"
		},
		bubble: {
			shape: "kit",
			tail: "none",
			own: "tinted"
		}
	}
};
//#endregion
export { WINDOWS_LANGUAGE };

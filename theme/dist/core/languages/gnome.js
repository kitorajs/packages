//#region src/core/languages/gnome.ts
/** GNOME (libadwaita): bold rounded buttons, grey filled entries, 12px popovers and dialogs, linked buttons, the Adwaita switch. */
const GNOME_LANGUAGE = {
	id: "gnome",
	label: "GNOME",
	description: "Adwaita: bold rounded buttons, grey filled entries, round popovers and dialogs, linked buttons.",
	tokens: {
		source: "generated",
		config: {
			brand: {
				l: .52,
				c: .15,
				h: 256
			},
			neutral: {
				hue: 256,
				chroma: 0
			},
			destructiveHue: 25
		}
	},
	typography: { family: "system" },
	layout: "gnome-headerbar",
	slots: {
		button: {
			heights: {
				xs: 24,
				sm: 28,
				md: 34,
				lg: 38,
				xl: 42
			},
			fontSizes: {
				xs: 12,
				sm: 13,
				md: 14,
				lg: 14,
				xl: 15
			},
			fontWeight: 700,
			corner: { px: 6 },
			fill: "flat",
			elevation: "none",
			pressStyle: "inset"
		},
		input: {
			height: 34,
			smallHeight: 28,
			largeHeight: 38,
			corner: { px: 6 },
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
			focusRing: "soft"
		},
		tabs: {
			style: "segmented",
			height: 34,
			trackCorner: { px: 8 },
			tabCorner: { px: 6 },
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
			selectedElevation: "soft"
		},
		menu: {
			corner: { px: 12 },
			itemCorner: { px: 6 },
			surface: "solid",
			blur: 0,
			highlight: "accent",
			checkmark: "end",
			elevation: "soft"
		},
		dialog: {
			corner: { px: 12 },
			presentation: "center",
			backdrop: .2,
			elevation: "soft",
			footer: "plain"
		},
		checkbox: {
			size: 20,
			smallSize: 16,
			largeSize: 24,
			corner: { px: 6 },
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
			focusRing: "soft"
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
			dotSize: 8,
			focusRing: "soft"
		},
		switch: {
			widths: {
				sm: 36,
				default: 48,
				lg: 56
			},
			heights: {
				sm: 20,
				default: 26,
				lg: 30
			},
			thumbs: {
				sm: 14,
				default: 20,
				lg: 24
			},
			track: {
				light: { token: "input" },
				dark: { token: "input" }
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
			minHeight: 64,
			corner: { px: 6 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			bevel: "none",
			focusRing: "soft"
		},
		select: {
			heights: {
				sm: 28,
				default: 34,
				lg: 38
			},
			corner: { px: 6 },
			smallCorner: { px: 6 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			darkHover: { token: "accent" },
			elevation: "none",
			focusRing: "soft"
		},
		popover: {
			corner: { px: 12 },
			surface: "solid",
			blur: 0,
			elevation: "soft"
		},
		tooltip: {
			style: "inverse",
			corner: { px: 6 },
			fontSize: 12,
			arrow: false,
			elevation: "soft"
		},
		sheet: {
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: .2
		},
		card: {
			corner: { px: 12 },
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
			footer: "plain",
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
					alpha: .07
				}
			},
			kits: "slot"
		},
		badge: {
			height: 20,
			corner: { radius: "4xl" },
			fontSize: 12,
			fontWeight: 700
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
			focusRing: "soft"
		},
		toggle: {
			heights: {
				sm: 28,
				default: 34,
				lg: 38
			},
			corner: { px: 6 },
			smallCorner: { px: 6 },
			pressed: {
				light: { token: "accent" },
				dark: { token: "accent" }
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
			segmentCorner: { px: 6 },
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
			fill: "flat",
			bevel: "none"
		},
		otp: {
			size: 40,
			corner: { px: 6 },
			surface: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			bevel: "none",
			focusRing: "soft"
		},
		drawer: {
			corner: { px: 12 },
			surface: "solid",
			blur: 0,
			elevation: "soft",
			backdrop: .2,
			handle: {
				token: "muted-foreground",
				alpha: .3
			}
		},
		menubar: {
			corner: { px: 6 },
			itemCorner: { px: 6 },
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
			corner: { px: 6 },
			hover: {
				light: { token: "muted" },
				dark: { token: "muted" }
			},
			popupCorner: { px: 12 },
			backdrop: .2
		},
		toolbar: {
			corner: { px: 6 },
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
			corner: { px: 12 },
			itemCorner: { px: 6 },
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
			corner: { px: 6 }
		},
		alert: {
			corner: { px: 12 },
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
			elevation: "soft"
		},
		avatar: {
			shape: "circle",
			squareCorner: { px: 6 },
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
			headHeight: 34,
			headWeight: 700,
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
			cell: 34,
			cellCorner: { px: 6 },
			selected: { token: "primary" },
			selectedShape: "circle",
			today: "bold",
			rangeBand: "band",
			weekdayCase: "title",
			header: "centered",
			timeItemHeight: 32
		},
		motion: { style: "subtle" },
		base: {
			radius: { px: 6 },
			control: { px: 6 },
			surface: { px: 12 },
			shadows: "crisp"
		},
		list: {
			corner: { px: 6 },
			selection: "tint",
			hover: "muted"
		},
		chip: {
			shape: "pill",
			key: "raised",
			toneText: "kit"
		},
		code: {
			palette: "adwaita",
			comments: "normal"
		},
		bubble: {
			shape: "round",
			tail: "none",
			own: "primary"
		}
	}
};
//#endregion
export { GNOME_LANGUAGE };

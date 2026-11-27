//#region src/dom/code.ts
/** The code token kinds a palette colours (the display kit's `TokenKind` less `plain` and `variable`, which take the text colour). */
const CODE_COLOR_KINDS = [
	"comment",
	"keyword",
	"string",
	"number",
	"function",
	"type",
	"tag",
	"attr",
	"property",
	"operator",
	"punctuation",
	"inserted",
	"deleted"
];
/** Every palette but `kit` (Kitora's own colours, which the readers keep as their fallbacks). */
const CODE_PALETTE_COLORS = {
	github: {
		light: {
			comment: "#59636e",
			keyword: "#cf222e",
			string: "#0a3069",
			number: "#0550ae",
			function: "#814fde",
			type: "#953800",
			tag: "#116329",
			attr: "#0550ae",
			property: "#0550ae",
			operator: "#cf222e",
			punctuation: "#59636e",
			inserted: "#116329",
			deleted: "#82071e"
		},
		dark: {
			comment: "#9198a1",
			keyword: "#ff7b72",
			string: "#a5d6ff",
			number: "#79c0ff",
			function: "#d2a8ff",
			type: "#ffa657",
			tag: "#7ee787",
			attr: "#79c0ff",
			property: "#79c0ff",
			operator: "#ff7b72",
			punctuation: "#9198a1",
			inserted: "#7ee787",
			deleted: "#ffa198"
		}
	},
	xcode: {
		light: {
			comment: "#5d6c79",
			keyword: "#9b2393",
			string: "#c41a16",
			number: "#1c00cf",
			function: "#326d74",
			type: "#0b4f79",
			tag: "#9b2393",
			attr: "#815f03",
			property: "#326d74",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#1f7a2e",
			deleted: "#c41a16"
		},
		dark: {
			comment: "#7f8c98",
			keyword: "#fc5fa3",
			string: "#fc6a5d",
			number: "#d0bf69",
			function: "#67b7a4",
			type: "#5dd8ff",
			tag: "#fc5fa3",
			attr: "#bf8555",
			property: "#67b7a4",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#67b7a4",
			deleted: "#fc6a5d"
		}
	},
	vscode: {
		light: {
			comment: "#008000",
			keyword: "#0000ff",
			string: "#a31515",
			number: "#007e51",
			function: "#795e26",
			type: "#1b7791",
			tag: "#800000",
			attr: "#de0000",
			property: "#001080",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#007e51",
			deleted: "#a31515"
		},
		dark: {
			comment: "#6a9955",
			keyword: "#569cd6",
			string: "#ce9178",
			number: "#b5cea8",
			function: "#dcdcaa",
			type: "#4ec9b0",
			tag: "#569cd6",
			attr: "#9cdcfe",
			property: "#9cdcfe",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#b5cea8",
			deleted: "#ce9178"
		}
	},
	material: {
		light: {
			comment: "#5e717a",
			keyword: "#7848fa",
			string: "#557810",
			number: "#c63f15",
			function: "#4e6ea3",
			type: "#a65b00",
			tag: "#d52526",
			attr: "#a65b00",
			property: "#606e87",
			operator: "#007a82",
			punctuation: "#007a82",
			inserted: "#557810",
			deleted: "#d52526"
		},
		dark: {
			comment: "#7a8a92",
			keyword: "#c792ea",
			string: "#c3e88d",
			number: "#f78c6c",
			function: "#82aaff",
			type: "#ffcb6b",
			tag: "#f07178",
			attr: "#ffcb6b",
			property: "#b2ccd6",
			operator: "#89ddff",
			punctuation: "#89ddff",
			inserted: "#c3e88d",
			deleted: "#f07178"
		}
	},
	adwaita: {
		light: {
			comment: "#5e5c64",
			keyword: "#9141ac",
			string: "#c24200",
			number: "#146cd2",
			function: "#007e48",
			type: "#c44100",
			tag: "#1a5fb4",
			attr: "#813d9c",
			property: "#146cd2",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#007e48",
			deleted: "#c01c28"
		},
		dark: {
			comment: "#9a9996",
			keyword: "#dc8add",
			string: "#ffbe6f",
			number: "#99c1f1",
			function: "#8ff0a4",
			type: "#f9f06b",
			tag: "#62a0ea",
			attr: "#cdab8f",
			property: "#99c1f1",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#8ff0a4",
			deleted: "#f66151"
		}
	},
	retro: {
		light: {
			comment: "#005556",
			keyword: "#000080",
			string: "#800080",
			number: "#504e00",
			function: "#800000",
			type: "#000080",
			tag: "#800000",
			attr: "#005900",
			property: "#000080",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#005900",
			deleted: "#800000"
		},
		dark: {
			comment: "#c0c0c0",
			keyword: "#ffffff",
			string: "#55ffff",
			number: "#ffff55",
			function: "#55ff55",
			type: "#ffffff",
			tag: "#ff7dff",
			attr: "#55ff55",
			property: "#ffff55",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#55ff55",
			deleted: "#ff918a"
		}
	},
	terminal: {
		light: {
			comment: "#6d6d6d",
			keyword: "#af00af",
			string: "#008000",
			number: "#a85900",
			function: "#005faf",
			type: "#007a7a",
			tag: "#af0000",
			attr: "#5f5f00",
			property: "#005faf",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#008000",
			deleted: "#af0000"
		},
		dark: {
			comment: "#8a8a8a",
			keyword: "#ff87ff",
			string: "#87ff87",
			number: "#ffd75f",
			function: "#87afff",
			type: "#5fffff",
			tag: "#ff8787",
			attr: "#d7d787",
			property: "#87afff",
			operator: "currentColor",
			punctuation: "currentColor",
			inserted: "#87ff87",
			deleted: "#ff8787"
		}
	}
};
//#endregion
export { CODE_COLOR_KINDS, CODE_PALETTE_COLORS };

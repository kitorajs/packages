//#region src/core/ansi.ts
/** The one shared "no attributes" style; spans compare styles by reference, so reuse this. */
const ANSI_PLAIN_STYLE = /* @__PURE__ */ Object.freeze({});
/** An unfinished escape longer than this is junk (or a binary stream): drop it instead of buffering forever. */
const ANSI_MAX_PENDING_SEQUENCE = 512;
const ESC = "\x1B";
const BEL = "\x07";
/** Creates a streaming ANSI parser that turns raw terminal output into styled text tokens, chunk by chunk. */
function createAnsiParser() {
	let style = ANSI_PLAIN_STYLE;
	let pending = "";
	function feed(chunk) {
		const input = pending + chunk;
		pending = "";
		const out = [];
		let textStart = -1;
		const flushText = (end) => {
			if (textStart >= 0 && end > textStart) out.push({
				type: "text",
				text: input.slice(textStart, end),
				style
			});
			textStart = -1;
		};
		let i = 0;
		while (i < input.length) {
			const ch = input[i];
			const code = input.charCodeAt(i);
			if (ch === ESC) {
				flushText(i);
				const end = escapeEnd(input, i);
				if (end === -1) {
					const rest = input.slice(i);
					pending = rest.length > 512 ? "" : rest;
					return out;
				}
				const token = applyEscape(input.slice(i, end));
				if (token) out.push(token);
				i = end;
				continue;
			}
			if (code < 32 || code === 127) {
				flushText(i);
				if (ch === "\n") out.push({ type: "newline" });
				else if (ch === "\r") out.push({ type: "carriage-return" });
				else if (ch === "\b") out.push({ type: "backspace" });
				else if (ch === "	") out.push({ type: "tab" });
				i++;
				continue;
			}
			if (textStart < 0) textStart = i;
			i++;
		}
		flushText(input.length);
		return out;
	}
	/** Interpret one complete escape sequence; SGR updates `style` and yields no token. */
	function applyEscape(seq) {
		if (seq[1] !== "[") return void 0;
		const final = seq[seq.length - 1];
		const body = seq.slice(2, -1);
		if (body.startsWith("?") || body.startsWith(">") || body.startsWith("=")) return void 0;
		if (final === "m") {
			style = applySgr(style, body);
			return;
		}
		const first = body === "" ? 0 : Number.parseInt(body.split(";")[0] ?? "0", 10) || 0;
		if (final === "K") return {
			type: "erase-line",
			mode: first
		};
		if (final === "J") return {
			type: "erase-display",
			mode: first
		};
		if (final === "H" || final === "f") return { type: "cursor-home" };
	}
	return {
		feed,
		get style() {
			return style;
		},
		reset() {
			style = ANSI_PLAIN_STYLE;
			pending = "";
		}
	};
}
/** Index one past the end of the escape starting at `start`, or -1 when the chunk ends mid-sequence. */
function escapeEnd(input, start) {
	const kind = input[start + 1];
	if (kind === void 0) return -1;
	if (kind === "[") {
		for (let j = start + 2; j < input.length; j++) {
			const c = input.charCodeAt(j);
			if (c >= 64 && c <= 126) return j + 1;
		}
		return -1;
	}
	if (kind === "]" || kind === "P" || kind === "_" || kind === "^") {
		for (let j = start + 2; j < input.length; j++) {
			if (input[j] === BEL) return j + 1;
			if (input[j] === ESC) {
				if (j + 1 >= input.length) return -1;
				if (input[j + 1] === "\\") return j + 2;
			}
		}
		return -1;
	}
	if (kind === "(" || kind === ")" || kind === "#") return start + 3 <= input.length ? start + 3 : -1;
	return start + 2;
}
/** Apply one SGR parameter list (the part between `ESC[` and `m`) to `prev`. */
function applySgr(prev, params) {
	const codes = (params === "" ? "0" : params.replace(/:{2}/g, ":").replace(/:/g, ";")).split(";").map((p) => p === "" ? 0 : Number.parseInt(p, 10));
	let next = { ...prev };
	let changed = false;
	for (let i = 0; i < codes.length; i++) {
		const c = codes[i] ?? 0;
		changed = true;
		if (c === 0) next = {};
		else if (c === 1) next.bold = true;
		else if (c === 2) next.dim = true;
		else if (c === 3) next.italic = true;
		else if (c === 4) next.underline = true;
		else if (c === 7) next.inverse = true;
		else if (c === 9) next.strike = true;
		else if (c === 22) next.bold = next.dim = void 0;
		else if (c === 23) next.italic = void 0;
		else if (c === 24) next.underline = void 0;
		else if (c === 27) next.inverse = void 0;
		else if (c === 29) next.strike = void 0;
		else if (c >= 30 && c <= 37) next.fg = c - 30;
		else if (c >= 90 && c <= 97) next.fg = c - 90 + 8;
		else if (c === 39) next.fg = void 0;
		else if (c >= 40 && c <= 47) next.bg = c - 40;
		else if (c >= 100 && c <= 107) next.bg = c - 100 + 8;
		else if (c === 49) next.bg = void 0;
		else if (c === 38 || c === 48) {
			const [color, used] = extendedColor(codes, i + 1);
			if (c === 38) next.fg = color;
			else next.bg = color;
			i += used;
		}
	}
	if (!changed) return prev;
	return isPlain(next) ? ANSI_PLAIN_STYLE : stripUndefined(next);
}
/** Read `5;n` or `2;r;g;b` at `at`; returns the colour and how many codes it consumed. */
function extendedColor(codes, at) {
	const mode = codes[at];
	if (mode === 5) {
		const n = codes[at + 1];
		return [n !== void 0 && n >= 0 && n <= 255 ? n : void 0, 2];
	}
	if (mode === 2) {
		const [r = 0, g = 0, b = 0] = [
			codes[at + 1],
			codes[at + 2],
			codes[at + 3]
		];
		return [rgbHex(r, g, b), 4];
	}
	return [void 0, 1];
}
function stripUndefined(s) {
	const out = {};
	if (s.fg !== void 0) out.fg = s.fg;
	if (s.bg !== void 0) out.bg = s.bg;
	if (s.bold) out.bold = true;
	if (s.dim) out.dim = true;
	if (s.italic) out.italic = true;
	if (s.underline) out.underline = true;
	if (s.inverse) out.inverse = true;
	if (s.strike) out.strike = true;
	return out;
}
function isPlain(s) {
	return s.fg === void 0 && s.bg === void 0 && !s.bold && !s.dim && !s.italic && !s.underline && !s.inverse && !s.strike;
}
function rgbHex(r, g, b) {
	const h = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
	return `#${h(r)}${h(g)}${h(b)}`;
}
/** Cube steps of the xterm 256-colour palette (indices 16..231). */
const CUBE_STEPS = [
	0,
	95,
	135,
	175,
	215,
	255
];
/** The CSS colour for palette index 16..255 (the fixed part of the xterm palette). 0..15 are themeable and handled by {@link ansiColorCss}. */
function ansi256Hex(index) {
	if (index >= 232) {
		const v = 8 + (index - 232) * 10;
		return rgbHex(v, v, v);
	}
	const n = index - 16;
	return rgbHex(CUBE_STEPS[Math.floor(n / 36) % 6] ?? 0, CUBE_STEPS[Math.floor(n / 6) % 6] ?? 0, CUBE_STEPS[n % 6] ?? 0);
}
/**
* The fallback 16-colour palette (xterm-ish), used when a theme sets no `--terminal-ansi-N`
* variable. Themes override per index through CSS custom properties, so the parser output never
* bakes in one look.
*/
const ANSI_FALLBACK_PALETTE = [
	"#1e1e1e",
	"#cd3131",
	"#0dbc79",
	"#e5e510",
	"#2472c8",
	"#bc3fbc",
	"#11a8cd",
	"#e5e5e5",
	"#666666",
	"#f14c4c",
	"#23d18b",
	"#f5f543",
	"#3b8eea",
	"#d670d6",
	"#29b8db",
	"#ffffff"
];
/** CSS custom-property names a theme sets: `--terminal-ansi-0`..`15`, plus fg/bg for default and inverse text. */
const TERMINAL_CSS_VARS = {
	ansi: (i) => `--terminal-ansi-${i}`,
	foreground: "--terminal-fg",
	background: "--terminal-bg",
	cursor: "--terminal-cursor",
	selection: "--terminal-selection"
};
/** CSS for one colour: palette 0..15 go through the theme variable (with the fallback), 16..255 and truecolor are literal. */
function ansiColorCss(color) {
	if (typeof color === "string") return color;
	if (color < 16) return `var(${TERMINAL_CSS_VARS.ansi(color)}, ${ANSI_FALLBACK_PALETTE[color] ?? "inherit"})`;
	return ansi256Hex(color);
}
/** Map a style to inline CSS. Returns `undefined` for the plain style, so most spans carry no style attribute. */
function ansiStyleCss(style) {
	if (style === ANSI_PLAIN_STYLE) return void 0;
	const css = {};
	let fg = style.fg === void 0 ? void 0 : ansiColorCss(style.fg);
	let bg = style.bg === void 0 ? void 0 : ansiColorCss(style.bg);
	if (style.inverse) {
		const swappedFg = bg ?? `var(${TERMINAL_CSS_VARS.background}, #1e1e1e)`;
		bg = fg ?? `var(${TERMINAL_CSS_VARS.foreground}, #e5e5e5)`;
		fg = swappedFg;
	}
	if (fg) css.color = fg;
	if (bg) css.backgroundColor = bg;
	if (style.bold) css.fontWeight = 700;
	if (style.italic) css.fontStyle = "italic";
	if (style.dim) css.opacity = .7;
	const deco = [style.underline ? "underline" : "", style.strike ? "line-through" : ""].filter(Boolean).join(" ");
	if (deco) css.textDecoration = deco;
	return css;
}
/** Strip every escape and control character except newlines: the plain text a "copy" should yield. */
function stripAnsi(text) {
	const parser = createAnsiParser();
	let out = "";
	for (const t of parser.feed(text)) if (t.type === "text") out += t.text;
	else if (t.type === "newline") out += "\n";
	else if (t.type === "tab") out += "	";
	return out;
}
/** The SGR codes that recreate `style` from a reset; `""` for the plain style. */
function ansiStyleSgr(style) {
	const codes = [];
	if (style.bold) codes.push("1");
	if (style.dim) codes.push("2");
	if (style.italic) codes.push("3");
	if (style.underline) codes.push("4");
	if (style.inverse) codes.push("7");
	if (style.strike) codes.push("9");
	const color = (c, base, bright, ext) => {
		if (typeof c === "string") {
			const n = Number.parseInt(c.slice(1), 16);
			codes.push(`${ext};2;${n >> 16 & 255};${n >> 8 & 255};${n & 255}`);
		} else if (c < 8) codes.push(String(base + c));
		else if (c < 16) codes.push(String(bright + c - 8));
		else codes.push(`${ext};5;${c}`);
	};
	if (style.fg !== void 0) color(style.fg, 30, 90, 38);
	if (style.bg !== void 0) color(style.bg, 40, 100, 48);
	return codes.join(";");
}
/** Serialise spans back to an ANSI string (re-printing a prompt, exporting with colour). */
function ansiSpansToString(spans) {
	let out = "";
	for (const span of spans) {
		const sgr = ansiStyleSgr(span.style);
		out += sgr ? `${ESC}[${sgr}m${span.text}${ESC}[0m` : span.text;
	}
	return out;
}
//#endregion
export { ANSI_FALLBACK_PALETTE, ANSI_MAX_PENDING_SEQUENCE, ANSI_PLAIN_STYLE, TERMINAL_CSS_VARS, ansi256Hex, ansiColorCss, ansiSpansToString, ansiStyleCss, ansiStyleSgr, applySgr, createAnsiParser, stripAnsi };

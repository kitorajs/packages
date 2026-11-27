//#region src/core/mask.ts
/** The built-in tokens (Mantine's alphabet): `9` digit, `a` letter, `A` letter upper-cased, `*` letter or digit, `#` digit or sign. */
const MASK_TOKENS = {
	"9": { pattern: /\d/ },
	a: { pattern: /[A-Za-z]/ },
	A: {
		pattern: /[A-Za-z]/,
		transform: (char) => char.toUpperCase()
	},
	"*": { pattern: /[A-Za-z0-9]/ },
	"#": { pattern: /[\d+-]/ }
};
const DEFAULT_PLACEHOLDER = "_";
const NUMERIC_SOURCES = /* @__PURE__ */ new Set([
	"\\d",
	"[0-9]",
	"[\\d]"
]);
function normalizeToken(input) {
	return input instanceof RegExp ? { pattern: input } : input;
}
function isNumericPattern(pattern) {
	return NUMERIC_SOURCES.has(pattern.source);
}
/** Tests one character against a pattern without the `g` / `y` flags' `lastIndex` state. */
function accepts(pattern, char) {
	pattern.lastIndex = 0;
	return pattern.test(char);
}
/**
* Reads a static mask into slots. In a string, each token character becomes a slot, `\` makes the next character
* a literal and `?` marks every slot after it optional. In an array, a `RegExp` is a slot and every character of
* a string is a literal.
*/
function parseMask(mask, tokens) {
	const alphabet = { ...MASK_TOKENS };
	if (tokens) for (const [key, value] of Object.entries(tokens)) alphabet[key] = normalizeToken(value);
	const slots = [];
	let optional = false;
	if (typeof mask === "string") for (let i = 0; i < mask.length; i++) {
		const char = mask[i];
		if (char === "\\") {
			i++;
			if (i < mask.length) slots.push({
				kind: "literal",
				char: mask[i],
				optional
			});
			continue;
		}
		if (char === "?" && !alphabet[char]) {
			optional = true;
			continue;
		}
		const token = alphabet[char];
		if (token) slots.push({
			kind: "token",
			token,
			optional,
			numeric: isNumericPattern(token.pattern)
		});
		else slots.push({
			kind: "literal",
			char,
			optional
		});
	}
	else for (const part of mask) if (part instanceof RegExp) slots.push({
		kind: "token",
		token: { pattern: part },
		optional: false,
		numeric: isNumericPattern(part)
	});
	else for (const char of part) slots.push({
		kind: "literal",
		char,
		optional: false
	});
	let capacity = 0;
	let required = 0;
	let numeric = true;
	for (const slot of slots) {
		if (slot.kind !== "token") continue;
		capacity++;
		if (!slot.optional) required++;
		if (!slot.numeric) numeric = false;
	}
	return {
		slots,
		capacity,
		required,
		numeric: numeric && capacity > 0
	};
}
/** The static mask for a raw value: a function mask is called with it, a static one is returned as is. */
function resolveMask(mask, raw) {
	return typeof mask === "function" ? mask(raw) : mask;
}
/** The parsed mask for a raw value (see {@link resolveMask}). */
function parseMaskFor(mask, raw, tokens) {
	return parseMask(resolveMask(mask, raw), tokens);
}
/** Runs one character through the global transform and the slot's own test and transform; `null` when refused. */
function acceptChar(slot, char, transform) {
	const next = transform ? transform(char) : char;
	if (next.length !== 1 || !accepts(slot.token.pattern, next)) return null;
	return slot.token.transform ? slot.token.transform(next) : next;
}
/** Fills raw characters into the token slots in order (refused characters are dropped, the rest is cut at capacity). */
function fillRaw(raw, parsed, transform) {
	const filled = [];
	const tokenSlots = parsed.slots.filter((slot) => slot.kind === "token");
	for (const char of raw) {
		const slot = tokenSlots[filled.length];
		if (!slot) break;
		const accepted = acceptChar(slot, char, transform);
		if (accepted !== null) filled.push(accepted);
	}
	return filled;
}
function layout(filled, parsed, options) {
	const showPlaceholder = options.showPlaceholder ?? false;
	const placeholderChar = options.placeholderChar ?? DEFAULT_PLACEHOLDER;
	let display = "";
	let pending = "";
	let index = 0;
	let stoppedAt = null;
	for (const slot of parsed.slots) {
		if (slot.kind === "literal") {
			if (showPlaceholder && !slot.optional) display += slot.char;
			else pending += slot.char;
			continue;
		}
		const char = filled[index++];
		if (char !== void 0) {
			display += pending + char;
			pending = "";
		} else if (showPlaceholder && !slot.optional) display += placeholderChar;
		else {
			stoppedAt = slot;
			break;
		}
	}
	if (filled.length > 0 && (stoppedAt === null || options.eager && !stoppedAt.optional)) display += pending;
	return display;
}
/**
* Lays `raw` into the mask. Only token characters count: a character a slot refuses is dropped (so a raw value
* with stray spaces still formats), and characters past the last slot are cut.
*/
function applyMask(raw, mask, options = {}) {
	const parsed = parseMaskFor(mask, raw, options.tokens);
	const filled = fillRaw(raw, parsed, options.transform);
	return {
		display: layout(filled, parsed, options),
		raw: filled.join(""),
		complete: filled.length >= parsed.required
	};
}
/**
* Aligns a display string with the slots from `startSlot` and returns the token characters it holds. A
* character equal to the literal at the current slot is taken as that literal, a literal missing from the text
* is skipped, a character the slot refuses is dropped. So a formatted paste (`"(555) 123-4567"`) and a raw one
* (`"5551234567"`) read the same.
*/
function alignToSlots(text, parsed, startSlot, options) {
	const out = [];
	let slotIndex = startSlot;
	const placeholder = options.placeholderChar;
	for (const char of text) {
		if (slotIndex >= parsed.slots.length) break;
		if (placeholder !== void 0 && char === placeholder) continue;
		while (slotIndex < parsed.slots.length) {
			const slot = parsed.slots[slotIndex];
			if (slot.kind === "literal") {
				slotIndex++;
				if (slot.char === char) break;
				continue;
			}
			const accepted = acceptChar(slot, char, options.transform);
			if (accepted !== null) {
				out.push(accepted);
				slotIndex++;
			}
			break;
		}
	}
	return out;
}
/** Reads the raw value back out of a display string (or any text: formatted, raw or mixed). */
function unmask(display, mask, options = {}) {
	return alignToSlots(display, typeof mask === "function" ? parseMaskFor(mask, roughRaw(display, mask, options), options.tokens) : parseMask(mask, options.tokens), 0, options).join("");
}
/** For a function mask: the raw value read with the mask the text's own characters choose (two passes settle it). */
function roughRaw(text, mask, options) {
	return alignToSlots(text, parseMask(mask(alignToSlots(text, parseMask(mask(""), options.tokens), 0, options).join("")), options.tokens), 0, options).join("");
}
/** Every required slot of the mask is filled by `raw`. */
function isMaskComplete(raw, mask, options = {}) {
	return applyMask(raw, mask, options).complete;
}
/** How many token characters sit before `caret` in `display` (the caret's place in the raw value). */
function tokensBefore(display, caret, mask, options = {}) {
	const parsed = parseMaskFor(mask, unmask(display, mask, options), options.tokens);
	return alignToSlots(display.slice(0, Math.max(0, caret)), parsed, 0, options).length;
}
/**
* The index in `display` just after its `count`-th token character, or 0 when `count` is 0. With the placeholder
* pattern shown, the caret moves on past the literals that follow (the leading ones too), to the next empty slot.
*/
function caretAfterTokens(display, count, mask, options = {}) {
	const raw = unmask(display, mask, options);
	return caretInSlots(parseMaskFor(mask, raw, options.tokens), display.length, Math.min(count, raw.length), raw.length, options.showPlaceholder ?? false);
}
/**
* `layout` writes a prefix of the slots, one character each, so display index i is slot i. After the last typed
* character the caret goes to the end of the display (past closing or eager literals), unless the placeholder
* pattern is shown, where it goes to the next empty slot.
*/
function caretInSlots(parsed, length, count, rawLength, showPlaceholder) {
	if (!showPlaceholder && count > 0 && count >= rawLength) return length;
	let position = 0;
	if (count > 0) {
		position = length;
		let seen = 0;
		for (let i = 0; i < parsed.slots.length && i < length; i++) {
			if (parsed.slots[i].kind !== "token") continue;
			seen++;
			if (seen === count) {
				position = i + 1;
				break;
			}
		}
	}
	if (showPlaceholder) while (position < length && parsed.slots[position]?.kind === "literal") position++;
	return position;
}
/**
* Where the caret goes after an edit: after the same number of token characters it was after in the edited
* text. `edited` is the input's text right after the browser applied the edit, `caret` its caret there, and
* `next` the reformatted display.
*/
function caretAfterEdit(edited, next, caret, mask, options = {}) {
	return caretAfterTokens(next, tokensBefore(edited, caret, mask, options), mask, options);
}
function result(raw, mask, rawCaret, options) {
	const next = applyMask(raw, mask, options);
	const parsed = parseMaskFor(mask, next.raw, options.tokens);
	const count = Math.min(rawCaret, next.raw.length);
	return {
		...next,
		caret: caretInSlots(parsed, next.display.length, count, next.raw.length, options.showPlaceholder ?? false),
		rawCaret: count
	};
}
/**
* Re-formats the text the browser left in the input after any edit (typing, a paste, a cut, autofill, undo,
* a drop) and keeps the caret after the same token character. Typing into a value that already fills every
* slot is refused (the previous value comes back with the caret where it was), so a full card number does not
* shift its digits off the end; any other edit that brings too many characters is cut at the last slot.
*/
function maskInputChange(edited, caret, previous, mask, options = {}) {
	const before = unmask(previous.display, mask, options);
	if (previous.selectionStart === previous.selectionEnd && edited.length > previous.display.length && before.length >= parseMaskFor(mask, before, options.tokens).capacity) return {
		...applyMask(before, mask, options),
		caret: previous.selectionStart,
		rawCaret: tokensBefore(previous.display, previous.selectionStart, mask, options)
	};
	return result(unmask(edited, mask, options), mask, tokensBefore(edited, caret, mask, options), options);
}
/**
* Backspace with the masks' rule: with a selection, the token characters in it are removed; with a caret, the
* token character before it is removed, even when a literal sits right before the caret (so Backspace over a
* space or a bracket deletes the digit before it, instead of only moving the caret).
*/
function maskDeleteBackward(state, mask, options = {}) {
	return deleteRange(state, mask, options, -1);
}
/** Delete with the masks' rule: as {@link maskDeleteBackward}, removing the token character after the caret. */
function maskDeleteForward(state, mask, options = {}) {
	return deleteRange(state, mask, options, 1);
}
function deleteRange(state, mask, options, direction) {
	const raw = unmask(state.display, mask, options);
	const start = tokensBefore(state.display, Math.min(state.selectionStart, state.selectionEnd), mask, options);
	const end = tokensBefore(state.display, Math.max(state.selectionStart, state.selectionEnd), mask, options);
	if (start !== end) return result(raw.slice(0, start) + raw.slice(end), mask, start, options);
	if (direction < 0) {
		if (start === 0) return result(raw, mask, 0, options);
		return result(raw.slice(0, start - 1) + raw.slice(start), mask, start - 1, options);
	}
	if (start >= raw.length) return result(raw, mask, start, options);
	return result(raw.slice(0, start) + raw.slice(start + 1), mask, start, options);
}
/**
* Inserts text (typed or pasted) at the selection. The text is aligned with the mask from the slot the caret is
* at, so a formatted paste lines up its literals and a raw one fills slot by slot; a full field refuses more.
*/
function maskInsert(state, text, mask, options = {}) {
	const raw = unmask(state.display, mask, options);
	const start = tokensBefore(state.display, Math.min(state.selectionStart, state.selectionEnd), mask, options);
	const end = tokensBefore(state.display, Math.max(state.selectionStart, state.selectionEnd), mask, options);
	const kept = raw.slice(0, start) + raw.slice(end);
	const parsed = parseMaskFor(mask, kept, options.tokens);
	let slotIndex = 0;
	let seen = 0;
	while (slotIndex < parsed.slots.length && seen < start) {
		if (parsed.slots[slotIndex].kind === "token") seen++;
		slotIndex++;
	}
	const inserted = alignToSlots(text, parsed, slotIndex, options).join("");
	const room = Math.max(0, parsed.capacity - kept.length);
	if (inserted.length > 0 && room === 0) return {
		...applyMask(raw, mask, options),
		caret: Math.min(state.selectionStart, state.selectionEnd),
		rawCaret: start
	};
	const piece = inserted.slice(0, room);
	return result(kept.slice(0, start) + piece + kept.slice(start), mask, start + piece.length, options);
}
//#endregion
export { MASK_TOKENS, applyMask, caretAfterEdit, caretAfterTokens, isMaskComplete, maskDeleteBackward, maskDeleteForward, maskInputChange, maskInsert, parseMask, parseMaskFor, resolveMask, tokensBefore, unmask };

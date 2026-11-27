import { MOD_BITS, parseBinding, resolveChord } from "../core/binding.js";
//#region src/react/testing.ts
/** `KeyboardEvent` fields for one chord on `platform` (`Mod` resolved). Letters are sent lower-case, as a keyboard does. */
function chordEventInit(chord, platform) {
	const resolved = resolveChord(chord, platform);
	const bits = resolved.modifiers;
	const key = resolved.by === "code" ? "" : resolved.value === "Space" ? " " : resolved.value;
	return {
		key,
		code: resolved.by === "code" ? resolved.value : key.length === 1 && /[a-z]/.test(key) ? `Key${key.toUpperCase()}` : "",
		ctrlKey: (bits & MOD_BITS.Ctrl) !== 0,
		metaKey: (bits & MOD_BITS.Meta) !== 0,
		altKey: (bits & MOD_BITS.Alt) !== 0,
		shiftKey: (bits & MOD_BITS.Shift) !== 0,
		bubbles: true,
		cancelable: true,
		composed: true
	};
}
/**
* Presses `binding` on `target` (default: the focused element, else `document.body`):
* a keydown and a keyup per chord. Returns the keydown events, so a test can
* read `defaultPrevented` (consumed, K44).
*/
function press(binding, options = {}) {
	const platform = options.platform ?? "win";
	const target = options.target ?? document.activeElement ?? document.body;
	return parseBinding(binding).map((chord) => {
		const init = chordEventInit(chord, platform);
		const down = new KeyboardEvent("keydown", init);
		target.dispatchEvent(down);
		target.dispatchEvent(new KeyboardEvent("keyup", init));
		return down;
	});
}
/** Presses and holds one key (`Meta`, `Control`, `Shift`) until the returned function releases it. */
function hold(key, options = {}) {
	const target = options.target ?? document.activeElement ?? document.body;
	const init = {
		key,
		code: key === "Meta" ? "MetaLeft" : key === "Control" ? "ControlLeft" : key === "Shift" ? "ShiftLeft" : key === "Alt" ? "AltLeft" : "",
		metaKey: key === "Meta",
		ctrlKey: key === "Control",
		shiftKey: key === "Shift",
		altKey: key === "Alt",
		bubbles: true,
		cancelable: true
	};
	target.dispatchEvent(new KeyboardEvent("keydown", init));
	return () => {
		target.dispatchEvent(new KeyboardEvent("keyup", {
			...init,
			metaKey: false,
			ctrlKey: false,
			shiftKey: false,
			altKey: false
		}));
	};
}
//#endregion
export { chordEventInit, hold, press };

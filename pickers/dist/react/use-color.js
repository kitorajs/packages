"use client";
import { formatHex, hsvaToRgba, normalizeHex, parseColor, rgbaToHsva } from "../core/color.js";
import { useControllableState } from "./use-controllable-state.js";
import { useState } from "react";
//#region src/react/use-color.ts
/** What an empty or unparseable colour shows as. */
const FALLBACK_HEX = "#000000";
/** HSV for a colour string, black when it does not parse. */
function toHsva(value) {
	return rgbaToHsva(parseColor(value) ?? {
		r: 0,
		g: 0,
		b: 0,
		a: 1
	});
}
/** Canonical hex of an HSV colour. */
const hexOf = (hsva) => formatHex(hsvaToRgba(hsva));
/** The headless colour picker state (see file header). */
function useColor({ value: controlled, defaultValue = FALLBACK_HEX, onChange, alpha = true }) {
	const [value, setValue] = useControllableState({
		value: controlled,
		defaultValue,
		onChange
	});
	const [state, setState] = useState(() => ({
		source: value,
		hsva: toHsva(value)
	}));
	if (state.source !== value) setState({
		source: value,
		hsva: normalizeHex(value) === hexOf(state.hsva) ? state.hsva : toHsva(value)
	});
	const hsva = alpha ? state.hsva : {
		...state.hsva,
		a: 1
	};
	const setHsva = (next) => {
		const n = alpha ? next : {
			...next,
			a: 1
		};
		const out = hexOf(n);
		setState({
			source: out,
			hsva: n
		});
		if (out !== normalizeHex(value)) setValue(out);
	};
	const setColor = (color) => {
		const next = toHsva(color);
		setHsva(next.s === 0 || next.v === 0 ? {
			...next,
			h: hsva.h
		} : next);
	};
	return {
		hsva,
		hex: hexOf(hsva),
		alpha,
		setHsva,
		setColor
	};
}
//#endregion
export { FALLBACK_HEX, hexOf, toHsva, useColor };

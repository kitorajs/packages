"use client";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useId as useId$1 } from "./useId.js";
import * as React from "react";
//#region src/react/useAriaLabelledBy.ts
/** `aria-labelledby` for a span-based control: `explicit` if given, else the id of the label of `source`. */
function useAriaLabelledBy(explicit, source, enabled, sourceId) {
	const [fallback, setFallback] = React.useState(void 0);
	const generatedId = useId$1();
	const labelId = sourceId ? `${sourceId}-label` : `kitora-label-${generatedId}`;
	const value = explicit ?? fallback;
	useIsoLayoutEffect(() => {
		const next = explicit || !enabled ? void 0 : findLabelId(source.current, labelId);
		setFallback((current) => current === next ? current : next);
	}, [
		explicit,
		enabled,
		labelId,
		source
	]);
	return value;
}
function findLabelId(source, generatedId) {
	const label = findAssociatedLabel(source);
	if (!label) return void 0;
	if (!label.id) label.id = generatedId;
	return label.id || void 0;
}
function findAssociatedLabel(source) {
	if (!source) return void 0;
	const parent = source.parentElement;
	if (parent && parent.tagName === "LABEL") return parent;
	if (source.id) {
		const sibling = source.nextElementSibling;
		if (sibling instanceof HTMLLabelElement && sibling.htmlFor === source.id) return sibling;
	}
	const labels = source.labels;
	return labels && labels.length > 0 ? labels[0] : void 0;
}
//#endregion
export { useAriaLabelledBy };

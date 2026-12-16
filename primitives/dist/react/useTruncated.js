"use client";
import { observeTruncation } from "../dom/truncation.js";
import * as React from "react";
//#region src/react/useTruncated.ts
/**
* Whether the element the returned ref is attached to hides part of its text. `false` until the first measure (a
* server render has no layout) and while `disabled`.
*/
function useTruncated(options = {}) {
	const { axis = "inline", disabled = false } = options;
	const [element, setElement] = React.useState(null);
	const [truncated, setTruncated] = React.useState(false);
	React.useEffect(() => {
		if (!element || disabled) {
			setTruncated(false);
			return;
		}
		return observeTruncation(element, setTruncated, axis);
	}, [
		element,
		axis,
		disabled
	]);
	return {
		ref: setElement,
		element,
		truncated
	};
}
//#endregion
export { useTruncated };

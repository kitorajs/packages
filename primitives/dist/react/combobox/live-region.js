"use client";
import * as React from "react";
//#region src/react/combobox/live-region.ts
const LIVE_REGION_MARKER = "⁠";
const LIVE_REGION_RESET_DELAY_MS = 200;
function lastTextNode(root) {
	const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
	let last = null;
	while (walker.nextNode()) {
		const node = walker.currentNode;
		if (node.nodeValue !== "") last = node;
	}
	return last;
}
/** The ref callback of a live region element. */
function useInitialLiveRegionText() {
	const timer = React.useRef(void 0);
	const restore = React.useRef(null);
	React.useEffect(() => () => {
		clearTimeout(timer.current);
		restore.current?.();
	}, []);
	return React.useCallback((root) => {
		if (!root) return;
		const node = lastTextNode(root);
		if (!node) return;
		const original = node.nodeValue ?? "";
		const marked = `${original}${LIVE_REGION_MARKER}`;
		node.nodeValue = marked;
		const put = () => {
			if (node.nodeValue === marked) node.nodeValue = original;
		};
		restore.current = put;
		clearTimeout(timer.current);
		timer.current = setTimeout(put, LIVE_REGION_RESET_DELAY_MS);
	}, []);
}
//#endregion
export { useInitialLiveRegionText };

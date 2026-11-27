//#region src/dom/selection.ts
/** The DOM node type of a text node (`Node.TEXT_NODE`), named so SSR code never touches `Node`. */
const TEXT_NODE = 3;
/**
* Character offsets of a DOM range relative to `root`'s text content, or null when the range is
* empty or leaves `root`. Counts text nodes in document order, so it survives nested markup.
*/
function rangeOffsets(root, range) {
	if (range.collapsed || !root.contains(range.startContainer) || !root.contains(range.endContainer)) return null;
	const offsetOf = (container, offset) => {
		let total = 0;
		const walk = (node) => {
			if (node === container) {
				if (node.nodeType === TEXT_NODE) {
					total += offset;
					return true;
				}
				for (let i = 0; i < offset && i < node.childNodes.length; i++) total += node.childNodes[i]?.textContent?.length ?? 0;
				return true;
			}
			if (node.nodeType === TEXT_NODE) {
				total += node.textContent?.length ?? 0;
				return false;
			}
			for (const child of node.childNodes) if (walk(child)) return true;
			return false;
		};
		walk(root);
		return total;
	};
	const start = offsetOf(range.startContainer, range.startOffset);
	const end = offsetOf(range.endContainer, range.endOffset);
	return end > start ? {
		start,
		end
	} : null;
}
/**
* Offsets of the window's current selection inside `root`, plus its bounding box relative to
* `root` (where a "Comment" button floats), or null when nothing inside `root` is selected.
*/
function selectionIn(root) {
	const sel = root.ownerDocument.getSelection();
	if (!sel || sel.rangeCount === 0) return null;
	const range = sel.getRangeAt(0);
	const offsets = rangeOffsets(root, range);
	if (!offsets) return null;
	const box = range.getBoundingClientRect();
	const host = root.getBoundingClientRect();
	return {
		...offsets,
		x: box.left - host.left + box.width / 2,
		y: box.top - host.top
	};
}
//#endregion
export { rangeOffsets, selectionIn };

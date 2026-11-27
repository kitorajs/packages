import { jsx } from "react/jsx-runtime";
import { ArrowBigUp, ArrowDownToLine, ArrowUpToLine, Braces, Keyboard, PenLine, Plus, RotateCcw, Search, Trash, TriangleAlert, X } from "lucide-react";
//#region src/ui/icons.tsx
/** The kit's icon size in px. */
const ICON_SIZE = 14;
function icon(Icon) {
	return /* @__PURE__ */ jsx(Icon, {
		size: ICON_SIZE,
		"aria-hidden": "true"
	});
}
const ICONS = {
	modifier: icon(ArrowBigUp),
	search: icon(Search),
	keyboard: icon(Keyboard),
	edit: icon(PenLine),
	plus: icon(Plus),
	trash: icon(Trash),
	reset: icon(RotateCcw),
	when: icon(Braces),
	warning: icon(TriangleAlert),
	download: icon(ArrowDownToLine),
	upload: icon(ArrowUpToLine),
	close: icon(X)
};
//#endregion
export { ICONS };

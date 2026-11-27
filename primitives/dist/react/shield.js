import "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/shield.tsx
/** Marks the page-covering shield behind a modal's popup: a press on it is a press on the backdrop. */
const SHIELD_ATTRIBUTE = "data-kitora-shield";
function Shield({ inert, cutout }) {
	let clipPath;
	if (cutout) {
		const rect = cutout.getBoundingClientRect();
		clipPath = `polygon(0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,${rect.left}px ${rect.top}px,${rect.left}px ${rect.bottom}px,${rect.right}px ${rect.bottom}px,${rect.right}px ${rect.top}px,${rect.left}px ${rect.top}px)`;
	}
	return /* @__PURE__ */ jsx("div", {
		role: "presentation",
		[SHIELD_ATTRIBUTE]: "",
		inert,
		style: {
			position: "fixed",
			inset: 0,
			userSelect: "none",
			WebkitUserSelect: "none",
			clipPath
		}
	});
}
//#endregion
export { SHIELD_ATTRIBUTE, Shield };

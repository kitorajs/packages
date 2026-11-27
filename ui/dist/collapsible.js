"use client";
import { asChildProp, cn } from "./utils.js";
import { Collapsible as Collapsible$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
//#region src/collapsible.tsx
/** A panel that a trigger shows and hides; `Collapsible.Root` from @kitora/primitives. */
function Collapsible({ ...props }) {
	return /* @__PURE__ */ jsx(Collapsible$1.Root, {
		"data-slot": "collapsible",
		...props
	});
}
/** The control that opens and closes the collapsible's panel; takes `asChild` as well as `render`. */
function CollapsibleTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Collapsible$1.Trigger, {
		"data-slot": "collapsible-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/**
* Opt-in height animation: the panel grows from 0 to the height the primitive measures (`--collapsible-panel-height`)
* while `data-starting-style` / `data-ending-style` are on, and clips its content meanwhile. Off under reduced motion.
*/
const COLLAPSIBLE_ANIMATED_CLASS = "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-starting-style:h-0 data-ending-style:h-0 motion-reduce:transition-none";
/** The collapsible's panel, with an opt-in height animation. */
function CollapsibleContent({ animated = false, className, ...props }) {
	return /* @__PURE__ */ jsx(Collapsible$1.Panel, {
		"data-slot": "collapsible-content",
		...animated ? { "data-animated": "" } : null,
		className: !animated ? className : typeof className === "function" ? (state) => cn(COLLAPSIBLE_ANIMATED_CLASS, className(state)) : cn(COLLAPSIBLE_ANIMATED_CLASS, className),
		...props
	});
}
//#endregion
export { Collapsible, CollapsibleContent, CollapsibleTrigger };

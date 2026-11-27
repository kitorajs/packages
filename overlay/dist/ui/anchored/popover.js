"use client";
import { Overlay } from "../../react/overlay.js";
import { DEFAULT_PLACEMENT } from "./positioner.js";
import { AnchorContext, DEFAULT_ANCHORING } from "./anchored-surface.js";
import { cloneElement, useCallback, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/anchored/popover.tsx
function assignRef(ref, value) {
	if (typeof ref === "function") ref(value);
	else if (ref) ref.current = value;
}
/** An anchored overlay entry (see file header); resolves `R` through `useOverlay<R>()` inside its body. */
function Popover({ trigger, anchor, side = DEFAULT_PLACEMENT.side, align = DEFAULT_PLACEMENT.align, sideOffset = DEFAULT_PLACEMENT.sideOffset, whenAnchorHidden = DEFAULT_ANCHORING.whenAnchorHidden, escapeBehavior = DEFAULT_ANCHORING.escapeBehavior, positioner = DEFAULT_ANCHORING.positioner, title = null, name, className, open, defaultOpen, onOpenChange, onResult, modal, dismiss, initialFocus = DEFAULT_ANCHORING.initialFocus, preserveTabOrder = DEFAULT_ANCHORING.preserveTabOrder, dir, children }) {
	if (!trigger && anchor === void 0) throw new Error("overlay: <Popover> needs a `trigger` or an `anchor`");
	const [triggerEl, setTriggerEl] = useState(null);
	const theirRef = trigger?.props.ref;
	const triggerRef = useCallback((el) => {
		assignRef(theirRef, el);
		setTriggerEl(el);
	}, [theirRef]);
	const resolvedAnchor = anchor ?? triggerEl;
	const presentation = useMemo(() => ({
		anchor: resolvedAnchor,
		placement: {
			side,
			align,
			sideOffset
		},
		whenAnchorHidden,
		escapeBehavior,
		positioner,
		title,
		className: className ?? null,
		initialFocus,
		preserveTabOrder,
		...dir === void 0 ? {} : { dir }
	}), [
		resolvedAnchor,
		side,
		align,
		sideOffset,
		whenAnchorHidden,
		escapeBehavior,
		positioner,
		title,
		className,
		initialFocus,
		preserveTabOrder,
		dir
	]);
	return /* @__PURE__ */ jsxs(Overlay, {
		kind: "popover",
		surface: "anchored",
		name,
		open,
		defaultOpen,
		onOpenChange,
		onResult,
		modal,
		dismiss,
		children: [trigger ? /* @__PURE__ */ jsx(Overlay.Trigger, { render: cloneElement(trigger, { ref: triggerRef }) }) : null, /* @__PURE__ */ jsx(AnchorContext, {
			value: presentation,
			children: /* @__PURE__ */ jsx(Overlay.Content, { children })
		})]
	});
}
/**
* The anchor-only popover path: a `Popover` with no trigger, placed against
* `anchor`, opened by `open`/`defaultOpen`. Same entry semantics as `Popover`
* (stack, Escape, close guard, typed result); `preserveTabOrder` defaults to
* `false` here, so no tab-order bridge is rendered. Pass `initialFocus={false}` for a popup that must leave
* focus where it is.
*/
function AnchoredPopover({ anchor, preserveTabOrder = false, ...rest }) {
	return /* @__PURE__ */ jsx(Popover, {
		...rest,
		anchor,
		preserveTabOrder
	});
}
//#endregion
export { AnchoredPopover, Popover };

"use client";
import { textFieldKeepsKey, toolbarItemDisabled, toolbarItemSkipped, toolbarSeparatorOrientation } from "../../core/toolbar.js";
import { ToolbarGroupContext, ToolbarRootContext, useToolbarRootContext } from "./context.js";
import { omitRenderProps, useRenderElement } from "../useRenderElement.js";
import { useDirection } from "../direction.js";
import { useButton } from "../useButton.js";
import { RovingClaimProvider, useRovingGroup, useRovingItem } from "../rovingGroup.js";
import { Separator } from "../separator.js";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/react/toolbar/toolbar.tsx
/** The text field a key event came from, when it is one with a caret (`<textarea>`, or an `<input>` whose type has a selection) that is not disabled. */
function textFieldOf(target) {
	const field = typeof HTMLInputElement !== "undefined" && target instanceof HTMLInputElement ? target.selectionStart === null ? null : target : typeof HTMLTextAreaElement !== "undefined" && target instanceof HTMLTextAreaElement ? target : null;
	return field === null || field.disabled || field.getAttribute("aria-disabled") === "true" ? null : field;
}
/** A container for grouping a set of controls: buttons, toggle groups, menus. Renders a `<div role="toolbar">`. */
function ToolbarRoot(componentProps) {
	const { disabled = false, loopFocus = true, orientation = "horizontal", ref, ...rest } = componentProps;
	const dir = useDirection();
	const { rootProps, group } = useRovingGroup({
		orientation,
		loop: loopFocus,
		homeEnd: true,
		keepsKey(event) {
			const field = textFieldOf(event.target);
			if (!field) return false;
			return textFieldKeepsKey(event, {
				selectionStart: field.selectionStart,
				selectionEnd: field.selectionEnd,
				valueLength: field.value.length
			}, {
				orientation,
				dir
			});
		},
		onMove(item) {
			const field = textFieldOf(item.element);
			field?.setSelectionRange(0, field.value.length);
		}
	});
	const context = React.useMemo(() => ({
		disabled,
		orientation,
		roving: group
	}), [
		disabled,
		orientation,
		group
	]);
	const element = useRenderElement("div", componentProps, {
		state: {
			disabled,
			orientation
		},
		ref,
		props: [{
			role: "toolbar",
			"aria-orientation": orientation,
			onKeyDown: rootProps.onKeyDown
		}, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(ToolbarRootContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ToolbarRoot.displayName = "ToolbarRoot";
/** Groups several toolbar items. Renders a `<div role="group">`. */
function ToolbarGroup(componentProps) {
	const { disabled: disabledProp = false, ref, ...rest } = componentProps;
	const toolbar = useToolbarRootContext("Toolbar.Group");
	const disabled = toolbar.disabled || disabledProp;
	const context = React.useMemo(() => ({ disabled }), [disabled]);
	const state = {
		disabled,
		orientation: toolbar.orientation
	};
	const element = useRenderElement("div", componentProps, {
		state,
		ref,
		props: [{ role: "group" }, omitRenderProps(rest)]
	});
	return /* @__PURE__ */ jsx(ToolbarGroupContext.Provider, {
		value: context,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ToolbarGroup.displayName = "ToolbarGroup";
/** A button that can be used as is or as the trigger of another part. Renders a `<button>`. */
function ToolbarButton(componentProps) {
	const { disabled: disabledProp = false, focusableWhenDisabled = true, nativeButton = true, ref, ...rest } = componentProps;
	const toolbar = useToolbarRootContext("Toolbar.Button");
	const group = React.useContext(ToolbarGroupContext);
	const disabled = toolbarItemDisabled({
		toolbar: toolbar.disabled,
		group: group?.disabled,
		own: disabledProp
	});
	const item = useRovingItem(toolbar.roving, { disabled: toolbarItemSkipped({
		disabled,
		focusableWhenDisabled
	}) });
	const { getButtonProps, buttonRef } = useButton({
		disabled,
		focusableWhenDisabled,
		native: nativeButton,
		composite: true
	});
	const state = {
		disabled,
		orientation: toolbar.orientation,
		focusable: focusableWhenDisabled
	};
	const element = useRenderElement("button", componentProps, {
		state,
		ref: [
			ref,
			item.ref,
			buttonRef
		],
		props: [
			omitRenderProps(rest),
			{
				tabIndex: item.tabIndex,
				onFocus: item.onFocus
			},
			{ disabled },
			((external) => getButtonProps(external))
		]
	});
	return /* @__PURE__ */ jsx(RovingClaimProvider, {
		value: true,
		children: element
	});
}
if (process.env.NODE_ENV !== "production") ToolbarButton.displayName = "ToolbarButton";
/** A link in the toolbar (a link cannot be disabled). Renders an `<a>`. */
function ToolbarLink(componentProps) {
	const { ref, ...rest } = componentProps;
	const toolbar = useToolbarRootContext("Toolbar.Link");
	const item = useRovingItem(toolbar.roving, { disabled: false });
	const state = { orientation: toolbar.orientation };
	return useRenderElement("a", componentProps, {
		state,
		ref: [ref, item.ref],
		props: [omitRenderProps(rest), {
			tabIndex: item.tabIndex,
			onFocus: item.onFocus
		}]
	});
}
if (process.env.NODE_ENV !== "production") ToolbarLink.displayName = "ToolbarLink";
/** The keys a disabled input still passes to the toolbar: the ones that move focus. */
const PASSED_WHEN_DISABLED = /* @__PURE__ */ new Set([
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Home",
	"End",
	"Tab"
]);
/** A native input that takes part in the toolbar's keyboard navigation. Renders an `<input>`. */
function ToolbarInput(componentProps) {
	const { disabled: disabledProp = false, focusableWhenDisabled = true, ref, ...rest } = componentProps;
	const toolbar = useToolbarRootContext("Toolbar.Input");
	const group = React.useContext(ToolbarGroupContext);
	const disabled = toolbarItemDisabled({
		toolbar: toolbar.disabled,
		group: group?.disabled,
		own: disabledProp
	});
	const item = useRovingItem(toolbar.roving, { disabled: toolbarItemSkipped({
		disabled,
		focusableWhenDisabled
	}) });
	const state = {
		disabled,
		orientation: toolbar.orientation,
		focusable: focusableWhenDisabled
	};
	const disabledProps = disabled ? {
		"aria-disabled": true,
		...focusableWhenDisabled ? {} : { disabled: true },
		onClick(event) {
			event.preventDefault();
		},
		onKeyDown(event) {
			if (!PASSED_WHEN_DISABLED.has(event.key)) {
				event.preventDefault();
				event.stopPropagation();
			}
		},
		onPointerDown(event) {
			event.preventDefault();
		},
		onBeforeInput(event) {
			event.preventDefault();
		}
	} : {};
	return useRenderElement("input", componentProps, {
		state,
		ref: [ref, item.ref],
		props: [
			omitRenderProps(rest),
			{
				tabIndex: item.tabIndex,
				onFocus: item.onFocus
			},
			disabledProps
		]
	});
}
if (process.env.NODE_ENV !== "production") ToolbarInput.displayName = "ToolbarInput";
/** A divider between items, across the toolbar. Renders a `<div role="separator">`. */
function ToolbarSeparator(props) {
	const toolbar = useToolbarRootContext("Toolbar.Separator");
	return /* @__PURE__ */ jsx(Separator, {
		orientation: toolbarSeparatorOrientation(toolbar.orientation),
		...props
	});
}
if (process.env.NODE_ENV !== "production") ToolbarSeparator.displayName = "ToolbarSeparator";
//#endregion
export { ToolbarButton, ToolbarGroup, ToolbarInput, ToolbarLink, ToolbarRoot, ToolbarSeparator };

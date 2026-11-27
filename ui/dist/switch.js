"use client";
import { cn } from "./utils.js";
import { renderChoiceLabel, useChoiceIds } from "./choice-label.js";
import { Switch as Switch$1 } from "@kitora/primitives/react";
import * as React from "react";
import { LoaderCircleIcon } from "lucide-react";
import { jsx } from "react/jsx-runtime";
//#region src/switch.tsx
/**
* The movable thumb. `Switch` renders one for you; render your own as the switch's child to put an icon in it
* (`<Switch><SwitchThumb><MoonIcon /></SwitchThumb></Switch>`), or pass `thumbChildren` to `Switch`. The icon is
* sized per switch size and coloured like the track when on, the muted foreground when off.
*/
function SwitchThumb({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(Switch$1.Thumb, {
		"data-slot": "switch-thumb",
		className: cn("pointer-events-none block rounded-full bg-[color:var(--dk-switch-thumb-bg,var(--background))] shadow-[shadow:var(--dk-switch-thumb-shadow,0_0_#0000)] ring-0 transition-transform motion-reduce:transition-none group-data-[size=default]/switch:size-[var(--dk-switch-thumb-default,calc(var(--spacing)*4))] group-data-[size=sm]/switch:size-[var(--dk-switch-thumb-sm,calc(var(--spacing)*3))] group-data-[size=default]/switch:data-checked:translate-x-[var(--dk-switch-travel-default,calc(30px_-_100%))] group-data-[size=sm]/switch:data-checked:translate-x-[var(--dk-switch-travel-sm,calc(22px_-_100%))] group-data-[size=default]/switch:data-checked:rtl:translate-x-[calc(-1*var(--dk-switch-travel-default,calc(30px_-_100%)))] group-data-[size=sm]/switch:data-checked:rtl:translate-x-[calc(-1*var(--dk-switch-travel-sm,calc(22px_-_100%)))] data-checked:bg-[color:var(--dk-switch-thumb-bg-on,var(--background))] dark:data-checked:bg-[color:var(--dk-switch-thumb-bg-on,var(--primary-foreground))] group-data-[size=default]/switch:data-unchecked:translate-x-0 group-data-[size=sm]/switch:data-unchecked:translate-x-0 dark:data-unchecked:bg-[color:var(--dk-switch-thumb-bg,var(--foreground))]", "group-data-[size=lg]/switch:size-[var(--dk-switch-thumb-lg,calc(var(--spacing)*5))] group-data-[size=lg]/switch:data-checked:translate-x-[var(--dk-switch-travel-lg,calc(38px_-_100%))] group-data-[size=lg]/switch:data-checked:rtl:translate-x-[calc(-1*var(--dk-switch-travel-lg,calc(38px_-_100%)))] group-data-[size=lg]/switch:data-unchecked:translate-x-0", children != null && "flex items-center justify-center text-muted-foreground data-checked:text-[color:var(--dk-switch-track-on,var(--primary))] [&_svg]:size-3 group-data-[size=sm]/switch:[&_svg]:size-2.5 group-data-[size=lg]/switch:[&_svg]:size-3.5", className),
		...props,
		children
	});
}
/** An on / off switch: `Switch.Root` from @kitora/primitives as a themed track and thumb in three sizes, with an optional `label` and `description` and a `loading` state. */
function Switch({ className, size = "default", label, description, wrapperClassName, labelClassName, descriptionClassName, labelPosition = "end", thumbChildren, loading = false, onCheckedChange, children, id, ...props }) {
	const { controlId, descriptionId, describedBy, labelledBy } = useChoiceIds(id, label !== void 0, description !== void 0, props["aria-describedby"], props["aria-labelledby"]);
	const handleCheckedChange = React.useCallback((checked, details) => {
		if (loading) {
			details.cancel();
			return;
		}
		onCheckedChange?.(checked, details);
	}, [loading, onCheckedChange]);
	const control = /* @__PURE__ */ jsx(Switch$1.Root, {
		"data-slot": "switch",
		"data-size": size,
		id: controlId,
		className: cn("peer group/switch relative inline-flex shrink-0 items-center rounded-full border border-[color:var(--dk-switch-border,transparent)] transition-all motion-reduce:transition-none data-checked:[--dk-switch-border:transparent] outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-[color:var(--dk-switch-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-switch-ring-w,3px)] focus-visible:ring-[color:var(--dk-switch-ring,var(--ring))] focus-visible:ring-offset-[length:var(--dk-switch-ring-offset,0px)] focus-visible:ring-offset-background aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[var(--dk-switch-h-default,18.4px)] data-[size=default]:w-[var(--dk-switch-w-default,32px)] data-[size=sm]:h-[var(--dk-switch-h-sm,14px)] data-[size=sm]:w-[var(--dk-switch-w-sm,24px)] dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:bg-[color:var(--dk-switch-track-on,var(--primary))] data-unchecked:bg-[color:var(--dk-switch-track,var(--input))] dark:data-unchecked:bg-[color:var(--dk-switch-track,color-mix(in_oklab,var(--input)_80%,transparent))] data-disabled:cursor-not-allowed data-disabled:opacity-50", "data-[size=lg]:h-[var(--dk-switch-h-lg,22.4px)] data-[size=lg]:w-[var(--dk-switch-w-lg,40px)]", loading && "cursor-progress", className),
		...props,
		...describedBy === void 0 ? {} : { "aria-describedby": describedBy },
		...labelledBy === void 0 ? {} : { "aria-labelledby": labelledBy },
		...loading ? {
			"aria-busy": true,
			"data-loading": ""
		} : {},
		onCheckedChange: handleCheckedChange,
		children: children ?? /* @__PURE__ */ jsx(SwitchThumb, { children: loading ? /* @__PURE__ */ jsx(LoaderCircleIcon, {
			"aria-hidden": true,
			"data-slot": "switch-spinner",
			className: "animate-spin motion-reduce:animate-none"
		}) : thumbChildren })
	});
	if (label === void 0 && description === void 0) return control;
	return renderChoiceLabel({
		slot: "switch",
		control,
		controlId,
		descriptionId,
		labelledBy,
		label,
		description,
		wrapperClassName,
		labelClassName,
		descriptionClassName,
		labelPosition
	});
}
//#endregion
export { Switch, SwitchThumb };

import { cn } from "./utils.js";
import "react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/alert.tsx
const alertVariants = /* @__PURE__ */ cva("group/alert relative grid w-full gap-0.5 rounded-[var(--dk-alert-radius,calc(var(--radius)*1.25))] border border-[color:var(--dk-alert-edge,var(--border))] shadow-[shadow:var(--dk-alert-shadow,0_0_#0000)] px-2.5 py-2 text-start text-sm has-data-[slot=alert-action]:relative has-data-[slot=alert-action]:pe-18 has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 *:[svg]:text-current *:[svg:not([class*='size-'])]:size-4", {
	variants: { 
	/** The colour scheme; `destructive` also makes the alert an assertive live region (`role="alert"`). @default "default" */
variant: {
		default: "bg-[color:var(--dk-alert-bg,var(--card))] text-card-foreground",
		destructive: "bg-[color:var(--dk-alert-bg,var(--card))] text-destructive *:data-[slot=alert-description]:text-destructive/90 *:[svg]:text-current"
	} },
	defaultVariants: { variant: "default" }
});
/**
* The role follows the urgency of the variant (WAI-ARIA APG "Alert"): `destructive` is `role="alert"`, an assertive live region that interrupts the
* reader at once, and `default` is `role="status"`, a polite one, so a static info box is not shouted on mount. A `role` prop still wins (a
* `default`-styled alert that must interrupt, or `role="none"` for a box that is not a live region at all).
*/
function alertRole(variant) {
	return variant === "destructive" ? "alert" : "status";
}
/** A callout box for a message, with an optional leading icon, title, description and action; a polite or assertive live region by variant. */
function Alert({ className, variant, role, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert",
		role: role ?? alertRole(variant),
		className: cn(alertVariants({ variant }), className),
		...props
	});
}
/** The alert's heading line, beside the icon when there is one. */
function AlertTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-title",
		className: cn("font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground", className),
		...props
	});
}
/** The alert's body text, under the title. */
function AlertDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-description",
		className: cn("text-sm text-balance text-muted-foreground md:text-pretty [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", className),
		...props
	});
}
/** A control pinned to the alert's top end corner (a dismiss or undo button). */
function AlertAction({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "alert-action",
		className: cn("absolute top-2 end-2", className),
		...props
	});
}
//#endregion
export { Alert, AlertAction, AlertDescription, AlertTitle };

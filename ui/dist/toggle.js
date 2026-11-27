import { cn } from "./utils.js";
import { Toggle as Toggle$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/toggle.tsx
/** The toggle's classes by `variant` and `size`, shared by `ToggleGroupItem` and `SegmentedControl`. */
const toggleVariants = /* @__PURE__ */ cva("group/toggle inline-flex items-center justify-center gap-1 rounded-[var(--dk-toggle-radius,calc(var(--radius)*0.75))] text-sm font-medium whitespace-nowrap transition-all motion-reduce:transition-none outline-none hover:bg-muted hover:text-foreground focus-visible:border-[color:var(--dk-toggle-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-toggle-ring-w,3px)] focus-visible:ring-[color:var(--dk-toggle-ring,var(--ring))] focus-visible:ring-offset-[length:var(--dk-toggle-ring-offset,0px)] focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 aria-pressed:bg-[color:var(--dk-toggle-pressed,var(--muted))] aria-pressed:shadow-[shadow:var(--dk-toggle-pressed-shadow,0_0_#0000)] data-pressed:not-aria-pressed:bg-[color:var(--dk-toggle-pressed,var(--muted))] dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", {
	variants: {
		/** The look: `default` borderless, `outline` with a border. @default "default" */
		variant: {
			default: "bg-transparent",
			outline: "border border-input bg-transparent hover:bg-muted"
		},
		/** The height and minimum width: `sm`, `default` or `lg`. @default "default" */
		size: {
			default: "h-[var(--dk-toggle-h-default,calc(var(--spacing)*8))] min-w-[var(--dk-toggle-h-default,calc(var(--spacing)*8))] px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
			sm: "h-[var(--dk-toggle-h-sm,calc(var(--spacing)*7))] min-w-[var(--dk-toggle-h-sm,calc(var(--spacing)*7))] rounded-[min(var(--dk-toggle-radius-sm,calc(var(--radius)*0.75)),12px)] px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-[var(--dk-toggle-h-lg,calc(var(--spacing)*9))] min-w-[var(--dk-toggle-h-lg,calc(var(--spacing)*9))] px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
/** A two-state button (pressed or not, `aria-pressed`): `Toggle` from @kitora/primitives with a muted pressed fill, in two looks and three sizes. */
function Toggle({ className, variant = "default", size = "default", ...props }) {
	return /* @__PURE__ */ jsx(Toggle$1, {
		"data-slot": "toggle",
		className: cn(toggleVariants({
			variant,
			size,
			className
		})),
		...props
	});
}
//#endregion
export { Toggle, toggleVariants };

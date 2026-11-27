"use client";
import { useControllableState } from "../react/controllable.js";
import { useExitTransition } from "../react/presence.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { CloseButton } from "@kitora/ui/close-button";
import { cn } from "@kitora/ui/utils";
import { Alert } from "@kitora/ui/alert";
//#region src/ui/alerts.tsx
/** The tones a banner or inline alert can take; each picks its colours, icon and role (`alert` for warning and error, else `status`). */
const FEEDBACK_TONES = [
	"info",
	"success",
	"warning",
	"error"
];
const ICON = {
	info: /* @__PURE__ */ jsx(Info, {}),
	success: /* @__PURE__ */ jsx(CheckCircle2, {}),
	warning: /* @__PURE__ */ jsx(AlertTriangle, {}),
	error: /* @__PURE__ */ jsx(XCircle, {})
};
/** The icon slot: the tone's glyph, a host icon, or nothing (`false`). Always a span, never a bare svg child of the root. */
function AlertIcon({ tone, icon, className }) {
	if (icon === false) return null;
	return /* @__PURE__ */ jsx("span", {
		"data-part": "icon",
		className: cn("grid shrink-0 place-items-center [&_svg]:size-4", className),
		children: icon ?? ICON[tone]
	});
}
/** Replaces the ui `Alert` root's grid and full width; tailwind-merge drops the classes these override. */
const ALERT_RESET = "flex w-auto shadow-none";
const SOFT = {
	info: "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-900/70 dark:bg-sky-950/50 dark:text-sky-100",
	success: "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900/70 dark:bg-emerald-950/50 dark:text-emerald-100",
	warning: "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/70 dark:bg-amber-950/50 dark:text-amber-100",
	error: "border-red-200 bg-red-50 text-red-950 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-100"
};
const SOLID = {
	info: "bg-sky-700 text-white dark:bg-sky-800",
	success: "bg-emerald-700 text-white dark:bg-emerald-800",
	warning: "bg-amber-400 text-amber-950 dark:bg-amber-500",
	error: "bg-red-600 text-white dark:bg-red-700"
};
/** The outline variant: the tone's edge and text on no fill, for an alert that must not compete with the content around it. */
const OUTLINE = {
	info: "border-sky-300 bg-transparent text-sky-900 dark:border-sky-800 dark:text-sky-100",
	success: "border-emerald-300 bg-transparent text-emerald-900 dark:border-emerald-800 dark:text-emerald-100",
	warning: "border-amber-300 bg-transparent text-amber-900 dark:border-amber-800 dark:text-amber-100",
	error: "border-red-300 bg-transparent text-red-900 dark:border-red-800 dark:text-red-100"
};
const ICON_TONE = {
	info: "text-sky-700 dark:text-sky-400",
	success: "text-emerald-700 dark:text-emerald-400",
	warning: "text-amber-700 dark:text-amber-400",
	error: "text-red-600 dark:text-red-400"
};
const roleOf = (tone) => tone === "warning" || tone === "error" ? "alert" : "status";
function useDismiss({ onDismiss, dismissible, open, defaultOpen = true, onOpenChange }) {
	const [isOpen, setOpen] = useControllableState({
		value: open,
		defaultValue: defaultOpen,
		onChange: onOpenChange
	});
	return {
		isOpen,
		canDismiss: dismissible ?? onDismiss !== void 0,
		dismiss: () => {
			setOpen(false);
			onDismiss?.();
		}
	};
}
function DismissButton({ label, onClick, className }) {
	return /* @__PURE__ */ jsx(CloseButton, {
		size: "xs",
		label,
		"data-part": "dismiss",
		onClick,
		className,
		children: /* @__PURE__ */ jsx(X, {
			"aria-hidden": "true",
			className: "size-3.5"
		})
	});
}
/** A full-width notice strip along the top of a page or app: an icon, a one-line message, actions and an optional close button. */
function Banner({ tone = "info", variant = "soft", children, actions, icon, className, classNames = {}, dismissLabel = "Dismiss", ...dismissable }) {
	const { isOpen, canDismiss, dismiss } = useDismiss(dismissable);
	if (!isOpen) return null;
	return /* @__PURE__ */ jsxs(Alert, {
		role: roleOf(tone),
		"data-part": "banner",
		"data-tone": tone,
		"data-variant": variant,
		className: cn(ALERT_RESET, "min-h-9 items-center gap-2.5 rounded-none border-0 border-b px-3 py-1.5 text-[13px]", variant === "solid" ? cn("border-transparent", SOLID[tone]) : SOFT[tone], classNames.root, className),
		children: [
			/* @__PURE__ */ jsx(AlertIcon, {
				tone,
				icon,
				className: cn(icon === void 0 && variant === "soft" && ICON_TONE[tone], classNames.icon)
			}),
			/* @__PURE__ */ jsx("div", {
				"data-part": "content",
				className: cn("min-w-0 flex-1", classNames.content),
				children
			}),
			actions ? /* @__PURE__ */ jsx("div", {
				"data-part": "actions",
				className: cn("flex shrink-0 items-center gap-1.5", classNames.actions),
				children: actions
			}) : null,
			canDismiss ? /* @__PURE__ */ jsx(DismissButton, {
				label: dismissLabel,
				onClick: dismiss,
				className: cn("-me-1 shrink-0 text-current opacity-70 hover:bg-black/5 hover:text-current hover:opacity-100 dark:hover:bg-white/10", classNames.dismiss)
			}) : null
		]
	});
}
/** The fill of an inline alert: `soft` a tinted box (the default), `solid` the tone's full colour, `outline` the tone's edge on no fill. */
const INLINE_ALERT_VARIANTS = [
	"soft",
	"solid",
	"outline"
];
const VARIANT_FILL = {
	soft: (tone) => SOFT[tone],
	solid: (tone) => cn("border-transparent [&_[data-part=title]~[data-part=content]]:opacity-100", SOLID[tone]),
	outline: (tone) => OUTLINE[tone]
};
const InlineAlertContext = /* @__PURE__ */ createContext(null);
/** The inline alert a part is inside; parts throw outside `InlineAlert.Root`, where they have no tone to draw. */
function useInlineAlert() {
	const v = useContext(InlineAlertContext);
	if (!v) throw new Error("InlineAlert parts must be inside <InlineAlert.Root>.");
	return v;
}
/**
* Exit transition of the box: a short fade and settle while `data-ending-style` is on (and the reverse from `data-starting-style` when it comes back), none under
* reduced motion, where the presence hook finds no transition and unmounts at once.
*/
const EXIT_TRANSITION = "transition-[opacity,scale] duration-[calc(150ms*var(--dk-motion-time,1))] ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none";
function Root({ tone = "info", variant = "soft", compact = false, role, className, classNames = {}, dismissLabel = "Dismiss", children, ...dismissable }) {
	const { isOpen, dismiss } = useDismiss(dismissable);
	const presence = useExitTransition(isOpen);
	if (!presence.mounted) return null;
	return /* @__PURE__ */ jsx(InlineAlertContext.Provider, {
		value: {
			tone,
			variant,
			compact,
			classNames,
			dismissLabel,
			dismiss
		},
		children: /* @__PURE__ */ jsx(Alert, {
			ref: presence.ref,
			...presence.props,
			role: role ?? roleOf(tone),
			"data-part": "alert",
			"data-tone": tone,
			"data-variant": variant,
			"data-compact": compact ? "" : void 0,
			className: cn(ALERT_RESET, "relative gap-2.5 rounded-lg border text-[13px]", compact ? "items-center px-2.5 py-1.5" : "px-3 py-2.5", VARIANT_FILL[variant](tone), EXIT_TRANSITION, classNames.root, className),
			children
		})
	});
}
/** The tone glyph; `icon` replaces it, `false` hides it. Toned except on the solid variant, which is all one colour. */
function Icon({ icon, className }) {
	const { tone, variant, compact, classNames } = useInlineAlert();
	return /* @__PURE__ */ jsx(AlertIcon, {
		tone,
		icon,
		className: cn("size-4", !compact && "mt-0.5", variant !== "solid" && ICON_TONE[tone], classNames.icon, className)
	});
}
function Title({ className, children }) {
	const { classNames } = useInlineAlert();
	return /* @__PURE__ */ jsx("div", {
		"data-part": "title",
		className: cn("leading-5 font-medium", classNames.title, className),
		children
	});
}
/** The message. After a `Title` it is the smaller, softer second line (a sibling rule, so a composed alert gets it without telling the part). */
function Content({ className, children }) {
	const { classNames } = useInlineAlert();
	return /* @__PURE__ */ jsx("div", {
		"data-part": "content",
		className: cn("leading-5 [[data-part=title]~&]:text-[12px] [[data-part=title]~&]:opacity-85", classNames.content, className),
		children
	});
}
/** A row of buttons or links: under the message, or (compact) at the end of the line. */
function Actions({ className, children }) {
	const { compact, classNames } = useInlineAlert();
	return /* @__PURE__ */ jsx("div", {
		"data-part": "actions",
		className: cn(compact ? "flex shrink-0 gap-1.5" : "mt-2 flex gap-1.5", classNames.actions, className),
		children
	});
}
/** The close button; `label` names it (default the root's `dismissLabel`). */
function Dismiss({ className, label }) {
	const { dismiss, dismissLabel, classNames } = useInlineAlert();
	return /* @__PURE__ */ jsx(DismissButton, {
		label: label ?? dismissLabel,
		onClick: dismiss,
		className: cn("-me-1 shrink-0 self-start text-current opacity-60 hover:bg-black/5 hover:text-current hover:opacity-100 dark:hover:bg-white/10", classNames.dismiss, className)
	});
}
/** The preset: icon, title, message, actions and the close button, built only from the `InlineAlert.*` parts. */
function InlineAlertPreset({ title, children, actions, icon, dismissible, compact = false, ...root }) {
	const canDismiss = dismissible ?? root.onDismiss !== void 0;
	return /* @__PURE__ */ jsxs(Root, {
		compact,
		...root,
		children: [
			/* @__PURE__ */ jsx(Icon, { icon }),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					title ? /* @__PURE__ */ jsx(Title, { children: title }) : null,
					children ? /* @__PURE__ */ jsx(Content, { children }) : null,
					actions && !compact ? /* @__PURE__ */ jsx(Actions, { children: actions }) : null
				]
			}),
			actions && compact ? /* @__PURE__ */ jsx(Actions, { children: actions }) : null,
			canDismiss ? /* @__PURE__ */ jsx(Dismiss, {}) : null
		]
	});
}
/** `<InlineAlert>` is the preset; `InlineAlert.Root`, `.Icon`, `.Title`, `.Content`, `.Actions` and `.Dismiss` are the parts it is built from. */
const InlineAlert = /* @__PURE__ */ Object.assign(InlineAlertPreset, {
	Root,
	Icon,
	Title,
	Content,
	Actions,
	Dismiss
});
//#endregion
export { Banner, FEEDBACK_TONES, INLINE_ALERT_VARIANTS, InlineAlert, useInlineAlert };

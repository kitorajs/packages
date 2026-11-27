"use client";
import { cn } from "./utils.js";
import { CloseButton } from "./close-button.js";
import { Toast as Toast$1, useToastManager } from "@kitora/primitives/react";
import "react";
import { CircleAlertIcon, CircleCheckIcon, CircleXIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/toast.tsx
/** Holds the toasts (renders no element): wrap the app, then raise toasts with `useToastManager()`, or pass a `toastManager` made by `createToastManager()`. */
const ToastProvider = Toast$1.Provider;
/** Makes a toast manager you can raise toasts with from outside React; hand it to `<ToastProvider toastManager={manager}>`. */
const createToastManager = Toast$1.createToastManager;
/** The region the toasts live in: fixed to the bottom right (move it with `className`). F6 moves focus into it. */
function ToastViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Viewport, {
		"data-slot": "toast-viewport",
		className: cn("fixed end-4 bottom-4 z-100 mx-auto flex w-[min(356px,calc(100vw-2rem))] outline-none focus-visible:ring-3 focus-visible:ring-ring/50", className),
		...props
	});
}
/**
* One toast. The stack is CSS over the variables the root writes: older toasts peek out behind the newest, smaller and fading (`--toast-index`); hovering or
* focusing the viewport lays them out in a column (`data-expanded`, `--toast-offset-y`); a toast enters from below, leaves downward or the way it was swiped
* (`--toast-swipe-movement-x` and `-y`), and one pushed out by the limit fades (`data-limited`).
*/
function Toast({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Root, {
		"data-slot": "toast",
		className: cn("group/toast [--gap:0.5rem] [--peek:0.625rem] [--scale:calc(max(0,1-(var(--toast-index)*0.05)))] [--shrink:calc(1-var(--scale))] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))]", "absolute end-0 bottom-0 start-auto z-[calc(1000-var(--toast-index))] w-full origin-bottom overflow-hidden rounded-lg border bg-popover text-popover-foreground shadow-lg outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50", "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))]", "transition-[transform,opacity,height] duration-[calc(500ms*var(--dk-motion-time,1))] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none", "after:absolute after:top-full after:start-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']", "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]", "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)] data-ending-style:opacity-0 data-ending-style:[transform:translateY(150%)]", "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))] data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))] data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))] data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]", "data-[type=error]:border-destructive/40", className),
		...props
	});
}
/** The padded, measured box inside a toast; the toasts behind the newest hide their content until the stack opens. */
function ToastContent({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Content, {
		"data-slot": "toast-content",
		className: cn("flex items-start gap-2.5 overflow-hidden p-3 pe-9 text-sm transition-opacity duration-[calc(300ms*var(--dk-motion-time,1))] data-behind:opacity-0 data-expanded:opacity-100", className),
		...props
	});
}
/** The toast's title in medium weight; it shows the toast's `title`. */
function ToastTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Title, {
		"data-slot": "toast-title",
		className: cn("text-sm leading-5 font-medium", className),
		...props
	});
}
/** The toast's message in smaller muted text, under the title; it shows the toast's `description`. */
function ToastDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Description, {
		"data-slot": "toast-description",
		className: cn("mt-0.5 text-[13px] leading-4 text-muted-foreground", className),
		...props
	});
}
/** The toast's action button (its label and handler are the toast's `actionProps`). */
function ToastAction({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Action, {
		"data-slot": "toast-action",
		className: cn("mt-2 inline-flex h-7 shrink-0 items-center justify-center rounded-md border border-input bg-background px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50", className),
		...props
	});
}
/** The × button: out of the way until the stack is hovered or the button has focus. */
function ToastClose({ className, children, "aria-label": label = "Close", ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Close, {
		"data-slot": "toast-close",
		render: /* @__PURE__ */ jsx(CloseButton, {
			"data-slot": "toast-close",
			size: "xs",
			label,
			className: cn("absolute top-2 end-2 text-muted-foreground opacity-0 transition-opacity group-data-expanded/toast:opacity-100 focus-visible:opacity-100", className)
		}),
		...props,
		children: children ?? /* @__PURE__ */ jsx(XIcon, {
			"aria-hidden": "true",
			className: "size-3.5"
		})
	});
}
/** The toast types both stacks know, in gallery order. `loading` spins (and stops under reduced motion). */
const TOAST_TYPE_NAMES = [
	"default",
	"success",
	"info",
	"warning",
	"error",
	"loading"
];
const LOADING_TONE = "animate-spin text-muted-foreground motion-reduce:animate-none";
/**
* The one icon and tone table of the toasts: `Toasts` here and the feedback kit's toaster both read it, so a change of glyph or colour reaches
* both stacks. Look a type up with {@link toastTypeLook}.
*/
const TOAST_TYPE_LOOK = {
	default: {
		Icon: void 0,
		tone: "",
		card: {
			Icon: void 0,
			tone: "",
			rich: ""
		}
	},
	success: {
		Icon: CircleCheckIcon,
		tone: "text-emerald-600 dark:text-emerald-400",
		card: {
			Icon: CircleCheckIcon,
			tone: "text-emerald-700 dark:text-emerald-400",
			rich: "border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-50"
		}
	},
	info: {
		Icon: InfoIcon,
		tone: "text-sky-600 dark:text-sky-400",
		card: {
			Icon: InfoIcon,
			tone: "text-sky-700 dark:text-sky-400",
			rich: "border-sky-200 bg-sky-50 text-sky-950 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-50"
		}
	},
	warning: {
		Icon: TriangleAlertIcon,
		tone: "text-amber-600 dark:text-amber-400",
		card: {
			Icon: TriangleAlertIcon,
			tone: "text-amber-700 dark:text-amber-400",
			rich: "border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50"
		}
	},
	error: {
		Icon: CircleAlertIcon,
		tone: "text-destructive",
		card: {
			Icon: CircleXIcon,
			tone: "text-red-600 dark:text-red-400",
			rich: "border-red-200 bg-red-50 text-red-950 dark:border-red-900 dark:bg-red-950 dark:text-red-50"
		}
	},
	loading: {
		Icon: LoaderCircleIcon,
		tone: LOADING_TONE,
		card: {
			Icon: LoaderCircleIcon,
			tone: LOADING_TONE,
			rich: ""
		}
	}
};
/** The look of a toast `type`, or undefined for a type neither stack knows (the primitives' `type` is free text). */
function toastTypeLook(type) {
	return isToastTypeName(type) ? TOAST_TYPE_LOOK[type] : void 0;
}
function isToastTypeName(type) {
	return TOAST_TYPE_NAMES.some((name) => name === type);
}
/** The icon of a toast `type` (`success`, `info`, `warning`, `error`, `loading`); nothing for any other type. */
function ToastIcon({ type, className }) {
	const look = toastTypeLook(type);
	if (!look?.Icon) return null;
	return /* @__PURE__ */ jsx(look.Icon, {
		"aria-hidden": true,
		"data-slot": "toast-icon",
		className: cn("mt-0.5 size-4 shrink-0", look.tone, className)
	});
}
/** Every toast the provider holds, drawn the usual way: type icon, title, description, action, close. Pass `swipeDirection` and the like through `rootProps`. */
function Toasts({ rootProps }) {
	const { toasts } = useToastManager();
	const stacked = toasts.filter((toast) => toast.positionerProps?.anchor === void 0);
	return /* @__PURE__ */ jsx(Fragment, { children: stacked.map((toast) => /* @__PURE__ */ jsx(Toast, {
		toast,
		...rootProps,
		children: /* @__PURE__ */ jsxs(ToastContent, { children: [
			/* @__PURE__ */ jsx(ToastIcon, { type: toast.type }),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsx(ToastTitle, {}),
					/* @__PURE__ */ jsx(ToastDescription, {}),
					/* @__PURE__ */ jsx(ToastAction, {})
				]
			}),
			/* @__PURE__ */ jsx(ToastClose, {})
		] })
	}, toast.id)) });
}
/** Moves an anchored toast into the page's body (or `container`). */
const ToastPortal = Toast$1.Portal;
/** Places an anchored toast against its `positionerProps.anchor`; it sits above the anchor by default. */
function ToastPositioner({ className, side = "top", sideOffset = 8, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Positioner, {
		"data-slot": "toast-positioner",
		side,
		sideOffset,
		className: cn("isolate z-100", className),
		...props
	});
}
/** An anchored toast: a small card that points at its anchor. Use inside `ToastPositioner`. */
function AnchoredToast({ className, children, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Root, {
		"data-slot": "anchored-toast",
		className: cn("relative rounded-md border bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] px-2.5 py-1.5 text-xs text-popover-foreground shadow-md transition-[opacity,scale] duration-[calc(150ms*var(--dk-motion-time,1))] outline-none origin-(--transform-origin) data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none", className),
		...props,
		children
	});
}
/** An arrow on an anchored toast pointing at its anchor; put it in `AnchoredToast`. */
function ToastArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(Toast$1.Arrow, {
		"data-slot": "toast-arrow",
		className: cn("z-50 size-2 rotate-45 border-r border-b bg-popover data-[side=bottom]:-top-1 data-[side=bottom]:rotate-[225deg] data-[side=top]:-bottom-1 data-[side=left]:-right-1 data-[side=left]:-rotate-45 data-[side=right]:-left-1 data-[side=right]:rotate-[135deg]", className),
		...props
	});
}
//#endregion
export { AnchoredToast, TOAST_TYPE_LOOK, TOAST_TYPE_NAMES, Toast, ToastAction, ToastArrow, ToastClose, ToastContent, ToastDescription, ToastIcon, ToastPortal, ToastPositioner, ToastProvider, ToastTitle, ToastViewport, Toasts, createToastManager, toastTypeLook, useToastManager };

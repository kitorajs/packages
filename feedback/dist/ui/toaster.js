"use client";
import { LATERAL_SWIPE_DIRECTIONS } from "../core/swipe.js";
import "../dom/hotkey.js";
import { useToast } from "../react/context.js";
import { useToastItem, useToastPositions, useToastRegion, useToasterBindings } from "../react/region.js";
import { Fragment, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
import { layerZIndex, persistentProps } from "@kitora/overlay";
import { Badge } from "@kitora/ui/badge";
import { Button } from "@kitora/ui/button";
import { CloseButton } from "@kitora/ui/close-button";
import { TOAST_TYPE_LOOK } from "@kitora/ui/toast";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/toaster.tsx
/** Distance from the viewport (or container) edge, px. */
const TOAST_OFFSET_PX = 16;
/** z-index of a contained region inside its container: above the container's content, nothing more. */
const CONTAINED_Z_INDEX = 10;
/** Width of a toast column, px; narrower containers shrink it. */
const TOAST_WIDTH_PX = 356;
/** Gap between the stack and its "+N more" line, px. */
const MORE_GAP_PX = 6;
const LookContext = /* @__PURE__ */ createContext({
	classNames: {},
	icons: {},
	richColors: false,
	closeButton: false,
	showProgress: false
});
const RegionContext = /* @__PURE__ */ createContext(null);
const ItemContext = /* @__PURE__ */ createContext(null);
/** The toast a part is inside; parts throw outside `ToastCard.Root`, where they have nothing to draw. */
function useToastCard() {
	const v = useContext(ItemContext);
	if (!v) throw new Error("ToastCard parts must be inside <ToastCard.Root>.");
	return v;
}
function useRegion() {
	const v = useContext(RegionContext);
	if (!v) throw new Error("<ToastCard.Root> must be inside <ToastRegion>.");
	return v;
}
/** The card's look per type: ui's shared table, keyed by this kit's types (the same six names). */
const cardLook = (type) => TOAST_TYPE_LOOK[type].card;
/**
* Under the `sm` breakpoint a `mobileFullWidth` region spans the viewport between the two side offsets (`--toast-offset`, written by {@link regionStyle}) instead of
* keeping the 356 px column in a corner. `!` because the region's place is an inline style; `inset-x` and the transform reset are symmetric, so this reads the same in
* either direction.
*/
const MOBILE_FULL_WIDTH = "max-sm:inset-x-(--toast-offset)! max-sm:w-auto! max-sm:max-w-none! max-sm:[transform:none]!";
function regionStyle(position, offset, contained) {
	const style = {
		"--toast-offset": `${offset}px`,
		position: contained ? "absolute" : "fixed",
		zIndex: contained ? 10 : layerZIndex("toast"),
		width: 356,
		maxWidth: `calc(100% - ${offset * 2}px)`
	};
	if (position.startsWith("bottom")) style.bottom = offset;
	else style.top = offset;
	if (position.endsWith("left")) style.left = offset;
	else if (position.endsWith("right")) style.right = offset;
	else {
		style.left = "50%";
		style.transform = "translateX(-50%)";
	}
	return style;
}
/** One toast through `renderToast` (default {@link DefaultToast}), except a `toast.custom` toast, which draws its own `render` inside the card root. */
function renderOne(t, renderToast) {
	if (t.render) return /* @__PURE__ */ jsx(ToastCard.Root, {
		toast: t,
		children: t.render(t)
	});
	return renderToast ? renderToast(t) : /* @__PURE__ */ jsx(DefaultToast, { toast: t });
}
/** One position's landmark and stack. Its toasts render through `renderToast`. */
function ToastRegion({ position, toaster, expand, expanded, defaultExpanded, onExpandedChange, contained = false, offset = 16, label = "Notifications", renderToast, swipeDirections = LATERAL_SWIPE_DIRECTIONS, mobileFullWidth = false, listRef, className, classNames }) {
	const region = useToastRegion({
		position,
		toaster,
		expand,
		expanded,
		defaultExpanded,
		onExpandedChange
	});
	const latestListRef = useRef(listRef);
	latestListRef.current = listRef;
	const setElement = region.setElement;
	const setList = useCallback((el) => {
		latestListRef.current?.(el);
		setElement(el);
	}, [setElement]);
	return /* @__PURE__ */ jsx(RegionContext.Provider, {
		value: {
			...region,
			swipeDirections
		},
		children: /* @__PURE__ */ jsxs("section", {
			"aria-label": label,
			...persistentProps,
			"data-toaster": "",
			"data-position": position,
			"data-expanded": region.expanded ? "" : void 0,
			style: regionStyle(position, offset, contained),
			className: cn("pointer-events-none", mobileFullWidth && !contained && MOBILE_FULL_WIDTH, className, classNames?.region),
			children: [/* @__PURE__ */ jsxs("ol", {
				ref: setList,
				...region.listProps,
				className: cn("pointer-events-auto outline-none transition-[height] duration-200 motion-reduce:transition-none", classNames?.list),
				children: [region.shown.map((t) => /* @__PURE__ */ jsx(Fragment, { children: renderOne(t, renderToast) }, t.id)), region.queued > 0 && region.expanded ? /* @__PURE__ */ jsxs("li", {
					"aria-hidden": true,
					"data-part": "more",
					className: cn("absolute inset-x-0 text-center text-[11px] text-muted-foreground tabular-nums", classNames?.more),
					style: region.bottom ? { bottom: region.layout.height + MORE_GAP_PX } : { top: region.layout.height + MORE_GAP_PX },
					children: [
						"+",
						region.queued,
						" more"
					]
				}) : null]
			}), region.urgent.length > 0 ? /* @__PURE__ */ jsx("div", {
				"data-part": "announcer",
				className: "sr-only",
				children: region.urgent.map((t) => /* @__PURE__ */ jsxs("div", {
					role: "alert",
					"aria-atomic": true,
					children: [/* @__PURE__ */ jsx("div", { children: t.title }), t.description ? /* @__PURE__ */ jsx("div", { children: t.description }) : null]
				}, t.id))
			}) : null]
		})
	});
}
/**
* One toast. Its children sit in a measured body (the stack reads its natural
* height from it); absolutely positioned parts (Close, TimeBar) anchor to the card.
*/
function Root({ toast: t, children, className, richColors }) {
	const region = useRegion();
	const look = useContext(LookContext);
	const item = useToastItem({
		toast: t,
		region,
		swipeDirections: region.swipeDirections
	});
	const rich = richColors ?? look.richColors;
	return /* @__PURE__ */ jsx(ItemContext.Provider, {
		value: {
			...item,
			toast: t
		},
		children: /* @__PURE__ */ jsx("li", {
			ref: item.ref,
			...item.itemProps,
			"data-rich": rich ? "" : void 0,
			className: cn("group/toast overflow-hidden rounded-lg border bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] text-popover-foreground shadow-lg outline-none select-none", "focus-visible:ring-2 focus-visible:ring-ring", !item.swiping && "transition-[transform,opacity,height] duration-300 ease-[cubic-bezier(0.21,1.02,0.73,1)] motion-reduce:transition-none", rich && cardLook(t.type).rich, look.classNames.toast, className),
			children: /* @__PURE__ */ jsx("div", {
				"data-part": "body",
				className: cn("flex items-start gap-2.5 p-3 pe-8 text-[13px]", look.classNames.body),
				children
			})
		})
	});
}
/** The type icon; `icon` overrides it, `false` (here or in the toaster's `icons`) hides it. */
function Icon({ icon, className }) {
	const { toast: t } = useToastCard();
	const look = useContext(LookContext);
	const chosen = icon ?? look.icons[t.type];
	if (chosen === false) return null;
	const card = cardLook(t.type);
	const tone = cn(look.richColors && t.type !== "loading" ? "" : card.tone, t.type === "loading" && card.tone);
	const cls = cn("mt-px size-4 shrink-0", tone, look.classNames.icon, className);
	if (chosen !== void 0) return /* @__PURE__ */ jsx("span", {
		"data-part": "icon",
		className: cn("grid place-items-center [&_svg]:size-4", cls),
		children: chosen
	});
	return card.Icon ? /* @__PURE__ */ jsx(card.Icon, { className: cls }) : null;
}
/** The title line (with the ×N dedupe count unless `count={false}`). */
function Title({ className, count = true }) {
	const { toast: t } = useToastCard();
	const look = useContext(LookContext);
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "title",
		className: cn("flex items-center gap-1.5 leading-5 font-medium", look.classNames.title, className),
		children: [/* @__PURE__ */ jsx(TruncatedText, { children: t.title }), count ? /* @__PURE__ */ jsx(Count, {}) : null]
	});
}
/** The ×N badge of a deduped toast; nothing for a fresh one. */
function Count({ className }) {
	const { toast: t } = useToastCard();
	const look = useContext(LookContext);
	if (t.count <= 1) return null;
	return /* @__PURE__ */ jsxs(Badge, {
		variant: "secondary",
		"data-part": "count",
		"aria-label": `${t.count} times`,
		className: cn("h-4 animate-in px-1.5 text-[10px] font-semibold text-muted-foreground tabular-nums zoom-in-75", look.classNames.count, className),
		children: ["×", t.count]
	}, t.revision);
}
/** The toast's description line under the title; nothing when it has none. */
function Description({ className }) {
	const { toast: t } = useToastCard();
	const look = useContext(LookContext);
	if (!t.description) return null;
	return /* @__PURE__ */ jsx("div", {
		"data-part": "description",
		className: cn("mt-0.5 text-[12px] leading-4", look.richColors && t.type !== "default" ? "opacity-80" : "text-muted-foreground", look.classNames.description, className),
		children: t.description
	});
}
/** The toast's action button; closes the toast unless the action sets `keepOpen`. */
function Action({ className }) {
	const { toast: t, close, muted } = useToastCard();
	const look = useContext(LookContext);
	const action = t.action;
	if (!action) return null;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		size: "xs",
		"data-part": "action",
		tabIndex: muted ? -1 : void 0,
		onClick: () => {
			action.onClick(t.id);
			if (!action.keepOpen) close("action");
		},
		className: cn("text-[12px]", look.classNames.action, className),
		children: action.label
	});
}
/** The toast's cancel button, a ghost button beside the action; closes the toast unless the cancel sets `keepOpen`. */
function Cancel({ className }) {
	const { toast: t, close, muted } = useToastCard();
	const look = useContext(LookContext);
	const cancel = t.cancel;
	if (!cancel) return null;
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		size: "xs",
		variant: "ghost",
		"data-part": "cancel",
		tabIndex: muted ? -1 : void 0,
		onClick: () => {
			cancel.onClick(t.id);
			if (!cancel.keepOpen) close("user");
		},
		className: cn("text-[12px] text-muted-foreground", look.classNames.cancel, className),
		children: cancel.label
	});
}
/** The action and cancel buttons in a row; nothing when the toast has neither. */
function Actions({ className }) {
	const { toast: t } = useToastCard();
	const look = useContext(LookContext);
	if (!t.action && !t.cancel) return null;
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "actions",
		className: cn("mt-2 flex gap-1.5", look.classNames.actions, className),
		children: [/* @__PURE__ */ jsx(Action, {}), /* @__PURE__ */ jsx(Cancel, {})]
	});
}
/** The × button; shown on hover and focus unless `always` (or the toaster's `closeButton`). */
function Close({ className, always, label = "Close notification" }) {
	const { toast: t, close, muted } = useToastCard();
	const look = useContext(LookContext);
	if (!t.dismissible) return null;
	return /* @__PURE__ */ jsx(CloseButton, {
		size: "xs",
		label,
		"data-part": "close",
		tabIndex: muted ? -1 : void 0,
		onClick: () => close("user"),
		className: cn("absolute top-2 end-2 size-5 text-muted-foreground transition-opacity focus-visible:opacity-100", always ?? look.closeButton ? "opacity-100" : "opacity-0 group-hover/toast:opacity-100 group-focus-within/toast:opacity-100", look.classNames.close, className),
		children: /* @__PURE__ */ jsx(X, {
			"aria-hidden": "true",
			className: "size-3"
		})
	});
}
/** The run-down bar: frozen at the time left while paused, sliding to empty while running. */
function TimeBar({ className }) {
	const { toast: t, leaving } = useToastCard();
	const region = useRegion();
	const look = useContext(LookContext);
	const paused = region.paused;
	const [running, setRunning] = useState(false);
	useEffect(() => {
		setRunning(false);
		if (paused || t.startedAt === void 0) return;
		const id = requestAnimationFrame(() => setRunning(true));
		return () => cancelAnimationFrame(id);
	}, [
		paused,
		t.startedAt,
		t.revision
	]);
	if (!Number.isFinite(t.duration) || leaving) return null;
	const start = t.duration > 0 ? t.remaining / t.duration : 0;
	const style = running ? {
		transform: "scaleX(0)",
		transition: `transform ${t.remaining}ms linear`
	} : { transform: `scaleX(${start})` };
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		"data-part": "time-bar",
		"data-paused": paused ? "" : void 0,
		className: cn("absolute inset-x-0 bottom-0 h-0.5 origin-left rtl:origin-right bg-current opacity-25", look.classNames.timeBar, className),
		style
	});
}
/** The compound toast parts. Compose them inside `<ToastRegion renderToast={…}>`. */
const ToastCard = {
	Root,
	Icon,
	Title,
	Count,
	Description,
	Actions,
	Action,
	Cancel,
	Close,
	TimeBar
};
/** The default toast, built only from {@link ToastCard} parts. */
function DefaultToast({ toast: t }) {
	const look = useContext(LookContext);
	return /* @__PURE__ */ jsxs(ToastCard.Root, {
		toast: t,
		children: [
			/* @__PURE__ */ jsx(ToastCard.Icon, {}),
			/* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ jsx(ToastCard.Title, {}),
					/* @__PURE__ */ jsx(ToastCard.Description, {}),
					/* @__PURE__ */ jsx(ToastCard.Actions, {})
				]
			}),
			/* @__PURE__ */ jsx(ToastCard.Close, {}),
			look.showProgress ? /* @__PURE__ */ jsx(ToastCard.TimeBar, {}) : null
		]
	});
}
/** Sets the look (classes per part, icons, rich colours) for every toast part below it. */
function ToasterLook({ classNames = {}, icons = {}, richColors = false, closeButton = false, showProgress = false, children }) {
	return /* @__PURE__ */ jsx(LookContext.Provider, {
		value: {
			classNames,
			icons,
			richColors,
			closeButton,
			showProgress
		},
		children
	});
}
/** The preset: one {@link ToastRegion} per position in use, each toast a {@link DefaultToast}. */
function Toaster({ toaster, expand = false, expanded, defaultExpanded, onExpandedChange, contained = false, closeButton = false, richColors = false, showProgress = false, hotkey = "F8", offset = 16, label = "Notifications", icons, renderToast, swipeDirections, mobileFullWidth, className, classNames }) {
	const fromContext = useToast();
	const instance = toaster ?? fromContext;
	const register = useToasterBindings(instance, hotkey);
	const positions = useToastPositions(instance);
	return /* @__PURE__ */ jsx(ToasterLook, {
		classNames,
		icons,
		richColors,
		closeButton,
		showProgress,
		children: positions.map((position) => /* @__PURE__ */ jsx(ToastRegion, {
			position,
			toaster: instance,
			expand,
			expanded,
			defaultExpanded,
			onExpandedChange,
			contained,
			offset,
			label: hotkey ? `${label} (${hotkey})` : label,
			renderToast,
			swipeDirections,
			mobileFullWidth,
			listRef: register(position),
			className,
			classNames
		}, position))
	});
}
//#endregion
export { CONTAINED_Z_INDEX, DefaultToast, TOAST_OFFSET_PX, TOAST_WIDTH_PX, ToastCard, ToastRegion, Toaster, ToasterLook, useToastCard };

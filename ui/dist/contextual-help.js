"use client";
import { cn, splitPositionerProps } from "./utils.js";
import { Button } from "./button.js";
import { useUIDefaults, withDefaults } from "./defaults.js";
import { PopoverContent, PopoverTitle } from "./popover.js";
import { Popover, useControlled, useMergedRefs } from "@kitora/primitives/react";
import * as React from "react";
import { CircleHelpIcon, ExternalLinkIcon, XIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/contextual-help.tsx
/** Every word ContextualHelp shows or announces (English defaults). Pass any subset through `labels`. */
const CONTEXTUAL_HELP_LABELS = {
	/** Read after an external link's text (visually hidden). */
	opensInNewTab: "(opens in a new tab)",
	/** The close button's accessible name (`closeButton`). */
	close: "Close",
	/** Announced while content loaded on first open is on its way. */
	loading: "Loading…"
};
/** The trigger sizes: the square icon sizes of `Button`. */
const CONTEXTUAL_HELP_SIZES = [
	"xs",
	"sm",
	"md",
	"lg"
];
const BUTTON_SIZE = {
	xs: "icon-xs",
	sm: "icon-sm",
	md: "icon",
	lg: "icon-lg"
};
/** Default panel width: about 20rem. */
const CONTEXTUAL_HELP_WIDTH = "20rem";
/** Default panel height limit, before it scrolls inside itself. */
const CONTEXTUAL_HELP_MAX_HEIGHT = "28rem";
/** Whether a link opens in a new tab: its own `external`, else an absolute http(s) address. */
function isExternalHelpLink(link) {
	return link.external ?? /^https?:\/\//i.test(link.href);
}
/** Keys whose press inside the panel is the panel's own (a link or a button activated); they stay out of React parents. */
const PRESS_KEYS = /* @__PURE__ */ new Set(["Enter", " "]);
/** Keeps a press out of the React parents (a portal's events bubble through the React tree, not the DOM one). */
function stopPress(event) {
	event.stopPropagation();
}
/** A CSS length: a number is pixels. */
function cssLength(v) {
	return typeof v === "number" ? `${v}px` : v;
}
const ContextualHelpContext = /* @__PURE__ */ React.createContext({
	setOpen: () => {},
	labels: CONTEXTUAL_HELP_LABELS,
	givingBack: { current: false }
});
/** The root: holds the open state (controlled or not) and the words; a non-modal popover. */
function ContextualHelpRoot({ open: openProp, defaultOpen = false, onOpenChange, labels, children, ...rest }) {
	const defaults = useUIDefaults("contextualHelp");
	const [open, setOpenState] = useControlled({
		controlled: openProp,
		default: defaultOpen,
		name: "ContextualHelp",
		state: "open"
	});
	const latest = React.useRef(onOpenChange);
	latest.current = onOpenChange;
	const setOpen = React.useCallback((next, details) => {
		setOpenState(next);
		latest.current?.(next, details);
	}, [setOpenState]);
	const words = React.useMemo(() => ({
		...CONTEXTUAL_HELP_LABELS,
		...defaults.labels,
		...labels
	}), [defaults.labels, labels]);
	const givingBack = React.useRef(false);
	const ctx = React.useMemo(() => ({
		setOpen,
		labels: words,
		givingBack
	}), [setOpen, words]);
	return /* @__PURE__ */ jsx(ContextualHelpContext.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsx(Popover.Root, {
			"data-slot": "contextual-help",
			...rest,
			modal: false,
			open,
			onOpenChange: (next, details) => setOpen(next, details),
			children
		})
	});
}
/** Whether the element shows a keyboard focus ring (`:focus-visible`); false where the selector is not supported. */
function isFocusVisible(el) {
	try {
		return el.matches(":focus-visible");
	} catch {
		return false;
	}
}
/** Whether an element's children carry text of their own (then they name it, not `label`). */
function hasOwnText(el, children) {
	const content = children ?? (el?.props)?.children;
	const walk = (n) => typeof n === "string" ? n.trim() !== "" : typeof n === "number" ? true : Array.isArray(n) ? n.some(walk) : React.isValidElement(n) ? walk(n.props.children) : false;
	return walk(content);
}
/** The button that opens the panel: the "?" icon button, or your own element through `render`. */
function ContextualHelpTrigger(props) {
	const d = useUIDefaults("contextualHelp");
	const { label, icon, size = "xs", render, openOnHover = false, delay = 300, closeDelay = 0, className, children, onClick, onFocus, onBlur, ...rest } = withDefaults({
		icon: d.icon,
		size: d.size,
		openOnHover: d.openOnHover,
		delay: d.delay,
		closeDelay: d.closeDelay
	}, props);
	const { setOpen, givingBack } = React.useContext(ContextualHelpContext);
	const windowLeft = React.useRef(false);
	const named = render === void 0 || !hasOwnText(render, children) ? label : void 0;
	return /* @__PURE__ */ jsx(Popover.Trigger, {
		"data-slot": "contextual-help-trigger",
		"aria-label": named,
		openOnHover,
		delay,
		closeDelay,
		...rest,
		className: render === void 0 ? cn("rounded-full text-muted-foreground hover:text-foreground aria-expanded:text-foreground", className) : className,
		onClick: (event) => {
			stopPress(event);
			onClick?.(event);
		},
		onFocus: (event) => {
			if (openOnHover && !givingBack.current && !(windowLeft.current && event.relatedTarget === null) && isFocusVisible(event.currentTarget)) setOpen(true);
			windowLeft.current = false;
			onFocus?.(event);
		},
		onBlur: (event) => {
			windowLeft.current = event.currentTarget.ownerDocument.activeElement === event.currentTarget;
			onBlur?.(event);
		},
		render: render ?? /* @__PURE__ */ jsx(Button, {
			variant: "ghost",
			size: BUTTON_SIZE[size]
		}),
		children: render === void 0 ? icon ?? /* @__PURE__ */ jsx(CircleHelpIcon, { "aria-hidden": true }) : children
	});
}
/** The loading state: skeleton lines, announced once. */
function ContextualHelpLoading() {
	const { labels } = React.useContext(ContextualHelpContext);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "contextual-help-loading",
		role: "status",
		"aria-busy": "true",
		className: "flex flex-col gap-1.5 py-0.5",
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: labels.loading
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "h-3 w-11/12 animate-pulse rounded bg-muted"
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "h-3 w-3/4 animate-pulse rounded bg-muted"
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "h-3 w-5/6 animate-pulse rounded bg-muted"
			})
		]
	});
}
/** Calls a function child once the panel renders it (the popup mounts on open). */
function Deferred({ render }) {
	return /* @__PURE__ */ jsx(Fragment, { children: render() });
}
/** The panel: the popover panel with the help's width, height limit, placement and the optional arrow and close button. */
function ContextualHelpPanel(props) {
	const d = useUIDefaults("contextualHelp");
	const { side = "top", align = "start", sideOffset = 4, alignOffset = 0, width = CONTEXTUAL_HELP_WIDTH, maxHeight = CONTEXTUAL_HELP_MAX_HEIGHT, arrow = false, closeButton = false, container, className, closeClassName, style, children, onKeyDown, initialFocus, finalFocus, ref, ...rest } = withDefaults({
		side: d.side,
		align: d.align,
		sideOffset: d.sideOffset,
		alignOffset: d.alignOffset,
		width: d.width,
		maxHeight: d.maxHeight,
		arrow: d.arrow,
		closeButton: d.closeButton,
		container: d.container
	}, props);
	const { labels, givingBack } = React.useContext(ContextualHelpContext);
	const [positionerProps, popupProps] = splitPositionerProps(rest);
	const panelRef = React.useRef(null);
	const mergedRef = useMergedRefs(panelRef, ref);
	const focusPanel = React.useCallback(() => panelRef.current ?? true, []);
	const giveBack = (closeMethod) => {
		givingBack.current = true;
		queueMicrotask(() => {
			givingBack.current = false;
		});
		if (typeof finalFocus === "function") return finalFocus(closeMethod);
		return typeof finalFocus === "object" ? finalFocus.current ?? true : true;
	};
	return /* @__PURE__ */ jsxs(PopoverContent, {
		ref: mergedRef,
		initialFocus: initialFocus ?? focusPanel,
		finalFocus: finalFocus === false ? false : giveBack,
		"data-slot": "contextual-help-content",
		"data-close-button": closeButton ? "" : void 0,
		side,
		align,
		sideOffset,
		alignOffset,
		arrow,
		container,
		collisionPadding: 16,
		...positionerProps,
		...popupProps,
		style: {
			"--contextual-help-width": cssLength(width),
			"--contextual-help-max-height": cssLength(maxHeight),
			...typeof style === "object" ? style : {}
		},
		onClick: stopPress,
		onDoubleClick: stopPress,
		onKeyDown: (event) => {
			if (PRESS_KEYS.has(event.key)) event.stopPropagation();
			onKeyDown?.(event);
		},
		className: cn("relative w-(--contextual-help-width) max-w-[calc(100vw-2rem)] max-h-[min(var(--available-height,var(--contextual-help-max-height)),var(--contextual-help-max-height))] gap-2 overflow-y-auto overscroll-contain p-3 text-[13px] leading-relaxed", className),
		children: [closeButton ? /* @__PURE__ */ jsx(Popover.Close, {
			"data-slot": "contextual-help-close",
			"aria-label": labels.close,
			className: cn("absolute end-1.5 top-1.5 text-foreground/70 hover:text-foreground", closeClassName),
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-xs"
			}),
			children: /* @__PURE__ */ jsx(XIcon, { "aria-hidden": true })
		}) : null, typeof children === "function" ? /* @__PURE__ */ jsx(Deferred, { render: children }) : children]
	});
}
/** The panel's heading; it names the panel (`aria-labelledby`). */
function ContextualHelpTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(PopoverTitle, {
		"data-slot": "contextual-help-title",
		className: cn("text-sm leading-snug font-medium in-data-close-button:pe-6", className),
		...props
	});
}
/**
* The panel's body: any content (text, a table of terms, an image, code). A lazy child (`React.lazy`) shows `fallback` until
* it arrives, while the title above stays, so the panel keeps its name.
*/
function ContextualHelpBody({ className, fallback, children, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "contextual-help-body",
		className,
		...props,
		children: /* @__PURE__ */ jsx(React.Suspense, {
			fallback: fallback ?? /* @__PURE__ */ jsx(ContextualHelpLoading, {}),
			children
		})
	});
}
/** A titled block: a small uppercase heading over its content. */
function ContextualHelpSection({ title, className, titleClassName, bodyClassName, children, ...props }) {
	return /* @__PURE__ */ jsxs("section", {
		"data-slot": "contextual-help-section",
		className: cn("flex flex-col gap-0.5", className),
		...props,
		children: [/* @__PURE__ */ jsx("h3", {
			"data-slot": "contextual-help-section-title",
			className: cn("text-[11px] font-medium tracking-wide text-muted-foreground uppercase", titleClassName),
			children: title
		}), /* @__PURE__ */ jsx("div", {
			"data-slot": "contextual-help-section-body",
			className: bodyClassName,
			children
		})]
	});
}
/** The list of links at the end of the panel. */
function ContextualHelpLinks({ className, ...props }) {
	return /* @__PURE__ */ jsx("ul", {
		"data-slot": "contextual-help-links",
		className: cn("flex flex-col gap-1 border-t pt-2", className),
		...props
	});
}
/** One link (put it in `ContextualHelpLinks`); an external one opens in a new tab with `rel="noreferrer"` and says so. */
function ContextualHelpLink({ href, external, className, children, ...props }) {
	const { labels } = React.useContext(ContextualHelpContext);
	const isExternal = isExternalHelpLink({
		href,
		external
	});
	return /* @__PURE__ */ jsx("li", {
		"data-slot": "contextual-help-link-item",
		children: /* @__PURE__ */ jsxs("a", {
			"data-slot": "contextual-help-link",
			href,
			...isExternal ? {
				target: "_blank",
				rel: "noreferrer"
			} : {},
			className: cn("inline-flex items-center gap-1 rounded-sm font-medium text-primary underline-offset-2 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", className),
			...props,
			children: [children, isExternal ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ExternalLinkIcon, {
				"aria-hidden": true,
				className: "size-3 shrink-0 rtl:-scale-x-100"
			}), /* @__PURE__ */ jsxs("span", {
				className: "sr-only",
				children: [" ", labels.opensInNewTab]
			})] }) : null]
		})
	});
}
/** A row at the end of the panel for actions (a button that opens a guide, "Don't show again"). */
function ContextualHelpFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "contextual-help-footer",
		className: cn("flex items-center justify-end gap-2 border-t pt-2", className),
		...props
	});
}
/** A button that closes the panel (`render` your own element). */
function ContextualHelpClose(props) {
	return /* @__PURE__ */ jsx(Popover.Close, {
		"data-slot": "contextual-help-close",
		...props
	});
}
/**
* A help button whose popover holds a title, a body, optional sections and links. Opens on click, Enter or Space (and on
* hover and focus with `openOnHover`); closes on Escape and a press outside, focus back on the trigger. Non-modal. Use it for
* an explanation that needs a heading, a list of terms or a link; for one short sentence use `Toggletip`, for a label on
* hover a `Tooltip`. Built from the `ContextualHelp*` parts, which compose any other layout.
*/
function ContextualHelp(props) {
	const { label, title, children, sections, links, renderSection, renderLink, footer, trigger, icon, size, openOnHover, delay, closeDelay, side, align, sideOffset, alignOffset, width, maxHeight, arrow, closeButton, initialFocus, fallback, container, classNames, className, contentClassName, ...rest } = withDefaults(useUIDefaults("contextualHelp"), props);
	const [positionerProps, rootProps] = splitPositionerProps(rest);
	const cls = classNames ?? {};
	return /* @__PURE__ */ jsxs(ContextualHelpRoot, {
		...rootProps,
		children: [/* @__PURE__ */ jsx(ContextualHelpTrigger, {
			label,
			icon,
			size,
			render: trigger,
			openOnHover,
			delay,
			closeDelay,
			className: cn(className, cls.trigger)
		}), /* @__PURE__ */ jsx(ContextualHelpPanel, {
			side,
			align,
			sideOffset,
			alignOffset,
			width,
			maxHeight,
			arrow,
			closeButton,
			container,
			initialFocus,
			...positionerProps,
			className: cn(contentClassName, cls.panel),
			closeClassName: cls.close,
			children: () => /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsx(ContextualHelpTitle, {
					className: cls.title,
					children: title
				}),
				children !== void 0 && children !== null ? /* @__PURE__ */ jsx(ContextualHelpBody, {
					className: cls.body,
					fallback,
					children: typeof children === "function" ? /* @__PURE__ */ jsx(Deferred, { render: children }) : children
				}) : null,
				sections?.map((section, i) => renderSection ? /* @__PURE__ */ jsx(React.Fragment, { children: renderSection(section, i) }, i) : /* @__PURE__ */ jsx(ContextualHelpSection, {
					title: section.title,
					className: cls.section,
					titleClassName: cls.sectionTitle,
					bodyClassName: cls.sectionBody,
					children: section.body
				}, i)),
				links && links.length > 0 ? /* @__PURE__ */ jsx(ContextualHelpLinks, {
					className: cls.links,
					children: links.map((link, i) => renderLink ? /* @__PURE__ */ jsx(React.Fragment, { children: renderLink(link, i) }, i) : /* @__PURE__ */ jsx(ContextualHelpLink, {
						href: link.href,
						external: link.external,
						className: cls.link,
						children: link.label
					}, i))
				}) : null,
				footer !== void 0 && footer !== null ? /* @__PURE__ */ jsx(ContextualHelpFooter, {
					className: cls.footer,
					children: footer
				}) : null
			] })
		})]
	});
}
//#endregion
export { CONTEXTUAL_HELP_LABELS, CONTEXTUAL_HELP_MAX_HEIGHT, CONTEXTUAL_HELP_SIZES, CONTEXTUAL_HELP_WIDTH, ContextualHelp, ContextualHelpBody, ContextualHelpClose, ContextualHelpFooter, ContextualHelpLink, ContextualHelpLinks, ContextualHelpLoading, ContextualHelpPanel, ContextualHelpRoot, ContextualHelpSection, ContextualHelpTitle, ContextualHelpTrigger, isExternalHelpLink };

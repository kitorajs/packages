"use client";
import { defaultTargetResolver } from "../dom/target.js";
import { useControllable } from "../react/controllable.js";
import { resolveMessages } from "./messages.js";
import { useState } from "react";
import { AnchoredPopover, Popover } from "@kitora/overlay";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/beacon.tsx
/** The colours a beacon's dot can take. */
const BEACON_TONES = [
	"primary",
	"info",
	"success",
	"warning",
	"danger"
];
const TONE_CLASS = {
	primary: "bg-primary",
	info: "bg-sky-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	danger: "bg-rose-500"
};
/** A pulsing dot. A real button, so it is focusable and needs an `aria-label`. */
function Beacon({ tone = "primary", still = false, className, type = "button", ...props }) {
	return /* @__PURE__ */ jsxs("button", {
		type,
		"data-tour-beacon": "",
		className: cn("relative inline-flex size-4 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1", className),
		...props,
		children: [still ? null : /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: cn("absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden", TONE_CLASS[tone])
		}), /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: cn("relative inline-flex size-2.5 rounded-full ring-2 ring-background", TONE_CLASS[tone])
		})]
	});
}
/** The inside of a hotspot or coach mark popover. */
function TipCard({ title, body, action, media, classNames: cx }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-1.5 p-3 text-[13px]", cx?.root),
		"data-tour-tip": "",
		children: [
			media,
			/* @__PURE__ */ jsx("div", {
				className: cn("leading-5 font-semibold", cx?.title),
				children: title
			}),
			body ? /* @__PURE__ */ jsx("div", {
				className: cn("leading-5 text-muted-foreground", cx?.body),
				children: body
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: cn("flex justify-end pt-1", cx?.actions),
				children: action
			})
		]
	});
}
/** A beacon that opens a tip. Gone once the user presses "Got it" (and stays gone with `seen`). */
function Hotspot({ id, title, body, media, side = "bottom", align = "center", seen, tone, messages, className, classNames, renderTip, beaconClassName, onDismiss, open: controlledOpen, defaultOpen = false, onOpenChange }) {
	const [open, setOpen] = useControllable(controlledOpen, defaultOpen, onOpenChange);
	const [retired, setRetired] = useState(false);
	const m = resolveMessages(messages);
	if (seen ? !seen.ready || seen.isSeen(id) : retired) return null;
	const done = () => {
		setOpen(false);
		setRetired(true);
		seen?.markSeen(id);
		onDismiss?.();
	};
	return /* @__PURE__ */ jsx(Popover, {
		name: id,
		trigger: /* @__PURE__ */ jsx(Beacon, {
			tone,
			"aria-label": typeof title === "string" ? `${m.openHotspot}: ${title}` : m.openHotspot,
			className: beaconClassName,
			"data-hotspot": id
		}),
		open,
		onOpenChange: (next) => setOpen(next),
		side,
		align,
		sideOffset: 8,
		className: cn("w-64 gap-0 p-0", className),
		children: renderTip ? renderTip(done) : /* @__PURE__ */ jsx(TipCard, {
			title,
			body,
			media,
			classNames,
			action: /* @__PURE__ */ jsx(Button, {
				size: "xs",
				onClick: done,
				"data-tour-action": "got-it",
				children: m.gotIt
			})
		})
	});
}
/** A tip that opens by itself next to `anchor` until the user presses "Got it". */
function CoachMark({ id, anchor, title, body, media, side = "bottom", align = "start", seen, active = true, messages, className, classNames, renderTip, onDismiss }) {
	const [closed, setClosed] = useState(false);
	const m = resolveMessages(messages);
	const visible = active && !closed && (seen ? seen.ready && !seen.isSeen(id) : true);
	const target = typeof anchor === "string" ? () => defaultTargetResolver(anchor) : anchor;
	const done = () => {
		setClosed(true);
		seen?.markSeen(id);
		onDismiss?.();
	};
	return /* @__PURE__ */ jsx(AnchoredPopover, {
		name: id,
		anchor: target,
		open: visible,
		onOpenChange: (next) => {
			if (!next) done();
		},
		side,
		align,
		sideOffset: 8,
		dismiss: { outside: false },
		className: cn("w-64 gap-0 p-0", className),
		children: renderTip ? renderTip(done) : /* @__PURE__ */ jsx(TipCard, {
			title,
			body,
			media,
			classNames,
			action: /* @__PURE__ */ jsx(Button, {
				size: "xs",
				onClick: done,
				"data-tour-action": "got-it",
				children: m.gotIt
			})
		})
	});
}
//#endregion
export { BEACON_TONES, Beacon, CoachMark, Hotspot, TipCard };

"use client";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/status-bar.tsx
const TONE_DOT = {
	neutral: "bg-muted-foreground/60",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	danger: "bg-red-500",
	info: "bg-sky-500"
};
/** The bar itself: a 24 px `contentinfo` strip along the bottom of the shell. */
function StatusRoot({ children, className, label = "Status" }) {
	return /* @__PURE__ */ jsx("footer", {
		role: "contentinfo",
		"aria-label": label,
		"data-shell-status": "",
		className: cn("flex h-6 shrink-0 items-center gap-1 overflow-hidden border-t bg-muted/40 px-1.5 text-[11.5px] text-muted-foreground tabular-nums", className),
		children
	});
}
/** The bar's leading items; takes the free space. */
function StatusStart({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-w-0 flex-1 items-center gap-0.5", className),
		children
	});
}
/** The bar's trailing items. */
function StatusEnd({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex min-w-0 items-center gap-0.5", className),
		children
	});
}
/** One status bar item: a button when it has `onClick`, plain text otherwise, with an optional tone dot and icon. */
function StatusItem({ children, tone, icon, onClick, title, className }) {
	const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
		tone ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: cn("size-1.5 shrink-0 rounded-full", TONE_DOT[tone])
		}) : null,
		icon,
		/* @__PURE__ */ jsx(TruncatedText, { children })
	] });
	const cls = cn("flex h-5 min-w-0 items-center gap-1 rounded-sm px-1.5 whitespace-nowrap [&_svg]:size-3", onClick ? "outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" : "", className);
	if (onClick) return /* @__PURE__ */ jsx(IconName, {
		label: title,
		hint: true,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick,
			"data-tone": tone,
			className: cls,
			children: inner
		})
	});
	return /* @__PURE__ */ jsx(IconName, {
		label: title,
		hint: true,
		children: /* @__PURE__ */ jsx("span", {
			"data-tone": tone,
			className: cls,
			children: inner
		})
	});
}
/** The status bar compound parts. */
const StatusBar = {
	Root: StatusRoot,
	Start: StatusStart,
	End: StatusEnd,
	Item: StatusItem
};
/** The preset status bar: items at both ends of the strip along the bottom of the shell. */
function ShellStatusBar({ start, end, label, className, classNames = {} }) {
	return /* @__PURE__ */ jsxs(StatusBar.Root, {
		label,
		className: cn(className, classNames.root),
		children: [/* @__PURE__ */ jsx(StatusBar.Start, {
			className: classNames.start,
			children: start
		}), /* @__PURE__ */ jsx(StatusBar.End, {
			className: classNames.end,
			children: end
		})]
	});
}
//#endregion
export { ShellStatusBar, StatusBar, StatusItem };

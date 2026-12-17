"use client";
import { useControllableState } from "../react/controllable.js";
import { useShellLink } from "../react/link.js";
import { useKeepCurrentInView } from "./keep-current-in-view.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { useUIDefaults } from "@kitora/ui/defaults";
//#region src/ui/page.tsx
/** Width caps for the page header and body. */
const PAGE_WIDTHS = [
	"full",
	"wide",
	"narrow"
];
const MAX_WIDTH = {
	full: "",
	wide: "max-w-6xl",
	narrow: "max-w-3xl"
};
/**
* The body's cap: the header's plus the body's own side padding (px-4, sm:px-5), because the body pads the box it caps
* while the header pads outside its capped box. With the same cap the body's content started one padding further in
* than the title above it.
*/
const BODY_MAX_WIDTH = {
	full: "",
	wide: "max-w-[calc(72rem+2rem)] sm:max-w-[calc(72rem+2.5rem)]",
	narrow: "max-w-[calc(48rem+2rem)] sm:max-w-[calc(48rem+2.5rem)]"
};
/** The page's outer column: the header above the body, at least the full height of the main region. */
function PageRoot({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-page": "",
		className: cn("flex min-h-full flex-col", className),
		children
	});
}
/** The bordered header block; `tabs` drops the bottom padding so the tab underline sits on the border. */
function PageHeader({ children, className, maxWidth = "full", tabs = false }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-page-header": "",
		className: cn("border-b px-4 pt-3 sm:px-5", tabs ? "" : "pb-3", className),
		children: /* @__PURE__ */ jsx("div", {
			className: cn("mx-auto flex w-full flex-col gap-1", MAX_WIDTH[maxWidth]),
			children
		})
	});
}
/** The small line above the title: breadcrumbs or a label. */
function PageKicker({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("text-[12px] text-muted-foreground", className),
		children
	});
}
/**
* The row's `--page-title-min` from the part's own `titleMinWidth`, else `UIDefaultsProvider pageHeading`'s; no style when
* neither is set, so the class's 20rem applies. Shared by `PageHeading` and `SettingsSection.Header`.
*/
function useTitleMinStyle(own) {
	const app = useUIDefaults("pageHeading").titleMinWidth;
	const value = own ?? app;
	return value === void 0 ? void 0 : { "--page-title-min": typeof value === "number" ? `${value}px` : value };
}
/**
* The title row: title (and description) at the start, actions at the end. The rule is measured on the row itself, not
* the screen, so a page in a narrow pane, a sheet or a split view behaves like one on a phone: the title keeps at least
* `titleMinWidth` (default 20rem, or the whole row if narrower) beside the actions; when the actions would leave it less,
* they wrap onto their own line under the title, at the start, and the title takes the whole row. Pure CSS (flex
* wrapping), so it is right on the first paint and on the server.
*/
function PageHeading({ children, actions, className, titleMinWidth }) {
	const style = useTitleMinStyle(titleMinWidth);
	return /* @__PURE__ */ jsxs("div", {
		"data-page-heading": "",
		style,
		className: cn("flex flex-wrap items-start justify-between gap-x-4 gap-y-2", className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "flex min-w-[min(100%,var(--page-title-min,20rem))] flex-1 basis-0 flex-col gap-0.5",
			children
		}), actions ? /* @__PURE__ */ jsx("div", {
			"data-page-actions": "",
			className: "flex max-w-full shrink-0 flex-wrap items-center gap-1.5",
			children: actions
		}) : null]
	});
}
/** The title's type, shared by the wrapping and the cut form. */
const TITLE_CLASS = "min-w-0 text-[17px] leading-6 font-semibold tracking-tight";
/**
* The page's `h1`. It wraps by default (a record's name a person typed can be long, and the page is often the only place
* it shows whole), breaking a name without spaces anywhere rather than running out of the row. `lines` cuts it instead:
* 1 to one line with an ellipsis, 2 to 6 to that many lines, the whole title then in Kitora's tooltip on hover and
* keyboard focus (`TruncatedText`).
*/
function PageTitle({ children, className, lines }) {
	if (lines === void 0) return /* @__PURE__ */ jsx("h1", {
		"data-slot": "page-title",
		className: cn(TITLE_CLASS, "[overflow-wrap:anywhere]", className),
		children
	});
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: (props) => /* @__PURE__ */ jsx("h1", {
			...props,
			children: props.children
		}),
		"data-slot": "page-title",
		lines,
		className: cn(TITLE_CLASS, className),
		children
	});
}
/** The muted line under the title. */
function PageDescription({ children, className }) {
	return /* @__PURE__ */ jsx("p", {
		className: cn("text-[13px] [overflow-wrap:anywhere] text-muted-foreground", className),
		children
	});
}
/** The page's content under the header, padded and width-capped; `flush` drops the padding and keeps the cap. */
function PageBody({ children, className, maxWidth = "full", flush = false }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-page-body": "",
		className: cn("mx-auto w-full flex-1", BODY_MAX_WIDTH[maxWidth], flush ? "flex min-h-0 flex-col" : "px-4 py-4 sm:px-5", className),
		children
	});
}
const TAB_LINK = "flex h-8 shrink-0 items-center gap-1.5 border-b-2 border-transparent px-0.5 text-[13px] whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground";
/** The page-tab row: a `<nav>` of tab links that scrolls sideways when it does not fit. */
function TabsRoot({ children, className, label = "Page sections" }) {
	const row = useKeepCurrentInView();
	return /* @__PURE__ */ jsx("nav", {
		ref: row,
		"aria-label": label,
		"data-shell-page-tabs": "",
		className: cn("-mb-px flex gap-3 overflow-x-auto [scrollbar-width:none]", className),
		children
	});
}
/** One page-tab link, underlined and `aria-current` when current, with its count after the label. */
function TabLink({ tab, current, onSelect, renderLink, className, countClassName }) {
	return useShellLink(renderLink)({
		href: tab.href ?? `#${tab.id}`,
		"aria-current": current ? "page" : void 0,
		"data-current": current ? "" : void 0,
		onClick: onSelect,
		className: cn(TAB_LINK, className),
		children: /* @__PURE__ */ jsxs(Fragment$1, { children: [tab.label, tab.count === void 0 ? null : /* @__PURE__ */ jsx("span", {
			className: cn("rounded-full bg-muted px-1.5 text-[11px] leading-4 text-muted-foreground tabular-nums", countClassName),
			children: tab.count
		})] })
	});
}
/** The page compound parts (`Tabs` and `Tab` are the page-tab row). */
const Page = {
	Root: PageRoot,
	Header: PageHeader,
	Kicker: PageKicker,
	Heading: PageHeading,
	Title: PageTitle,
	Description: PageDescription,
	Body: PageBody,
	Tabs: TabsRoot,
	Tab: TabLink
};
/** A row of sub-page links with an underline on the current one; scrolls sideways when it does not fit. */
function PageTabs({ tabs, active, defaultActive, onSelect, renderLink, label, className, classNames = {} }) {
	const [current, setCurrent] = useControllableState({
		value: active,
		defaultValue: defaultActive ?? tabs[0]?.id ?? "",
		onChange: void 0
	});
	return /* @__PURE__ */ jsx(Page.Tabs, {
		label,
		className: cn(className, classNames.root),
		children: tabs.map((tab) => /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx(Page.Tab, {
			tab,
			current: tab.id === current,
			renderLink,
			className: classNames.tab,
			countClassName: classNames.count,
			onSelect: (e) => {
				onSelect?.(tab, e);
				setCurrent(tab.id);
			}
		}) }, tab.id))
	});
}
/** The preset page: header and body. The title is the page's `h1`. */
function ShellPage({ title, kicker, description, titleLines, titleMinWidth, actions, tabs, children, maxWidth = "full", flush = false, className, classNames = {} }) {
	return /* @__PURE__ */ jsxs(Page.Root, {
		className: cn(className, classNames.root),
		children: [/* @__PURE__ */ jsxs(Page.Header, {
			maxWidth,
			tabs: tabs !== void 0 && tabs !== null,
			className: classNames.header,
			children: [
				kicker ? /* @__PURE__ */ jsx(Page.Kicker, {
					className: classNames.kicker,
					children: kicker
				}) : null,
				/* @__PURE__ */ jsxs(Page.Heading, {
					actions,
					titleMinWidth,
					children: [/* @__PURE__ */ jsx(Page.Title, {
						lines: titleLines,
						className: classNames.title,
						children: title
					}), description ? /* @__PURE__ */ jsx(Page.Description, {
						className: classNames.description,
						children: description
					}) : null]
				}),
				tabs ? /* @__PURE__ */ jsx("div", {
					className: "mt-2",
					children: tabs
				}) : null
			]
		}), /* @__PURE__ */ jsx(Page.Body, {
			maxWidth,
			flush,
			className: classNames.body,
			children
		})]
	});
}
//#endregion
export { PAGE_WIDTHS, Page, PageTabs, ShellPage, useTitleMinStyle };

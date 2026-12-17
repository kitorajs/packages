"use client";
import { groupSections } from "../core/format.js";
import { useControllableState } from "../react/controllable.js";
import { useShellLink } from "../react/link.js";
import { useKeepCurrentInView } from "./keep-current-in-view.js";
import { useTitleMinStyle } from "./page.js";
import { Fragment } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/settings.tsx
/** The settings frame, a size container: the nav beside the body when wide, above it when narrow. */
function SettingsRoot({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		"data-shell-settings": "",
		className: cn("@container h-full", className),
		children: /* @__PURE__ */ jsx("div", {
			className: "flex h-full flex-col @2xl:flex-row",
			children
		})
	});
}
/** The section nav: a vertical list of grouped links when wide, a sideways-scrolling row when narrow. */
function SettingsNav({ children, className, label = "Settings" }) {
	const row = useKeepCurrentInView();
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": label,
		className: cn("shrink-0 border-b px-3 py-2 @2xl:sticky @2xl:top-0 @2xl:w-52 @2xl:self-start @2xl:border-b-0 @2xl:py-4", className),
		children: /* @__PURE__ */ jsx("div", {
			ref: row,
			className: "flex gap-1 overflow-x-auto [scrollbar-width:none] @2xl:flex-col @2xl:overflow-visible",
			children
		})
	});
}
/** A group heading; shown only in the wide (vertical) nav. `first` drops the top gap. */
function SettingsGroup({ children, className, first = false }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("hidden px-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase @2xl:block", !first && "pt-3", className),
		children
	});
}
/** One section link in the nav, `aria-current` when current. */
function SettingsLink({ section, current, onClick, renderLink, className }) {
	return useShellLink(renderLink)({
		href: section.href ?? `#${section.id}`,
		"aria-current": current ? "page" : void 0,
		"data-current": current ? "" : void 0,
		onClick,
		className: cn("flex h-7 shrink-0 items-center gap-2 rounded-md px-2 text-[13px] whitespace-nowrap text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-foreground [&_svg]:size-3.5", className),
		children: /* @__PURE__ */ jsxs(Fragment$1, { children: [section.icon, section.label] })
	});
}
/** The scrolling settings body beside (or under) the nav; its content fills the width unless `className` caps it. */
function SettingsBody({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: "min-w-0 flex-1 overflow-y-auto @2xl:border-l",
		children: /* @__PURE__ */ jsx("div", {
			className: cn("px-4 py-4 @2xl:px-6 @2xl:py-4", className),
			children
		})
	});
}
/** A titled group of settings rows: the heading above a bordered, divided list of `SettingsRow`s. */
function SettingsSectionPreset({ title, description, children, className }) {
	return /* @__PURE__ */ jsxs("section", {
		className: cn("mb-6", className),
		children: [
			/* @__PURE__ */ jsx("h2", {
				className: "text-[14px] font-semibold",
				children: title
			}),
			description ? /* @__PURE__ */ jsx("p", {
				className: "mt-0.5 text-[13px] text-muted-foreground",
				children: description
			}) : null,
			/* @__PURE__ */ jsx("div", {
				className: "mt-3 divide-y rounded-lg border",
				children
			})
		]
	});
}
function SectionRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx("section", {
		"data-slot": "settings-section",
		className: cn("rounded-lg border bg-card text-[13px]", className),
		...props
	});
}
/**
* The header bar: its first child is the text (title and description), the rest its actions. Like the page heading, the
* text keeps at least `titleMinWidth` (default 20rem, or the whole bar if narrower) beside the actions; when they would
* leave it less, they wrap under it, at the start, and the text takes the whole bar.
*/
function SectionHeader({ className, style, titleMinWidth, ...props }) {
	const min = useTitleMinStyle(titleMinWidth);
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "settings-section-header",
		style: min ? {
			...min,
			...style
		} : style,
		className: cn("flex flex-wrap items-start justify-between gap-x-3 gap-y-2 border-b px-4 py-3 [&>:first-child]:min-w-[min(100%,var(--page-title-min,20rem))] [&>:first-child]:flex-1 [&>:first-child]:basis-0", className),
		...props
	});
}
function SectionTitle({ className, children, ...props }) {
	return /* @__PURE__ */ jsx("h2", {
		"data-slot": "settings-section-title",
		className: cn("text-[13.5px] font-semibold", className),
		...props,
		children
	});
}
function SectionDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "settings-section-description",
		className: cn("mt-0.5 text-[12.5px] text-muted-foreground", className),
		...props
	});
}
function SectionBody({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "settings-section-body",
		className: cn("px-4 py-3", className),
		...props
	});
}
function SectionFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "settings-section-footer",
		className: cn("flex items-center justify-end gap-2 rounded-b-lg border-t bg-muted/30 px-4 py-2", className),
		...props
	});
}
/**
* The settings section, the kit's one: `<SettingsSection title description>` is the preset (a
* heading over a list of rows), and `SettingsSection.Root / Header / Title / Description / Body /
* Footer` are the card parts for a section that is its own form (auth's settings panels use them).
*/
const SettingsSection = /* @__PURE__ */ Object.assign(SettingsSectionPreset, {
	Root: SectionRoot,
	Header: SectionHeader,
	Title: SectionTitle,
	Description: SectionDescription,
	Body: SectionBody,
	Footer: SectionFooter
});
/** One setting: label and help on the left, the control on the right; stacks on narrow widths. */
function SettingsRow({ label, description, children, htmlFor, className }) {
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col gap-2 px-3 py-2.5 @lg:flex-row @lg:items-center @lg:justify-between @lg:gap-6", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ jsx("label", {
				htmlFor,
				className: "text-[13px] font-medium",
				children: label
			}), description ? /* @__PURE__ */ jsx("p", {
				className: "text-[12px] text-muted-foreground",
				children: description
			}) : null]
		}), /* @__PURE__ */ jsx("div", {
			"data-slot": "settings-row-control",
			className: "max-w-full [overflow-wrap:anywhere]",
			children
		})]
	});
}
/** The settings compound parts. */
const Settings = {
	Root: SettingsRoot,
	Nav: SettingsNav,
	Group: SettingsGroup,
	Link: SettingsLink,
	Body: SettingsBody,
	Section: SettingsSection,
	Row: SettingsRow
};
/** The settings preset: a section nav beside the settings body that turns into a row above it when its own width is narrow. */
function SettingsLayout({ sections, active, defaultActive, onSelect, renderLink, label, children, className, classNames = {} }) {
	const [current, setCurrent] = useControllableState({
		value: active,
		defaultValue: defaultActive ?? sections[0]?.id ?? "",
		onChange: void 0
	});
	return /* @__PURE__ */ jsxs(Settings.Root, {
		className: cn(className, classNames.root),
		children: [/* @__PURE__ */ jsx(Settings.Nav, {
			label,
			className: classNames.nav,
			children: groupSections(sections).map((run, i) => /* @__PURE__ */ jsxs(Fragment, { children: [run.group ? /* @__PURE__ */ jsx(Settings.Group, {
				first: i === 0,
				className: classNames.group,
				children: run.group
			}) : null, run.items.map((section) => /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsx(Settings.Link, {
				section,
				current: section.id === current,
				renderLink,
				className: classNames.link,
				onClick: (e) => {
					onSelect?.(section, e);
					setCurrent(section.id);
				}
			}) }, section.id))] }, `${run.group ?? ""}-${i}`))
		}), /* @__PURE__ */ jsx(Settings.Body, {
			className: classNames.body,
			children
		})]
	});
}
//#endregion
export { Settings, SettingsLayout, SettingsRow, SettingsSection };

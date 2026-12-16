"use client";
import { cn } from "./utils.js";
import { Avatar as Avatar$1, AvatarFallback, AvatarImage } from "./avatar.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/kanban-card.tsx
const toneClasses = {
	default: "bg-muted text-muted-foreground",
	primary: "bg-primary/10 text-primary",
	warning: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	danger: "bg-rose-500/10 text-rose-700 dark:text-rose-400",
	muted: "bg-muted text-muted-foreground"
};
function deriveInitials(name) {
	return name.split(/\s+/).map((p) => p[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
}
/** The row of tinted labels above the title (priority, project). */
function KanbanCardBadges({ badges, className, children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "kanban-card-badges",
		className: cn("mb-1.5 flex flex-wrap gap-1", className),
		...props,
		children: [badges?.map((b, i) => /* @__PURE__ */ jsx("span", {
			"data-slot": "kanban-card-badge",
			"data-tone": b.tone ?? "default",
			className: cn("inline-flex items-center rounded-sm px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider", toneClasses[b.tone ?? "default"]),
			children: b.label
		}, i)), children]
	});
}
/** The card's title, an `h4` unless `as` picks the level that fits the page. */
function KanbanCardTitle({ as: Tag = "h4", className, ...props }) {
	return /* @__PURE__ */ jsx(Tag, {
		"data-slot": "kanban-card-title",
		className: cn("text-[13px] font-medium leading-snug text-foreground", className),
		...props
	});
}
/** Two lines of secondary text under the title. */
function KanbanCardDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx("p", {
		"data-slot": "kanban-card-description",
		className: cn("mt-1 line-clamp-2 text-[12px] text-muted-foreground", className),
		...props
	});
}
/** The bottom row: meta on the start side, the assignee (or any end content) on the end side. */
function KanbanCardFooter({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "kanban-card-footer",
		className: cn("mt-3 flex items-center justify-between gap-2", className),
		...props
	});
}
/** Due date and counts (comments, subtasks) in small muted text; `children` after them. */
function KanbanCardMeta({ due, count, className, children, ...props }) {
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "kanban-card-meta",
		className: cn("flex items-center gap-2 text-[11px] text-muted-foreground", className),
		...props,
		children: [
			due ? /* @__PURE__ */ jsx("span", {
				className: "font-mono",
				children: due
			}) : null,
			count?.map((c, i) => /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-0.5 [&_svg]:size-3",
				children: [c.icon, c.value]
			}, i)),
			children
		]
	});
}
/** The assignee's small avatar (image, else initials). */
function KanbanCardAssigneeAvatar({ assignee }) {
	return /* @__PURE__ */ jsxs(Avatar$1, {
		"data-slot": "kanban-card-assignee",
		className: "size-5",
		children: [assignee.avatarUrl ? /* @__PURE__ */ jsx(AvatarImage, {
			src: assignee.avatarUrl,
			alt: assignee.name
		}) : null, /* @__PURE__ */ jsx(AvatarFallback, {
			className: "text-[9px]",
			children: assignee.initials ?? deriveInitials(assignee.name)
		})]
	});
}
/** The preset: cover, badges, title, description and footer from props, on an `<a>`, `<button>` or `<div>` root. */
function KanbanCard({ title, description, badges, assignee, due, count, href, onClick, className, selected = false, cover, titleAs, render, ref, children, ...props }) {
	const tag = href ? "a" : onClick ? "button" : "div";
	const content = /* @__PURE__ */ jsxs(Fragment, { children: [
		cover ? /* @__PURE__ */ jsx("div", {
			"data-slot": "kanban-card-cover",
			className: "-mx-3 -mt-3 mb-2 overflow-hidden rounded-t-[inherit] [&_img]:block [&_img]:w-full",
			children: cover
		}) : null,
		badges?.length ? /* @__PURE__ */ jsx(KanbanCardBadges, { badges }) : null,
		/* @__PURE__ */ jsx(KanbanCardTitle, {
			as: titleAs,
			children: title
		}),
		description ? /* @__PURE__ */ jsx(KanbanCardDescription, { children: description }) : null,
		/* @__PURE__ */ jsxs(KanbanCardFooter, { children: [/* @__PURE__ */ jsx(KanbanCardMeta, {
			due,
			count
		}), assignee ? /* @__PURE__ */ jsx(KanbanCardAssigneeAvatar, { assignee }) : null] }),
		children
	] });
	return useRender({
		defaultTagName: tag,
		render,
		ref,
		state: { selected },
		props: mergeProps({
			"data-slot": "kanban-card",
			...tag === "button" && !render ? { type: "button" } : {},
			...href ? { href } : {},
			...onClick ? { onClick: (event) => isChildPress(event) ? void 0 : onClick(event) } : {},
			...selected ? { "aria-current": "true" } : {},
			className: cn("block w-full rounded-md border bg-card p-3 text-start transition-colors", "hover:bg-surface-2 hover:border-border-strong", selected ? "border-primary ring-2 ring-primary/30" : "border-border", className),
			children: content
		}, props)
	});
}
//#endregion
export { KanbanCard, KanbanCardAssigneeAvatar, KanbanCardBadges, KanbanCardDescription, KanbanCardFooter, KanbanCardMeta, KanbanCardTitle };

"use client";
import { resolveMessages } from "./messages.js";
import { createContext, useContext, useMemo } from "react";
import { Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Check, ChevronDown, X } from "lucide-react";
import { Checkbox } from "@kitora/ui/checkbox";
import { Progress } from "@kitora/ui/progress";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/checklist.tsx
const ChecklistContext = /* @__PURE__ */ createContext(null);
function useChecklistContext() {
	const value = useContext(ChecklistContext);
	if (!value) throw new Error("tour: Checklist.* parts must sit inside <Checklist.Root>");
	return value;
}
/** The checklist card's root `<section>`: hands the controller and messages to every `Checklist.*` part inside it. */
function Root({ checklist, messages, className, children, ...props }) {
	const value = useMemo(() => ({
		checklist,
		messages: resolveMessages(messages)
	}), [checklist, messages]);
	return /* @__PURE__ */ jsx(ChecklistContext, {
		value,
		children: /* @__PURE__ */ jsx("section", {
			"data-tour-checklist": "",
			"data-complete": checklist.progress.complete ? "" : void 0,
			"data-collapsed": checklist.state.collapsed ? "" : void 0,
			className: cn("flex flex-col rounded-lg border bg-card text-[13px] text-card-foreground shadow-sm", className),
			...props,
			children
		})
	});
}
/** The card's top row, holding the title, count and buttons. */
function Header({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center gap-1.5 px-3 pt-2.5 pb-1.5", className),
		...props
	});
}
/** The checklist's heading; shows the "Get started" text unless given children. */
function Title({ className, children, ...props }) {
	const { messages } = useChecklistContext();
	return /* @__PURE__ */ jsx(TruncatedText, {
		render: (props) => /* @__PURE__ */ jsx("h2", {
			...props,
			children: props.children
		}),
		className: cn("flex-1 text-[13px] font-semibold", className),
		...props,
		children: children ?? messages.checklistTitle
	});
}
/** The required tasks done out of all required tasks ("2/5"). */
function Count({ className, ...props }) {
	const { checklist } = useChecklistContext();
	return /* @__PURE__ */ jsxs("span", {
		className: cn("text-[12px] text-muted-foreground tabular-nums", className),
		...props,
		children: [
			checklist.progress.done,
			"/",
			checklist.progress.total
		]
	});
}
/** The chevron button that collapses or expands the task list. */
function Collapse({ className }) {
	const { checklist, messages } = useChecklistContext();
	const collapsed = checklist.state.collapsed;
	return /* @__PURE__ */ jsx(Button, {
		size: "icon-xs",
		variant: "ghost",
		"aria-expanded": !collapsed,
		"aria-label": collapsed ? messages.expandChecklist : messages.collapseChecklist,
		onClick: () => checklist.setCollapsed(!collapsed),
		className: cn("text-muted-foreground", className),
		children: /* @__PURE__ */ jsx(ChevronDown, { className: cn("transition-transform", collapsed && "-rotate-90") })
	});
}
/** The × button that dismisses the checklist. */
function Dismiss({ className }) {
	const { checklist, messages } = useChecklistContext();
	return /* @__PURE__ */ jsx(Button, {
		size: "icon-xs",
		variant: "ghost",
		"aria-label": messages.dismiss,
		onClick: checklist.dismiss,
		className: cn("text-muted-foreground", className),
		"data-checklist-action": "dismiss",
		children: /* @__PURE__ */ jsx(X, {})
	});
}
/** A progress bar over the required tasks. */
function Bar({ className }) {
	const { checklist, messages } = useChecklistContext();
	const { done, total } = checklist.progress;
	return /* @__PURE__ */ jsx("div", {
		className: cn("px-3 pb-2", className),
		children: /* @__PURE__ */ jsx(Progress, {
			value: done,
			max: Math.max(total, 1),
			"aria-label": messages.checklistProgress,
			className: "gap-0"
		})
	});
}
/** The task list; calls its render function once per task with the task's state, and renders nothing while collapsed. */
function Items({ children, className }) {
	const { checklist } = useChecklistContext();
	if (checklist.state.collapsed) return null;
	const nextId = checklist.progress.next?.id;
	return /* @__PURE__ */ jsx("ul", {
		className: cn("flex flex-col border-t py-1", className),
		children: checklist.items.map((item) => /* @__PURE__ */ jsx("li", { children: children(item, {
			done: checklist.isDone(item.id),
			next: item.id === nextId
		}) }, item.id))
	});
}
/** One task row: a tick box, the title, and on the next open task its description and action. */
function Item({ item, state, action, manual = true, className }) {
	const { checklist, messages } = useChecklistContext();
	const box = /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: cn("mt-px flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors", state.done ? "border-primary bg-primary text-primary-foreground" : "border-border-strong bg-background"),
		children: state.done ? /* @__PURE__ */ jsx(Check, {
			className: "size-3",
			strokeWidth: 3
		}) : null
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-item": item.id,
		"data-done": state.done ? "" : void 0,
		"data-next": state.next ? "" : void 0,
		className: cn("flex items-start gap-2 px-3 py-1.5", state.next && "bg-muted/50", className),
		children: [manual ? /* @__PURE__ */ jsx(Checkbox, {
			checked: state.done,
			onCheckedChange: () => checklist.toggle(item.id),
			"aria-label": item.title,
			className: "mt-px rounded-full"
		}) : box, /* @__PURE__ */ jsxs("div", {
			className: "flex min-w-0 flex-1 flex-col gap-1",
			children: [
				/* @__PURE__ */ jsxs("span", {
					className: cn("leading-[18px]", state.done && "text-muted-foreground line-through decoration-muted-foreground/50"),
					children: [item.title, item.optional ? /* @__PURE__ */ jsx("span", {
						className: "ms-1.5 text-[11px] text-muted-foreground",
						children: messages.optional
					}) : null]
				}),
				state.next && item.description ? /* @__PURE__ */ jsx("span", {
					className: "leading-[18px] text-muted-foreground",
					children: item.description
				}) : null,
				state.next && action ? /* @__PURE__ */ jsx("div", {
					className: "flex pt-0.5",
					children: action
				}) : null
			]
		})]
	});
}
/** The "all done" line, shown once every required task is ticked and the list is expanded. */
function Complete({ className, children }) {
	const { checklist, messages } = useChecklistContext();
	if (!checklist.progress.complete || checklist.state.collapsed) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("border-t px-3 py-2 text-muted-foreground", className),
		children: children ?? messages.checklistDone
	});
}
/** The checklist's parts; `OnboardingChecklist` is built from these. */
const Checklist = {
	Root,
	Header,
	Title,
	Count,
	Collapse,
	Dismiss,
	Bar,
	Items,
	Item,
	Complete
};
/** The ready-made checklist card, built only from the `Checklist.*` parts. Renders nothing once dismissed (restore with `checklist.restore()`). */
function OnboardingChecklist({ checklist, title, renderAction, renderItem, manual, messages, className, classNames: cx }) {
	if (checklist.state.dismissed) return null;
	return /* @__PURE__ */ jsxs(Checklist.Root, {
		checklist,
		messages,
		className: cn(className, cx?.root),
		children: [
			/* @__PURE__ */ jsxs(Checklist.Header, {
				className: cx?.header,
				children: [
					/* @__PURE__ */ jsx(Checklist.Title, {
						className: cx?.title,
						children: title
					}),
					/* @__PURE__ */ jsx(Checklist.Count, { className: cx?.count }),
					/* @__PURE__ */ jsx(Checklist.Collapse, { className: cx?.collapse }),
					/* @__PURE__ */ jsx(Checklist.Dismiss, { className: cx?.dismiss })
				]
			}),
			/* @__PURE__ */ jsx(Checklist.Bar, { className: cx?.bar }),
			/* @__PURE__ */ jsx(Checklist.Items, {
				className: cx?.items,
				children: (item, state) => renderItem ? renderItem(item, state) : /* @__PURE__ */ jsx(Checklist.Item, {
					item,
					state,
					manual,
					action: renderAction?.(item),
					className: cx?.item
				})
			}),
			/* @__PURE__ */ jsx(Checklist.Complete, { className: cx?.complete })
		]
	});
}
//#endregion
export { Checklist, OnboardingChecklist };

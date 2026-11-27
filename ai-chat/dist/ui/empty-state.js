"use client";
import { useChatContext } from "../react/chat.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/empty-state.tsx
/** The prompt a suggestion sends: its `prompt`, else its title and detail. */
function promptOf(s) {
	return s.prompt ?? (s.detail ? `${s.title} ${s.detail}` : s.title);
}
/** The empty thread: a greeting and suggestion cards that send a prompt, or hand it to `onPick`. */
function ChatEmptyState({ title = "How can I help?", subtitle, suggestions = [], onPick, icon, renderSuggestion, className, classNames }) {
	const { store } = useChatContext();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex flex-col items-center justify-center gap-5 py-10 text-center", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-col items-center gap-2",
			children: [
				icon ?? /* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60 text-lg text-primary-foreground shadow-sm",
					children: "✦"
				}),
				/* @__PURE__ */ jsx("h2", {
					className: cn("text-[17px] font-semibold tracking-tight", classNames?.title),
					children: title
				}),
				subtitle ? /* @__PURE__ */ jsx("p", {
					className: "max-w-sm text-[13px] text-muted-foreground",
					children: subtitle
				}) : null
			]
		}), suggestions.length > 0 ? /* @__PURE__ */ jsx("ul", {
			className: cn("grid w-full max-w-xl grid-cols-1 gap-2 text-start sm:grid-cols-2", classNames?.suggestions),
			"aria-label": "Suggestions",
			children: suggestions.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onPick ? onPick(promptOf(s)) : void store.send({ text: promptOf(s) }),
				"data-suggestion-id": s.id,
				className: cn("flex h-full w-full items-start gap-2.5 rounded-xl border bg-card p-3 text-start outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring", classNames?.suggestion),
				children: [
					renderSuggestion ? renderSuggestion(s) : null,
					!renderSuggestion && s.icon ? /* @__PURE__ */ jsx("span", {
						className: "mt-0.5 shrink-0 text-muted-foreground [&_svg]:size-4",
						children: s.icon
					}) : null,
					renderSuggestion ? null : /* @__PURE__ */ jsxs("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ jsx("span", {
							className: "block text-[13px] font-medium",
							children: s.title
						}), s.detail ? /* @__PURE__ */ jsx("span", {
							className: "block text-[12px] text-muted-foreground",
							children: s.detail
						}) : null]
					})
				]
			}) }, s.id))
		}) : null]
	});
}
//#endregion
export { ChatEmptyState, promptOf };

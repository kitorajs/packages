"use client";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { DockStyles, SplitView } from "@kitora/dock";
//#region src/ui/layout.tsx
/** Pane limits, px: the list is a narrow column, the chat keeps a readable width, the artifact gets room for code. */
const CHAT_LAYOUT_PANES = [
	{
		minPx: 200,
		maxPx: 360,
		collapsible: true,
		priority: "low"
	},
	{
		minPx: 340,
		priority: "high"
	},
	{
		minPx: 320,
		collapsible: true,
		priority: "low"
	}
];
/**
* Starting fractions for list | chat | artifact, of the first measured width (SplitView's default
* basis). Against a basis the side panes keep their px width and the chat (priority high) takes
* whatever the container adds or a collapsed pane frees, instead of every pane scaling by its share.
*/
const CHAT_LAYOUT_SIZES = [
	.2,
	.5,
	.3
];
/** The dock's sash reads these tokens; outside a dock they would be unset, so the layout supplies them. */
const SASH_TOKENS = {
	"--dock-border": "var(--border)",
	"--dock-sash-active": "var(--primary)"
};
/** The chat page layout: conversation list, thread and artifact panel as resizable panes that collapse when closed. */
function ChatLayout({ sidebar, sidebarOpen = true, artifact = null, onSidebarOpenChange, onArtifactOpenChange, children, className }) {
	const hasSidebar = sidebar !== void 0;
	const onSizesChange = (change) => {
		const [side, , panel] = change.collapsed;
		if (hasSidebar && side !== void 0 && side === sidebarOpen) onSidebarOpenChange?.(!side);
		if (panel !== void 0 && panel === (artifact !== null)) onArtifactOpenChange?.(!panel);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-full min-h-0 w-full bg-background text-foreground", className),
		style: SASH_TOKENS,
		"data-ai-chat-layout": "",
		children: [/* @__PURE__ */ jsx(DockStyles, {}), /* @__PURE__ */ jsxs(SplitView, {
			orientation: "horizontal",
			defaultSizes: CHAT_LAYOUT_SIZES,
			collapsed: [
				!hasSidebar || !sidebarOpen,
				false,
				artifact === null
			],
			panes: CHAT_LAYOUT_PANES,
			onSizesChange,
			paneLabels: [
				"Conversations",
				"Chat",
				"Artifact"
			],
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "flex h-full w-full min-w-0 flex-col",
					children: sidebar
				}, "sidebar"),
				/* @__PURE__ */ jsx("div", {
					className: "flex h-full w-full min-w-0 flex-col",
					children
				}, "chat"),
				/* @__PURE__ */ jsx("div", {
					className: "flex h-full w-full min-w-0 flex-col",
					children: artifact
				}, "artifact")
			]
		})]
	});
}
//#endregion
export { CHAT_LAYOUT_PANES, CHAT_LAYOUT_SIZES, ChatLayout };

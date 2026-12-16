"use client";
import { useComposer } from "../react/use-composer.js";
import { CHAT_ICON_BUTTON_CLASS } from "./icon-class.js";
import { AttachmentChip } from "./parts.js";
import { createContext, useContext, useEffect, useRef } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ArrowUp, Paperclip, Square } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { IconButton, IconName } from "@kitora/ui/icon-button";
import { TruncatedText } from "@kitora/ui/truncate";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/ui/composer.tsx
const ComposerContext = /* @__PURE__ */ createContext(null);
/** The nearest Composer.Root's controller; throws outside one. */
function useComposerContext() {
	const ctx = useContext(ComposerContext);
	if (!ctx) throw new Error("@kitora/ai-chat: Composer parts must sit inside <Composer.Root>");
	return ctx;
}
/** Owns the composer state; every other part reads it. Carries `data-streaming` and `data-menu-open`; the box gets `data-dnd-native="accept"` while files hover it. */
function ComposerRoot({ children, className, ...options }) {
	const composer = useComposer(options);
	return /* @__PURE__ */ jsx(ComposerContext.Provider, {
		value: composer,
		children: /* @__PURE__ */ jsx("div", {
			ref: composer.fileDrop.bridgeRef,
			className: cn("relative", className),
			"data-composer": "",
			"data-streaming": composer.streaming ? "" : void 0,
			"data-menu-open": composer.menu.open ? "" : void 0,
			children
		})
	});
}
/** The bordered frame; files dropped on it from the desktop attach (through the dnd kit). */
function ComposerBox({ children, className }) {
	const { fileDrop, allowFiles } = useComposerContext();
	return /* @__PURE__ */ jsx("div", {
		ref: allowFiles ? fileDrop.zoneRef : void 0,
		"data-composer-box": "",
		className: cn("rounded-2xl border bg-card shadow-sm transition-[border-color,box-shadow] focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/15 data-[dnd-native=accept]:border-dashed data-[dnd-native=accept]:border-primary data-[dnd-native=accept]:bg-primary/5", className),
		children
	});
}
/** The attached files as removable chips; renders nothing while there are none. */
function ComposerAttachments({ className, renderAttachment }) {
	const { files, removeFile } = useComposerContext();
	if (files.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex flex-wrap gap-1.5 px-2.5 pt-2.5", className),
		"aria-label": "Attachments",
		role: "group",
		children: files.map((a) => renderAttachment ? /* @__PURE__ */ jsx("span", { children: renderAttachment(a, () => removeFile(a.id)) }, a.id) : /* @__PURE__ */ jsx(AttachmentChip, {
			attachment: a,
			onRemove: () => removeFile(a.id)
		}, a.id))
	});
}
function ComposerInput({ placeholder = "Message…", autoFocus, className, label = "Message" }) {
	const { inputProps } = useComposerContext();
	return /* @__PURE__ */ jsx("textarea", {
		...inputProps,
		placeholder,
		"aria-label": label,
		rows: 1,
		autoFocus,
		"data-composer-input": "",
		className: cn("block max-h-[220px] w-full resize-none bg-transparent px-3.5 pt-3 pb-1 text-[13px] leading-relaxed outline-none placeholder:text-muted-foreground", className)
	});
}
/** The slash-command listbox, above the box; renders nothing while closed. `renderCommand` draws one option's content. */
function ComposerCommandMenu(props) {
	const { menu } = useComposerContext();
	return menu.open ? /* @__PURE__ */ jsx(CommandList, { ...props }) : null;
}
/**
* The open list. Arrow keys and Enter come from the keyboard kit's roving binding in
* activedescendant mode: focus stays in the textarea (a combobox), the binding sets
* `aria-activedescendant` on it and `data-active` on the option. It stays in flow above the box
* rather than in an overlay Popover, because an overlay entry takes focus and the combobox must not lose it.
*/
function CommandList({ className, renderCommand, hints = true }) {
	const { menu, inputElement } = useComposerContext();
	const { ref, roving } = useRoving({
		mode: "activedescendant",
		...inputElement ? { keyTarget: inputElement } : {},
		loop: true,
		homeEnd: false,
		onActiveChange: (index) => menu.setActive(index),
		onActivate: (index) => {
			const command = menu.matches[index];
			if (command) menu.pick(command);
		}
	});
	const matchKey = menu.matches.map((c) => c.name).join(" ");
	const seen = useRef({
		roving: null,
		matchKey
	});
	const { setActive } = menu;
	useEffect(() => {
		if (!roving) return;
		const before = seen.current;
		seen.current = {
			roving,
			matchKey
		};
		if (before.roving !== roving) setActive(Math.max(0, roving.active()));
		else if (before.matchKey !== matchKey) roving.setActive(0);
	}, [
		roving,
		matchKey,
		setActive
	]);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("absolute inset-x-0 bottom-full z-10 mb-1.5 overflow-hidden rounded-xl border bg-[color:var(--dk-menu-bg,var(--popover))] [backdrop-filter:var(--dk-menu-filter,none)] p-1 text-popover-foreground shadow-lg", className),
		"data-composer-menu": "",
		children: [/* @__PURE__ */ jsx("div", {
			ref,
			id: menu.listId,
			role: "listbox",
			"aria-label": "Commands",
			className: "max-h-60 overflow-y-auto",
			children: menu.matches.map((c, i) => /* @__PURE__ */ jsx("div", {
				id: menu.optionId(i),
				role: "option",
				"data-roving-item": "",
				"aria-selected": i === menu.activeIndex,
				tabIndex: -1,
				onMouseDown: (e) => {
					e.preventDefault();
					menu.pick(c);
				},
				onKeyDown: (e) => {
					if (e.key !== "Enter" && e.key !== " ") return;
					e.preventDefault();
					menu.pick(c);
				},
				onMouseEnter: () => roving?.setActive(i),
				className: "flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-[12px] data-active:bg-[color:var(--dk-menu-hl-bg,var(--accent))] data-active:text-[color:var(--dk-menu-hl-fg,var(--accent-foreground))] data-active:[--row-muted:var(--dk-menu-hl-muted,var(--muted-foreground))] data-active:[--row-ink:var(--dk-menu-hl-ink)] data-active:[--row-tint:var(--dk-menu-hl-tint)]",
				children: renderCommand ? renderCommand(c, i === menu.activeIndex) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "font-mono font-medium",
						children: ["/", c.name]
					}),
					c.hint ? /* @__PURE__ */ jsx("span", {
						className: "font-mono text-[11px] text-[color:var(--row-muted,var(--muted-foreground))]",
						children: c.hint
					}) : null,
					/* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "ms-auto text-[color:var(--row-muted,var(--muted-foreground))]",
						children: c.description
					})
				] })
			}, c.name))
		}), hints ? /* @__PURE__ */ jsxs("div", {
			className: "mt-1 flex gap-3 border-t px-2 pt-1 text-[10px] text-muted-foreground",
			children: [
				/* @__PURE__ */ jsx("span", { children: "↑↓ choose" }),
				/* @__PURE__ */ jsx("span", { children: "↵ or Tab pick" }),
				/* @__PURE__ */ jsx("span", { children: "Esc close" })
			]
		}) : null]
	});
}
/** The row under the textarea: attach button, host controls, the submit button pushed right. */
function ComposerToolbar({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center gap-1 px-2 pb-2", className),
		children
	});
}
/** Opens the file picker; renders nothing when files are off. */
function ComposerAttachButton({ className, label = "Attach files", children }) {
	const { allowFiles, openFilePicker, fileInputProps } = useComposerContext();
	if (!allowFiles) return null;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(IconButton, {
		size: "xs",
		label,
		onClick: openFilePicker,
		className: cn(CHAT_ICON_BUTTON_CLASS, "size-7", className),
		children: children ?? /* @__PURE__ */ jsx(Paperclip, {})
	}), /* @__PURE__ */ jsx("input", { ...fileInputProps })] });
}
/** Send while idle, Stop while a reply streams (Esc in the input also stops). */
function ComposerSubmit({ className, sendLabel = "Send message", stopLabel = "Stop generating" }) {
	const { streaming, canSend, submit, stop } = useComposerContext();
	return streaming ? /* @__PURE__ */ jsx(IconName, {
		label: "Stop (Esc)",
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: stop,
			"aria-label": stopLabel,
			"data-composer-submit": "stop",
			className: cn("inline-flex size-7 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85", className),
			children: /* @__PURE__ */ jsx(Square, { className: "size-3 fill-current" })
		})
	}) : /* @__PURE__ */ jsx(IconName, {
		label: "Send (Enter)",
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			onClick: submit,
			disabled: !canSend,
			"aria-label": sendLabel,
			"data-composer-submit": "send",
			className: cn("inline-flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-35", className),
			children: /* @__PURE__ */ jsx(ArrowUp, { className: "size-4" })
		})
	});
}
function ComposerFootnote({ children, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn("mt-1.5 text-center text-[11px] text-muted-foreground", className),
		children
	});
}
/** The preset: every part in the usual order. Rebuild it from `Composer.*` to reorder or replace any piece. */
function ComposerPreset({ placeholder, attachments = true, toolbar, footnote, autoFocus, className, classNames, ...options }) {
	return /* @__PURE__ */ jsxs(ComposerRoot, {
		...options,
		allowFiles: attachments,
		className,
		children: [
			/* @__PURE__ */ jsx(ComposerCommandMenu, { className: classNames?.menu }),
			/* @__PURE__ */ jsxs(ComposerBox, {
				className: classNames?.box,
				children: [
					/* @__PURE__ */ jsx(ComposerAttachments, { className: classNames?.attachments }),
					/* @__PURE__ */ jsx(ComposerInput, {
						placeholder,
						autoFocus,
						className: classNames?.input
					}),
					/* @__PURE__ */ jsxs(ComposerToolbar, {
						className: classNames?.toolbar,
						children: [
							/* @__PURE__ */ jsx(ComposerAttachButton, { className: classNames?.attach }),
							toolbar,
							/* @__PURE__ */ jsx("span", { className: "ms-auto" }),
							/* @__PURE__ */ jsx(ComposerSubmit, { className: classNames?.submit })
						]
					})
				]
			}),
			footnote ? /* @__PURE__ */ jsx(ComposerFootnote, {
				className: classNames?.footnote,
				children: footnote
			}) : null
		]
	});
}
/** The composer preset, with its parts as `Composer.Root`, `Composer.Input`, … for building your own. */
const Composer = /* @__PURE__ */ Object.assign(ComposerPreset, {
	Root: ComposerRoot,
	Box: ComposerBox,
	Attachments: ComposerAttachments,
	Input: ComposerInput,
	CommandMenu: ComposerCommandMenu,
	Toolbar: ComposerToolbar,
	AttachButton: ComposerAttachButton,
	Submit: ComposerSubmit,
	Footnote: ComposerFootnote,
	/** The nearest Composer.Root's controller, for parts of your own. */
	useContext: useComposerContext
});
//#endregion
export { Composer, useComposerContext };

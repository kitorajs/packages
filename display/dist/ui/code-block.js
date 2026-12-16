"use client";
import { useControllableState } from "../react/controllable.js";
import { useCodeBlock } from "../react/code.js";
import { CopyButton } from "./copy.js";
import { renderTokens } from "./tokens.js";
import { createContext, useContext, useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { useRoving } from "@kitora/keyboard/roving";
import { WrapText } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
//#region src/ui/code-block.tsx
/** Whole-line background for a diff line, a highlighted line, and an error or warning line. */
const LINE_BG = {
	highlight: "bg-amber-400/12 shadow-[inset_2px_0_0] shadow-amber-500",
	inserted: "bg-emerald-500/10",
	deleted: "bg-rose-500/10",
	error: "bg-rose-500/10 shadow-[inset_2px_0_0] shadow-rose-600",
	warning: "bg-amber-400/15 shadow-[inset_2px_0_0] shadow-amber-500"
};
/** What a screen reader hears before a marked line (the wash and the sign are visual only). */
const MARK_LABEL = {
	added: "Added: ",
	removed: "Removed: ",
	error: "Error: ",
	warning: "Warning: "
};
/** A focused block's other lines: blurred until the pointer or keyboard focus is in the block. */
const UNFOCUSED_CLASS = "blur-[1.5px] transition-[filter] group-hover/code:blur-none group-focus-within/code:blur-none motion-reduce:transition-none";
/** Extra gutter width beyond the widest number, in `ch` (the padding either side). */
const GUTTER_PAD_CH = 2.5;
const CodeBlockContext = /* @__PURE__ */ createContext(null);
/** The state of the nearest `CodeBlock.Root`; throws outside one, so a misplaced part fails loudly. */
function useCodeBlockContext() {
	const ctx = useContext(CodeBlockContext);
	if (!ctx) throw new Error("CodeBlock parts must render inside <CodeBlock.Root>");
	return ctx;
}
function CodeBlockRoot({ children, className, as: Tag = "figure", ...options }) {
	const state = useCodeBlock(options);
	return /* @__PURE__ */ jsx(CodeBlockContext.Provider, {
		value: state,
		children: /* @__PURE__ */ jsx(Tag, {
			className: cn("group/code overflow-hidden rounded-lg border bg-card text-[12.5px]", className),
			"data-code-block": "",
			"data-language": state.language,
			"data-wrap": state.wrap ? "" : void 0,
			"data-highlight": state.exact ? "exact" : "fallback",
			children
		})
	});
}
function CodeBlockHeader({ children, className }) {
	return /* @__PURE__ */ jsx("figcaption", {
		className: cn("flex h-8 items-center gap-2 border-b bg-muted/40 pe-1 ps-3 text-[12px]", className),
		"data-code-header": "",
		children
	});
}
function CodeBlockTitle({ children, className }) {
	return /* @__PURE__ */ jsx(TruncatedText, {
		className: cn("flex-1 font-medium text-foreground/90", className),
		children
	});
}
/** The language chip; renders nothing for plain text. */
function CodeBlockLanguage({ className }) {
	const { language } = useCodeBlockContext();
	if (language === "text") return null;
	return /* @__PURE__ */ jsx("span", {
		className: cn("rounded bg-muted px-1.5 py-px font-mono text-[10.5px] text-muted-foreground uppercase", className),
		children: language
	});
}
function CodeBlockWrapToggle({ className, label = "Wrap lines" }) {
	const { wrap, setWrap } = useCodeBlockContext();
	return /* @__PURE__ */ jsx(IconName, {
		label,
		children: /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "ghost",
			size: "icon-xs",
			"aria-pressed": wrap,
			"aria-label": label,
			onClick: () => setWrap(!wrap),
			className: cn("text-muted-foreground", wrap && "bg-muted text-foreground", className),
			children: /* @__PURE__ */ jsx(WrapText, {
				className: "size-3.5",
				"aria-hidden": true
			})
		})
	});
}
function CodeBlockCopy({ label = "Copy code", className }) {
	const { code } = useCodeBlockContext();
	return /* @__PURE__ */ jsx(CopyButton, {
		value: code,
		label,
		className
	});
}
/**
* One line: the gutter (or a spacer when numbers are off), a `+` / `−` sign when the block has added or removed lines, and
* its tokens coloured by `TOKEN_CLASS`, with its marks (added, removed, highlight, focus, error, warning) and words.
*/
function CodeBlockLine({ tokens, number, className, gutterClassName }) {
	const { marks, wordsOf, focusing, signs, wrap, lineNumbers, gutterChars } = useCodeBlockContext();
	const kind = tokens[0]?.kind;
	const own = marks.get(number);
	const has = (mark) => own?.has(mark) === true;
	const highlighted = has("highlight");
	const added = has("added");
	const removed = has("removed");
	const bg = has("error") ? LINE_BG.error : has("warning") ? LINE_BG.warning : removed ? LINE_BG.deleted : added ? LINE_BG.inserted : highlighted ? LINE_BG.highlight : kind === "inserted" ? LINE_BG.inserted : kind === "deleted" ? LINE_BG.deleted : "";
	const label = has("error") ? MARK_LABEL.error : has("warning") ? MARK_LABEL.warning : removed ? MARK_LABEL.removed : added ? MARK_LABEL.added : null;
	const diff = removed ? "deleted" : added ? "inserted" : kind === "inserted" || kind === "deleted" ? kind : void 0;
	return /* @__PURE__ */ jsxs("span", {
		className: cn("flex pr-4", bg, wrap && "min-w-0", focusing && !has("focus") && UNFOCUSED_CLASS, className),
		"data-line": number,
		"data-highlighted": highlighted ? "" : void 0,
		"data-diff": diff,
		"data-mark": own && own.size > 0 ? [...own].join(" ") : void 0,
		children: [
			lineNumbers ? /* @__PURE__ */ jsx("span", {
				className: cn("sticky left-0 shrink-0 bg-inherit pr-3 pl-3 text-right whitespace-nowrap tabular-nums select-none", highlighted ? "text-foreground" : "text-muted-foreground", gutterClassName),
				style: { width: `${gutterChars + GUTTER_PAD_CH}ch` },
				"aria-hidden": true,
				children: number
			}) : signs ? null : /* @__PURE__ */ jsx("span", {
				className: "w-3 shrink-0",
				"aria-hidden": true
			}),
			signs ? /* @__PURE__ */ jsx("span", {
				className: cn("w-[2ch] shrink-0 text-center select-none", added ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"),
				"aria-hidden": true,
				children: added ? "+" : removed ? "−" : ""
			}) : null,
			/* @__PURE__ */ jsxs("span", {
				className: cn(wrap && "min-w-0 flex-1"),
				children: [label ? /* @__PURE__ */ jsx("span", {
					className: "sr-only select-none",
					children: label
				}) : null, tokens.length === 0 ? "​" : renderTokens(tokens, wordsOf(number))]
			})
		]
	});
}
function CodeBlockBody({ maxHeight, className, lineClassName, gutterClassName, renderLine, overlay, label }) {
	const state = useCodeBlockContext();
	return /* @__PURE__ */ jsxs("div", {
		className: "relative",
		children: [overlay ? /* @__PURE__ */ jsx("div", {
			className: "absolute top-1.5 end-1.5 z-10 rounded-md bg-card/90 opacity-0 transition-opacity group-hover/code:opacity-100 focus-within:opacity-100",
			children: overlay
		}) : null, /* @__PURE__ */ jsx("pre", {
			dir: "ltr",
			className: cn("overflow-auto py-2 font-mono leading-[1.6] [font-variant-ligatures:none]", state.wrap ? "whitespace-pre-wrap break-words" : "whitespace-pre", className),
			style: maxHeight ? { maxHeight } : void 0,
			tabIndex: 0,
			role: label ? "region" : void 0,
			"aria-label": label || void 0,
			"data-language": state.language,
			children: /* @__PURE__ */ jsx("code", {
				className: cn("grid", !state.wrap && "min-w-max"),
				children: state.lines.map((tokens, i) => {
					const n = state.startLine + i;
					return renderLine ? /* @__PURE__ */ jsx("span", { children: renderLine(tokens, n, state) }, i) : /* @__PURE__ */ jsx(CodeBlockLine, {
						tokens,
						number: n,
						className: lineClassName,
						gutterClassName
					}, i);
				})
			})
		})]
	});
}
/** The preset: Root › Header (Title, Language, actions, WrapToggle, Copy) › Body. Built only from the public parts. */
function CodeBlockPreset({ title, maxHeight, copy = true, bare = false, actions, className, classNames, ...options }) {
	return /* @__PURE__ */ jsxs(CodeBlockRoot, {
		...options,
		fileName: options.fileName ?? (typeof title === "string" ? title : void 0),
		className: cn(className, classNames?.root),
		children: [bare ? null : /* @__PURE__ */ jsxs(CodeBlockHeader, {
			className: classNames?.header,
			children: [
				/* @__PURE__ */ jsx(CodeBlockTitle, {
					className: classNames?.title,
					children: title
				}),
				/* @__PURE__ */ jsx(CodeBlockLanguage, { className: classNames?.language }),
				actions,
				/* @__PURE__ */ jsx(CodeBlockWrapToggle, {}),
				copy ? /* @__PURE__ */ jsx(CodeBlockCopy, {}) : null
			]
		}), /* @__PURE__ */ jsx(CodeBlockBody, {
			maxHeight,
			className: classNames?.body,
			lineClassName: classNames?.line,
			gutterClassName: classNames?.gutter,
			overlay: bare && copy ? /* @__PURE__ */ jsx(CodeBlockCopy, {}) : null
		})]
	});
}
/** A framed, highlighted code block with a header (title, language, wrap toggle, copy) and optional line numbers and marked lines. Compose your own from `CodeBlock.Root`, `Header`, `Title`, `Language`, `WrapToggle`, `Copy`, `Body` and `Line`. */
const CodeBlock = /* @__PURE__ */ Object.assign(CodeBlockPreset, {
	Root: CodeBlockRoot,
	Header: CodeBlockHeader,
	Title: CodeBlockTitle,
	Language: CodeBlockLanguage,
	WrapToggle: CodeBlockWrapToggle,
	Copy: CodeBlockCopy,
	Body: CodeBlockBody,
	Line: CodeBlockLine
});
/** Several files in one frame: a tab strip (←/→/Home/End between tabs), the active file's language and copy, then its code. */
function CodeTabs({ files, value, defaultValue, onValueChange, maxHeight, className, classNames }) {
	const [active, setActive] = useControllableState({
		value,
		defaultValue: defaultValue ?? files[0]?.name ?? "",
		onChange: onValueChange
	});
	const current = files.find((f) => f.name === active) ?? files[0];
	const base = useId();
	const activeIndex = current ? files.indexOf(current) : 0;
	const { ref: listRef } = useRoving({
		orientation: "horizontal",
		loop: true,
		typeahead: false,
		initial: activeIndex,
		onActiveChange: (index) => {
			const file = files[index];
			if (file) setActive(file.name);
		}
	});
	if (!current) return null;
	const { name, maxHeight: fileMax } = current;
	return /* @__PURE__ */ jsxs(CodeBlockRoot, {
		code: current.code,
		language: current.language,
		tokenize: current.tokenize,
		tokens: current.tokens,
		highlight: current.highlight,
		added: current.added,
		removed: current.removed,
		focus: current.focus,
		errors: current.errors,
		warnings: current.warnings,
		words: current.words,
		notation: current.notation,
		startLine: current.startLine,
		lineNumbers: current.lineNumbers,
		wrap: current.wrap,
		defaultWrap: current.defaultWrap,
		onWrapChange: current.onWrapChange,
		fileName: name,
		className: cn(className, classNames?.root),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex h-8 items-stretch border-b bg-muted/40 pe-1",
			"data-code-tabs": "",
			children: [/* @__PURE__ */ jsx("div", {
				ref: listRef,
				role: "tablist",
				"aria-label": "Files",
				className: cn("flex min-w-0 flex-1 items-stretch overflow-x-auto", classNames?.tabs),
				children: files.map((file, i) => {
					const selected = file.name === name;
					return /* @__PURE__ */ jsxs("button", {
						id: `${base}-tab-${i}`,
						type: "button",
						role: "tab",
						"aria-selected": selected,
						"aria-controls": `${base}-panel`,
						onClick: () => setActive(file.name),
						"data-roving-item": "",
						"data-selected": selected ? "" : void 0,
						className: cn("relative inline-flex shrink-0 items-center gap-1.5 border-e px-3 text-[12px] whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", selected && "bg-card font-medium text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-card", classNames?.tab),
						children: [file.icon, file.name]
					}, file.name);
				})
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1 ps-2",
				children: [/* @__PURE__ */ jsx(CodeBlockLanguage, {}), /* @__PURE__ */ jsx(CodeBlockCopy, { label: `Copy ${name}` })]
			})]
		}), /* @__PURE__ */ jsx("div", {
			role: "tabpanel",
			id: `${base}-panel`,
			"aria-labelledby": `${base}-tab-${files.indexOf(current)}`,
			children: /* @__PURE__ */ jsx(CodeBlockBody, {
				maxHeight: fileMax ?? maxHeight,
				className: classNames?.body
			})
		})]
	});
}
/** Inline code in prose. */
function InlineCode({ children, className }) {
	return /* @__PURE__ */ jsx("code", {
		className: cn("rounded border bg-muted/60 px-1 py-px font-mono text-[0.9em]", className),
		children
	});
}
//#endregion
export { CodeBlock, CodeTabs, InlineCode, useCodeBlockContext };

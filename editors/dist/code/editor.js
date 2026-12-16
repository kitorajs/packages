"use client";
import { defaultFormatter } from "../core/adapters.js";
import { CODE_COMMANDS, isCodeCommand } from "../core/commands.js";
import { CODE_LANGUAGES, LANGUAGE_INFO, isCodeLanguage, languageFromFilename } from "../core/language.js";
import { useCommandKey, useEditorCommands } from "../react/keyboard.js";
import { useControllable } from "../react/controllable.js";
import { CODE_TOKEN_CLASS } from "../ui/highlight.js";
import { CODE_EDITOR_HEADER_CLASS, EDITOR_FRAME_CLASS, EDITOR_STATUS_BAR_CLASS } from "../shell/shell.js";
import { ToolbarButton } from "../ui/toolbar.js";
import { builtInLinter, hljsClassHighlighting, languageExtension } from "./languages.js";
import { createContext, use, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown, Save, Wand2, WrapText } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { TruncatedText } from "@kitora/ui/truncate";
import { autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, foldGutter, foldKeymap, indentOnInput } from "@codemirror/language";
import { lintGutter, lintKeymap, linter } from "@codemirror/lint";
import { highlightSelectionMatches, search, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState } from "@codemirror/state";
import { EditorView, crosshairCursor, drawSelection, dropCursor, highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars, keymap, lineNumbers, placeholder, rectangularSelection } from "@codemirror/view";
//#region src/code/editor.tsx
const CodeEditorContext = /* @__PURE__ */ createContext(null);
/** The editor the enclosing `CodeEditor.Root` provides. */
function useCodeEditorContext() {
	const context = use(CodeEditorContext);
	if (!context) throw new Error("editors: CodeEditor parts must sit inside <CodeEditor.Root>");
	return context;
}
/** The kit's CodeMirror look: transparent on the host surface, token colours from classes, gutters in muted text. */
const kitTheme = /* @__PURE__ */ EditorView.theme({
	"&": {
		backgroundColor: "transparent",
		color: "var(--foreground)",
		fontSize: "12.5px",
		height: "100%"
	},
	"&.cm-focused": { outline: "none" },
	".cm-scroller": {
		fontFamily: "var(--font-mono, ui-monospace, monospace)",
		lineHeight: "1.6"
	},
	".cm-content": {
		padding: "8px 0",
		caretColor: "var(--foreground)"
	},
	".cm-line": { padding: "0 12px" },
	".cm-gutters": {
		backgroundColor: "transparent",
		color: "var(--muted-foreground)",
		border: "none",
		borderRight: "1px solid var(--border)"
	},
	".cm-lineNumbers .cm-gutterElement": {
		padding: "0 8px 0 12px",
		minWidth: "36px",
		fontVariantNumeric: "tabular-nums"
	},
	".cm-activeLine": { backgroundColor: "color-mix(in oklab, var(--accent) 45%, transparent)" },
	".cm-activeLineGutter": {
		backgroundColor: "color-mix(in oklab, var(--accent) 45%, transparent)",
		color: "var(--foreground)"
	},
	".cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground": { backgroundColor: "color-mix(in oklab, var(--primary) 22%, transparent)" },
	".cm-cursor": { borderLeftColor: "var(--foreground)" },
	".cm-matchingBracket": {
		backgroundColor: "color-mix(in oklab, var(--primary) 18%, transparent)",
		outline: "1px solid color-mix(in oklab, var(--primary) 45%, transparent)"
	},
	".cm-selectionMatch": { backgroundColor: "color-mix(in oklab, var(--primary) 12%, transparent)" },
	".cm-foldPlaceholder": {
		backgroundColor: "var(--muted)",
		border: "1px solid var(--border)",
		color: "var(--muted-foreground)",
		padding: "0 4px",
		borderRadius: "4px"
	},
	".cm-tooltip": {
		backgroundColor: "var(--popover)",
		color: "var(--popover-foreground)",
		border: "1px solid var(--border)",
		borderRadius: "8px",
		boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
		overflow: "hidden"
	},
	".cm-tooltip-autocomplete > ul": {
		fontFamily: "var(--font-mono, ui-monospace, monospace)",
		fontSize: "12px"
	},
	".cm-tooltip-autocomplete > ul > li[aria-selected]": {
		backgroundColor: "var(--accent)",
		color: "var(--accent-foreground)"
	},
	".cm-panels": {
		backgroundColor: "var(--muted)",
		color: "var(--foreground)",
		borderColor: "var(--border)"
	},
	".cm-panel.cm-search": {
		fontSize: "12px",
		padding: "4px 8px"
	},
	".cm-panel.cm-search input, .cm-panel.cm-search button": { fontSize: "12px" },
	".cm-textfield": {
		backgroundColor: "var(--background)",
		border: "1px solid var(--input)",
		borderRadius: "4px",
		padding: "1px 6px"
	},
	".cm-button": {
		backgroundImage: "none",
		backgroundColor: "var(--background)",
		border: "1px solid var(--border)",
		borderRadius: "4px"
	},
	".cm-placeholder": { color: "var(--muted-foreground)" },
	".cm-diagnostic-error": { borderLeftColor: "var(--destructive)" }
});
/** The editor's state, its CodeMirror view and its outer box. Everything else is a child part. */
function CodeEditorRoot({ value, defaultValue = "", onChange, language: languageProp, defaultLanguage, filename, onLanguageChange, readOnly = false, lineNumbers: showLineNumbers = true, wrap: wrapProp, defaultWrap = false, onWrapChange, format = defaultFormatter, lint, completions, onSave, placeholder: placeholder$1, label, extensions, className, children, ref }) {
	const root = useRef(null);
	const viewRef = useRef(null);
	const [host, setHost] = useState(null);
	const [language, setOwnLanguage] = useState(languageProp ?? defaultLanguage ?? (filename ? languageFromFilename(filename) : "plaintext"));
	const [wrap, setWrap] = useControllable(wrapProp, defaultWrap, onWrapChange);
	const [cursor, setCursor] = useState({
		line: 1,
		column: 1,
		selected: 0
	});
	const [diagnostics, setDiagnostics] = useState(0);
	const compartments = useRef({
		language: new Compartment(),
		wrap: new Compartment(),
		readOnly: new Compartment(),
		lineNumbers: new Compartment(),
		lint: new Compartment()
	});
	const latest = useRef({
		onChange,
		onSave,
		format,
		lint,
		language,
		wrap,
		setWrap,
		value,
		defaultValue,
		readOnly,
		showLineNumbers,
		completions,
		placeholder: placeholder$1,
		label,
		filename,
		extensions
	});
	latest.current = {
		onChange,
		onSave,
		format,
		lint,
		language,
		wrap,
		setWrap,
		value,
		defaultValue,
		readOnly,
		showLineNumbers,
		completions,
		placeholder: placeholder$1,
		label,
		filename,
		extensions
	};
	useEffect(() => {
		if (languageProp) setOwnLanguage(languageProp);
	}, [languageProp]);
	useEffect(() => {
		if (!host) return;
		const c = compartments.current;
		const initial = latest.current;
		const view = new EditorView({
			parent: host,
			state: EditorState.create({
				doc: initial.value ?? initial.defaultValue,
				extensions: [
					c.lineNumbers.of(initial.showLineNumbers ? [
						lineNumbers(),
						highlightActiveLineGutter(),
						foldGutter()
					] : []),
					highlightSpecialChars(),
					history(),
					drawSelection(),
					dropCursor(),
					EditorState.allowMultipleSelections.of(true),
					indentOnInput(),
					bracketMatching(),
					closeBrackets(),
					autocompletion(initial.completions ? { override: [initial.completions] } : {}),
					rectangularSelection(),
					crosshairCursor(),
					highlightActiveLine(),
					highlightSelectionMatches(),
					search({ top: true }),
					lintGutter(),
					keymap.of([
						...closeBracketsKeymap,
						...defaultKeymap,
						...searchKeymap,
						...historyKeymap,
						...foldKeymap,
						...completionKeymap,
						...lintKeymap,
						indentWithTab
					]),
					hljsClassHighlighting,
					kitTheme,
					c.language.of(languageExtension(initial.language)),
					c.wrap.of(initial.wrap ? EditorView.lineWrapping : []),
					c.readOnly.of([EditorState.readOnly.of(initial.readOnly), EditorView.editable.of(!initial.readOnly)]),
					c.lint.of(lintExtension(initial.language, latest, setDiagnostics)),
					initial.placeholder ? placeholder(initial.placeholder) : [],
					EditorView.contentAttributes.of({
						"aria-label": initial.label ?? initial.filename ?? "Code",
						tabindex: "0"
					}),
					EditorView.updateListener.of((update) => {
						if (update.docChanged) latest.current.onChange?.(update.state.doc.toString());
						if (update.docChanged || update.selectionSet) {
							const head = update.state.selection.main.head;
							const line = update.state.doc.lineAt(head);
							const selected = update.state.selection.ranges.reduce((sum, range) => sum + (range.to - range.from), 0);
							setCursor({
								line: line.number,
								column: head - line.from + 1,
								selected
							});
						}
					}),
					initial.extensions ?? []
				]
			})
		});
		viewRef.current = view;
		return () => {
			view.destroy();
			viewRef.current = null;
		};
	}, [host]);
	useEffect(() => {
		viewRef.current?.dispatch({ effects: [compartments.current.language.reconfigure(languageExtension(language)), compartments.current.lint.reconfigure(lintExtension(language, latest, setDiagnostics))] });
	}, [language]);
	useEffect(() => {
		viewRef.current?.dispatch({ effects: compartments.current.wrap.reconfigure(wrap ? EditorView.lineWrapping : []) });
	}, [wrap]);
	useEffect(() => {
		viewRef.current?.dispatch({ effects: compartments.current.readOnly.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) });
	}, [readOnly]);
	useEffect(() => {
		viewRef.current?.dispatch({ effects: compartments.current.lineNumbers.reconfigure(showLineNumbers ? [
			lineNumbers(),
			highlightActiveLineGutter(),
			foldGutter()
		] : []) });
	}, [showLineNumbers]);
	useEffect(() => {
		const view = viewRef.current;
		if (!view || value === void 0) return;
		const current = view.state.doc.toString();
		if (current !== value) view.dispatch({ changes: {
			from: 0,
			to: current.length,
			insert: value
		} });
	}, [value]);
	const replaceAll = (next) => {
		const view = viewRef.current;
		if (!view) return;
		const current = view.state.doc.toString();
		if (current !== next) view.dispatch({ changes: {
			from: 0,
			to: current.length,
			insert: next
		} });
	};
	const runFormat = async () => {
		const view = viewRef.current;
		const formatter = latest.current.format;
		if (!view || !formatter || latest.current.readOnly) return;
		replaceAll(await formatter(view.state.doc.toString(), latest.current.language));
	};
	const run = (id) => {
		if (id === "code.format") runFormat();
		else if (id === "code.toggleWrap") latest.current.setWrap(!latest.current.wrap);
		else latest.current.onSave?.(viewRef.current?.state.doc.toString() ?? "");
	};
	const keyboard = useEditorCommands(CODE_COMMANDS, () => root.current, (id) => isCodeCommand(id) ? run(id) : void 0);
	useImperativeHandle(ref, () => ({
		get view() {
			return viewRef.current;
		},
		getValue: () => viewRef.current?.state.doc.toString() ?? "",
		setValue: replaceAll,
		focus: () => viewRef.current?.focus()
	}), []);
	return /* @__PURE__ */ jsx(CodeEditorContext, {
		value: {
			view: viewRef,
			keyboard,
			filename,
			language,
			setLanguage: (next) => {
				setOwnLanguage(next);
				onLanguageChange?.(next);
			},
			wrap,
			setWrap,
			readOnly,
			canFormat: format !== null && !readOnly,
			canSave: onSave !== void 0 && !readOnly,
			cursor,
			diagnostics,
			run,
			mount: setHost
		},
		children: /* @__PURE__ */ jsx("div", {
			ref: root,
			"data-editor": "code",
			"data-language": language,
			"data-wrap": wrap ? "" : void 0,
			"data-readonly": readOnly ? "" : void 0,
			className: cn(EDITOR_FRAME_CLASS, className),
			children
		})
	});
}
/** The bar above the code. */
function CodeEditorHeader({ className, children }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn(CODE_EDITOR_HEADER_CLASS, className),
		children
	});
}
/** The file name (nothing when the editor has none). */
function CodeEditorFilename({ className }) {
	const { filename } = useCodeEditorContext();
	return filename ? /* @__PURE__ */ jsx(TruncatedText, {
		className: cn("font-mono text-[12px] text-foreground", className),
		children: filename
	}) : null;
}
/** The language picker: a menu of the kit's languages. */
function CodeEditorLanguagePicker({ className, languages = CODE_LANGUAGES }) {
	const { language, setLanguage, view } = useCodeEditorContext();
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsxs(DropdownMenuTrigger, {
		"aria-label": `Language: ${LANGUAGE_INFO[language].label}`,
		className: cn("inline-flex h-6 items-center gap-1 rounded px-1.5 text-[12px] text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-[popup-open]:bg-accent", className),
		children: [LANGUAGE_INFO[language].label, /* @__PURE__ */ jsx(ChevronDown, { className: "size-3 opacity-60" })]
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		align: "end",
		className: "max-h-72 w-40",
		finalFocus: () => view.current?.contentDOM ?? null,
		children: /* @__PURE__ */ jsx(DropdownMenuRadioGroup, {
			value: language,
			onValueChange: (next) => typeof next === "string" && isCodeLanguage(next) ? setLanguage(next) : void 0,
			children: languages.map((option) => /* @__PURE__ */ jsx(DropdownMenuRadioItem, {
				value: option,
				className: "text-[13px]",
				children: LANGUAGE_INFO[option].label
			}, option))
		})
	})] });
}
/** One of the kit's code commands as a header button, with its current key in the tooltip. */
function CommandButton({ id, pressed, icon, className }) {
	const { keyboard, run } = useCodeEditorContext();
	const key = useCommandKey(keyboard, id);
	return /* @__PURE__ */ jsx(ToolbarButton, {
		label: CODE_COMMANDS[id].title,
		keyText: key.text,
		"aria-keyshortcuts": key.aria,
		pressed,
		onClick: () => run(id),
		className,
		children: icon
	});
}
/** Toggles soft wrap (Alt+Z). */
function CodeEditorWrapButton({ className, icon }) {
	const { wrap } = useCodeEditorContext();
	return /* @__PURE__ */ jsx(CommandButton, {
		id: "code.toggleWrap",
		pressed: wrap,
		icon: icon ?? /* @__PURE__ */ jsx(WrapText, { className: "size-3.5" }),
		className
	});
}
/** Formats the document (Shift+Alt+F); absent when formatting is off or the editor is read-only. */
function CodeEditorFormatButton({ className, icon }) {
	const { canFormat } = useCodeEditorContext();
	return canFormat ? /* @__PURE__ */ jsx(CommandButton, {
		id: "code.format",
		icon: icon ?? /* @__PURE__ */ jsx(Wand2, { className: "size-3.5" }),
		className
	}) : null;
}
/** Saves (Mod+S); absent without `onSave` or when read-only. */
function CodeEditorSaveButton({ className, icon }) {
	const { canSave } = useCodeEditorContext();
	return canSave ? /* @__PURE__ */ jsx(CommandButton, {
		id: "code.save",
		icon: icon ?? /* @__PURE__ */ jsx(Save, { className: "size-3.5" }),
		className
	}) : null;
}
/** Where CodeMirror mounts; sizes the scrolling area. */
function CodeEditorSurface({ height, minHeight, maxHeight, className }) {
	const { mount } = useCodeEditorContext();
	return /* @__PURE__ */ jsx("div", {
		ref: mount,
		className: cn("min-h-0 flex-1 overflow-hidden [&_.cm-editor]:h-full", CODE_TOKEN_CLASS, className),
		style: {
			height,
			minHeight,
			maxHeight
		}
	});
}
/** Caret, problems, language and wrap; `children` replaces the content (a render slot). */
function CodeEditorStatusBar({ className, children }) {
	const controller = useCodeEditorContext();
	const { cursor, diagnostics, language, wrap, readOnly } = controller;
	return /* @__PURE__ */ jsx("div", {
		className: cn(EDITOR_STATUS_BAR_CLASS, className),
		children: children ? children(controller) : /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("span", { children: [
				"Ln ",
				cursor.line,
				", Col ",
				cursor.column,
				cursor.selected > 0 ? ` (${cursor.selected} selected)` : ""
			] }),
			/* @__PURE__ */ jsx("span", {
				"data-problems": diagnostics,
				className: cn(diagnostics > 0 && "text-destructive"),
				children: diagnostics === 0 ? "No problems" : `${diagnostics} ${diagnostics === 1 ? "problem" : "problems"}`
			}),
			/* @__PURE__ */ jsx("span", {
				className: "ms-auto",
				children: LANGUAGE_INFO[language].label
			}),
			/* @__PURE__ */ jsx("span", { children: wrap ? "Wrap" : "No wrap" }),
			readOnly ? /* @__PURE__ */ jsx("span", { children: "Read only" }) : null
		] })
	});
}
/** The preset: a CodeMirror 6 editor with the kit's chrome, built only from the public parts. */
function CodeEditorPreset({ header, headerEnd, statusBar = true, height, minHeight, maxHeight, classNames, ...root }) {
	const showHeader = header ?? root.filename !== void 0;
	return /* @__PURE__ */ jsxs(CodeEditorRoot, {
		...root,
		children: [
			showHeader ? /* @__PURE__ */ jsxs(CodeEditorHeader, {
				className: classNames?.header,
				children: [
					/* @__PURE__ */ jsx(CodeEditorFilename, {}),
					/* @__PURE__ */ jsx("span", { className: "flex-1" }),
					headerEnd,
					/* @__PURE__ */ jsx(CodeEditorLanguagePicker, {}),
					/* @__PURE__ */ jsx(CodeEditorWrapButton, {}),
					/* @__PURE__ */ jsx(CodeEditorFormatButton, {}),
					/* @__PURE__ */ jsx(CodeEditorSaveButton, {})
				]
			}) : null,
			/* @__PURE__ */ jsx(CodeEditorSurface, {
				height,
				minHeight,
				maxHeight,
				className: classNames?.surface
			}),
			statusBar ? /* @__PURE__ */ jsx(CodeEditorStatusBar, { className: classNames?.statusBar }) : null
		]
	});
}
/** The preset, with every part as a static (`CodeEditor.Root`, `CodeEditor.Surface`, …) for composing your own. */
const CodeEditor = /* @__PURE__ */ Object.assign(CodeEditorPreset, {
	Root: CodeEditorRoot,
	Header: CodeEditorHeader,
	Filename: CodeEditorFilename,
	LanguagePicker: CodeEditorLanguagePicker,
	WrapButton: CodeEditorWrapButton,
	FormatButton: CodeEditorFormatButton,
	SaveButton: CodeEditorSaveButton,
	Surface: CodeEditorSurface,
	StatusBar: CodeEditorStatusBar
});
/** Lint delay after the last keystroke, in ms (CodeMirror's default is 750; snappier suits small files). */
const LINT_DELAY_MS = 300;
/** The linter for `language`: the built-in check plus the host's `lint`, reporting the count back. */
function lintExtension(language, latest, report) {
	const builtIn = builtInLinter(language);
	return linter(async (view) => {
		const own = builtIn ? builtIn(view) : [];
		const host = latest.current.lint ? await latest.current.lint(view.state.doc.toString()) : [];
		const all = [...own, ...host];
		report(all.length);
		return all;
	}, { delay: LINT_DELAY_MS });
}
//#endregion
export { CodeEditor, CodeEditorFilename, CodeEditorFormatButton, CodeEditorHeader, CodeEditorLanguagePicker, CodeEditorPreset, CodeEditorRoot, CodeEditorSaveButton, CodeEditorStatusBar, CodeEditorSurface, CodeEditorWrapButton, defaultFormatter, useCodeEditorContext };

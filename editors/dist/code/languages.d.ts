import { CodeLanguage } from "../core/language.js";
import "../core/index.js";
import { Diagnostic } from "@codemirror/lint";
import { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
//#region src/code/languages.d.ts
/** The CodeMirror extension that parses and highlights `language`. */
export declare function languageExtension(language: CodeLanguage): Extension;
/** CodeMirror tags → highlight.js classes, so `CODE_TOKEN_CLASS` styles both. */
export declare const hljsClassHighlighting: Extension;
//#endregion
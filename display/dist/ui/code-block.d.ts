import { TokenLine } from "../core/highlight.js";
import { CodeBlockState, UseCodeBlockOptions } from "../react/code.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/code-block.d.ts
/** Per-part class names, merged after each part's own. */
export interface CodeBlockClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly title?: string;
  readonly language?: string;
  readonly body?: string;
  readonly line?: string;
  readonly gutter?: string;
}
/** The state of the nearest `CodeBlock.Root`; throws outside one, so a misplaced part fails loudly. */
export declare function useCodeBlockContext(): CodeBlockState;
export interface CodeBlockRootProps extends UseCodeBlockOptions {
  /** The code block parts: `CodeBlock.Header`, `CodeBlock.Body` and the rest. */
  readonly children: ReactNode;
  /** Class for the frame. */
  readonly className?: string;
  /**
   * The element the frame renders as.
   * @default "figure"
   */
  readonly as?: "figure" | "div" | "section";
}
declare function CodeBlockRoot({ children, className, as: Tag, ...options }: CodeBlockRootProps): import("react/jsx-runtime").JSX.Element;
declare function CodeBlockHeader({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function CodeBlockTitle({ children, className }: {
  readonly children?: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The language chip; renders nothing for plain text. */
declare function CodeBlockLanguage({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
declare function CodeBlockWrapToggle({ className, label }: {
  readonly className?: string;
  readonly label?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function CodeBlockCopy({ label, className }: {
  readonly label?: string;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface CodeBlockLineProps {
  /** The line's highlighted tokens, in order. */
  readonly tokens: TokenLine;
  /** The displayed line number. */
  readonly number: number;
  /** Class for the line. */
  readonly className?: string;
  /** Class for the line-number gutter. */
  readonly gutterClassName?: string;
}
/**
 * One line: the gutter (or a spacer when numbers are off), a `+` / `−` sign when the block has added or removed lines, and
 * its tokens coloured by `TOKEN_CLASS`, with its marks (added, removed, highlight, focus, error, warning) and words.
 */
declare function CodeBlockLine({ tokens, number, className, gutterClassName }: CodeBlockLineProps): import("react/jsx-runtime").JSX.Element;
export interface CodeBlockBodyProps {
  /** Max height in px before the body scrolls. */
  readonly maxHeight?: number;
  /** Class for the scrolling `<pre>`. */
  readonly className?: string;
  /** Class for each line. */
  readonly lineClassName?: string;
  /** Class for each line's number gutter. */
  readonly gutterClassName?: string;
  /** Draw each line yourself (default `CodeBlock.Line`). */
  readonly renderLine?: (tokens: TokenLine, number: number, state: CodeBlockState) => ReactNode;
  /** Content over the top-right corner (a floating copy button). */
  readonly overlay?: ReactNode;
  /**
   * Accessible name of the focusable scroll region ("cart-total.js source"). When set, the region
   * becomes a named `role="region"` so a screen reader announces what it is scrolling; when omitted
   * it stays an unnamed `<pre>` as before (several unlabelled blocks on a page add no landmarks).
   */
  readonly label?: string;
}
declare function CodeBlockBody({ maxHeight, className, lineClassName, gutterClassName, renderLine, overlay, label }: CodeBlockBodyProps): import("react/jsx-runtime").JSX.Element;
export interface CodeBlockProps extends UseCodeBlockOptions {
  /** A file name or caption shown in the header bar; a string with an extension also picks the language. */
  readonly title?: ReactNode;
  /** Max height in px before the body scrolls. */
  readonly maxHeight?: number;
  /**
   * Whether the copy button shows.
   * @default true
   */
  readonly copy?: boolean;
  /**
   * Hide the header bar (copy then floats over the top-right corner).
   * @default false
   */
  readonly bare?: boolean;
  /** Extra header content (a "Run" button, a link). */
  readonly actions?: ReactNode;
  /** Class for the frame. */
  readonly className?: string;
  /** A class per part: root, header, title, language, body, line, gutter. */
  readonly classNames?: CodeBlockClassNames;
}
/** The preset: Root › Header (Title, Language, actions, WrapToggle, Copy) › Body. Built only from the public parts. */
declare function CodeBlockPreset({ title, maxHeight, copy, bare, actions, className, classNames, ...options }: CodeBlockProps): import("react/jsx-runtime").JSX.Element;
/** A framed, highlighted code block with a header (title, language, wrap toggle, copy) and optional line numbers and marked lines. Compose your own from `CodeBlock.Root`, `Header`, `Title`, `Language`, `WrapToggle`, `Copy`, `Body` and `Line`. */
export declare const CodeBlock: typeof CodeBlockPreset & {
  Root: typeof CodeBlockRoot;
  Header: typeof CodeBlockHeader;
  Title: typeof CodeBlockTitle;
  Language: typeof CodeBlockLanguage;
  WrapToggle: typeof CodeBlockWrapToggle;
  Copy: typeof CodeBlockCopy;
  Body: typeof CodeBlockBody;
  Line: typeof CodeBlockLine;
};
/** One file in `CodeTabs`: its name, its code and the code block options. */
export interface CodeFile extends Omit<UseCodeBlockOptions, "fileName"> {
  /** The tab label, usually a file name (its extension picks the language). */
  readonly name: string;
  /** An icon before the name. */
  readonly icon?: ReactNode;
  /** Max height in px before this file's body scrolls; overrides `CodeTabs`' `maxHeight`. */
  readonly maxHeight?: number;
}
/** A class per part of `CodeTabs`, merged after the part's own classes. */
export interface CodeTabsClassNames {
  /** Class for the frame. */
  readonly root?: string;
  /** Class for the tab strip. */
  readonly tabs?: string;
  /** Class for each tab. */
  readonly tab?: string;
  /** Class for the code body. */
  readonly body?: string;
}
export interface CodeTabsProps {
  /** The files, one tab each; names must be unique. */
  readonly files: readonly CodeFile[];
  /** Controlled selected file name. */
  readonly value?: string;
  /** The file selected first when uncontrolled; the first file when omitted. */
  readonly defaultValue?: string;
  /** Called when another file is selected, with its name. */
  readonly onValueChange?: (name: string) => void;
  /** Max height in px before the body scrolls. */
  readonly maxHeight?: number;
  /** Class for the frame. */
  readonly className?: string;
  /** A class per part: root, tabs, tab, body. */
  readonly classNames?: CodeTabsClassNames;
}
/** Several files in one frame: a tab strip (←/→/Home/End between tabs), the active file's language and copy, then its code. */
export declare function CodeTabs({ files, value, defaultValue, onValueChange, maxHeight, className, classNames }: CodeTabsProps): import("react/jsx-runtime").JSX.Element | null;
/** Inline code in prose. */
export declare function InlineCode({ children, className }: {
  /** The code text. */
  readonly children: ReactNode;
  /** Class for the `<code>` element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
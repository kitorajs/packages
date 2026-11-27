import { Source } from "../core/types.js";
import { ReactNode } from "react";
//#region src/ui/markdown.d.ts
/** A fenced code block as the parser hands it over; `open` while its closing fence has not streamed yet. */
export interface CodeBlockData {
  readonly lang: string;
  readonly text: string;
  readonly open: boolean;
}
/** Replacements for the visual pieces of rendered markdown; each falls back to the default. */
export interface MarkdownRenderers {
  /** A fenced code block, e.g. with Shiki or Prism highlighting. */
  readonly code?: (block: CodeBlockData) => ReactNode;
  /** A link; `href` is already checked safe (http, https, mailto, relative) by the parser. */
  readonly link?: (link: {
    readonly href: string;
    readonly children: ReactNode;
  }) => ReactNode;
  /** A `[n]` citation; `source` is undefined when the message has no source n. */
  readonly citation?: (cite: {
    readonly index: number;
    readonly source: Source | undefined;
  }) => ReactNode;
}
export interface MarkdownProps {
  /** The markdown source to render. */
  readonly text: string;
  /** The message's sources, so `[n]` becomes a chip that previews source n. @default [] */
  readonly sources?: readonly Source[];
  /** Shows a blinking caret after the last block. @default false */
  readonly streaming?: boolean;
  /** Pieces to draw yourself (code blocks, links, citations); the ones left out use the kit's own. @default `DEFAULT_RENDERERS` */
  readonly renderers?: MarkdownRenderers;
  /** Classes for the rendered root element. */
  readonly className?: string;
}
/** Host for source domains in chips: "github.com" from a full URL, the URL itself when it does not parse. */
export declare function hostOf(url: string): string;
/** Markdown for chat text. Parsing is memoised on the text, so a re-render that does not change it costs nothing. */
export declare const Markdown: import("react").MemoExoticComponent<({ text, sources, streaming, renderers, className }: MarkdownProps) => import("react/jsx-runtime").JSX.Element>;
//#endregion
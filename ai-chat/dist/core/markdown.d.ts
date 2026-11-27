//#region src/core/markdown.d.ts
/** One inline node of parsed markdown: text, code, bold, italic, strike, a link or a citation. */
export type Inline = {
  readonly type: "text";
  readonly text: string;
} | {
  readonly type: "code";
  readonly text: string;
} | {
  readonly type: "strong";
  readonly children: readonly Inline[];
} | {
  readonly type: "em";
  readonly children: readonly Inline[];
} | {
  readonly type: "del";
  readonly children: readonly Inline[];
} | {
  readonly type: "link";
  readonly href: string;
  readonly children: readonly Inline[];
} | {
  readonly type: "cite";
  readonly index: number;
};
/** A table column's alignment, or `null` when the delimiter row sets none. */
export type TableAlign = "left" | "center" | "right" | null;
/** One item of a parsed markdown list, with its task checkbox state. */
export interface ListItem {
  readonly children: readonly Inline[];
  /** Task list state for `- [ ]` / `- [x]`; undefined for a plain item. */
  readonly checked?: boolean;
}
/** One block of parsed markdown: paragraph, heading, code (`open` while its fence is unclosed), list, quote, table or rule. */
export type Block = {
  readonly type: "paragraph";
  readonly children: readonly Inline[];
} | {
  readonly type: "heading";
  readonly level: 1 | 2 | 3 | 4 | 5 | 6;
  readonly children: readonly Inline[];
} | {
  readonly type: "code";
  readonly lang: string;
  readonly text: string;
  readonly open: boolean;
} | {
  readonly type: "list";
  readonly ordered: boolean;
  readonly start: number;
  readonly items: readonly ListItem[];
} | {
  readonly type: "quote";
  readonly children: readonly Block[];
} | {
  readonly type: "table";
  readonly align: readonly TableAlign[];
  readonly head: readonly (readonly Inline[])[];
  readonly rows: readonly (readonly (readonly Inline[])[])[];
} | {
  readonly type: "hr";
};
/** Parses markdown into blocks; tolerant of half-written input, so a streaming reply renders as it arrives. */
export declare function parseMarkdown(source: string): Block[];
/** Parses one line's inline markdown (code, bold, italic, strike, links, bare URLs, citations); unsafe link schemes stay text. */
export declare function parseInline(text: string): Inline[];
//#endregion
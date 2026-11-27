import { SuggestionKeyDownProps, SuggestionProps } from "@tiptap/suggestion";
//#region src/rich-text/suggestion-store.d.ts
/** What the menu draws. */
export interface SuggestionSnapshot<I> {
  readonly open: boolean;
  readonly items: readonly I[];
  readonly query: string;
  /** The highlighted row. */
  readonly active: number;
  /** Where the trigger text sits on screen; the menu anchors under it. */
  readonly rect: DOMRect | null;
}
/** The state behind a type-ahead menu (slash commands, mentions), made by `createSuggestionStore` and read by `SuggestionMenu`. */
export interface SuggestionStore<I> {
  readonly get: () => SuggestionSnapshot<I>;
  readonly subscribe: (listener: () => void) => () => void;
  /** Picks `item` (a click on a row). */
  readonly select: (item: I) => void;
  /** Highlights row `index` (pointer hover). */
  readonly highlight: (index: number) => void;
  /** The hooks to hand Tiptap's `suggestion.render`. */
  readonly render: () => {
    onStart: (props: SuggestionProps<I, I>) => void;
    onUpdate: (props: SuggestionProps<I, I>) => void;
    onKeyDown: (props: SuggestionKeyDownProps) => boolean;
    onExit: () => void;
  };
}
/** A store for one menu of one editor. */
export declare function createSuggestionStore<I>(): SuggestionStore<I>;
//#endregion
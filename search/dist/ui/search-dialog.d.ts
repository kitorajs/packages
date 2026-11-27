import { SearchBoxProps } from "./search-box.js";
import { ReactElement } from "react";
//#region src/ui/search-dialog.d.ts
export interface SearchDialogProps<T> extends Omit<SearchBoxProps<T>, "variant" | "autoFocus" | "shortcut" | "open" | "defaultOpen" | "onOpenChange"> {
  /** The element that opens it; focus returns there on close. */
  readonly trigger?: ReactElement<Record<string, unknown>>;
  /**
   * What toggles it from anywhere: `true` is `Mod+K`, `false` none, or your own binding in the keyboard kit's grammar.
   * @default true
   */
  readonly hotkey?: boolean | string;
  /**
   * Dialog heading (visually compact).
   * @default "Search"
   */
  readonly title?: string;
  /** Controlled open state. */
  readonly open?: boolean;
  /**
   * Whether the dialog starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the dialog opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
}
/** The spotlight's default toggle key. */
export declare const DEFAULT_SPOTLIGHT_KEY = "Mod+K";
/** The search box in a modal; results stay open under the input. */
export declare function SearchDialog<T>({ trigger, hotkey, title, onSelect, onSubmit, open: openProp, defaultOpen, onOpenChange, ...box }: SearchDialogProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion
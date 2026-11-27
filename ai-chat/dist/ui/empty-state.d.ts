import { ReactNode } from "react";
//#region src/ui/empty-state.d.ts
/** A suggestion card on the empty thread: a title, an optional detail and icon, and the prompt it sends. */
export interface Suggestion {
  readonly id: string;
  /** Bold first line of the card. */
  readonly title: string;
  /** Muted second line. */
  readonly detail?: string;
  /** What gets sent; default `title` + " " + `detail`. */
  readonly prompt?: string;
  readonly icon?: ReactNode;
}
export interface ChatEmptyStateProps {
  /** The greeting heading. @default "How can I help?" */
  readonly title?: ReactNode;
  /** A line under the greeting. */
  readonly subtitle?: ReactNode;
  /** The suggestion cards under the greeting; clicking one sends its prompt. @default [] */
  readonly suggestions?: readonly Suggestion[];
  /** Called instead of sending, e.g. to put the prompt in the composer for editing. */
  readonly onPick?: (prompt: string) => void;
  /** Shown above the greeting, such as a logo. */
  readonly icon?: ReactNode;
  /** Draws one suggestion's content inside its button; default title over detail. */
  readonly renderSuggestion?: (suggestion: Suggestion) => ReactNode;
  /** Classes for the empty state's root element. */
  readonly className?: string;
  /** Classes for the greeting, the suggestion grid and each suggestion. */
  readonly classNames?: {
    readonly title?: string;
    readonly suggestions?: string;
    readonly suggestion?: string;
  };
}
/** The prompt a suggestion sends: its `prompt`, else its title and detail. */
export declare function promptOf(s: Suggestion): string;
/** The empty thread: a greeting and suggestion cards that send a prompt, or hand it to `onPick`. */
export declare function ChatEmptyState({ title, subtitle, suggestions, onPick, icon, renderSuggestion, className, classNames }: ChatEmptyStateProps): import("react/jsx-runtime").JSX.Element;
//#endregion
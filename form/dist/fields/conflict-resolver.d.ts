import { ConflictField, ConflictStore } from "../core/conflict.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/fields/conflict-resolver.d.ts
/** Catalog key of each fixed resolver text (core/messages.ts); `text` overrides single entries per resolver. */
declare const CONFLICT_TEXT_KEYS: {
  readonly heading: "conflict.heading";
  readonly field: "conflict.field";
  readonly mine: "conflict.mine";
  readonly theirs: "conflict.theirs";
  readonly keepMine: "conflict.keepMine";
  readonly takeTheirs: "conflict.takeTheirs";
  readonly autoMine: "conflict.autoMine";
  readonly autoTheirs: "conflict.autoTheirs";
  readonly apply: "conflict.apply";
};
type ConflictTextKey = keyof typeof CONFLICT_TEXT_KEYS;
/** English text of the resolver's fixed strings — a view of the catalog, kept for callers that read it. */
export declare const CONFLICT_RESOLVER_TEXT: Readonly<Record<ConflictTextKey, string>>;
export interface ConflictResolverProps<T extends object> {
  /** The form whose baseline and current values are compared with `theirs`, and which Apply writes to. */
  form: ConflictStore<T>;
  /** The server's current record (`SubmitError.theirs`). */
  theirs: T;
  /** Label per path (default: the path). */
  labels?: Readonly<Record<string, string>>;
  /** Render a value in a cell (default: JSON-ish text). */
  format?: (value: unknown, path: string) => ReactNode;
  /** Called after Apply with the rows it resolved; submit again from here or let the user review. */
  onResolved?: (rows: ConflictField[]) => void;
  /** Overrides for the fixed strings (heading, column names, button texts); the rest come from the form's locale. */
  text?: Partial<typeof CONFLICT_RESOLVER_TEXT>;
  /** Classes on the Apply button. */
  buttonClassName?: string;
  /** Extra classes on the resolver section. */
  className?: string;
}
/** Theirs-vs-mine table with a per-field choice on true conflicts and an Apply button. */
export declare function ConflictResolver<T extends object>({ form, theirs, labels, format, onResolved, text, buttonClassName, className }: ConflictResolverProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
import { ContextValue } from "../core/context.js";
import { Keyboard } from "../core/keyboard.js";
import { DomDispatch } from "../dom/attach.js";
//#region src/devtools/devtools.d.ts
/** The panel's tabs, in display order. */
export declare const DEVTOOLS_TABS: readonly ["trace", "context", "commands", "findings", "map"];
/** One of `DEVTOOLS_TABS`: a tab of the devtools panel. */
export type DevtoolsTab = (typeof DEVTOOLS_TABS)[number];
/** How many dispatches the trace keeps; older ones fall off. */
export declare const TRACE_LIMIT = 40;
/** One recorded dispatch. */
export interface TraceEntry {
  readonly n: number;
  /** The chord as pressed (`Meta+K`), `(timer)` for a timed-out sequence. */
  readonly key: string;
  readonly dispatch: DomDispatch;
}
/** Records dispatches from the provider's attachment while `recording`; newest first. */
export declare function useDispatchTrace(recording?: boolean): {
  readonly entries: readonly TraceEntry[];
  readonly clear: () => void;
};
/** Every context key set now plus every key a `when` clause reads, with its current value (providers included). */
export declare function contextRows(keyboard: Keyboard): {
  readonly key: string;
  readonly value: ContextValue;
  readonly set: boolean;
}[];
export interface KeyboardDevtoolsProps {
  /**
   * Whether to render in the page flow (a gallery or a settings page) instead of a floating, toggled panel.
   * @default false
   */
  readonly inline?: boolean;
  /**
   * Whether the floating panel starts open (an inline panel is always open).
   * @default false
   */
  readonly defaultOpen?: boolean;
  /**
   * The tab shown first.
   * @default "trace"
   */
  readonly defaultTab?: DevtoolsTab;
  /**
   * Extra classes for the panel.
   * @default ""
   */
  readonly className?: string;
}
/** The devtools panel over the provider's engine and attachment (K143). */
export declare function KeyboardDevtools({ inline, defaultOpen, defaultTab, className }: KeyboardDevtoolsProps): import("react/jsx-runtime").JSX.Element;
//#endregion
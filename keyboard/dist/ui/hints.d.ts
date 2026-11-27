import { ReactNode } from "react";
//#region src/ui/hints.d.ts
/** Held-key names the hook accepts: a modifier (`Mod`, `Shift`, `Alt`, `Control`, `Meta`). */
export type HeldModifier = "Mod" | "Shift" | "Alt" | "Control" | "Meta";
/** True while `modifier` is the only key held (so typing `Mod+K` does not flash the hints). */
export declare function useModifierHeld(modifier?: HeldModifier): boolean;
/** A key badge over a control, shown while the modifier is held (K114). Put it inside a `relative` element. */
export declare function ModifierHint({ command, className }: {
  /** The command whose primary-modifier key the badge shows. */
  readonly command: string;
  /** Extra classes for the badge. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The panel listing every active shortcut that starts with the held modifier (K114). Renders nothing until it is held. */
export declare function HeldModifierPanel({ className }: {
  /** Extra classes for the panel. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** "g … waiting" while a sequence is pending (K116). */
export declare function PendingChord({ className }: {
  /** Extra classes for the chip. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The which-key popup (K117): the keys that complete the pending sequence and what each runs. */
export declare function WhichKey({ className, title }: {
  /** Extra classes for the popup. */
  readonly className?: string;
  /** The text after the pressed keys; "then…" when absent. */
  readonly title?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Every context key and its value now, and a `when` tester (the when-context inspector). */
export declare function ContextInspector({ className, initialWhen }: {
  /** Extra classes for the inspector. */
  readonly className?: string;
  /**
   * The `when` clause the tester starts with.
   * @default ""
   */
  readonly initialWhen?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
import { ReactElement, ReactNode } from "react";
//#region src/ui/a11y.d.ts
export interface CharacterKeysSwitchProps {
  /** Extra classes for the label. */
  readonly className?: string;
  /**
   * Whether to show a shorter label for tight toolbars (the full explanation stays in the title).
   * @default false
   */
  readonly compact?: boolean;
}
/** Explains the switch; also the title of the compact form. */
export declare const CHARACTER_KEYS_HELP = "Shortcuts made of one letter, digit or symbol (j, ?, g i) can fire by accident, from speech input or a stray key. Turn them off here; shortcuts with Ctrl, Alt or ⌘ keep working, and you can add a modifier to any single-key shortcut in the editor.";
/** A labelled checkbox bound to `keyboard.setCharacterKeys` (K129). */
export declare function CharacterKeysSwitch({ className, compact }: CharacterKeysSwitchProps): import("react/jsx-runtime").JSX.Element;
/** The props a `render` function must spread onto its element. */
export interface VisuallyHiddenRenderProps {
  /** The classes that hide the element (and reveal it on focus when `focusable`). */
  readonly className: string;
  /** `focusable` when it reappears on focus, empty otherwise. */
  readonly "data-visually-hidden": "" | "focusable";
  /** The hidden content. */
  readonly children?: ReactNode;
}
export interface VisuallyHiddenProps {
  /**
   * Whether it becomes visible while focus is on it or inside it (a "skip" link, a hidden toolbar button).
   * @default false
   */
  readonly focusable?: boolean;
  /** Your own element instead of the default `<span>`; spread the props onto it. */
  readonly render?: (props: VisuallyHiddenRenderProps) => ReactElement;
  /** Extra classes, merged after the hiding ones. */
  readonly className?: string;
  /** The content screen readers read. */
  readonly children?: ReactNode;
}
/**
 * Content for screen readers only: an icon button's text, a table caption, a
 * count that is shown as a dot. `focusable` makes it reappear on focus.
 */
export declare function VisuallyHidden({ focusable, render, className, children }: VisuallyHiddenProps): import("react/jsx-runtime").JSX.Element;
export interface SkipLinkProps {
  /** The id of the element to jump to (`main`, not `#main`). */
  readonly target: string;
  /**
   * `fixed` pins it to the viewport's top-left corner when focused (the usual page skip link); `inline` shows it in place.
   * @default "fixed"
   */
  readonly placement?: "fixed" | "inline";
  /** Called with the target after focus moved (or `null` when no element has that id). */
  readonly onSkip?: (target: HTMLElement | null) => void;
  /** Extra classes for the link. */
  readonly className?: string;
  /**
   * The link text.
   * @default "Skip to main content"
   */
  readonly children?: ReactNode;
}
/**
 * "Skip to main content": hidden until focused (the first Tab on the page),
 * then visible. Activating it moves focus INTO the target, giving the target
 * `tabindex="-1"` when it is not focusable on its own (a `<main>` or a
 * section), so the next Tab continues from there instead of from the top. The
 * region-generated block (`mountSkipLinks`, K70) is the framework-free sibling.
 */
export declare function SkipLink({ target, placement, onSkip, className, children }: SkipLinkProps): import("react/jsx-runtime").JSX.Element;
//#endregion
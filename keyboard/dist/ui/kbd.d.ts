import { Platform } from "../core/vocabulary.js";
import { ButtonHTMLAttributes, ReactNode } from "react";
//#region src/ui/kbd.d.ts
/** The platform to draw keys for: the engine's after hydration, the server's before, so hydration text matches. */
export declare function useDisplayPlatform(): Platform;
/**
 * The surface a key cap sits on: `default` for page, card and popover
 * backgrounds; `inverted` for dark-on-light-inverted surfaces such as a
 * tooltip (`bg-foreground`), where the caps take the background colour as ink.
 */
export declare const KBD_TONES: readonly ["default", "inverted"];
/** One of `KBD_TONES`: the surface a key cap sits on. */
export type KbdTone = (typeof KBD_TONES)[number];
export interface KbdProps {
  /** A binding in the kit's grammar (`Mod+K`, `g i`, `Mod+K Mod+S`). */
  readonly binding: string;
  /** Default: the provider's platform (or the server's before hydration). */
  readonly platform?: Platform;
  /**
   * The cap size: `sm` (18px) for inline text and menus, `md` (20px) for larger surfaces.
   * @default "sm"
   */
  readonly size?: "sm" | "md";
  /**
   * The surface tone; `inverted` for caps on a tooltip or another `bg-foreground` surface.
   * @default "default"
   */
  readonly tone?: KbdTone;
  /** Extra classes for the `<kbd>`. */
  readonly className?: string;
}
/** Draws `binding` as key caps: one group per chord, `⌘K` on macOS, `Ctrl` `K` elsewhere. Needs no provider when `platform` is given. */
export declare function Kbd({ binding, platform, size, tone, className }: KbdProps): import("react/jsx-runtime").JSX.Element;
/** `Kbd` with the provider's display platform. */
export declare function ProviderKbd({ binding, size, tone, className }: Omit<KbdProps, "platform">): import("react/jsx-runtime").JSX.Element;
export interface KeyHintProps {
  /** The command whose first key is drawn; nothing renders when it has none. */
  readonly command: string;
  /**
   * The cap size, as on `Kbd`.
   * @default "sm"
   */
  readonly size?: KbdProps["size"];
  /**
   * The surface tone, as on `Kbd`.
   * @default "default"
   */
  readonly tone?: KbdTone;
  /** Extra classes for the `<kbd>`. */
  readonly className?: string;
  /**
   * Rendered when the command has no key.
   * @default null
   */
  readonly fallback?: ReactNode;
}
/** A command's current key from the registry (K54): rebinding it in the editor updates every hint. */
export declare function KeyHint({ command, size, tone, className, fallback }: KeyHintProps): import("react/jsx-runtime").JSX.Element;
export interface CommandButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "disabled"> {
  /** The id of the command the button runs; its title is the default label and its enablement disables the button. */
  readonly command: string;
  /**
   * Whether to show the key after the label.
   * @default true
   */
  readonly showKey?: boolean;
  /** Passed to the command's `run`. */
  readonly args?: unknown;
}
/** A button that runs `command` (K54, K112, K113, K123). The label defaults to the command's title. */
export declare function CommandButton({ command, showKey, args, className, children, title, ...rest }: CommandButtonProps): import("react/jsx-runtime").JSX.Element;
//#endregion
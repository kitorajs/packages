import { RefObject } from "react";
import { InputPolicy } from "@kitora/keyboard";
//#region src/react/shortcuts.d.ts
/** The palette / cheatsheet category every chat command is filed under. */
export declare const CHAT_KEYBOARD_CATEGORY = "Chat";
/** One shortcut a chat part binds: its key in the keyboard kit's notation, a title, and what it does. */
export interface ChatShortcut {
  /** `Mod+B`, `Escape`, `/`, `ArrowRight` (the keyboard kit's binding notation). */
  readonly key: string;
  /** A stable suffix for the command id (`bold` → `chat.composer.3.bold`). */
  readonly id: string;
  readonly title: string;
  readonly run: () => void;
  /** Whether it fires while focus is in a field; default the kit's `smart` (modifier chords and Escape do). */
  readonly inputs?: InputPolicy;
}
/**
 * Binds `shortcuts` while mounted and `enabled`. With `scopeRef` they fire only while focus is
 * inside that element; without it they are page-wide (a thread panel's Escape). Handlers are
 * always the latest ones; the binding is redone only when the set of keys changes.
 */
export declare function useChatShortcuts(part: string, shortcuts: readonly ChatShortcut[], options?: {
  readonly scopeRef?: RefObject<HTMLElement | null>;
  readonly enabled?: boolean;
}): void;
//#endregion
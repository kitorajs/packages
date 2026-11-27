import { RefObject } from "react";
//#region src/react/use-shortcut.d.ts
/** The palette / cheatsheet category every ai-chat command is filed under. */
export declare const AI_CHAT_KEYBOARD_CATEGORY = "AI chat";
/** A shortcut an ai-chat part binds. */
export interface AiChatShortcut {
  /** The key in the keyboard kit's notation (`F2`, `Mod+Enter`). */
  readonly key: string;
  /** A stable suffix for the command id (`rename` → `ai-chat.conversations.2.rename`). */
  readonly id: string;
  readonly title: string;
  readonly run: () => void;
}
/**
 * Binds `shortcut` while mounted and `enabled`, firing only while focus is inside `scopeRef`'s
 * element. The handler is always the latest one; the binding is redone only when the key changes.
 * The kit's default input policy applies, so a plain key such as F2 does not fire inside a text field.
 */
export declare function useScopedShortcut(part: string, scopeRef: RefObject<HTMLElement | null>, shortcut: AiChatShortcut, enabled?: boolean): void;
//#endregion
import { Platform } from "../core/vocabulary.js";
import { KeyStroke } from "../core/keys.js";
//#region src/dom/key-state.d.ts
/** What is held right now. */
export interface KeyState {
  /**
   * Whether a key is down: a key name (`a`, `Shift`, `Enter`, `Mod`), or a
   * physical code in brackets (`[KeyA]`). `Mod` is Meta on macOS, Control elsewhere.
   */
  isPressed(name: string): boolean;
  /** Held keys, canonical (`a`, `Shift`, `Meta`), in press order. */
  pressed(): readonly string[];
  /** Called after every change. */
  subscribe(listener: () => void): () => void;
}
/** The tracker the attachment drives. */
export interface KeyStateTracker extends KeyState {
  track(stroke: KeyStroke): void;
  /** Forget every held key (blur, tab hidden; K16). */
  reset(): void;
}
/** Creates a held-key tracker for `platform`. */
export declare function createKeyState(platform: Platform): KeyStateTracker;
//#endregion
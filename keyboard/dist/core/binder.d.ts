import { KeymapLayer } from "./vocabulary.js";
import { Keyboard } from "./keyboard.js";
//#region src/core/binder.d.ts
/** The shape a key-owning component calls (structurally the overlay kit's `PaletteKeyBinder`). */
export interface KeyBinder {
  bind(key: string, run: () => void, info: {
    readonly title: string;
  }): () => void;
}
/** Options for `keyBinder`: the command id, category and layer of the key it binds. */
export interface KeyBinderOptions {
  /**
   * The command id the bound key runs; ids are namespaced, K125.
   * @default "palette.toggle"
   */
  readonly id?: string;
  /** The command's category in the palette and the cheatsheet. */
  readonly category?: string;
  /**
   * The layer the key goes into, so a user rule overrides it by default.
   * @default "default"
   */
  readonly layer?: KeymapLayer;
}
/** The default command id: the palette's open / close key. */
export declare const PALETTE_TOGGLE_COMMAND = "palette.toggle";
/**
 * A binder over `keyboard`. Each `bind` registers the command and its key
 * until disposed. The rule fires whatever overlay is on top (`ANY_OVERLAY`),
 * because the component's own surface (the open palette) is usually that
 * overlay and the same key must close it; its keys pass the smart input
 * policy, so Mod+K works from the palette's search field.
 */
export declare function keyBinder(keyboard: Keyboard, options?: KeyBinderOptions): KeyBinder;
//#endregion
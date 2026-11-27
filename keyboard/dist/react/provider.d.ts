import { Platform } from "../core/vocabulary.js";
import { CommandManifest } from "../core/commands.js";
import { Keyboard, KeyboardOptions } from "../core/keyboard.js";
import { KeymapStore, PersistOptions } from "../dom/store.js";
import { LayerSource, LayerStack } from "../dom/layers.js";
import { AttachOptions, KeyboardAttachment } from "../dom/attach.js";
import { ReactNode } from "react";
//#region src/react/provider.d.ts
/** The platform a server render assumes; client-only text waits for `useHydrated()` so hydration matches. */
export declare const SSR_PLATFORM: Platform;
/** What `KeyboardProvider` puts in context. */
export interface KeyboardContextValue {
  readonly keyboard: Keyboard;
  /** The document attachment, `null` before the effect ran (and on the server). */
  readonly attachment: KeyboardAttachment | null;
  /** The stack the kit's own dialogs push onto. */
  readonly stack: LayerStack;
}
export interface KeyboardProviderProps {
  /** An engine built by the host. Without it the provider creates one from `options`. */
  readonly keyboard?: Keyboard;
  /** Options for the engine the provider creates; `platform` defaults to the detected one on the client. */
  readonly options?: Partial<KeyboardOptions>;
  /**
   * Whether to attach to the document; an object attaches and passes attach options (`route`, `onDispatch`, …).
   * @default true
   */
  readonly attach?: boolean | Omit<AttachOptions, "layers">;
  /** The host's overlay stack for arbitration (K28), consulted after the provider's own. */
  readonly layers?: LayerSource;
  /** Persist the user keymap here (K39). */
  readonly store?: KeymapStore;
  /** Options for persisting to `store` (an error callback). */
  readonly persistOptions?: PersistOptions;
  /** The tree that uses the keyboard. */
  readonly children?: ReactNode;
}
/** False on the server and during hydration, true after: gate platform-dependent text on it. */
export declare function useHydrated(): boolean;
/** Provides one keyboard engine to the tree and connects it to the document. */
export declare function KeyboardProvider({ keyboard, options, attach, layers, store, persistOptions, children }: KeyboardProviderProps): import("react/jsx-runtime").JSX.Element;
/** The provider's value; throws outside a `KeyboardProvider` so a missing provider fails loudly, not silently unbound. */
export declare function useKeyboardContext(): KeyboardContextValue;
/** The provider's engine, or `null` outside a `KeyboardProvider`: for a kit whose shortcuts must also work in a host that has none. */
export declare function useOptionalKeyboard(): Keyboard | null;
/**
 * The provider's engine when there is one, so a component's commands join
 * the host's keymap (editor, cheatsheet, conflicts, overlay layering);
 * otherwise a private engine for this component, attached to the document
 * for its lifetime with `attach` options. Another kit (the datagrid, the dock)
 * calls this so it needs no provider and still ends up in one when the host
 * has it. The private engine defaults to the bubble phase (`capture: false`),
 * matching the window listeners it replaces: a focused widget's own key
 * handler runs first, and a key it prevented is left alone (K91).
 */
export declare function useKeyboardOrLocal(options?: {
  readonly attach?: Omit<AttachOptions, "layers">;
  readonly engine?: Partial<KeyboardOptions>;
}): Keyboard;
/** The engine, typed by the caller's manifest when given (`useKeyboard<typeof commands>()`). */
export declare function useKeyboard<M extends CommandManifest = CommandManifest>(): Keyboard<M>;
//#endregion
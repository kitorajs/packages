//#region src/keyboard/use-shortcuts.d.ts
interface Handlers {
  onSlash?: () => void;
  onF?: () => void;
  onV?: () => void;
  onC?: () => void;
  onS?: () => void;
  onQuestion?: () => void;
}
/**
 * The grid's single-key toolbar shortcuts, as `@kitora/keyboard` commands:
 *
 *   /  → focus search       f → filter picker
 *   v  → views menu         c → column visibility
 *   s  → sort dropdown      ? → shortcuts help
 *
 * Only the handlers given are registered, so an omitted one leaves its key
 * alone. Keys typed into a field never fire (the kit's `smart` input policy),
 * nor do keys with Ctrl, ⌘ or Alt. Handlers are read through a ref, so a new
 * function per render neither goes stale nor re-registers (K146). Inside a
 * `KeyboardProvider` the commands join the host's keymap; without one the
 * grid runs a private engine in the bubble phase, where the old `window`
 * listener sat.
 */
export declare function useShortcuts(handlers: Handlers): void;
//#endregion
export {};
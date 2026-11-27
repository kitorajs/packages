//#region src/keyboard/key-hint.d.ts
/**
 * A toolbar key hint (`/`, `f`, `s`, `v`) drawn with the keyboard kit's key
 * caps, following the user's remap when the host has a provider, and nothing
 * when the user removed the binding.
 */
export declare function DataGridKeyHint({ command, fallback, className }: {
  /** The `@kitora/keyboard` command whose current key to show. */
  command: string;
  /** The key shown when the host has no keyboard provider or the command is not registered. */
  fallback: string;
  /** Extra classes for the key caps. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
//#endregion
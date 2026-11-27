//#region src/ui/icons.d.ts
/** The icon for a palette / widget type; a puzzle piece for a type it does not know, a square for a raw node. */
export declare function TypeIcon({ type, className }: {
  /** The palette / widget type (`text`, `$section`, `$raw` …). */
  readonly type: string;
  /**
   * Classes on the icon.
   * @default "size-3.5"
   */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
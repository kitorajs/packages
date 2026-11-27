//#region src/react/buttonProps.d.ts
/** Props of a part that may render a non-`<button>` element. */
export interface NativeButtonProps {
  /** Whether the part renders a native `<button>`; set false when `render` gives another element. @default true */
  nativeButton?: boolean | undefined;
}
//#endregion
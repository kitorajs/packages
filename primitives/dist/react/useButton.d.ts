//#region src/react/useButton.d.ts
/** What {@link useButton} takes. */
export interface UseButtonParameters {
  disabled?: boolean | undefined;
  /** Keep a disabled element focusable: `aria-disabled` instead of `disabled`. */
  focusableWhenDisabled?: boolean | undefined;
  /** @default 0 */
  tabIndex?: number | undefined;
  /** Whether the element is a native `<button>`. @default true */
  native?: boolean | undefined;
  /** A roving item of a group that moves focus itself. */
  composite?: boolean | undefined;
}
/** What {@link useButton} returns: a props getter to put last in the merge, and the ref for the element. */
export interface UseButtonReturn {
  getButtonProps: (externalProps?: Record<string, any>) => Record<string, any>;
  buttonRef: (element: HTMLElement | null) => void;
}
/** See the file comment. */
export declare function useButton(parameters?: UseButtonParameters): UseButtonReturn;
//#endregion
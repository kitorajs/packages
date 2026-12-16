import { TruncationAxis } from "../dom/truncation.js";
//#region src/react/useTruncated.d.ts
/** What `useTruncated` takes. */
export interface UseTruncatedOptions {
  /** `inline` for one line with an ellipsis, `block` for a box clamped to a number of lines. @default "inline" */
  readonly axis?: TruncationAxis;
  /** Stop measuring (the text is not cut in this mode, the part is hidden). @default false */
  readonly disabled?: boolean;
}
/**
 * Whether the element the returned ref is attached to hides part of its text. `false` until the first measure (a
 * server render has no layout) and while `disabled`.
 */
export declare function useTruncated<T extends HTMLElement = HTMLElement>(options?: UseTruncatedOptions): {
  readonly ref: (element: T | null) => void;
  readonly element: T | null;
  readonly truncated: boolean;
};
//#endregion
//#region src/react/inert-outside.d.ts
/** What `useInertOutside` takes beyond the element to keep interactive. */
export interface UseInertOutsideOptions {
  /** A selector for regions that stay interactive (persistent toast regions), on top of live regions. */
  readonly keep?: string;
}
/** `element` is what stays interactive: the popup, or its portal node when siblings of the popup must stay too. */
export declare function useInertOutside(enabled: boolean, element: Element | null, options?: UseInertOutsideOptions): void;
//#endregion
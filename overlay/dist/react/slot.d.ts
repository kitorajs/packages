import { MouseEvent, ReactElement, ReactNode, Ref } from "react";
//#region src/react/slot.d.ts
/** The props a part merges into a `render` element. */
export interface SlotElementProps {
  /** Called when the element is clicked, with the event; runs before the part's own handler and may `preventDefault()` to cancel it. */
  readonly onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Ref to the element; the part merges its own ref with it. */
  readonly ref?: Ref<HTMLElement>;
  /** Content of the element. */
  readonly children?: ReactNode;
}
//#endregion
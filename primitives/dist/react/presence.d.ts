import { PresenceState } from "../core/presence.js";
import { RefCallback } from "react";
//#region src/react/presence.d.ts
/** What `usePresence` takes beyond the open flag: a completion callback, and whether to hold the element mounted after its exit. */
export interface UsePresenceOptions {
  /** Called after the enter animation finished (`true`) or the exit animation finished and the element unmounted (`false`). Base UI's `onOpenChangeComplete`. */
  readonly onOpenChangeComplete?: (open: boolean) => void;
  /**
   * Stay mounted (at the exit style, `data-ending-style`) after the exit animation instead of unmounting, until `unmount()` is called or this
   * turns false. Base UI's `preventUnmountOnClose()` plus `actionsRef.unmount()`: for an exit animation an external library runs.
   */
  readonly holdOnExit?: boolean;
}
/** A popup's mount state through its enter and exit animations, from `usePresence`. */
export interface Presence {
  /** Render the popup while true. */
  readonly mounted: boolean;
  readonly state: PresenceState;
  /** Unmounts a popup that `holdOnExit` kept mounted (and tells the host it is gone). Does nothing unless the popup is closing; returns whether it did. */
  readonly unmount: () => boolean;
  /** Attach to the animated element: its animations are what the exit waits for. */
  readonly ref: RefCallback<HTMLElement>;
  /** Spread on the animated element: `data-starting-style` or `data-ending-style`. */
  readonly props: {
    readonly "data-starting-style"?: "";
    readonly "data-ending-style"?: "";
  };
}
/** Keeps an element mounted through its exit animation and writes `data-starting-style` / `data-ending-style` the way Base UI does. */
export declare function usePresence(open: boolean, options?: UsePresenceOptions): Presence;
//#endregion
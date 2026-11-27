//#region src/react/use-disclosure.d.ts
/** A fold's open state, controlled (`open` with `onOpenChange`) or uncontrolled (`defaultOpen`). */
export interface DisclosureOptions {
  /** Whether the fold is open (controlled, with `onOpenChange`); uncontrolled from `defaultOpen` when omitted. */
  readonly open?: boolean;
  /** Whether the fold starts open when uncontrolled; closed unless the part sets its own default. */
  readonly defaultOpen?: boolean;
  /** Called when the fold opens or closes, with whether it is open. */
  readonly onOpenChange?: (open: boolean) => void;
}
/** A fold's open state and actions, with the props that wire its trigger button to its region. */
export interface Disclosure {
  readonly open: boolean;
  readonly setOpen: (open: boolean) => void;
  readonly toggle: () => void;
  readonly triggerProps: {
    readonly "aria-expanded": boolean;
    readonly "aria-controls": string;
    readonly onClick: () => void;
    readonly "data-state": "open" | "closed";
  };
  readonly regionProps: {
    readonly id: string;
    readonly hidden: boolean;
    readonly "data-state": "open" | "closed";
  };
}
/** A fold's open state, controlled or not, plus the ids and props that wire a trigger button to its region. */
export declare function useDisclosure({ open: openProp, defaultOpen, onOpenChange }?: DisclosureOptions): Disclosure;
//#endregion
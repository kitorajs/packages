import { ReactNode } from "react";
//#region src/ui/disclosure.d.ts
/** One section of a `DisplayAccordion`: its value, title, content and optional meta, icon and disabled state. */
export interface AccordionEntry {
  /** Unique key of the section; what `value` and `onValueChange` hold. */
  readonly value: string;
  /** The trigger's label. */
  readonly title: ReactNode;
  /** What the panel shows when open. */
  readonly content: ReactNode;
  /** A right-aligned meta (a count, a status). */
  readonly meta?: ReactNode;
  /** An icon before the title. */
  readonly icon?: ReactNode;
  /** Whether the section cannot be opened or closed. */
  readonly disabled?: boolean;
}
/** The accordion looks: one `bordered` card, `separated` cards, or `flush` rows. */
export declare const ACCORDION_VARIANTS: readonly ["bordered", "separated", "flush"];
/** An accordion look: one of `ACCORDION_VARIANTS`. */
export type AccordionVariant = (typeof ACCORDION_VARIANTS)[number];
export interface DisplayAccordionProps {
  /** The sections, in order. */
  readonly items: readonly AccordionEntry[];
  /**
   * The look.
   * @default "bordered"
   */
  readonly variant?: AccordionVariant;
  /**
   * Whether several sections may be open at once.
   * @default false
   */
  readonly multiple?: boolean;
  /** Sections open at first when uncontrolled, by value. */
  readonly defaultValue?: readonly string[];
  /** Controlled open sections, by value. */
  readonly value?: readonly string[];
  /** Called when sections open or close, with the values now open. */
  readonly onValueChange?: (value: string[]) => void;
  /** Class for the root. */
  readonly className?: string;
  /** A class per part: root, item, trigger, panel. */
  readonly classNames?: {
    readonly root?: string;
    readonly item?: string;
    readonly trigger?: string;
    readonly panel?: string;
  };
}
/** An accordion built from data, in a bordered, separated or flush look, with one or several sections open at once. */
export declare function DisplayAccordion({ items, variant, multiple, defaultValue, value, onValueChange, className, classNames }: DisplayAccordionProps): import("react/jsx-runtime").JSX.Element;
/** One tab of `DisplayTabs`: its value, label, panel content and optional icon, count and disabled state. */
export interface TabEntry {
  /** Unique key of the tab; what `value` and `onValueChange` hold. */
  readonly value: string;
  /** The tab's label. */
  readonly label: ReactNode;
  /** What the panel shows when the tab is active. */
  readonly content?: ReactNode;
  /** An icon before the label. */
  readonly icon?: ReactNode;
  /** A count pill after the label. */
  readonly count?: number;
  /** Whether the tab cannot be selected. */
  readonly disabled?: boolean;
}
/** The tab looks: `underline`, `pills`, `segmented` and `enclosed`. */
export declare const TAB_VARIANTS: readonly ["underline", "pills", "segmented", "enclosed"];
/** A tab look: one of `TAB_VARIANTS`. */
export type TabVariant = (typeof TAB_VARIANTS)[number];
export interface DisplayTabsProps {
  /** The tabs, in order. */
  readonly tabs: readonly TabEntry[];
  /**
   * The look.
   * @default "underline"
   */
  readonly variant?: TabVariant;
  /**
   * Whether the tab list runs in a row or a column (arrow keys follow it).
   * @default "horizontal"
   */
  readonly orientation?: "horizontal" | "vertical";
  /** The tab active at first when uncontrolled; the first tab when omitted. */
  readonly defaultValue?: string;
  /** Controlled active tab, by value. */
  readonly value?: string;
  /** Called when another tab is selected, with its value. */
  readonly onValueChange?: (value: string) => void;
  /**
   * Whether tabs stretch to fill the row.
   * @default false
   */
  readonly fill?: boolean;
  /**
   * Accessible name of the tab list.
   * @default "Tabs"
   */
  readonly label?: string;
  /** Rendered at the end of the tab row (filters, a "New" button). */
  readonly actions?: ReactNode;
  /** Class for the root. */
  readonly className?: string;
  /** A class per part: root, list, tab, panel. */
  readonly classNames?: {
    readonly root?: string;
    readonly list?: string;
    readonly tab?: string;
    readonly panel?: string;
  };
}
/** Tabs built from data, in an underline, pills, segmented or enclosed look, horizontal or vertical, with icons, counts and end-of-row actions. */
export declare function DisplayTabs({ tabs, variant, orientation, defaultValue, value, onValueChange, fill, label, actions, className, classNames }: DisplayTabsProps): import("react/jsx-runtime").JSX.Element;
//#endregion
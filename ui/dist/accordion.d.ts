import { Accordion as Accordion$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/accordion.d.ts
/** A stack of collapsible sections; `Accordion.Root` from @kitora/primitives laid out as a full-width column. */
declare function Accordion({ className, ...props }: Accordion$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** One section of the accordion: its trigger and panel, with a rule below every row but the last. */
declare function AccordionItem({ className, ...props }: Accordion$1.Item.Props): import("react/jsx-runtime").JSX.Element;
/** The heading around a trigger (`<h3>`; `render` picks another level). AccordionTrigger renders one for you. */
declare function AccordionHeader({ className, ...props }: Accordion$1.Header.Props): import("react/jsx-runtime").JSX.Element;
type AccordionTriggerProps = Accordion$1.Trigger.Props & {
  /**
   * The open / closed indicator at the inline end. Default: one chevron that turns over while the panel is open
   * (`aria-expanded`), which draws exactly the down / up pair it replaced. A node replaces it (a plus, a caret;
   * style its open state with `group-aria-expanded/accordion-trigger:`); `null` draws none.
   */
  indicator?: React.ReactNode;
};
/** The section's clickable title, inside its own heading, with an open / closed indicator at the inline end. */
declare function AccordionTrigger({ className, children, indicator, ...props }: AccordionTriggerProps): import("react/jsx-runtime").JSX.Element;
type AccordionContentProps = Accordion$1.Panel.Props & {
  /** Classes for the inner wrapper around the children (spacing between paragraphs, padding). `className` styles the Panel itself (overflow, animation). */
  contentClassName?: string;
};
/** The section's panel: opens and closes with a height animation, its children in a padded inner wrapper. */
declare function AccordionContent({ className, contentClassName, children, ...props }: AccordionContentProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Accordion, AccordionContent, type AccordionContentProps, AccordionHeader, AccordionItem, AccordionTrigger, type AccordionTriggerProps };
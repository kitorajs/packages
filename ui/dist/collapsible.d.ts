import { Collapsible as Collapsible$1 } from "@kitora/primitives/react";
//#region src/collapsible.d.ts
/** A panel that a trigger shows and hides; `Collapsible.Root` from @kitora/primitives. */
declare function Collapsible({ ...props }: Collapsible$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The control that opens and closes the collapsible's panel; takes `asChild` as well as `render`. */
declare function CollapsibleTrigger({ asChild, children, ...props }: Collapsible$1.Trigger.Props & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The collapsible's panel, with an opt-in height animation. */
declare function CollapsibleContent({ animated, className, ...props }: Collapsible$1.Panel.Props & {
  /** Whether the height animates on open and close; without it the panel shows and hides at once. @default false */
  animated?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Collapsible, CollapsibleContent, CollapsibleTrigger };
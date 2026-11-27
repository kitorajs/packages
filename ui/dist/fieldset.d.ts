import { Fieldset as Fieldset$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/fieldset.d.ts
/** A group of related fields under one legend. A disabled fieldset disables the fields inside it. A `FieldsetDescription` inside describes it (`aria-describedby`). */
declare function Fieldset({ className, ...props }: Fieldset$1.Root.Props): import("react/jsx-runtime").JSX.Element;
/** The group's name: tied to the fieldset with `aria-labelledby`. */
declare function FieldsetLegend({ className, ...props }: Fieldset$1.Legend.Props): import("react/jsx-runtime").JSX.Element;
/** More about the group, under the legend: tied to the fieldset with `aria-describedby`, so it is announced when focus enters the group. */
declare function FieldsetDescription({ className, id: idProp, ...props }: React.ComponentProps<"p">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Fieldset, FieldsetDescription, FieldsetLegend };
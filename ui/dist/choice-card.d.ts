import * as React from "react";
//#region src/choice-card.d.ts
interface ChoiceCardGroupBaseProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange" | "dir"> {
  /** The form field name the cards post under. */
  name?: string;
  /** The `form` the hidden inputs belong to. */
  form?: string;
  /** Whether every card in the group is disabled. */
  disabled?: boolean;
  /** Whether the cards show their state but cannot be changed. @default false */
  readOnly?: boolean;
  /** Radio: one card must be chosen. Checkbox: at least one card must be ticked. @default false */
  required?: boolean;
  /** Cards per row from `sm` up (1 to 4); one column on phones. @default 1 */
  columns?: 1 | 2 | 3 | 4;
  /** Written as `aria-orientation` and `data-orientation` (the arrow keys move both ways regardless). */
  orientation?: "horizontal" | "vertical";
}
/** A radio-card group: one value. */
export interface ChoiceCardRadioGroupProps extends ChoiceCardGroupBaseProps {
  /** Makes the group a radio group: one card chosen at a time. */
  type: "radio";
  /** Controlled: the chosen card's value. */
  value?: string;
  /** Uncontrolled: the card chosen at first. */
  defaultValue?: string;
  /** Called with the chosen card's value when the choice changes. */
  onValueChange?: (value: string) => void;
}
/** A checkbox-card group: a list of values. */
export interface ChoiceCardCheckboxGroupProps extends ChoiceCardGroupBaseProps {
  /** Makes the group a checkbox group: any number of cards ticked. */
  type: "checkbox";
  /** Controlled: the ticked cards' values. */
  value?: string[];
  /** Uncontrolled: the cards ticked at first. */
  defaultValue?: string[];
  /** Called with the ticked cards' values when a card is ticked or cleared. */
  onValueChange?: (value: string[]) => void;
}
export type ChoiceCardGroupProps = ChoiceCardRadioGroupProps | ChoiceCardCheckboxGroupProps;
export interface ChoiceCardSectionProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** The section's heading ("Advertising", "Analytics"); it names the section's group. Without one the section is only a grid (cards that belong to no group). */
  heading?: React.ReactNode;
  /**
   * Cards per row from `sm` up, like the group's `columns`.
   * @default 1
   */
  columns?: NonNullable<ChoiceCardGroupBaseProps["columns"]>;
  /** The section's `ChoiceCard`s. */
  children: React.ReactNode;
  /** Classes per part: the heading and the grid of cards (`className` goes to the section). */
  classNames?: {
    heading?: string;
    grid?: string;
  };
}
/**
 * A heading over some of a group's cards, inside a `ChoiceCardGroup`: a `role="group"` named by the heading, with its
 * own grid. The cards stay in the enclosing group (one radio group for the keys and for screen readers).
 */
declare function ChoiceCardSection({ heading, columns, children, className, classNames, ...props }: ChoiceCardSectionProps): import("react/jsx-runtime").JSX.Element;
/** The group of cards (see the module comment). */
declare function ChoiceCardGroup(props: ChoiceCardGroupProps): import("react/jsx-runtime").JSX.Element;
export interface ChoiceCardProps extends Omit<React.ComponentProps<"div">, "id"> {
  /** The value this card stands for. */
  value: string;
  /** Whether this card is disabled. */
  disabled?: boolean;
  /** The id of the card's hidden input (what a `<label for>` would target). */
  id?: string;
}
/** One card: the radio or the checkbox of its group. */
declare function ChoiceCard({ value, disabled, className, children, id, ...props }: ChoiceCardProps): import("react/jsx-runtime").JSX.Element;
/** The card's icon, at the start. */
declare function ChoiceCardIcon({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The card's title: its accessible name. */
declare function ChoiceCardTitle({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** A short fact beside the title (a price, a limit), announced with the card. */
declare function ChoiceCardMeta({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** More about the choice under the title, announced with the card. */
declare function ChoiceCardDescription({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The radio dot or the checkbox tick at the end of the card, drawn with the controls' own classes. Optional. */
declare function ChoiceCardIndicator({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ChoiceCard, ChoiceCardDescription, ChoiceCardGroup, ChoiceCardIcon, ChoiceCardIndicator, ChoiceCardMeta, ChoiceCardSection, ChoiceCardTitle };
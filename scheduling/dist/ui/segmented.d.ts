//#region src/ui/segmented.d.ts
export interface SegmentedProps<T extends string> {
  /** The pressed option. */
  readonly value: T;
  /** The options, in order. */
  readonly options: readonly T[];
  /** Called when another option is pressed, with its value. */
  readonly onChange: (value: T) => void;
  /** The text of each option. */
  readonly labels: Readonly<Record<T, string>>;
  /** A hint per option (a shortcut), shown on hover and focus the app's way (`UIDefaultsProvider iconButton.name`). */
  readonly titles?: Partial<Record<T, string>>;
  /** Accessible name of the group ("View", "Zoom"). */
  readonly label: string;
  /** Classes for the group's root element. */
  readonly className?: string;
  /** Classes for every option, and added classes for the pressed one. */
  readonly classNames?: {
    readonly item?: string;
    readonly active?: string;
  };
}
/** A one-of-many segmented control on `@kitora/ui`'s SegmentedControl; the calendar's view switcher and the Gantt's zoom use it. */
export declare function Segmented<T extends string>({ value, options, onChange, labels, titles, label, className, classNames }: SegmentedProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion
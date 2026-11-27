import { Oklch } from "../core/color.js";
import { ContrastAlgorithm, ContrastLevel, ContrastResult, ContrastUse } from "../core/contrast.js";
import { ReactNode } from "react";
//#region src/ui/contrast.d.ts
/** `AAA` / `AA` / `Fail` with an icon, so pass and fail never rely on colour. */
export declare function ContrastBadge({ level, label, className }: {
  /** The grade to show: `AAA`, `AA` or `fail`. */
  readonly level: ContrastLevel;
  /** Text shown before the grade (a use, a count of pairs). */
  readonly label?: string;
  /** Classes for the badge. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** What every checker part reads: the pair, the use, the score and the algorithm. */
export interface ContrastCheckerState {
  /** The text colour. */
  readonly fg: Oklch;
  /** The background colour. */
  readonly bg: Oklch;
  /** Sets the text colour. */
  readonly setFg: (c: Oklch) => void;
  /** Sets the background colour. */
  readonly setBg: (c: Oklch) => void;
  /**
   * Sets both colours in one update with one `onChange` carrying the new pair. Use it whenever both
   * change together (Swap does): calling `setFg` then `setBg` would hand the second `onChange` the
   * render's old `fg`, so a controlled host would end with both colours equal.
   */
  readonly setPair: (fg: Oklch, bg: Oklch) => void;
  /** The use the pair is graded and fixed for. */
  readonly use: ContrastUse;
  /** Sets the use. */
  readonly setUse: (u: ContrastUse) => void;
  /** The pair's score under `algorithm` (the ratio, for WCAG 2). */
  readonly score: number;
  /** How the pair is scored and graded. */
  readonly algorithm: ContrastAlgorithm;
}
/** The nearest `ContrastChecker.Root`'s state, for a part of your own. */
export declare function useContrastChecker(): ContrastCheckerState;
export interface ContrastCheckerRootProps {
  /** Starting text colour when uncontrolled. @default `DEFAULT_FG` */
  readonly defaultForeground?: Oklch;
  /** Starting background colour when uncontrolled. @default `DEFAULT_BG` */
  readonly defaultBackground?: Oklch;
  /** Controlled text colour; pair it with `onChange`. */
  readonly foreground?: Oklch;
  /** Controlled background colour; pair it with `onChange`. */
  readonly background?: Oklch;
  /** Called when either colour changes, with the whole new pair. */
  readonly onChange?: (pair: {
    readonly fg: Oklch;
    readonly bg: Oklch;
  }) => void;
  /** Which use the pair is graded and fixed for; controlled when given. */
  readonly use?: ContrastUse;
  /** Starting use when uncontrolled. @default "text" */
  readonly defaultUse?: ContrastUse;
  /** Called when the user picks another use, with it. */
  readonly onUseChange?: (use: ContrastUse) => void;
  /** How a pair is scored and graded: WCAG 2 ({@link wcag2}) unless given. @default `wcag2` */
  readonly algorithm?: ContrastAlgorithm;
  /** Classes for the root element. */
  readonly className?: string;
  /** The checker parts, in any layout. */
  readonly children: ReactNode;
}
/**
 * Owns the pair and the use (each controlled or not) and grades it. The root element carries
 * `data-level` (the grade for the chosen use) and `data-use`, so a host can style pass and fail.
 */
declare function Root({ defaultForeground, defaultBackground, foreground, background, onChange, use: useProp, defaultUse, onUseChange, algorithm, className, children }: ContrastCheckerRootProps): import("react/jsx-runtime").JSX.Element;
/** The text colour's field. */
declare function ForegroundField({ className, id }: {
  /** Classes for the field. */
  readonly className?: string;
  /** An id for the field's text input, so a label can point at it. */
  readonly id?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The background colour's field. */
declare function BackgroundField({ className, id }: {
  /** Classes for the field. */
  readonly className?: string;
  /** An id for the field's text input, so a label can point at it. */
  readonly id?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A button that swaps the text and background colours. */
declare function Swap({ className }: {
  /** Classes for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Live sample text in the pair, normal and large. */
declare function Sample({ className, children }: {
  /** Classes for the sample box. */
  readonly className?: string;
  /** The sample sentence; a pangram when omitted. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The ratio, big, as a live region so a screen reader hears the change. */
declare function Ratio({ className }: {
  /** Classes for the ratio. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The grade per use (normal text, large text, UI). */
declare function Levels({ className }: {
  /** Classes for the list. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Picks which use the Fix button targets. */
declare function UsePicker({ className }: {
  /** Classes for the segmented control. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Moves the text colour's lightness the least distance that passes AA for the chosen use. */
declare function Fix({ className, target: targetLevel }: {
  /** Classes for the button. */
  readonly className?: string;
  /** The grade to fix the pair to. @default "AA" */
  readonly target?: "AA" | "AAA";
}): import("react/jsx-runtime").JSX.Element;
/** Class names for each part the {@link ContrastChecker} Panel places. */
export interface ContrastCheckerPanelClassNames {
  readonly controls?: string;
  readonly field?: string;
  readonly swap?: string;
  readonly ratio?: string;
  readonly levels?: string;
  readonly sample?: string;
  readonly usePicker?: string;
  readonly fix?: string;
}
export interface ContrastCheckerPanelProps extends Omit<ContrastCheckerRootProps, "children"> {
  /** Classes for each part the Panel places. */
  readonly classNames?: ContrastCheckerPanelClassNames;
  /** Replaces the sample sentence. */
  readonly sampleText?: ReactNode;
}
/** The checker preset, built only from the parts above. */
declare function Panel({ className, classNames, sampleText, ...root }: ContrastCheckerPanelProps): import("react/jsx-runtime").JSX.Element;
/** The contrast checker: `ContrastChecker.Root` + parts, or `ContrastChecker.Panel` for the ready-made layout. */
export declare const ContrastChecker: {
  Root: typeof Root;
  ForegroundField: typeof ForegroundField;
  BackgroundField: typeof BackgroundField;
  Swap: typeof Swap;
  Sample: typeof Sample;
  Ratio: typeof Ratio;
  Levels: typeof Levels;
  UsePicker: typeof UsePicker;
  Fix: typeof Fix;
  Panel: typeof Panel;
};
/** An audit as a table: pair, sample, ratio, grade. */
export declare function ContrastReport({ results, tokens, className, caption }: {
  /** The audited pairs, one row each (from `auditContrast`). */
  readonly results: readonly ContrastResult[];
  /** The audited colours by token name, to paint the samples; omit to paint with the live variables in scope. */
  readonly tokens?: ReadonlyMap<string, Oklch>;
  /** Classes for the table. */
  readonly className?: string;
  /** The table's caption, read by screen readers only. */
  readonly caption?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
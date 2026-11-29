import { WizardSummaryProps } from "../react/wizard.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/fields/wizard-chrome.d.ts
/**
 * Numbered progress list; completed steps (passed in this session, or recorded by the server
 * through `<Wizard completed>`, G7) show a check mark, reachable steps are buttons (forward too,
 * once every earlier step is complete), the current one is marked `aria-current="step"`. Below
 * `sm` only the current step keeps its label (the others stay as numbered dots) so a 4-step list
 * fits a 390px phone without sideways scroll.
 */
export declare function WizardProgress({ className }: {
  /** Classes merged onto the list. */
  className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface WizardNavProps {
  /** Classes merged onto the button row. */
  className?: string;
  /**
   * Whether Next (and the last step's submit) stay disabled until the step is complete, silently (`useWizard().stepComplete`).
   * @default false
   */
  disableUntilComplete?: boolean;
  /** Gap K — show Skip, which moves on without validating the step (`useWizard().skip()`); `true` for the default label, or the label itself. */
  skip?: boolean | ReactNode;
  /**
   * What the first step shows in Back's place, where there is nothing to go back to:
   * - `"back"`: Back, disabled (the default, as before);
   * - `"hidden"`: nothing, so the row starts with Next;
   * - `{ cancel: { onClick, label? } }`: an outline Cancel button that leaves the flow (navigate back to a list, close the
   *   sheet or dialog the wizard sits in), labelled with the catalog's `wizard.cancel` unless `label` is given. It is
   *   disabled only while a step commit runs.
   * @default "back"
   */
  first?: WizardNavFirst;
}
/** What {@link WizardNav} shows on the first step in Back's place. */
export type WizardNavFirst = "back" | "hidden" | {
  cancel: WizardNavCancel;
};
/** The first step's Cancel button: what it does and, optionally, its label. */
export interface WizardNavCancel {
  /** Leave the flow: navigate away, or close the sheet or dialog the wizard sits in. */
  onClick: () => void;
  /** The button's label; the catalog's `wizard.cancel` ("Cancel") when omitted. */
  label?: ReactNode;
}
/**
 * Back / Next, and `Form.Submit` on the last step (legacy wizards: a completing button). All three share the default button height.
 * While a step commit runs (`onStepComplete`) Next shows a spinner (busy, focus kept) and the other buttons are disabled; a failed
 * commit shows its message under the buttons (`useWizard().stepError`), so a per-step save needs no route glue. On the first step
 * `first` picks what stands in Back's place: the disabled Back (default), nothing, or a Cancel that leaves the flow.
 */
export declare function WizardNav({ className, disableUntilComplete, skip, first }: WizardNavProps): import("react/jsx-runtime").JSX.Element;
/**
 * The review summary styled as one bordered block per step: a header line with the step name and
 * its Edit link, then a two-column label/value list. Styles target the headless markup
 * (`section > h3 > button`, `dl > div > dt + dd`), so the summary's behaviour stays react/'s.
 */
export declare const WIZARD_SUMMARY_CLASS: string;
/**
 * Styled `<Wizard.Summary>`; `className` merges after {@link WIZARD_SUMMARY_CLASS}. A caller
 * `format` never sees a filled password / `sensitive` row: those always render {@link SUMMARY_MASK},
 * so a value formatter (dates, currency) cannot leak a secret onto the review step by accident.
 */
export declare function WizardSummary({ className, format, ...rest }: WizardSummaryProps): import("react/jsx-runtime").JSX.Element;
//#endregion
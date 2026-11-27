import { IconButtonProps } from "./icon-button.js";
//#region src/close-button.d.ts
export interface CloseButtonProps extends Omit<IconButtonProps, 'label'> {
  /** Accessible name. @default "Close" */
  readonly label?: string;
}
/** The × button every dismissable surface draws: a ghost `IconButton` with an × icon, named "Close" unless `label` says otherwise. */
export declare function CloseButton({ label, variant, size, tooltip, className, children, ...rest }: CloseButtonProps): import("react/jsx-runtime").JSX.Element;
//#endregion
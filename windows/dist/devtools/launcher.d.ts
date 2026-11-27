//#region src/devtools/launcher.d.ts
/** Props of the launcher. */
export interface WindowsDevtoolsProps {
  /**
   * Whether the panel starts open (the gallery route does). Closed by default, so nothing loads until asked.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Class name for the launcher's wrapper element. */
  readonly className?: string;
}
/** Renders inside a `WindowsProvider`; shows that provider's desktop. */
export declare function WindowsDevtools({ defaultOpen, className }: WindowsDevtoolsProps): import("react/jsx-runtime").JSX.Element;
//#endregion
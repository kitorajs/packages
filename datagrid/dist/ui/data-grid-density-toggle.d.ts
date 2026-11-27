//#region src/ui/data-grid-density-toggle.d.ts
export interface DataGridDensityToggleProps {
  /**
   * Show the "Auto" segment (viewport-driven density).
   * @default true
   */
  showAuto?: boolean;
}
/** Three-state density toggle — compact / comfortable / auto. */
export declare function DataGridDensityToggle({ showAuto }?: DataGridDensityToggleProps): import("react/jsx-runtime").JSX.Element;
//#endregion
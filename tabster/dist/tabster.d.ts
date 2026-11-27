import { TabsterProps } from "./types.js";
//#region src/tabster.d.ts
/** A VS Code-style tabbed dock on `@kitora/dock`: a panel registry, saved layouts through an adapter, edit mode and group-label chips. */
export declare function Tabster({ panels, initialPanels, initialLayout, adapter, version, migrators, autoPersist, panelFallback, panelErrorFallback, persistDebounceMs, onReady, onLayoutChange, onActiveChange, onPanelClose, onRestore, theme, keyboard, className, footer, groupHeaderPrefix, groupHeaderSuffix, defaultRenderer }: TabsterProps): import("react/jsx-runtime").JSX.Element;
//#endregion
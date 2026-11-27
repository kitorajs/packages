//#region src/react/messages.d.ts
/** The catalog's shape. */
export interface WindowMessages {
  readonly minimize: (title: string) => string;
  readonly maximize: (title: string) => string;
  readonly restore: (title: string) => string;
  readonly close: (title: string) => string;
  readonly fullscreen: (title: string) => string;
  readonly systemMenu: (title: string) => string;
  /** The system menu's keyboard Move and Size entries (W88, W89). */
  readonly move: string;
  readonly size: string;
  readonly alwaysOnTop: string;
  readonly snapLayouts: (title: string) => string;
  readonly snapZone: (zone: string) => string;
  readonly taskbar: string;
  readonly dock: string;
  readonly windowList: string;
  readonly cascade: string;
  readonly tileGrid: string;
  readonly tileColumns: string;
  readonly showDesktop: string;
  readonly minimized: string;
}
/** The English defaults. */
export declare const DEFAULT_WINDOW_MESSAGES: WindowMessages;
//#endregion
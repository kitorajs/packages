//#region src/keyboard/messages.d.ts
/** The catalog's shape. */
export interface WindowsKeyboardMessages {
  readonly category: string;
  readonly commandMove: string;
  readonly commandResize: string;
  readonly commandSnap: (zone: string) => string;
  readonly commandMaximize: string;
  readonly commandMinimize: string;
  readonly commandRestore: string;
  readonly commandRestoreOrMinimize: string;
  readonly commandToggleMaximize: string;
  readonly commandClose: string;
  readonly commandCycle: string;
  readonly commandCyclePrevious: string;
  readonly commandFocusTaskbar: string;
  readonly commandSystemMenu: string;
  readonly commandShowDesktop: string;
  readonly commandCascade: string;
  readonly commandTile: string;
  readonly snapped: (title: string, zone: string) => string;
  readonly maximized: (title: string) => string;
  readonly minimized: (title: string) => string;
  readonly restored: (title: string) => string;
  readonly closed: (title: string) => string;
  readonly moveMode: (title: string) => string;
  readonly sizeMode: (title: string) => string;
  readonly moved: (title: string) => string;
  readonly resized: (title: string) => string;
  readonly modeCancelled: (title: string) => string;
  readonly cycled: (title: string, position: number, count: number) => string;
}
/** The English defaults. */
export declare const DEFAULT_WINDOWS_KEYBOARD_MESSAGES: WindowsKeyboardMessages;
//#endregion
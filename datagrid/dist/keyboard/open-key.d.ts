import * as React from "react";
//#region src/keyboard/open-key.d.ts
/** `aria-keyshortcuts` of a row that opens: `o`, plus Enter when the row has no drag. */
export declare function openRowKeys(dragProps?: {
  ref?: unknown;
}): string;
/** True when this key press opens the row: a plain `o`, or a plain Enter on a row with no drag. */
export declare function isOpenRowKey(event: Pick<React.KeyboardEvent, 'key' | 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey'>, dragProps?: {
  ref?: unknown;
}): boolean;
//#endregion
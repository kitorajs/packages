import { ConnectReason } from "./connect.js";
//#region src/core/messages.d.ts
/** Every message the canvas announces in its live region; pass a partial override to translate or rephrase them. */
export interface FlowMessages {
  readonly connected: (from: string, to: string) => string;
  /** Why a dropped connection was refused, per rule. */
  readonly refused: Readonly<Record<Exclude<ConnectReason, "ok">, string>>;
  readonly moved: (count: number) => string;
  readonly selected: (id: string) => string;
  readonly deleted: (count: number) => string;
  readonly copied: (count: number) => string;
  readonly cut: (count: number) => string;
  readonly pasted: (count: number) => string;
  readonly duplicated: (count: number) => string;
  readonly undone: string;
  readonly redone: string;
}
/** The default English wording. */
export declare const DEFAULT_FLOW_MESSAGES: FlowMessages;
//#endregion
//#region src/react/eventDetails.d.ts
/** Why a change happened. */
export type ChangeReason = "none" | "trigger-press" | "input-change" | "track-press" | "drag" | "keyboard";
/** What a change handler gets. `event` is the DOM event that caused the change (a synthetic `Event` when there was none). */
export interface ChangeEventDetails<Reason extends string = ChangeReason> {
  reason: Reason;
  event: Event;
  cancel: () => void;
  allowPropagation: () => void;
  readonly isCanceled: boolean;
  readonly isPropagationAllowed: boolean;
  trigger: Element | undefined;
}
/** Why a form-control part (switch, checkbox, radio, toggle) changed: only a direct user action, which Base UI reports as `"none"`. */
export type NoneChangeReason = "none";
/** What those parts' `on…Change` callbacks get. */
export type NoneChangeEventDetails = ChangeEventDetails<NoneChangeReason>;
/** What a commit handler gets: the reason and event, nothing to cancel. */
export interface GenericEventDetails<Reason extends string = ChangeReason> {
  reason: Reason;
  event: Event;
}
/** Build the details for a change; `custom` properties are spread onto it. */
export declare function createChangeEventDetails<Reason extends string, Custom extends object = {}>(reason: Reason, event?: Event, trigger?: Element, custom?: Custom): ChangeEventDetails<Reason> & Custom;
/** Build the details for a commit. */
export declare function createGenericEventDetails<Reason extends string>(reason: Reason, event?: Event): GenericEventDetails<Reason>;
//#endregion
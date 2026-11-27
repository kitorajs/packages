//#region src/core/popup-handle.d.ts
/** A payload boxed so "the active trigger has `undefined` as its payload" is distinguishable from "no payload yet". */
export interface PopupPayloadBox<Payload> {
  readonly value: Payload;
}
/** One registered trigger. */
export interface PopupTriggerRecord<Payload, Trigger> {
  readonly id: string;
  /** What the renderer registered: a DOM element in the React binding. The store only compares it by identity. */
  readonly element: Trigger;
  readonly payload: Payload | undefined;
}
/** What a Root attaches: the value detached triggers read, and how a request to open or close is applied. */
export interface PopupBinding<Trigger, Host> {
  /** What a detached trigger needs from the Root (the React binding publishes the Root's context values here). */
  readonly host: Host;
  /**
   * Ask the Root to open or close; it applies its own rules and then calls `publishOpen`. `trigger` is the element that asked, if any.
   * Returns `false` when the Root refused (an `onOpenChange` that called `cancel()`), so the store can undo what it set up for the request.
   */
  readonly request: (open: boolean, trigger: Trigger | null) => boolean | void;
}
/** What a popup handle store holds at one moment: a new object on every change, so it is a stable snapshot for subscribers. */
export interface PopupHandleSnapshot<Payload, Trigger, Host> {
  /** The open state the Root last published (or, with no binding, the last requested one). */
  readonly open: boolean;
  /** Registered triggers in registration order. */
  readonly triggers: ReadonlyMap<string, PopupTriggerRecord<Payload, Trigger>>;
  /** The trigger the popup is attached to; null when none. */
  readonly activeTriggerId: string | null;
  /** The payload the popup renders with, boxed; null when there is none. It survives a close. */
  readonly payload: PopupPayloadBox<Payload | undefined> | null;
  /** The element `openWithPayload` was given as the opener (focus returns to it), when it was not a registered trigger. */
  readonly opener: Trigger | null;
  /** True while the payload is one `openWithPayload` gave rather than a trigger's: no trigger is attached then, whatever is registered. */
  readonly detachedPayload: boolean;
  readonly binding: PopupBinding<Trigger, Host> | null;
}
/** The store behind a popup handle: the triggers several parts register, the one the popup is attached to, its payload and its open state. */
export interface PopupHandleStore<Payload = unknown, Trigger = unknown, Host = unknown> {
  getState(): PopupHandleSnapshot<Payload, Trigger, Host>;
  subscribe(listener: () => void): () => void;
  /** Registers (or replaces) a trigger; the returned function removes it if it is still the one registered. */
  registerTrigger(id: string, element: Trigger, payload: Payload | undefined): () => void;
  /**
   * A trigger's payload changed. The payload is only read when the trigger becomes the active one, so a change on an inactive trigger
   * notifies nobody; on the active one it notifies only when the payload is not shallowly equal to the old one (an inline `{ ... }` literal
   * is a new object on every render and must not read as a change). Keeps the trigger's place in the registration order.
   */
  setTriggerPayload(id: string, payload: Payload | undefined): void;
  /** The id of the registered trigger whose element is `element`, or null. */
  triggerIdOf(element: Trigger | null | undefined): string | null;
  /** Attach the popup to a trigger (or to none). Drops a payload given to `openWithPayload`. */
  setActiveTrigger(id: string | null): void;
  /** Publish the Root's open state without asking it anything. */
  publishOpen(open: boolean): void;
  /** Attach or detach the Root. Detaching only removes `binding` if it is still the attached one. */
  setBinding(binding: PopupBinding<Trigger, Host> | null, previous?: PopupBinding<Trigger, Host>): void;
  /** Opens or closes through the Root (or directly when none is attached). */
  request(open: boolean, trigger?: Trigger | null): void;
  /** Opens from the trigger registered under `triggerId`; throws when there is none (Base UI's `handle.open(id)`). */
  openFromTrigger(triggerId: string): void;
  /** Opens with a payload and no trigger association (Base UI's `DialogHandle.openWithPayload`), and an optional opener element. */
  openWithPayload(payload: Payload, opener?: Trigger | null): void;
}
/** Creates an empty popup handle store: closed, no triggers, no binding. */
export declare function createPopupHandleStore<Payload = unknown, Trigger = unknown, Host = unknown>(): PopupHandleStore<Payload, Trigger, Host>;
//#endregion
//#region src/core/presence.d.ts
/** The states of an enter and exit animation, in the order of the cycle above. */
export declare const PRESENCE_STATES: readonly ["closed", "starting", "open", "ending"];
/** One of `PRESENCE_STATES`. */
export type PresenceState = (typeof PRESENCE_STATES)[number];
/** The events that move a part through `PRESENCE_STATES`. */
export declare const PRESENCE_EVENTS: readonly ["show", "entered", "hide", "exited"];
/** One of `PRESENCE_EVENTS`. */
export type PresenceEvent = (typeof PRESENCE_EVENTS)[number];
/** The state a part is born in: already open when it mounts open (no enter animation on first render, like Base UI), else closed. */
export declare function initialPresence(open: boolean): PresenceState;
/** One transition. An event that means nothing in `state` leaves it unchanged. */
export declare function presenceReduce(state: PresenceState, event: PresenceEvent): PresenceState;
/** The element stays in the tree in every state but `closed`. */
export declare function isMounted(state: PresenceState): boolean;
/** The state a part should move toward for `open`, as the event that gets it there, or null when it is already there. */
export declare function presenceEventFor(state: PresenceState, open: boolean): PresenceEvent | null;
/** The transition-status data attributes for `state`: `""` when set, absent otherwise. */
export declare function presenceAttributes(state: PresenceState): {
  readonly "data-starting-style"?: "";
  readonly "data-ending-style"?: "";
};
//#endregion
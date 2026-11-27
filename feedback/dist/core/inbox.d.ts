//#region src/core/inbox.d.ts
/** One notification. `group` is the host's category ("mentions", "deploys"), shown as a filter tab. */
export interface InboxNotification {
  readonly id: string;
  readonly title: string;
  readonly body?: string;
  readonly group: string;
  /** Epoch ms. */
  readonly createdAt: number;
  readonly read: boolean;
  /** Who or what raised it; the centre draws initials in an avatar. */
  readonly actor?: string;
  readonly href?: string;
  /** Tone of the leading dot or icon. */
  readonly tone?: "default" | "success" | "warning" | "error";
}
/** A notification store from {@link createInboxStore}: the list, newest first, and the changes a centre makes to it. */
export interface InboxStore {
  readonly getSnapshot: () => readonly InboxNotification[];
  readonly subscribe: (listener: () => void) => () => void;
  /** Adds to the top; an existing id is replaced in place (a re-sent notification). */
  readonly add: (n: InboxNotification) => void;
  readonly markRead: (id: string, read?: boolean) => void;
  /** Marks every notification read, or only those in `group`. */
  readonly markAllRead: (group?: string) => void;
  readonly remove: (id: string) => void;
  readonly clear: () => void;
}
/**
 * The persistence seam: where an inbox keeps its notifications between page
 * loads. `load` runs once when the store is created (undefined = nothing
 * saved yet, use the seed); `save` runs after every change. The default is
 * {@link memoryInboxStorage} (nothing survives a reload); the dom layer ships
 * `localInboxStorage`, and a host plugs in IndexedDB or a server the same way.
 */
export interface InboxStorage {
  readonly load: () => readonly InboxNotification[] | undefined;
  readonly save: (items: readonly InboxNotification[]) => void;
}
/** The default storage: keeps nothing, so the seed is the inbox on every load. */
export declare function memoryInboxStorage(): InboxStorage;
/**
 * The smallest key-value shape `localStorage`, `sessionStorage` and most
 * mobile storage shims share, so {@link keyValueInboxStorage} stays DOM-free.
 */
export interface KeyValueStorage {
  readonly getItem: (key: string) => string | null;
  readonly setItem: (key: string, value: string) => void;
}
/**
 * An {@link InboxStorage} over any {@link KeyValueStorage}, as JSON under one
 * key. Unreadable or foreign data reads as "nothing saved" (the seed wins)
 * rather than throwing, and a failing write (quota, private mode) is dropped:
 * an inbox that cannot persist still works for the session.
 */
export declare function keyValueInboxStorage(storage: KeyValueStorage, key: string): InboxStorage;
/**
 * The transport seam: where new notifications come from (a WebSocket, SSE, a
 * poll, a push channel). `connect` receives a `push` callback and returns a
 * disconnect function. {@link connectInbox} wires one to a store.
 */
export interface InboxSource {
  readonly connect: (push: (n: InboxNotification) => void) => () => void;
}
/** Feeds every notification a source pushes into the store; returns the disconnect. */
export declare function connectInbox(store: InboxStore, source: InboxSource): () => void;
/** How {@link createInboxStore} persists its notifications. */
export interface InboxStoreOptions {
  /** Persistence adapter; default {@link memoryInboxStorage}. */
  readonly storage?: InboxStorage;
}
/**
 * A notification store. `initial` seeds it when the storage has nothing saved;
 * once the storage has a saved list, that list wins (a read stays read after a reload).
 */
export declare function createInboxStore(initial?: readonly InboxNotification[], options?: InboxStoreOptions): InboxStore;
/** How many notifications are unread, in all groups or only in `group`. */
export declare function unreadCount(items: readonly InboxNotification[], group?: string): number;
/** The bell badge text: nothing at 0, the number up to `max`, then `max+`. */
export declare function badgeLabel(count: number, max?: number): string;
/** The day buckets {@link groupByDay} sorts notifications into, newest first. */
export declare const DAY_GROUPS: readonly ["Today", "Yesterday", "This week", "Earlier"];
/** One of {@link DAY_GROUPS}. */
export type DayGroup = (typeof DAY_GROUPS)[number];
/** Buckets newest-first notifications into Today / Yesterday / This week / Earlier, dropping empty buckets; days in `timeZone` (the system's when omitted). */
export declare function groupByDay(items: readonly InboxNotification[], now: number, timeZone?: string): readonly {
  readonly label: DayGroup;
  readonly items: readonly InboxNotification[];
}[];
/** "now", "5m", "3h", "2d", then a short date (in `locale` and `timeZone`, the runtime's when omitted): the compact relative time the centre shows. */
export declare function relativeTime(ms: number, now: number, locale?: string, timeZone?: string): string;
/** The formatter seam for a row's time label; {@link relativeTime} is the default. */
export type InboxTimeFormatter = (ms: number, now: number) => string;
//#endregion
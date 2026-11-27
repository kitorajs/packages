import { SyncChannel } from "../core/tab-sync.js";
import "../core/index.js";
import { TextOption } from "./y-values.js";
import { CollabStore, TextDelta, YjsBinding } from "./binding.js";
import { YProvider } from "./provider.js";
import { CollabUser, Peer as Peer$1 } from "./presence.js";
import * as Y from "yjs";
import { Awareness } from "y-protocols/awareness";
import { Peer } from "@kitora/collab/core";
//#region src/collab/react.d.ts
/** Attribute that marks one collaborative form's DOM subtree (focus rings and the caret keeper look inside it). */
export declare const COLLAB_SCOPE_ATTR = "data-collab-scope";
/**
 * Where an index lands after a Yjs text delta. Inserts BEFORE it push it right,
 * deletes before it pull it left. An insert exactly AT the index does not move
 * it: two people typing at the same spot each keep their own run contiguous
 * (yours stays left of theirs) instead of interleaving letter by letter.
 */
export declare function transformIndex(index: number, delta: TextDelta): number;
/**
 * Keep the caret of the focused input in `scope` where the person put it when
 * a remote text change lands in that field: the store re-renders the input
 * with the merged value (which would move the caret to the end), then the
 * selection is restored, shifted by the remote delta, on the next frame.
 */
export declare function caretKeeper(scope: string): (path: string, delta: TextDelta) => void;
/** Subscribe to the room's presence. Empty without an awareness (not connected yet). */
export declare function usePeers(awareness: Awareness | null): Peer$1[];
/** Options for `useYjsForm`: the room, who this client is, the text policy and an optional transport factory. */
export interface UseYjsFormOptions {
  /** One room per document: every form in the same room edits the same values. */
  room: string;
  /** Who this client is (name + hex colour), shown to the others. */
  user: CollabUser;
  /** Which string fields merge as text (Y.Text). Read when the session starts. */
  text?: TextOption;
  /** Transport factory (default: a BroadcastChannel for `room`). Read when the session starts. */
  transport?: () => SyncChannel | null;
}
/** A live session; null until the effect has connected. */
export interface YjsFormSession {
  doc: Y.Doc;
  provider: YProvider;
  binding: YjsBinding;
}
/** What `useYjsForm` returns: the session once synced, the other people present, and the scope props for presence UI. */
export interface UseYjsForm {
  session: YjsFormSession | null;
  peers: Peer$1[];
  /** Spread on the element that wraps the form: scopes the focus rings and the caret keeper. */
  scopeProps: {
    [COLLAB_SCOPE_ATTR]: string;
  };
  /** The scope id (for `<PresenceRings scope>`). */
  scope: string;
}
/**
 * Join `opts.room` with `form`: a Y.Doc, the BroadcastChannel provider (or
 * `opts.transport`), the store binding and presence, all torn down on unmount.
 */
export declare function useYjsForm(form: CollabStore, opts: UseYjsFormOptions): UseYjsForm;
/** What a form adds to a collab peer: the field path it has focused and that field's label. */
export interface FormPeerFocus {
  /** The focused field's path, or null. */
  readonly focus: string | null;
  /** The focused field's label (from `labels`, else the path), or null. */
  readonly focusLabel: string | null;
}
/**
 * The form's peers in `@kitora/collab`'s `Peer` shape, so collab's presence views
 * (`PresenceAvatars`, `PresenceAvatar`, …) draw them: the one avatar stack in the kits.
 * A form peer publishes no activity, so every peer is `active`; the focused field rides
 * in `custom` (`{ focus, focusLabel }`) for a host that shows where each person is.
 */
export declare function toCollabPeers(peers: readonly Peer$1[], labels?: Readonly<Record<string, string>>): Peer<FormPeerFocus>[];
/**
 * A coloured ring on every field another person has focused, inside `scope`.
 * Rendered as a scoped stylesheet keyed by the input's `name`, so no field
 * component needs to know about collaboration. Colours and paths come from
 * peers and are validated (hex only, field-name characters only).
 */
export declare function PresenceRings({ peers, scope }: {
  /** Everyone in the session; the local peer and peers with no focused field are skipped. */
  peers: Peer$1[];
  /** The collab scope id the rings are limited to (the value of the scope attribute on the form's wrapper). */
  scope: string;
}): import("react/jsx-runtime").JSX.Element | null;
//#endregion
import { OverlayId } from "../core/ids.js";
import { OverlayStack } from "../core/stack.js";
import "../core/index.js";
import { OverlayMessages } from "./messages.js";
import "./surface.js";
import { HostRegistry } from "./registry.js";
import { GuardConfirmViewProps } from "./confirm-view.js";
import { ComponentType } from "react";
//#region src/react/context.d.ts
/** A stack plus its root host registry: everything a provider needs that is not React. */
export interface OverlayRuntime {
  readonly stack: OverlayStack;
  /** Where imperatively opened entries render when no `OverlayScope` is nearer (and the guard confirm always). */
  readonly root: HostRegistry;
}
/** The runtime (stack + root host) of the enclosing `OverlayProvider`. */
export declare function useOverlayRuntime(): OverlayRuntime;
/** Where an overlay opened from here renders: the nearest `OverlayScope`'s host, else the provider's root host. */
export declare function useOverlayHost(): HostRegistry;
/** The id of the overlay this component renders inside (the default parent of what it opens), or null on the page. */
export declare function useEnclosingOverlayId(): OverlayId | null;
/** The provider's confirm view (the styled one under `OverlayUiProvider`), so `confirm()` and the guard confirm look the same. */
export declare function useGuardConfirmView(): ComponentType<GuardConfirmViewProps>;
/**
 * The enclosing provider's runtime, or null when no `OverlayProvider` is above.
 * Never throws, unlike every other hook here: a kit (form, datagrid) asks it
 * to decide whether to mount its own provider (standalone, tests, third-party
 * hosts) or to join the app's shared stack. See `EnsureOverlayUi`.
 */
export declare function useOptionalOverlayRuntime(): OverlayRuntime | null;
/** The provider's resolved `overlay.*` catalog: what layers above read their default copy from. */
export declare function useOverlayMessages(): OverlayMessages;
//#endregion
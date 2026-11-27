//#region src/html5/styles.d.ts
/** On the target under a native drag: `accept` (the engine is over it) or `reject` (it refused the drag). */
export declare const NATIVE_TARGET_ATTR = "data-dnd-native";
/** On the root element while a bridge drag is live: `inbound` or `outbound`. Style "files are being dragged over the page" from it. */
export declare const NATIVE_ACTIVE_ATTR = "data-dnd-native-active";
/** On an element registered with `nativeDraggable`; its value is the draggable id. */
export declare const NATIVE_SOURCE_ATTR = "data-dnd-native-source";
/** Adds the bridge's default rule to `doc` once; a no-op on a server. */
export declare function ensureNativeStyle(doc?: Document | null): void;
//#endregion
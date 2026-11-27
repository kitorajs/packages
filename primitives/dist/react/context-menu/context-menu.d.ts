import { PartProps } from "../componentProps.js";
import { MenuChangeEventDetails, MenuRootProps } from "../menu/menu.js";
import * as React from "react";
//#region src/react/context-menu/context-menu.d.ts
export type ContextMenuRootProps = Omit<MenuRootProps, "handle" | "triggerId" | "defaultTriggerId" | "actionsRef">;
/** Groups all parts of the context menu. Renders no element of its own. */
export declare function ContextMenuRoot(props: ContextMenuRootProps): React.ReactElement;
export declare namespace ContextMenuRoot {
  var displayName: string;
}
export declare namespace ContextMenuRoot {
  type Props = ContextMenuRootProps;
  type ChangeEventDetails = MenuChangeEventDetails;
}
export interface ContextMenuTriggerState {
  /** Whether the menu is open. */
  open: boolean;
}
/** The trigger area's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ContextMenuTriggerProps extends PartProps<"div", ContextMenuTriggerState> {}
/** The area that opens the menu on a right-click or a long press. Renders a `<div>`. */
export declare function ContextMenuTrigger(componentProps: ContextMenuTriggerProps): React.ReactElement;
export declare namespace ContextMenuTrigger {
  var displayName: string;
}
export declare namespace ContextMenuTrigger {
  type Props = ContextMenuTriggerProps;
  type State = ContextMenuTriggerState;
}
//#endregion
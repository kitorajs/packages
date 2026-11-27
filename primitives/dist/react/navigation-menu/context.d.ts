import { NavigationMenuChangeReason } from "../../core/open-change.js";
import "../dismiss-layer.js";
import { ChangeEventDetails } from "../eventDetails.js";
import "../popup/root.js";
import "../rovingGroup.js";
import "../popup/hover.js";
import "react";
//#region src/react/navigation-menu/context.d.ts
/** What `onValueChange` hears: why the open item changed, the event, and `cancel()`. */
export type NavigationMenuChangeEventDetails = ChangeEventDetails<NavigationMenuChangeReason>;
//#endregion
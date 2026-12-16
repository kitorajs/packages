"use client";
import * as React from "react";
//#region src/icon-name-context.ts
/**
* True inside a tooltip that already shows something for the control (ui's `Tooltip` sets it around its trigger): an
* `IconName` or `IconButton` there adds no tooltip and no `title` of its own unless it is told to, so a control never
* shows two. A kit that draws its own tooltip around an icon button with other parts can set it too.
*/
const IconNameShownContext = /* @__PURE__ */ React.createContext(false);
//#endregion
export { IconNameShownContext };

"use client";
import * as React from "react";
//#region src/react/menu/filter-context.ts
/** Set by `Menu.FilterProvider`; read by the `Menu.Root` or `SubmenuRoot` right inside it (which hides it from menus below). */
const MenuFilterProviderContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") MenuFilterProviderContext.displayName = "MenuFilterProviderContext";
const MenuFilterSlotsContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") MenuFilterSlotsContext.displayName = "MenuFilterSlotsContext";
//#endregion
export { MenuFilterProviderContext, MenuFilterSlotsContext };

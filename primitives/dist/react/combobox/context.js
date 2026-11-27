"use client";
import * as React from "react";
//#region src/react/combobox/context.ts
const ComboboxContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxContext.displayName = "ComboboxContext";
function useComboboxContext(part) {
	const value = React.useContext(ComboboxContext);
	if (!value) throw new Error(`kitora: <${part}> must be used within <Combobox.Root> or <Autocomplete.Root>.`);
	return value;
}
/** The parts below a `Combobox.Positioner`: an `Input` there is inside the popup (a trigger button opens it). */
const ComboboxInPositionerContext = /* @__PURE__ */ React.createContext(false);
if (process.env.NODE_ENV !== "production") ComboboxInPositionerContext.displayName = "ComboboxInPositionerContext";
/** A `Combobox.Row` is above: its items are grid cells. */
const ComboboxRowContext = /* @__PURE__ */ React.createContext(false);
if (process.env.NODE_ENV !== "production") ComboboxRowContext.displayName = "ComboboxRowContext";
/** A `Combobox.Group` with `items` above: the `Combobox.Collection` inside lists those. */
const ComboboxGroupCollectionContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxGroupCollectionContext.displayName = "ComboboxGroupCollectionContext";
const ComboboxGroupContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxGroupContext.displayName = "ComboboxGroupContext";
const ComboboxItemContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxItemContext.displayName = "ComboboxItemContext";
const ComboboxChipsContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxChipsContext.displayName = "ComboboxChipsContext";
const ComboboxChipContext = /* @__PURE__ */ React.createContext(null);
if (process.env.NODE_ENV !== "production") ComboboxChipContext.displayName = "ComboboxChipContext";
//#endregion
export { ComboboxChipContext, ComboboxChipsContext, ComboboxContext, ComboboxGroupCollectionContext, ComboboxGroupContext, ComboboxInPositionerContext, ComboboxItemContext, ComboboxRowContext, useComboboxContext };

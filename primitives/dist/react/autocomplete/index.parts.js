import { __exportAll } from "../../_virtual/_rolldown/runtime.js";
import { ComboboxCollection, ComboboxGroup, ComboboxGroupLabel, ComboboxItem, ComboboxRow, ComboboxSeparator } from "../combobox/list-parts.js";
import { ComboboxArrow, ComboboxBackdrop, ComboboxEmpty, ComboboxList, ComboboxPopup, ComboboxPortal, ComboboxPositioner, ComboboxStatus } from "../combobox/popup.js";
import { ComboboxClear, ComboboxIcon, ComboboxInput, ComboboxInputGroup, ComboboxTrigger } from "../combobox/input.js";
import { useCoreFilter, useFilteredItems } from "../combobox/use-filter.js";
import { AutocompleteRoot, AutocompleteValue } from "./root.js";
//#region src/react/autocomplete/index.parts.ts
var index_parts_exports = /* @__PURE__ */ __exportAll({
	Arrow: () => ComboboxArrow,
	Backdrop: () => ComboboxBackdrop,
	Clear: () => ComboboxClear,
	Collection: () => ComboboxCollection,
	Empty: () => ComboboxEmpty,
	Group: () => ComboboxGroup,
	GroupLabel: () => ComboboxGroupLabel,
	Icon: () => ComboboxIcon,
	Input: () => ComboboxInput,
	InputGroup: () => ComboboxInputGroup,
	Item: () => ComboboxItem,
	List: () => ComboboxList,
	Popup: () => ComboboxPopup,
	Portal: () => ComboboxPortal,
	Positioner: () => ComboboxPositioner,
	Root: () => AutocompleteRoot,
	Row: () => ComboboxRow,
	Separator: () => ComboboxSeparator,
	Status: () => ComboboxStatus,
	Trigger: () => ComboboxTrigger,
	Value: () => AutocompleteValue,
	useFilter: () => useCoreFilter,
	useFilteredItems: () => useFilteredItems
});
//#endregion
export { ComboboxArrow as Arrow, ComboboxBackdrop as Backdrop, ComboboxClear as Clear, ComboboxCollection as Collection, ComboboxEmpty as Empty, ComboboxGroup as Group, ComboboxGroupLabel as GroupLabel, ComboboxIcon as Icon, ComboboxInput as Input, ComboboxInputGroup as InputGroup, ComboboxItem as Item, ComboboxList as List, ComboboxPopup as Popup, ComboboxPortal as Portal, ComboboxPositioner as Positioner, AutocompleteRoot as Root, ComboboxRow as Row, ComboboxSeparator as Separator, ComboboxStatus as Status, ComboboxTrigger as Trigger, AutocompleteValue as Value, index_parts_exports, useCoreFilter as useFilter, useFilteredItems };

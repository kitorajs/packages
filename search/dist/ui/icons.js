import { CheckIcon as CheckIcon$1, ChevronDownIcon as ChevronDownIcon$1, ChevronRightIcon as ChevronRightIcon$1, PlusIcon as PlusIcon$1, SearchIcon as SearchIcon$1, XIcon as XIcon$1 } from "@kitora/collections";
import { jsx } from "react/jsx-runtime";
import { ArrowRight, ChevronLeft, ChevronsLeft, ChevronsRight, Clock, CornerDownLeft, File, Funnel, Trash2, TriangleAlert, Upload } from "lucide-react";
//#region src/ui/icons.tsx
/** A lucide icon at 1em, `aria-hidden`; every prop still passes through. */
function icon(Icon) {
	return function KitIcon(props) {
		return /* @__PURE__ */ jsx(Icon, {
			size: "1em",
			"aria-hidden": "true",
			...props
		});
	};
}
/** A clock (recent searches), at 1em and `aria-hidden`. */
const ClockIcon = icon(Clock);
/** A left chevron (previous page), at 1em and `aria-hidden`. */
const ChevronLeftIcon = icon(ChevronLeft);
/** A double left chevron (first page), at 1em and `aria-hidden`. */
const ChevronsLeftIcon = icon(ChevronsLeft);
/** A double right chevron (last page), at 1em and `aria-hidden`. */
const ChevronsRightIcon = icon(ChevronsRight);
/** A trash can (delete a row), at 1em and `aria-hidden`. */
const TrashIcon = icon(Trash2);
/** An upload arrow (the import drop zone), at 1em and `aria-hidden`. */
const UploadIcon = icon(Upload);
/** A warning triangle (issues and errors), at 1em and `aria-hidden`. */
const AlertIcon = icon(TriangleAlert);
/** A right arrow ("See all results", next step), at 1em and `aria-hidden`. */
const ArrowRightIcon = icon(ArrowRight);
/** A funnel (filters), at 1em and `aria-hidden`. */
const FilterIcon = icon(Funnel);
/** A return key (the active row's ↵ hint), at 1em and `aria-hidden`. */
const ReturnIcon = icon(CornerDownLeft);
/** A file (an uploaded file), at 1em and `aria-hidden`. */
const FileIcon = icon(File);
//#endregion
export { AlertIcon, ArrowRightIcon, CheckIcon$1 as CheckIcon, ChevronDownIcon$1 as ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon$1 as ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon, ClockIcon, FileIcon, FilterIcon, PlusIcon$1 as PlusIcon, ReturnIcon, SearchIcon$1 as SearchIcon, TrashIcon, UploadIcon, XIcon$1 as XIcon };

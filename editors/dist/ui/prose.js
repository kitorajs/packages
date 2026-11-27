import { CODE_TOKEN_CLASS } from "./highlight.js";
import { cn } from "@kitora/ui/utils";
import { proseVariants } from "@kitora/ui/prose";
//#region src/ui/prose.ts
/**
* What ui's `Prose` does not style because only this kit's documents need it: the ProseMirror root's
* focus outline, an empty paragraph's line, Tiptap's task list (`ul[data-type=taskList]`, a checkbox
* column and a content column; the markdown preview writes the same markup), the syntax token colours,
* the selected image and table cells, the column resize handle, the table wrapper and the empty-line
* placeholder.
*/
const EDITOR_ONLY_CLASS = /* @__PURE__ */ cn("outline-none [&_p]:min-h-[1.6em]", "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:ps-0.5", "[&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:items-start [&_ul[data-type=taskList]>li]:gap-2", "[&_ul[data-type=taskList]>li>label]:shrink-0 [&_ul[data-type=taskList]>li>div]:flex-1", "[&_ul[data-type=taskList]>li_input]:-mx-[5px] [&_ul[data-type=taskList]>li_input]:-my-[2px] [&_ul[data-type=taskList]>li_input]:size-6 [&_ul[data-type=taskList]>li_input]:cursor-pointer [&_ul[data-type=taskList]>li_input]:appearance-none [&_ul[data-type=taskList]>li_input]:rounded-[8px] [&_ul[data-type=taskList]>li_input]:border-[5px] [&_ul[data-type=taskList]>li_input]:border-transparent [&_ul[data-type=taskList]>li_input]:bg-background [&_ul[data-type=taskList]>li_input]:bg-clip-padding [&_ul[data-type=taskList]>li_input]:shadow-[inset_0_0_0_1px_var(--muted-foreground)]", "[&_ul[data-type=taskList]>li_input:checked]:bg-primary [&_ul[data-type=taskList]>li_input:checked]:shadow-none [&_ul[data-type=taskList]>li_input:checked]:bg-center [&_ul[data-type=taskList]>li_input:checked]:bg-no-repeat [&_ul[data-type=taskList]>li_input:checked]:bg-[image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2014%2014%27%3E%3Cpath%20d=%27M3.5%207.5l2.5%202.5L10.5%204.5%27%20fill=%27none%27%20stroke=%27white%27%20stroke-width=%271.75%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27/%3E%3C/svg%3E)] dark:[&_ul[data-type=taskList]>li_input:checked]:bg-[image:url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20viewBox=%270%200%2014%2014%27%3E%3Cpath%20d=%27M3.5%207.5l2.5%202.5L10.5%204.5%27%20fill=%27none%27%20stroke=%27%2313161D%27%20stroke-width=%271.75%27%20stroke-linecap=%27round%27%20stroke-linejoin=%27round%27/%3E%3C/svg%3E)]", "[&_ul[data-type=taskList]>li_input:focus-visible]:outline-2 [&_ul[data-type=taskList]>li_input:focus-visible]:-outline-offset-[3px] [&_ul[data-type=taskList]>li_input:focus-visible]:outline-ring [&_ul[data-type=taskList]>li_input:disabled]:cursor-default", "[&_ul[data-type=taskList]>li[data-checked=true]>div]:text-muted-foreground [&_ul[data-type=taskList]>li[data-checked=true]>div]:line-through", CODE_TOKEN_CLASS, "[&_img.ProseMirror-selectednode]:ring-2 [&_img.ProseMirror-selectednode]:ring-ring", "[&_td]:relative [&_th]:relative [&_.selectedCell]:bg-primary/10", "[&_.column-resize-handle]:absolute [&_.column-resize-handle]:-end-px [&_.column-resize-handle]:top-0 [&_.column-resize-handle]:bottom-0 [&_.column-resize-handle]:w-0.5 [&_.column-resize-handle]:bg-primary", "[&.resize-cursor]:cursor-col-resize [&_.tableWrapper]:overflow-x-auto", "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-start [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground/70 [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]", "[&_.ProseMirror-gapcursor]:relative");
/**
* Classes for a document root and everything it holds: the rich-text editor's `.ProseMirror` and
* the markdown preview share them, so both read the same. ui's `proseVariants({ size: "sm" })` plus
* {@link EDITOR_ONLY_CLASS}.
*/
const PROSE_CLASS = /* @__PURE__ */ cn(proseVariants({ size: "sm" }), EDITOR_ONLY_CLASS);
/** The rich-text editor's name for {@link PROSE_CLASS} (kept for hosts that already import it). */
const RICH_TEXT_PROSE_CLASS = PROSE_CLASS;
//#endregion
export { EDITOR_ONLY_CLASS, PROSE_CLASS, RICH_TEXT_PROSE_CLASS };

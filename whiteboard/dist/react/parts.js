import { WhiteboardRoot } from "./context.js";
import { WhiteboardCanvas, WhiteboardGrid, WhiteboardMarquee, WhiteboardSelection, WhiteboardShapes, WhiteboardTextEditor } from "./canvas.js";
//#region src/react/parts.ts
const Whiteboard = {
	Root: WhiteboardRoot,
	Canvas: WhiteboardCanvas,
	Shapes: WhiteboardShapes,
	Selection: WhiteboardSelection,
	Marquee: WhiteboardMarquee,
	Grid: WhiteboardGrid,
	TextEditor: WhiteboardTextEditor
};
//#endregion
export { Whiteboard };

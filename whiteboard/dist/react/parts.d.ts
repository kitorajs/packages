import { WhiteboardRoot } from "./context.js";
import { WhiteboardCanvas, WhiteboardGrid, WhiteboardMarquee, WhiteboardSelection, WhiteboardShapes, WhiteboardTextEditor } from "./canvas.js";
//#region src/react/parts.d.ts
export declare const Whiteboard: {
  readonly Root: typeof WhiteboardRoot;
  readonly Canvas: typeof WhiteboardCanvas;
  readonly Shapes: typeof WhiteboardShapes;
  readonly Selection: typeof WhiteboardSelection;
  readonly Marquee: typeof WhiteboardMarquee;
  readonly Grid: typeof WhiteboardGrid;
  readonly TextEditor: typeof WhiteboardTextEditor;
};
//#endregion
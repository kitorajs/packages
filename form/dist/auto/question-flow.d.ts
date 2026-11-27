import { FieldNode, FormDef, Node } from "../core/model/types.js";
import "../core/index.js";
import { WidgetRegistry } from "./registry.js";
import { ReactNode } from "react";
//#region src/auto/question-flow.d.ts
/** Texts of the flow chrome. */
export declare const QUESTION_FLOW_TEXT: {
  readonly next: "OK";
  readonly back: "Back";
  readonly submit: "Submit";
  readonly hint: "press Enter ↵";
  readonly progress: "Question {n} of {total}";
};
/** The field nodes a flow asks, in definition order (sections and `when` scopes are walked; arrays and named groups are not asked). */
export declare function flowQuestions(nodes: readonly Node[]): FieldNode[];
export interface QuestionFlowProps<T extends object> {
  /** The definition whose top-level fields are asked one at a time. */
  def: FormDef<T>;
  /** Starting values of the form. */
  defaultValues: T;
  /** Called when the last question is answered and the form submits, with the validated values. */
  onSubmit: (payload: T) => void | Promise<void>;
  /**
   * Widget registry that maps each field `type` to its component.
   * @default `defaultWidgets`
   */
  widgets?: WidgetRegistry;
  /** Shown after a successful submit. */
  done?: ReactNode;
  /** Classes for the form element. */
  className?: string;
}
/** A definition asked one question at a time, with skip logic, jumps, an answer-level back stack and piping. */
export declare function QuestionFlow<T extends object>({ def, defaultValues, onSubmit, widgets, done, className }: QuestionFlowProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion
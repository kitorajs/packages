import { QueryField, QueryGroup } from "../core/query.js";
//#region src/ui/query-builder.d.ts
export interface QueryBuilderProps {
  /** The fields a rule can test; each field's type picks its operators and value editor. */
  readonly fields: readonly QueryField[];
  /** Controlled tree; omit it (and pass `defaultValue`) to let the builder keep its own. */
  readonly value?: QueryGroup;
  /** The starting tree when uncontrolled; an empty AND group when omitted. */
  readonly defaultValue?: QueryGroup;
  /** Called when the tree changes, with the new root group. */
  readonly onChange?: (next: QueryGroup) => void;
  /**
   * Deepest nesting allowed, the root being 1.
   * @default 3
   */
  readonly maxDepth?: number;
  /** Classes merged onto the builder's root element. */
  readonly className?: string;
}
/** The builder. Controlled (`value` + `onChange`) or uncontrolled (`defaultValue`, changes still reported). */
export declare function QueryBuilder({ fields, value: valueProp, defaultValue, onChange, maxDepth, className }: QueryBuilderProps): import("react/jsx-runtime").JSX.Element;
/** "3 conditions · depth 2" summary for a toolbar. */
export declare function querySummary(value: QueryGroup, fields: readonly QueryField[]): string;
/** The tree as editable JSON. Apply parses and validates against `fields`; errors list with their paths. */
export declare function QueryJsonEditor({ fields, value, onChange, className }: {
  /** The fields the edited JSON is validated against. */
  readonly fields: readonly QueryField[];
  /** The tree shown as JSON. */
  readonly value: QueryGroup;
  /** Called when valid JSON is applied, with the parsed tree. */
  readonly onChange: (next: QueryGroup) => void;
  /** Classes merged onto the editor's root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
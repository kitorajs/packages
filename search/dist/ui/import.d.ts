import { ColumnMapping, CsvTable, ImportField, ImportRow } from "../core/import.js";
import { ImportResult, ImportStep, ImportWizardState } from "../react/use-import.js";
import "../react/index.js";
//#region src/ui/import.d.ts
export interface ImportSourceProps {
  /** Called when a file is read, rows are pasted or the sample is picked, with the text and the file name (none for pasted rows). */
  readonly onLoad: (text: string, fileName?: string) => void;
  /** A CSV the "Use sample data" link loads. */
  readonly sample?: string;
  /**
   * Largest file accepted, in bytes (5 MB).
   * @default 5 * 1024 * 1024
   */
  readonly maxBytes?: number;
  /** Classes merged onto the step's root element. */
  readonly className?: string;
}
/**
 * Step 1: drop or pick a .csv / .tsv / .txt file, or paste the rows. The OS file drop runs on the dnd
 * kit's html5 bridge (the browser's native drag becomes an engine drag; the zone accepts files only
 * and carries `data-dnd-native="accept"` while one hovers it).
 */
export declare function ImportSource({ onLoad, sample, maxBytes, className }: ImportSourceProps): import("react/jsx-runtime").JSX.Element;
export interface ColumnMapperProps {
  /** The parsed upload; its headers are the rows and its first rows the sample values. */
  readonly table: CsvTable;
  /** The target fields a column can feed. */
  readonly fields: readonly ImportField[];
  /** The field id each column maps to, by column index (`null` skips it). */
  readonly mapping: ColumnMapping;
  /**
   * The mapping `autoMap` picked; columns still on that pick get an "auto" badge.
   * @default []
   */
  readonly autoMapped?: ColumnMapping;
  /** Called when a column's field is changed, with the column index and the field id (`null` for "Don't import"). */
  readonly onChange: (column: number, fieldId: string | null) => void;
  /**
   * Mapping problems to list under the table (`mappingIssues`).
   * @default []
   */
  readonly problems?: readonly string[];
  /** Classes merged onto the step's root element. */
  readonly className?: string;
}
/** Step 2: one row per source column with its sample values and the field it feeds. */
export declare function ColumnMapper({ table, fields, mapping, autoMapped, onChange, problems, className }: ColumnMapperProps): import("react/jsx-runtime").JSX.Element;
export interface ReviewGridProps {
  /** The mapped rows to review, one input per mapped cell. */
  readonly rows: readonly ImportRow[];
  /** The target fields, one column each. */
  readonly fields: readonly ImportField[];
  /** The issue message per bad cell, keyed `row:field` (`issueIndex`). */
  readonly issueAt: ReadonlyMap<string, string>;
  /** Called when a cell is edited, with the row index, the field id and the new text. */
  readonly onEdit: (row: number, fieldId: string, value: string) => void;
  /** Called when a row's delete button is pressed, with the row index; without it rows have no delete button. */
  readonly onRemove?: (row: number) => void;
  /**
   * Rows per page at first; the pager can change it.
   * @default 25
   */
  readonly pageSize?: number;
  /** Classes merged onto the step's root element. */
  readonly className?: string;
}
/** Step 3: every mapped cell is an input; bad cells are red with their message on hover and in the row's Issues cell. */
export declare function ReviewGrid({ rows, fields, issueAt, onEdit, onRemove, pageSize: initialSize, className }: ReviewGridProps): import("react/jsx-runtime").JSX.Element;
/** Step 4: what was imported, what was skipped, and the skipped rows as a CSV download. */
export declare function ImportSummary({ result, fields, onRestart, className }: {
  /** The finished import (`useImportWizard`'s `finish`). */
  readonly result: ImportResult;
  /** The target fields; their labels head the skipped-rows CSV. */
  readonly fields: readonly ImportField[];
  /** Called when "Import another file" is pressed; without it there is no such button. */
  readonly onRestart?: () => void;
  /** Classes merged onto the step's root element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The numbered step strip across the top of the wizard. */
export declare function ImportSteps({ step, className }: {
  /** The current step; earlier steps show a check. */
  readonly step: ImportStep;
  /** Classes merged onto the list element. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ImportWizardProps {
  /** The target fields rows are imported into. */
  readonly fields: readonly ImportField[];
  /** Called when the user confirms the import, with the typed records and the rows left out. */
  readonly onImport?: (result: ImportResult) => void;
  /** A CSV the upload step's "Use sample data" link loads. */
  readonly sample?: string;
  /** Bring your own state (e.g. to inspect it); default an internal `useImportWizard(fields)`. */
  readonly wizard?: ImportWizardState;
  /** Classes merged onto the wizard's root element. */
  readonly className?: string;
}
/** The whole flow: upload or paste → map columns → review and fix → summary. */
export declare function ImportWizard({ wizard, ...props }: ImportWizardProps): import("react/jsx-runtime").JSX.Element;
//#endregion
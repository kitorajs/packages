import { ColCount, Responsive, Span } from "./layout-model.js";
import { ReactNode } from "react";
//#region src/fields/layout.d.ts
export interface FormGridProps {
  /**
   * Column count, one value or one per breakpoint (`{ base: 1, md: 2 }`).
   * @default 1
   */
  cols?: Responsive<ColCount>;
  /** Space between cells, as a Tailwind gap step (0, 1, 2, 3, 4, 6 or 8); the form's field gap (`--form-field-gap`) when omitted. */
  gap?: number;
  /** Classes merged onto the grid element. */
  className?: string;
  /** The fields and cells laid out in the grid. */
  children: ReactNode;
}
/** Responsive form grid: `cols={{ base: 1, md: 2, lg: 3 }}` → reflows to one column on small screens. */
export declare function FormGrid({ cols, gap, className, children }: FormGridProps): import("react/jsx-runtime").JSX.Element;
export interface CellProps {
  /**
   * Columns the cell covers, one value or one per breakpoint (`{ base: "full", md: 1 }`).
   * @default 1
   */
  span?: Responsive<Span>;
  /** Classes merged onto the cell element. */
  className?: string;
  /** Content of the cell. */
  children: ReactNode;
}
/** A grid cell that can span multiple columns: `span={{ base: 'full', md: 1 }}`. */
export declare function Cell({ span, className, children }: CellProps): import("react/jsx-runtime").JSX.Element;
export interface SectionProps {
  /** Heading shown above the section, with a rule under it. */
  title?: ReactNode;
  /** Muted help text under the heading. */
  description?: ReactNode;
  /** Column count; when set, the fields are laid out in a {@link FormGrid}. */
  cols?: Responsive<ColCount>;
  /** Gap step of the inner {@link FormGrid} (only with `cols`). */
  gap?: number;
  /** Classes merged onto the `<section>` element. */
  className?: string;
  /** The fields of the section. */
  children: ReactNode;
}
/**
 * Title of a group of fields (an address, a payment card): one step above a field label (semibold,
 * with room below) so the group name never reads as another field's label sitting on top of it.
 */
export declare const GROUP_TITLE_CLASS = "mb-2 block text-[13px] font-semibold text-foreground";
/**
 * A titled form section. When `cols` is set, wraps its fields in a FormGrid.
 * A flex column with `gap` (not `space-y`): fields inside `<When>` / `<Variant.Case>` sit in
 * `display: contents` wrappers, and only `gap` spaces them (see ModelBranch).
 */
export declare function Section({ title, description, cols, gap, className, children }: SectionProps): import("react/jsx-runtime").JSX.Element;
//#endregion
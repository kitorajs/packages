import { ReactNode } from "react";
//#region src/ui/states.d.ts
/** A class per part of an empty state or result page. */
export interface StateClassNames {
  readonly root?: string;
  readonly icon?: string;
  readonly code?: string;
  readonly title?: string;
  readonly description?: string;
  readonly actions?: string;
  readonly extra?: string;
}
export interface EmptyStateProps {
  /** Replaces the inbox icon; `false` hides the icon box. */
  readonly icon?: ReactNode | false;
  /** The heading: what is empty ("No projects yet", "No results"). */
  readonly title: ReactNode;
  /** A line under the title: why it is empty or what to do next. */
  readonly description?: ReactNode;
  /** The primary call to action and any secondary ones. */
  readonly actions?: ReactNode;
  /**
   * `sm` is smaller, for a panel, a table body or a popover.
   * @default "md"
   */
  readonly size?: "sm" | "md";
  /**
   * Whether it has a dashed border, for a drop zone or an empty board column.
   * @default false
   */
  readonly bordered?: boolean;
  /** Classes on the root. */
  readonly className?: string;
  /**
   * A class per part (root, icon, title, description, actions).
   * @default {}
   */
  readonly classNames?: Omit<StateClassNames, "code" | "extra">;
}
/** The placeholder for an area with nothing in it yet (an empty list, no search results, a filtered-out view): icon, title, description and actions, centred. */
export declare function EmptyState({ icon, title, description, actions, size, bordered, className, classNames }: EmptyStateProps): import("react/jsx-runtime").JSX.Element;
/** Every result a page can end in; the HTTP-shaped ones carry their code. */
export declare const RESULT_STATUSES: readonly ["success", "info", "warning", "error", "404", "403", "500"];
/** One of {@link RESULT_STATUSES}. */
export type ResultStatus = (typeof RESULT_STATUSES)[number];
/** Default copy and art per status, so `<ResultPage status="404" />` is a whole page. */
export declare const RESULT_DEFAULTS: { readonly [S in ResultStatus]: {
  readonly title: string;
  readonly description: string;
  readonly icon: () => ReactNode;
  readonly tone: string;
  readonly code?: string;
}; };
export interface ResultPageProps {
  /** The result: picks the default copy, the art (an icon, or the big code for 404, 403 and 500) and, for errors, `role="alert"`. */
  readonly status: ResultStatus;
  /** The heading; omitted, the status's default from {@link RESULT_DEFAULTS}. */
  readonly title?: ReactNode;
  /** The line under the heading; omitted, the status's default from {@link RESULT_DEFAULTS}. */
  readonly description?: ReactNode;
  /** Buttons or links under the description ("Go home", "Try again"). */
  readonly actions?: ReactNode;
  /** Extra content under the actions: a receipt, an error id, a details list. */
  readonly children?: ReactNode;
  /** Replaces the status icon; not shown for the statuses that draw a code. */
  readonly icon?: ReactNode;
  /** Classes on the root. */
  readonly className?: string;
  /**
   * A class per part (root, icon, code, title, description, actions, extra).
   * @default {}
   */
  readonly classNames?: StateClassNames;
}
/** A whole-page outcome (success, error, 404, 403, 500, info, warning) with default copy per status, so `<ResultPage status="404" />` is a complete page. */
export declare function ResultPage({ status, title, description, actions, children, icon, className, classNames }: ResultPageProps): import("react/jsx-runtime").JSX.Element;
//#endregion
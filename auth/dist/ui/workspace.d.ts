import { AuthFieldsProps } from "./field-settings.js";
import { ReactNode, RefObject } from "react";
//#region src/ui/workspace.d.ts
/** What the form submits. */
export interface NewWorkspace {
  readonly name: string;
  readonly slug: string;
}
/** What `onSubmit` receives: the name and the address, and the values of any fields added as `children`. */
export type NewWorkspaceValues = NewWorkspace & Readonly<Record<string, unknown>>;
/** The fields of the workspace form an app can change through `fields`: the name and the address. */
export type WorkspaceField = "name" | "slug";
/** The longest address {@link slugify} makes, and the form accepts. */
export declare const WORKSPACE_SLUG_MAX = 48;
/** An address the form accepts: lowercase letters and digits, single dashes between them. */
export declare const WORKSPACE_SLUG_PATTERN = "[a-z0-9]+(?:-[a-z0-9]+)*";
/** A name as an address: accents dropped, lowercase, anything else a single dash, trimmed to {@link WORKSPACE_SLUG_MAX}. */
export declare function slugify(name: string): string;
/** Every text the workspace parts show; pass a partial `messages` to change some. */
export declare const WORKSPACE_MESSAGES: {
  name: string;
  namePlaceholder: string;
  slug: string;
  slugHint: string;
  slugInvalid: string;
  checking: string;
  submit: string;
  pending: string;
  cancel: string;
  dialogTitle: string;
  dialogDescription: string;
  firstTitle: string;
  firstDescription: string;
};
/** The texts of {@link WORKSPACE_MESSAGES}. */
export type WorkspaceMessages = typeof WORKSPACE_MESSAGES;
/** A server error for one field ("this address is already in use"), shown under it. */
export interface WorkspaceFieldError {
  readonly field: "name" | "slug";
  readonly message: string;
}
/** The delay before {@link CreateWorkspaceFormProps.checkSlug} runs after the address changes, ms. */
export declare const SLUG_CHECK_DELAY_MS = 350;
export interface CreateWorkspaceFormProps extends AuthFieldsProps<WorkspaceField> {
  /**
   * Creates the workspace. A promise keeps the form busy until it settles; a rejection's message is shown in place and
   * the values stay. Resolving is success (the dialog closes on it). Fields added as `children` add their values.
   */
  readonly onSubmit: (workspace: NewWorkspaceValues) => unknown;
  /** Controlled values; pair with `onValueChange`. */
  readonly value?: NewWorkspace;
  /** Called after each edit with the new values (the suggested address included). */
  readonly onValueChange?: (workspace: NewWorkspace) => void;
  /** Starting values when uncontrolled (and of fields added as `children`); the address follows the name until the user edits it. */
  readonly defaultValue?: Partial<NewWorkspace> & Readonly<Record<string, unknown>>;
  /** A server error: text for the whole form, or `{ field, message }` under one field. */
  readonly error?: ReactNode | WorkspaceFieldError;
  /**
   * The host is creating it: fields and buttons are disabled and the submit shows `messages.pending`.
   * @default false
   */
  readonly pending?: boolean;
  /** Turns a name into the suggested address. @default slugify */
  readonly slugify?: (name: string) => string;
  /**
   * Whether an address is free: resolves to an error message, or `null` when it is. Runs {@link SLUG_CHECK_DELAY_MS}
   * after the address changes (an older check is aborted) and again before submit.
   */
  readonly checkSlug?: (slug: string, signal: AbortSignal) => Promise<string | null | undefined>;
  /** Shown before the address (`app.example.com/`). */
  readonly slugPrefix?: ReactNode;
  /** A cancel button when given (the dialog passes its close). */
  readonly onCancel?: () => void;
  /** Texts to change. */
  readonly messages?: Partial<WorkspaceMessages>;
  /** Focus the name on mount. @default true */
  readonly autoFocus?: boolean;
  /** Classes for the `<form>`. */
  readonly className?: string;
  /**
   * More fields after the address, inside the same form (form kit fields such as `SelectField name="region"`): they
   * share its validation, and their values reach `onSubmit` beside the name and the address.
   */
  readonly children?: ReactNode;
}
/** The create-workspace form; see the file header. */
export declare function CreateWorkspaceForm({ onSubmit, value, onValueChange, defaultValue, error, pending, slugify: toSlug, checkSlug, slugPrefix, onCancel, messages, autoFocus, className, fields, renderHelp, helpDisplay, children }: CreateWorkspaceFormProps): import("react/jsx-runtime").JSX.Element;
export interface CreateWorkspaceDialogProps extends Omit<CreateWorkspaceFormProps, "onCancel" | "autoFocus"> {
  /** Whether the dialog is open (the switcher's "Create workspace" action sets it). */
  readonly open: boolean;
  /** Called to open or close it: Escape, Cancel, and after a submit that succeeded. */
  readonly onOpenChange: (open: boolean) => void;
  /** Where focus goes when it closes; default the element focused before it opened (a menu item is gone by then: pass the switcher's trigger). */
  readonly returnFocus?: RefObject<HTMLElement | null>;
  /** The title. @default messages.dialogTitle */
  readonly title?: ReactNode;
  /** The line under the title. @default messages.dialogDescription */
  readonly description?: ReactNode;
}
/** The create-workspace form in a dialog; see the file header. A fresh form each time it opens. */
export declare function CreateWorkspaceDialog({ open, onOpenChange, returnFocus, title, description, onSubmit, ...form }: CreateWorkspaceDialogProps): import("react/jsx-runtime").JSX.Element;
export interface FirstWorkspacePageProps extends Omit<CreateWorkspaceFormProps, "onCancel"> {
  /** The mark above the title; a building icon when omitted. */
  readonly logo?: ReactNode;
  /** The title. @default messages.firstTitle */
  readonly title?: ReactNode;
  /** The explanation under it. @default messages.firstDescription */
  readonly description?: ReactNode;
  /** Under the card: who is signed in, a sign-out link. */
  readonly footer?: ReactNode;
  /** Classes for the page (it fills its container and centres the card). */
  readonly pageClassName?: string;
}
/** The first-run page for a signed-in user with no workspace: a centred card with the form; see the file header. */
export declare function FirstWorkspacePage({ logo, title, description, footer, pageClassName, ...form }: FirstWorkspacePageProps): import("react/jsx-runtime").JSX.Element;
//#endregion
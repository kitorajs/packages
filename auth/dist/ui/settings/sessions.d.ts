import { AuthSession } from "../../core/model.js";
import { AccountAdapter } from "../../core/adapter.js";
import "../../core/index.js";
import { ComponentProps, ReactNode } from "react";
//#region src/ui/settings/sessions.d.ts
/** The signed-in devices and the revoke actions, from {@link useSessionList}. */
export interface SessionListApi {
  readonly sessions: readonly AuthSession[];
  readonly loading: boolean;
  readonly error: string | null;
  /** The id being revoked, or "others" while signing out every other session. */
  readonly revoking: string | null;
  readonly revoke: (id: string) => Promise<void>;
  readonly revokeOthers: () => Promise<void>;
  readonly reload: () => Promise<void>;
}
/** Loads the sessions once and exposes revoke actions; the list updates optimistically after each. */
export declare function useSessionList(adapter?: Pick<AccountAdapter, "listSessions" | "revokeSession" | "revokeOtherSessions">): SessionListApi;
/** A session row's `<li>`; marked `data-current` for the session this page runs in. */
declare function Root({ session, className, ...props }: ComponentProps<"li"> & {
  /** The session the row shows. */
  readonly session: AuthSession;
}): import("react/jsx-runtime").JSX.Element;
/** A session row's device icon: desktop, phone, tablet or unknown. */
declare function Icon({ session, className }: {
  /** The session whose device type picks the icon. */
  readonly session: AuthSession;
  /** Classes for the icon tile. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A session row's title: browser on OS, with a "This device" badge for the current session. */
declare function Title({ session, className }: {
  /** The session to name. */
  readonly session: AuthSession;
  /** Classes for the title. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A session row's muted line: location, IP and when it was last active. */
declare function Meta({ session, now, className }: {
  /** The session to describe. */
  readonly session: AuthSession;
  /** The current time in epoch ms, for "Last active 3h ago". */
  readonly now: number;
  /** Classes for the line. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A session row's right-aligned action slot, for the revoke button. */
declare function Actions({ className, children }: {
  /** Classes for the slot. */
  readonly className?: string;
  /** The row's actions. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** One session row's parts: `<SessionRow.Root session>` with Icon, Title, Meta, Actions. */
export declare const SessionRow: {
  Root: typeof Root;
  Icon: typeof Icon;
  Title: typeof Title;
  Meta: typeof Meta;
  Actions: typeof Actions;
};
export interface SessionsListProps {
  /** The account adapter's session calls; the provider's adapter when omitted. */
  readonly adapter?: Pick<AccountAdapter, "listSessions" | "revokeSession" | "revokeOtherSessions">;
  /** Classes for the section. */
  readonly className?: string;
  /** Classes for each row and for the list. */
  readonly classNames?: {
    readonly row?: string;
    readonly list?: string;
  };
  /** Replace a row's rendering (the revoke action comes in `revoke`). */
  readonly renderRow?: (session: AuthSession, revoke: () => Promise<void>) => ReactNode;
}
/** Settings section listing signed-in devices, each with Sign out, plus "Sign out of all other sessions". */
export declare function SessionsList({ adapter, className, classNames, renderRow }: SessionsListProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};
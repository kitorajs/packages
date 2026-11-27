import { ComponentPropsWithoutRef, ReactNode } from "react";
//#region src/ui/menus.d.ts
/** A title bar whose right-click opens the system menu (W112). Carries the dom layer's title-bar marker. */
export declare function SystemMenuTitleBar(props: ComponentPropsWithoutRef<"div">): import("react/jsx-runtime").JSX.Element;
/** A button (the Windows preset's app icon) that opens the system menu on click (W112). */
export declare function SystemMenuButton({ className, children }: {
  /** Class name for the button. */
  readonly className?: string;
  /** The button's content, usually the app icon. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** The desktop's Window menu (W72): lists every window (focused checked) and the arrange commands. */
export declare function WindowListMenu({ className, children }: {
  /** Class name for the menu's trigger button. */
  readonly className?: string;
  /** The trigger's content; the catalog's `windowList` label when not given. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
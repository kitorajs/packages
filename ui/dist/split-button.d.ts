import { ButtonProps } from "./button.js";
import { DropdownMenu, DropdownMenuContent } from "./dropdown-menu.js";
import { ButtonGroupProps } from "./button-group.js";
import * as React from "react";
//#region src/split-button.d.ts
/** The DropdownMenu root props a split button exposes: its open state (controlled or not) and modality. */
type SplitButtonMenuRootProps = Pick<React.ComponentProps<typeof DropdownMenu>, 'open' | 'defaultOpen' | 'onOpenChange' | 'modal'>;
interface SplitButtonRootProps extends ButtonGroupProps, SplitButtonMenuRootProps {
  /** Variant for both halves (each part's own `variant` wins). */
  variant?: ButtonProps['variant'];
  /** Size for both halves (each part's own `size` wins). */
  size?: ButtonProps['size'];
  /** Disable both halves (each part's own `disabled` wins). */
  disabled?: boolean | undefined;
  /** Only on the preset: with `menu`, `SplitButton` renders the closed preset instead of the root. */
  menu?: undefined;
}
interface SplitButtonPresetProps extends Omit<ButtonProps, 'children'>, SplitButtonMenuRootProps {
  /** The main action — always visible. */
  children: React.ReactNode;
  /** DropdownMenuItem children. Giving it selects the preset. */
  menu: React.ReactNode;
  /** Where the menu aligns. @default "end" */
  align?: 'start' | 'end' | 'center';
  /** Disabled state for the dropdown trigger (defaults to `disabled`). */
  menuDisabled?: boolean;
  /** The menu trigger's accessible name (it shows only a chevron). @default "More options" */
  menuLabel?: string;
  /** Draw a `ButtonGroupSeparator` between the halves (a light seam on solid variants). @default false */
  separator?: boolean;
}
type SplitButtonProps = SplitButtonRootProps | SplitButtonPresetProps;
/**
 * Main action + dropdown chevron in one joined unit.
 * Common pattern for "Deploy ▼ → Deploy preview / Deploy production".
 *
 * Two forms:
 * - preset: `<SplitButton menu={items} onClick={…}>Deploy</SplitButton>`. `className` styles the group;
 *   `open`/`defaultOpen`/`onOpenChange`/`modal` go to the menu; every other prop (ref, `onClick` with its
 *   event, `type`, `aria-*`, `data-*`, `loading`, `render`…) goes to the main action.
 * - parts: `<SplitButton><SplitButtonAction/><SplitButtonTrigger/><SplitButtonMenu/></SplitButton>`, in
 *   any order, with a `ButtonGroupSeparator` or a `ButtonGroupText` where wanted.
 */
declare function SplitButton(props: SplitButtonProps): import("react/jsx-runtime").JSX.Element;
/** The main action: a Button with every Button prop (ref, `onClick` with its event, `render`, `loading`…). */
declare function SplitButtonAction({ variant, size, disabled, ...props }: ButtonProps): import("react/jsx-runtime").JSX.Element;
interface SplitButtonTriggerProps extends ButtonProps {
  /** The accessible name (the trigger shows only a chevron); `aria-label` wins. @default "More options" */
  menuLabel?: string | undefined;
}
/**
 * The half that opens the menu: a Button rendered as the menu's trigger, so it gets `aria-haspopup="menu"`,
 * `aria-expanded` and the menu's keys from the primitive. Shows a chevron unless given children.
 */
declare function SplitButtonTrigger({ variant, size, disabled, menuLabel, className, children, 'aria-label': ariaLabel, ...props }: SplitButtonTriggerProps): import("react/jsx-runtime").JSX.Element;
/** The menu: DropdownMenuContent (portalled, so it takes no place in the group), aligned to the end by default. */
declare function SplitButtonMenu({ align, ...props }: React.ComponentProps<typeof DropdownMenuContent>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { SplitButton, SplitButtonAction, SplitButtonMenu, type SplitButtonPresetProps, type SplitButtonProps, type SplitButtonRootProps, SplitButtonTrigger, type SplitButtonTriggerProps };
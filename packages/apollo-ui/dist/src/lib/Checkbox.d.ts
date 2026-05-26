import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface CheckboxProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
    label?: string;
    helperText?: string;
    error?: string;
    checked?: boolean;
    indeterminate?: boolean;
    onChange?: (checked: boolean) => void;
}
export declare const Checkbox: Component<CheckboxProps>;
export {};

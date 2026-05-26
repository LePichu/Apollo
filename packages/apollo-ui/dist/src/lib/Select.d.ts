import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface SelectOption {
    value: string;
    label: string;
    disabled?: boolean;
}
interface SelectProps extends Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
    label?: string;
    helperText?: string;
    error?: string;
    options: SelectOption[];
    placeholder?: string;
    onChange?: (value: string) => void;
}
export declare const Select: Component<SelectProps>;
export {};

import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface NumberInputProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
    label?: string;
    helperText?: string;
    error?: string;
    unit?: string;
    min?: number;
    max?: number;
    step?: number;
    value?: number;
    onChange?: (value: number) => void;
}
export declare const NumberInput: Component<NumberInputProps>;
export {};

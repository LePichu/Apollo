import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface TextInputProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
    label?: string;
    helperText?: string;
    error?: string;
    size?: "sm" | "md" | "lg";
    prefix?: JSX.Element;
    suffix?: JSX.Element;
}
export declare const TextInput: Component<TextInputProps>;
export {};

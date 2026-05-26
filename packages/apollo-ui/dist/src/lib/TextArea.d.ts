import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface TextAreaProps extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
    label?: string;
    helperText?: string;
    error?: string;
    maxCount?: number;
    value?: string;
    onChange?: (value: string) => void;
}
export declare const TextArea: Component<TextAreaProps>;
export {};

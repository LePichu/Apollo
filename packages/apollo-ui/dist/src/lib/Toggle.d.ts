import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface ToggleProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
    label?: string;
    labelA?: string;
    labelB?: string;
    checked?: boolean;
    size?: "sm" | "md";
    onChange?: (checked: boolean) => void;
}
export declare const Toggle: Component<ToggleProps>;
export {};

import { type Component } from "solid-js";
import type { JSX } from "solid-js";
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";
interface IconButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    label: string;
}
export declare const IconButton: Component<IconButtonProps>;
export {};

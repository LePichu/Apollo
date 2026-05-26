import { type Component } from "solid-js";
import type { JSX } from "solid-js";
type TagColor = "gray" | "blue" | "green" | "red" | "yellow";
interface TagProps extends JSX.HTMLAttributes<HTMLSpanElement> {
    color?: TagColor;
    onDismiss?: () => void;
}
export declare const Tag: Component<TagProps>;
export {};

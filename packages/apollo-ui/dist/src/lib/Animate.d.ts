import { type Component, type JSX } from "solid-js";
type Variant = "fade" | "scale" | "slide-up" | "slide-down" | "slide-left" | "slide-right";
interface AnimateProps {
    variant?: Variant;
    when?: boolean;
    duration?: number;
    delay?: number;
    class?: string;
    children?: JSX.Element;
}
export declare const Animate: Component<AnimateProps>;
export {};

import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface TooltipProps {
    label: string;
    children: JSX.Element;
    placement?: "top" | "bottom" | "left" | "right";
}
export declare const Tooltip: Component<TooltipProps>;
export {};

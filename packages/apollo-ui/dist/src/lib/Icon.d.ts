import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface CarbonIconNode {
    elem: string;
    attrs: Record<string, string>;
    content: CarbonIconNode[];
}
interface CarbonIconData {
    elem: string;
    attrs: Record<string, string>;
    content: CarbonIconNode[];
    name: string;
    size: number;
}
interface IconProps {
    icon: CarbonIconData;
    size?: 16 | 20 | 24 | 32;
    label?: string;
    class?: string;
    style?: JSX.CSSProperties;
}
export declare const Icon: Component<IconProps>;
export {};

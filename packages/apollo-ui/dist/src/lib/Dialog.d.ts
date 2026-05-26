import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface DialogProps {
    trigger: JSX.Element;
    title: string;
    description?: string;
    children: JSX.Element;
}
export declare const Dialog: Component<DialogProps>;
export {};

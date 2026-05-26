import { type Component, type JSX } from "solid-js";
interface SwitcherItem {
    value: string;
    label?: string;
    icon?: JSX.Element;
}
interface ContentSwitcherProps {
    items: SwitcherItem[];
    defaultValue?: string;
    size?: "sm" | "md" | "lg";
    onChange?: (value: string) => void;
    activeClass?: string;
    inactiveClass?: string;
    class?: string;
}
export declare const ContentSwitcher: Component<ContentSwitcherProps>;
export {};

import { type Component, type JSX } from "solid-js";
interface TabItem {
    value: string;
    label: string;
    content: JSX.Element;
    disabled?: boolean;
}
interface TabsProps {
    items: TabItem[];
    defaultValue?: string;
    class?: string;
}
export declare const Tabs: Component<TabsProps>;
export {};

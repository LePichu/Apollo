import { type Component, type JSX } from "solid-js";
interface ListItem {
    id: string | number;
    label: string;
    description?: string;
    icon?: JSX.Element;
    action?: JSX.Element;
}
interface ListProps {
    items: ListItem[];
    bordered?: boolean;
    class?: string;
}
export declare const List: Component<ListProps>;
export {};

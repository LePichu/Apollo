import { type Component, type JSX } from "solid-js";
type TileVariant = "default" | "clickable" | "selectable" | "expandable";
interface TileProps {
    variant?: TileVariant;
    selected?: boolean;
    onSelect?: (selected: boolean) => void;
    onClick?: () => void;
    expanded?: boolean;
    expandedContent?: JSX.Element;
    class?: string;
    children?: JSX.Element;
}
export declare const Tile: Component<TileProps>;
export {};

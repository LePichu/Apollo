import { type Component } from "solid-js";
import type { JSX } from "solid-js";
interface SearchProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "onInput"> {
    label?: string;
    onValue?: (value: string) => void;
    onClear?: () => void;
}
export declare const Search: Component<SearchProps>;
export {};

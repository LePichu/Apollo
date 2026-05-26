import { type Component, type JSX } from "solid-js";
interface ModalSheetProps {
    trigger?: JSX.Element;
    title: string;
    description?: string;
    children: JSX.Element;
    size?: "sm" | "md" | "lg" | "full";
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    hideHeader?: boolean;
    noPadding?: boolean;
}
export declare const ModalSheet: Component<ModalSheetProps>;
export {};

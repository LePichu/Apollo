import { type Component } from "solid-js";
interface AccordionItem {
    value: string;
    trigger: string;
    content: string | Component;
}
interface AccordionProps {
    items: AccordionItem[];
    multiple?: boolean;
}
export declare const Accordion: Component<AccordionProps>;
export {};

import { type Component } from "solid-js";
interface RadioOption {
    value: string;
    label: string;
    helperText?: string;
    disabled?: boolean;
}
interface RadioGroupProps {
    options: RadioOption[];
    value?: string;
    name: string;
    label?: string;
    orientation?: "horizontal" | "vertical";
    onChange?: (value: string) => void;
    class?: string;
}
export declare const RadioGroup: Component<RadioGroupProps>;
export {};

import { splitProps } from "solid-js";
const variantClasses = {
    primary: "bg-(--cds-button-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-primary-hover) active:bg-(--cds-button-primary-active)",
    secondary: "bg-transparent text-(--cds-button-primary) border border-(--cds-button-primary) hover:bg-(--cds-background-hover)",
    ghost: "bg-transparent text-(--cds-text-primary) hover:bg-(--cds-background-hover)",
    danger: "bg-(--cds-button-danger-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-danger-hover)",
};
const sizeClasses = {
    sm: "size-8",
    md: "size-10",
    lg: "size-12",
};
export const IconButton = (props) => {
    const [local, rest] = splitProps(props, [
        "variant",
        "size",
        "label",
        "class",
        "children",
    ]);
    return (<button aria-label={local.label} class={[
            "inline-flex items-center justify-center transition-colors duration-100 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
            variantClasses[local.variant ?? "ghost"],
            sizeClasses[local.size ?? "md"],
            local.class,
        ].join(" ")} {...rest}>
			{local.children}
		</button>);
};

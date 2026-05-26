import { Dynamic } from "solid-js/web";
import { getAttributes } from "@carbon/icon-helpers";
const renderChildren = (children) => children.map((child) => (<Dynamic component={child.elem} {...child.attrs}>
			{child.content?.length ? renderChildren(child.content) : null}
		</Dynamic>));
export const Icon = (props) => {
    const attrs = () => getAttributes({
        ...props.icon.attrs,
        ...(props.label
            ? { "aria-label": props.label, role: "img" }
            : { "aria-hidden": "true" }),
        width: String(props.size ?? props.icon.size ?? 16),
        height: String(props.size ?? props.icon.size ?? 16),
    });
    return (<Dynamic component="svg" {...attrs()} class={["fill-current", props.class].filter(Boolean).join(" ")} style={props.style}>
			{renderChildren(props.icon.content)}
		</Dynamic>);
};

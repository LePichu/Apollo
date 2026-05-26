import { type Component } from "solid-js"
import type { JSX } from "solid-js"
import { Dynamic } from "solid-js/web"
import { getAttributes } from "@carbon/icon-helpers"

interface CarbonIconNode {
	elem: string
	attrs: Record<string, string>
	content: CarbonIconNode[]
}

interface CarbonIconData {
	elem: string
	attrs: Record<string, string>
	content: CarbonIconNode[]
	name: string
	size: number
}

interface IconProps {
	icon: CarbonIconData
	size?: 16 | 20 | 24 | 32
	label?: string
	class?: string
	style?: JSX.CSSProperties
}

const renderChildren = (children: CarbonIconNode[]): JSX.Element =>
	children.map((child) => (
		<Dynamic component={child.elem} {...child.attrs}>
			{child.content?.length ? renderChildren(child.content) : null}
		</Dynamic>
	)) as unknown as JSX.Element

export const Icon: Component<IconProps> = (props) => {
	const attrs = () =>
		getAttributes({
			...props.icon.attrs,
			...(props.label
				? { "aria-label": props.label, role: "img" }
				: { "aria-hidden": "true" }),
			width: String(props.size ?? props.icon.size ?? 16),
			height: String(props.size ?? props.icon.size ?? 16),
		})

	return (
		<Dynamic
			component="svg"
			{...attrs()}
			class={["fill-current", props.class].filter(Boolean).join(" ")}
			style={props.style}
		>
			{renderChildren(props.icon.content)}
		</Dynamic>
	)
}

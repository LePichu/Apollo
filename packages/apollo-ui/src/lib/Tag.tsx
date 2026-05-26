import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

type TagColor = "gray" | "blue" | "green" | "red" | "yellow"

interface TagProps extends JSX.HTMLAttributes<HTMLSpanElement> {
	color?: TagColor
	onDismiss?: () => void
}

const colorClasses: Record<TagColor, string> = {
	gray: "bg-neutral-100 text-neutral-700",
	blue: "bg-blue-100 text-blue-700",
	green: "bg-green-100 text-green-700",
	red: "bg-red-100 text-red-700",
	yellow: "bg-yellow-100 text-yellow-800",
}

export const Tag: Component<TagProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"color",
		"onDismiss",
		"class",
		"children",
	])

	return (
		<span
			class={[
				"inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium",
				colorClasses[local.color ?? "gray"],
				local.class,
			].join(" ")}
			{...rest}
		>
			{local.children}
			{local.onDismiss && (
				<button
					onClick={local.onDismiss}
					aria-label="Dismiss"
					class="ml-0.5 transition-opacity duration-100 hover:opacity-70 active:opacity-50 cursor-pointer"
				>
					✕
				</button>
			)}
		</span>
	)
}

import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

interface ToggleProps
	extends
		Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
	label?: string
	labelA?: string
	labelB?: string
	checked?: boolean
	size?: "sm" | "md"
	onChange?: (checked: boolean) => void
}

export const Toggle: Component<ToggleProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"labelA",
		"labelB",
		"checked",
		"size",
		"onChange",
		"class",
	])

	const trackSize = () => local.size === "sm" ? "w-8 h-4" : "w-12 h-6"
	const thumbSize = () =>
		local.size === "sm"
			? "w-3 h-3 translate-x-0.5 peer-checked:translate-x-4"
			: "w-4 h-4 translate-x-1 peer-checked:translate-x-7"

	return (
		<div class={["flex items-center gap-3", local.class].join(" ")}>
			{local.label && (
				<span class="text-sm text-(--cds-text-secondary)">
					{local.label}
				</span>
			)}
			<label class="relative inline-flex items-center cursor-pointer">
				<input
					type="checkbox"
					checked={local.checked}
					onChange={(e) => local.onChange?.(e.currentTarget.checked)}
					class="peer sr-only"
					{...rest}
				/>
				<div
					class={[
						"rounded-full transition-colors duration-150",
						"bg-(--cds-toggle-off) peer-checked:bg-(--cds-interactive)",
						trackSize(),
					].join(" ")}
				/>
				<div
					class={[
						"absolute rounded-full bg-white transition-transform duration-150",
						thumbSize(),
					].join(" ")}
				/>
			</label>
			{(local.labelA || local.labelB) && (
				<span class="text-sm text-(--cds-text-primary)">
					{local.checked ? local.labelB : local.labelA}
				</span>
			)}
		</div>
	)
}

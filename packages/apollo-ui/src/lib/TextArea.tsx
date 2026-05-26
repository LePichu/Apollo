import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

interface TextAreaProps
	extends Omit<JSX.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
	label?: string
	helperText?: string
	error?: string
	maxCount?: number
	value?: string
	onChange?: (value: string) => void
}

export const TextArea: Component<TextAreaProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"helperText",
		"error",
		"maxCount",
		"value",
		"onChange",
		"class",
	])

	return (
		<div class={["flex flex-col gap-1 w-full", local.class].join(" ")}>
			{local.label && (
				<label class="text-xs font-medium text-(--cds-text-secondary)">
					{local.label}
				</label>
			)}
			<div
				class={[
					"relative bg-(--cds-field-01) border-b-2 transition-colors duration-100",
					"focus-within:border-(--cds-focus) hover:bg-(--cds-field-hover-01)",
					local.error
						? "border-(--cds-support-error)"
						: "border-(--cds-border-strong-01)",
				].join(" ")}
			>
				<textarea
					value={local.value ?? ""}
					maxlength={local.maxCount}
					onInput={(e) => local.onChange?.(e.currentTarget.value)}
					class="w-full min-h-24 p-4 bg-transparent outline-none text-sm text-(--cds-text-primary) placeholder:text-(--cds-text-placeholder) resize-y"
					{...rest}
				/>
				{local.maxCount && (
					<span class="absolute bottom-2 right-3 text-xs text-(--cds-text-helper)">
						{(local.value ?? "").length}/{local.maxCount}
					</span>
				)}
			</div>
			{local.helperText && !local.error && (
				<p class="text-xs text-(--cds-text-helper)">
					{local.helperText}
				</p>
			)}
			{local.error && (
				<p class="text-xs text-(--cds-text-error)">{local.error}</p>
			)}
		</div>
	)
}

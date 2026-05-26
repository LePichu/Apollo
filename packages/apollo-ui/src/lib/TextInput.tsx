import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

interface TextInputProps
	extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
	label?: string
	helperText?: string
	error?: string
	size?: "sm" | "md" | "lg"
	prefix?: JSX.Element
	suffix?: JSX.Element
}

export const TextInput: Component<TextInputProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"helperText",
		"error",
		"size",
		"prefix",
		"suffix",
		"class",
	])

	const sizeClasses = {
		sm: "h-8 text-xs",
		md: "h-10 text-sm",
		lg: "h-12 text-base",
	}

	return (
		<div class={["flex flex-col gap-1 w-full", local.class].join(" ")}>
			{local.label && (
				<label class="text-xs font-medium text-(--cds-text-secondary) mb-0.5">
					{local.label}
				</label>
			)}
			<div
				class={[
					"flex items-center w-full bg-(--cds-field-01) border-b-2 transition-colors duration-100",
					"focus-within:border-(--cds-focus) hover:bg-(--cds-field-hover-01)",
					local.error
						? "border-(--cds-support-error)"
						: "border-(--cds-border-strong-01)",
					sizeClasses[local.size ?? "md"],
				].join(" ")}
			>
				{local.prefix && (
					<span class="pl-4 text-(--cds-text-secondary) shrink-0">
						{local.prefix}
					</span>
				)}
				<input
					class={[
						"flex-1 h-full px-4 bg-transparent outline-none text-(--cds-text-primary)",
						"placeholder:text-(--cds-text-placeholder)",
						sizeClasses[local.size ?? "md"],
					].join(" ")}
					{...rest}
				/>
				{local.suffix && (
					<span class="pr-4 text-(--cds-text-secondary) shrink-0">
						{local.suffix}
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

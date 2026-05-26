import { type Component, For, splitProps } from "solid-js"
import type { JSX } from "solid-js"
import ChevronDown from "@carbon/icons/es/chevron--down/16"
import { Icon } from "./Icon"

interface SelectOption {
	value: string
	label: string
	disabled?: boolean
}

interface SelectProps
	extends Omit<JSX.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
	label?: string
	helperText?: string
	error?: string
	options: SelectOption[]
	placeholder?: string
	onChange?: (value: string) => void
}

export const Select: Component<SelectProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"helperText",
		"error",
		"options",
		"placeholder",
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
					"relative flex items-center bg-(--cds-field-01) border-b-2 h-10 transition-colors duration-100",
					"focus-within:border-(--cds-focus) hover:bg-(--cds-field-hover-01)",
					local.error
						? "border-(--cds-support-error)"
						: "border-(--cds-border-strong-01)",
				].join(" ")}
			>
				<select
					onChange={(e) => local.onChange?.(e.currentTarget.value)}
					class="w-full h-full pl-4 pr-10 bg-transparent outline-none text-sm text-(--cds-text-primary) appearance-none cursor-pointer"
					{...rest}
				>
					{local.placeholder && (
						<option value="" disabled selected>
							{local.placeholder}
						</option>
					)}
					<For each={local.options}>
						{(opt) => (
							<option value={opt.value} disabled={opt.disabled}>
								{opt.label}
							</option>
						)}
					</For>
				</select>
				<div class="absolute right-3 pointer-events-none text-(--cds-icon-secondary)">
					<Icon icon={ChevronDown} size={16} />
				</div>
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

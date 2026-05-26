import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"
import Checkmark from "@carbon/icons/es/checkmark/16"
import { Icon } from "./Icon"

interface CheckboxProps
	extends
		Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
	label?: string
	helperText?: string
	error?: string
	checked?: boolean
	indeterminate?: boolean
	onChange?: (checked: boolean) => void
}

export const Checkbox: Component<CheckboxProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"helperText",
		"error",
		"checked",
		"indeterminate",
		"onChange",
		"class",
	])

	return (
		<div class={["flex flex-col gap-1", local.class].join(" ")}>
			<label class="flex items-center gap-3 cursor-pointer group">
				<div class="relative flex items-center justify-center shrink-0">
					<input
						type="checkbox"
						checked={local.checked}
						ref={(el) => {
							el.indeterminate = local.indeterminate ?? false
						}}
						onChange={(e) =>
							local.onChange?.(e.currentTarget.checked)}
						class="peer sr-only"
						{...rest}
					/>
					<div
						class={[
							"w-4 h-4 border-2 transition-all duration-100 flex items-center justify-center",
							local.checked || local.indeterminate
								? "bg-(--cds-interactive) border-(--cds-interactive)"
								: "bg-(--cds-field-01) border-(--cds-border-strong-01) group-hover:border-(--cds-border-interactive)",
							local.error ? "border-(--cds-support-error)" : "",
						].join(" ")}
					>
						{local.indeterminate && (
							<div class="w-2 h-0.5 bg-(--cds-icon-on-color)" />
						)}
						{local.checked && !local.indeterminate && (
							<Icon
								icon={Checkmark}
								size={16}
								class="text-(--cds-icon-on-color)"
							/>
						)}
					</div>
				</div>
				{local.label && (
					<span class="text-sm text-(--cds-text-primary) select-none">
						{local.label}
					</span>
				)}
			</label>
			{local.helperText && !local.error && (
				<p class="text-xs text-(--cds-text-helper) ml-7">
					{local.helperText}
				</p>
			)}
			{local.error && (
				<p class="text-xs text-(--cds-text-error) ml-7">
					{local.error}
				</p>
			)}
		</div>
	)
}

import { type Component, createSignal, splitProps } from "solid-js"
import type { JSX } from "solid-js"
import Add from "@carbon/icons/es/add/16"
import Subtract from "@carbon/icons/es/subtract/16"
import { Icon } from "./Icon"

interface NumberInputProps
	extends
		Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
	label?: string
	helperText?: string
	error?: string
	unit?: string
	min?: number
	max?: number
	step?: number
	value?: number
	onChange?: (value: number) => void
}

export const NumberInput: Component<NumberInputProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"helperText",
		"error",
		"unit",
		"min",
		"max",
		"step",
		"value",
		"onChange",
		"class",
	])

	const [val, setVal] = createSignal(local.value ?? 0)

	const clamp = (n: number) => {
		if (local.min !== undefined && n < local.min) return local.min
		if (local.max !== undefined && n > local.max) return local.max
		return n
	}

	const update = (n: number) => {
		const clamped = clamp(n)
		setVal(clamped)
		local.onChange?.(clamped)
	}

	return (
		<div class={["flex flex-col gap-1 w-full", local.class].join(" ")}>
			{local.label && (
				<label class="text-xs font-medium text-(--cds-text-secondary)">
					{local.label}
				</label>
			)}
			<div
				class={[
					"flex items-center bg-(--cds-field-01) border-b-2 h-10 transition-colors duration-100",
					"focus-within:border-(--cds-focus) hover:bg-(--cds-field-hover-01)",
					local.error
						? "border-(--cds-support-error)"
						: "border-(--cds-border-strong-01)",
				].join(" ")}
			>
				<button
					type="button"
					onClick={() => update(val() - (local.step ?? 1))}
					class="w-10 h-full flex items-center justify-center text-(--cds-text-secondary) hover:bg-(--cds-background-hover) transition-colors shrink-0"
				>
					<Icon icon={Subtract} size={16} />
				</button>
				<input
					type="number"
					value={val()}
					min={local.min}
					max={local.max}
					step={local.step ?? 1}
					onInput={(e) => update(Number(e.currentTarget.value))}
					class="flex-1 h-full text-center bg-transparent outline-none text-sm text-(--cds-text-primary) [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
					{...rest}
				/>
				{local.unit && (
					<span class="px-2 text-xs text-(--cds-text-secondary) shrink-0">
						{local.unit}
					</span>
				)}
				<button
					type="button"
					onClick={() => update(val() + (local.step ?? 1))}
					class="w-10 h-full flex items-center justify-center text-(--cds-text-secondary) hover:bg-(--cds-background-hover) transition-colors shrink-0"
				>
					<Icon icon={Add} size={16} />
				</button>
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

import { type Component, createSignal, splitProps } from "solid-js"
import type { JSX } from "solid-js"

interface SearchProps
	extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "onInput"> {
	label?: string
	onValue?: (value: string) => void
	onClear?: () => void
}

export const Search: Component<SearchProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"label",
		"onValue",
		"onClear",
		"class",
		"value",
	])
	const [val, setVal] = createSignal((local.value as string) ?? "")

	const handleInput: JSX.EventHandler<HTMLInputElement, InputEvent> = (e) => {
		setVal(e.currentTarget.value)
		local.onValue?.(e.currentTarget.value)
	}

	const clear = () => {
		setVal("")
		local.onValue?.("")
		local.onClear?.()
	}

	return (
		<div class={["relative flex items-center", local.class].join(" ")}>
			<span class="absolute left-3 text-(--cds-icon-secondary) pointer-events-none">
				⌕
			</span>
			<input
				type="search"
				aria-label={local.label ?? "Search"}
				placeholder={local.label ?? "Search"}
				value={val()}
				onInput={handleInput}
				class="w-full h-10 pl-9 pr-9 bg-(--cds-field-01) border-b border-(--cds-border-strong-01) text-sm text-(--cds-text-primary) placeholder:text-(--cds-text-placeholder) focus:outline-none focus:border-(--cds-focus) transition-colors duration-100"
				{...rest}
			/>
			{val() && (
				<button
					onClick={clear}
					aria-label="Clear search"
					class="absolute right-3 text-(--cds-icon-secondary) hover:text-(--cds-icon-primary) transition-colors duration-100 cursor-pointer"
				>
					✕
				</button>
			)}
		</div>
	)
}

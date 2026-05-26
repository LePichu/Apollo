import { type Component, createSignal, For, type JSX } from "solid-js"

interface SwitcherItem {
	value: string
	label?: string
	icon?: JSX.Element
}

interface ContentSwitcherProps {
	items: SwitcherItem[]
	defaultValue?: string
	size?: "sm" | "md" | "lg"
	onChange?: (value: string) => void
	activeClass?: string
	inactiveClass?: string
	class?: string
}

export const ContentSwitcher: Component<ContentSwitcherProps> = (props) => {
	const [active, setActive] = createSignal(
		props.defaultValue ?? props.items[0]?.value,
	)

	const select = (value: string) => {
		setActive(value)
		props.onChange?.(value)
	}

	const buttonSize = () => ({
		sm: "h-8 text-xs px-3",
		md: "h-12 text-sm px-4",
		lg: "h-16 text-base px-5",
	}[props.size ?? "md"])

	return (
		<div
			role="tablist"
			class={[
				"flex w-full border border-(--cds-border-subtle-01) overflow-hidden divide-x divide-(--cds-border-subtle-01)",
				props.class,
			].join(" ")}
		>
			<For each={props.items}>
				{(item) => (
					<button
						role="tab"
						aria-selected={active() === item.value}
						onClick={() => select(item.value)}
						class={[
							"relative flex-1 flex items-center justify-center gap-2 transition-colors duration-100 cursor-pointer",
							buttonSize(),
							active() === item.value
								? [
									"bg-(--cds-layer-02) text-(--cds-text-primary) font-medium",
									props.activeClass,
								].join(" ")
								: [
									"bg-(--cds-layer-01) text-(--cds-text-secondary) hover:bg-(--cds-layer-hover-01) hover:text-(--cds-text-primary)",
									props.inactiveClass,
								].join(" "),
						].join(" ")}
					>
						{item.icon && item.icon}
						{item.label && item.label}
					</button>
				)}
			</For>
		</div>
	)
}

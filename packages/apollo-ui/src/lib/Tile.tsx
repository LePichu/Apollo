import { type Component, createSignal, type JSX, Show } from "solid-js"
import { Animate } from "./Animate"

type TileVariant = "default" | "clickable" | "selectable" | "expandable"

interface TileProps {
	variant?: TileVariant
	selected?: boolean
	onSelect?: (selected: boolean) => void
	onClick?: () => void
	expanded?: boolean
	expandedContent?: JSX.Element
	class?: string
	children?: JSX.Element
}

export const Tile: Component<TileProps> = (props) => {
	const [expanded, setExpanded] = createSignal(props.expanded ?? false)
	const [selected, setSelected] = createSignal(props.selected ?? false)

	const base =
		"p-4 bg-(--cds-layer-01) border border-(--cds-border-subtle-00) transition-all duration-150"

	if (props.variant === "clickable") {
		return (
			<button
				onClick={props.onClick}
				class={[
					base,
					"w-full text-left hover:bg-(--cds-layer-hover-01) active:bg-(--cds-layer-active-01) cursor-pointer",
					props.class,
				].join(" ")}
			>
				{props.children}
			</button>
		)
	}

	if (props.variant === "selectable") {
		const toggle = () => {
			const next = !selected()
			setSelected(next)
			props.onSelect?.(next)
		}
		return (
			<button
				role="checkbox"
				aria-checked={selected()}
				onClick={toggle}
				class={[
					base,
					"w-full text-left cursor-pointer",
					selected()
						? "border-(--cds-border-interactive) bg-(--cds-background-selected)"
						: "hover:bg-(--cds-layer-hover-01)",
					props.class,
				].join(" ")}
			>
				<div class="flex items-start justify-between gap-2">
					{props.children}
					<span
						class={[
							"text-lg transition-colors duration-100",
							selected()
								? "text-(--cds-interactive)"
								: "text-(--cds-border-strong-01)",
						].join(" ")}
					>
						{selected() ? "◉" : "○"}
					</span>
				</div>
			</button>
		)
	}

	if (props.variant === "expandable") {
		return (
			<div class={[base, props.class].join(" ")}>
				<button
					onClick={() => setExpanded((e) => !e)}
					class="w-full flex items-center justify-between text-left cursor-pointer"
					aria-expanded={expanded()}
				>
					{props.children}
					<span
						class={[
							"text-(--cds-icon-secondary) transition-transform duration-200",
							expanded() ? "rotate-180" : "",
						].join(" ")}
					>
						▾
					</span>
				</button>
				<Animate variant="slide-up" when={expanded()} duration={0.15}>
					<div class="pt-4 border-t border-(--cds-border-subtle-00) mt-4">
						{props.expandedContent}
					</div>
				</Animate>
			</div>
		)
	}

	return <div class={[base, props.class].join(" ")}>{props.children}</div>
}

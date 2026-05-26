import { type Component, createSignal, For, type JSX } from "solid-js"
import { Animate } from "./Animate"

interface TabItem {
	value: string
	label: string
	content: JSX.Element
	disabled?: boolean
}

interface TabsProps {
	items: TabItem[]
	defaultValue?: string
	class?: string
}

export const Tabs: Component<TabsProps> = (props) => {
	const [active, setActive] = createSignal(
		props.defaultValue ?? props.items[0]?.value,
	)

	return (
		<div class={props.class}>
			<div
				role="tablist"
				class="flex border-b border-(--cds-border-subtle-00)"
			>
				<For each={props.items}>
					{(item) => (
						<button
							role="tab"
							aria-selected={active() === item.value}
							aria-controls={`tab-panel-${item.value}`}
							id={`tab-${item.value}`}
							disabled={item.disabled}
							onClick={() => setActive(item.value)}
							class={[
								"px-4 h-10 text-sm border-b-2 transition-colors duration-100 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
								active() === item.value
									? "border-(--cds-border-interactive) text-(--cds-text-primary) font-medium"
									: "border-transparent text-(--cds-text-secondary) hover:text-(--cds-text-primary) hover:bg-(--cds-background-hover)",
							].join(" ")}
						>
							{item.label}
						</button>
					)}
				</For>
			</div>
			<For each={props.items}>
				{(item) => (
					<div
						role="tabpanel"
						id={`tab-panel-${item.value}`}
						aria-labelledby={`tab-${item.value}`}
						hidden={active() !== item.value}
						class="pt-4"
					>
						<Animate variant="fade" duration={0.12}>
							{item.content}
						</Animate>
					</div>
				)}
			</For>
		</div>
	)
}

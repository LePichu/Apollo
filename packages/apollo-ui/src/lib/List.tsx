import { type Component, For, type JSX } from "solid-js"

interface ListItem {
	id: string | number
	label: string
	description?: string
	icon?: JSX.Element
	action?: JSX.Element
}

interface ListProps {
	items: ListItem[]
	bordered?: boolean
	class?: string
}

export const List: Component<ListProps> = (props) => {
	return (
		<ul
			class={[
				"w-full divide-y divide-(--cds-border-subtle-00)",
				props.bordered ? "border border-(--cds-border-subtle-00)" : "",
				props.class,
			].join(" ")}
		>
			<For each={props.items}>
				{(item) => (
					<li class="flex items-center gap-3 px-4 py-3 bg-(--cds-layer-01) hover:bg-(--cds-layer-hover-01) transition-colors duration-100">
						{item.icon && (
							<span class="text-(--cds-icon-secondary) shrink-0">
								{item.icon}
							</span>
						)}
						<div class="flex-1 min-w-0">
							<p class="text-sm font-medium text-(--cds-text-primary) truncate">
								{item.label}
							</p>
							{item.description && (
								<p class="text-xs text-(--cds-text-secondary) truncate">
									{item.description}
								</p>
							)}
						</div>
						{item.action && (
							<span class="shrink-0">{item.action}</span>
						)}
					</li>
				)}
			</For>
		</ul>
	)
}

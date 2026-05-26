import { type Component } from "solid-js"
import CorvuAccordion from "@corvu/accordion"

interface AccordionItem {
	value: string
	trigger: string
	content: string | Component
}

interface AccordionProps {
	items: AccordionItem[]
	multiple?: boolean
}

export const Accordion: Component<AccordionProps> = (props) => {
	return (
		<CorvuAccordion multiple={props.multiple ?? false}>
			{props.items.map((item) => (
				<CorvuAccordion.Item value={item.value}>
					<div class="border-b border-(--cds-border-subtle-00)">
						<h3>
							<CorvuAccordion.Trigger
								as="button"
								class="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-left text-(--cds-text-primary) hover:bg-(--cds-layer-hover-01) transition-colors duration-100 cursor-pointer"
							>
								{item.trigger}
								<span class="text-(--cds-icon-secondary) transition-transform duration-150 data-expanded:rotate-180">
									▾
								</span>
							</CorvuAccordion.Trigger>
						</h3>
						<CorvuAccordion.Content
							as="div"
							class="overflow-hidden data-expanded:animate-[corvu-expand_120ms_ease-out] data-collapsed:animate-[corvu-collapse_120ms_ease-in]"
						>
							<div class="px-4 py-3 text-sm text-(--cds-text-secondary)">
								{typeof item.content === "string"
									? item.content
									: <item.content />}
							</div>
						</CorvuAccordion.Content>
					</div>
				</CorvuAccordion.Item>
			))}
		</CorvuAccordion>
	)
}

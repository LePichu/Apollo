import { type Component } from "solid-js"
import type { JSX } from "solid-js"
import CorvuTooltip from "@corvu/tooltip"

interface TooltipProps {
	label: string
	children: JSX.Element
	placement?: "top" | "bottom" | "left" | "right"
}

export const Tooltip: Component<TooltipProps> = (props) => {
	return (
		<CorvuTooltip
			placement={props.placement ?? "top"}
			openDelay={100}
			floatingOptions={{
				offset: 8,
				flip: true,
				shift: true,
				arrow: 4,
			}}
		>
			<CorvuTooltip.Trigger as="div" class="inline-flex">
				{props.children}
			</CorvuTooltip.Trigger>
			<CorvuTooltip.Portal>
				<CorvuTooltip.Content class="z-50 px-2 py-1 text-xs font-medium text-white bg-neutral-900 data-open:animate-[tooltip-in_100ms_ease-out] data-closed:animate-[tooltip-out_100ms_ease-in]">
					{props.label}
					<CorvuTooltip.Arrow size={8} class="text-neutral-900" />
				</CorvuTooltip.Content>
			</CorvuTooltip.Portal>
		</CorvuTooltip>
	)
}

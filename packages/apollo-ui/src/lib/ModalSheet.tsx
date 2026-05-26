import { type Component, type JSX, Show } from "solid-js"
import CorvuDrawer from "@corvu/drawer"

interface ModalSheetProps {
	trigger?: JSX.Element
	title: string
	description?: string
	children: JSX.Element
	size?: "sm" | "md" | "lg" | "full"
	open?: boolean
	onOpenChange?: (open: boolean) => void
	hideHeader?: boolean
	noPadding?: boolean
}

const sizeClasses: Record<NonNullable<ModalSheetProps["size"]>, string> = {
	sm: "max-h-[30vh]",
	md: "max-h-[50vh]",
	lg: "max-h-[80vh]",
	full: "h-dvh max-h-dvh",
}

export const ModalSheet: Component<ModalSheetProps> = (props) => {
	return (
		<CorvuDrawer
			breakPoints={[0.75]}
			open={props.open}
			onOpenChange={props.onOpenChange}
		>
			{(ctx) => (
				<>
					<Show when={props.trigger !== undefined}>
						<CorvuDrawer.Trigger as="div">
							{props.trigger}
						</CorvuDrawer.Trigger>
					</Show>
					<CorvuDrawer.Portal>
						<CorvuDrawer.Overlay
							class="fixed inset-0 z-40 data-transitioning:transition-colors data-transitioning:duration-500 data-transitioning:ease-[cubic-bezier(0.32,0.72,0,1)]"
							style={{
								"background-color": `rgb(0 0 0 / ${
									0.5 * ctx.openPercentage
								})`,
							}}
						/>
						<CorvuDrawer.Content
							class={[
								"fixed inset-x-0 bottom-0 z-50 flex flex-col bg-(--cds-background) shadow-2xl",
								"after:absolute after:inset-x-0 after:top-[calc(100%-1px)] after:h-1/2 after:bg-(--cds-background)",
								"data-transitioning:transition-transform data-transitioning:duration-500 data-transitioning:ease-[cubic-bezier(0.32,0.72,0,1)]",
								"md:select-none",
								sizeClasses[props.size ?? "md"],
							].join(" ")}
						>
							{}
							<Show when={props.size !== "full"}>
								<div class="flex justify-center pt-3 pb-1 shrink-0">
									<div class="w-10 h-1 rounded-full bg-(--cds-border-subtle-01)" />
								</div>
							</Show>

							<Show when={!props.hideHeader}>
								<div class="flex items-center justify-between px-6 py-4 border-b border-(--cds-border-subtle-00) shrink-0">
									<div>
										<CorvuDrawer.Label class="text-base font-semibold text-(--cds-text-primary)">
											{props.title}
										</CorvuDrawer.Label>
										{props.description && (
											<CorvuDrawer.Description class="mt-0.5 text-sm text-(--cds-text-secondary)">
												{props.description}
											</CorvuDrawer.Description>
										)}
									</div>
									<CorvuDrawer.Close class="text-(--cds-icon-secondary) hover:text-(--cds-icon-primary) transition-colors duration-100 cursor-pointer p-1">
										✕
									</CorvuDrawer.Close>
								</div>
							</Show>

							<div
								class={[
									"flex-1 min-h-0",
									props.noPadding
										? "overflow-hidden"
										: "overflow-y-auto px-6 py-4",
								].join(" ")}
							>
								{props.children}
							</div>
						</CorvuDrawer.Content>
					</CorvuDrawer.Portal>
				</>
			)}
		</CorvuDrawer>
	)
}

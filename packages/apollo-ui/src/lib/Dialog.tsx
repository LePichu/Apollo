import { type Component, Show } from "solid-js"
import type { JSX } from "solid-js"
import CorvuDialog from "@corvu/dialog"
import { Motion, Presence } from "solid-motionone"

interface DialogProps {
	trigger: JSX.Element
	title: string
	description?: string
	children: JSX.Element
}

export const Dialog: Component<DialogProps> = (props) => {
	return (
		<CorvuDialog>
			{(ctx) => (
				<>
					<CorvuDialog.Trigger as="div">
						{props.trigger}
					</CorvuDialog.Trigger>
					<CorvuDialog.Portal>
						<Presence>
							<Show when={ctx.open}>
								<Motion
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.15 }}
									class="fixed inset-0 bg-black/50 z-40"
								/>
							</Show>
						</Presence>
						<Presence exitBeforeEnter>
							<Show when={ctx.open}>
								<Motion
									initial={{ opacity: 0, scale: 0.96, y: -6 }}
									animate={{ opacity: 1, scale: 1, y: 0 }}
									exit={{ opacity: 0, scale: 0.96, y: -6 }}
									transition={{
										duration: 0.15,
										easing: "ease-out",
									}}
									class="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-(--cds-background) p-6 shadow-lg"
								>
									<CorvuDialog.Label class="text-base font-semibold text-(--cds-text-primary)">
										{props.title}
									</CorvuDialog.Label>
									{props.description && (
										<CorvuDialog.Description class="mt-1 text-sm text-(--cds-text-secondary)">
											{props.description}
										</CorvuDialog.Description>
									)}
									<div class="mt-4">{props.children}</div>
									<CorvuDialog.Close class="absolute top-4 right-4 text-(--cds-icon-secondary) hover:text-(--cds-icon-primary) transition-colors cursor-pointer">
										✕
									</CorvuDialog.Close>
								</Motion>
							</Show>
						</Presence>
					</CorvuDialog.Portal>
				</>
			)}
		</CorvuDialog>
	)
}

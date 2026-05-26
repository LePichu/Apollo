import { type Component, For } from "solid-js"

interface RadioOption {
	value: string
	label: string
	helperText?: string
	disabled?: boolean
}

interface RadioGroupProps {
	options: RadioOption[]
	value?: string
	name: string
	label?: string
	orientation?: "horizontal" | "vertical"
	onChange?: (value: string) => void
	class?: string
}

export const RadioGroup: Component<RadioGroupProps> = (props) => {
	return (
		<fieldset
			class={["flex flex-col gap-1 border-none p-0 m-0", props.class]
				.join(" ")}
		>
			{props.label && (
				<legend class="text-xs font-medium text-(--cds-text-secondary) mb-2">
					{props.label}
				</legend>
			)}
			<div
				class={[
					"flex gap-3",
					props.orientation === "horizontal"
						? "flex-row flex-wrap"
						: "flex-col",
				].join(" ")}
			>
				<For each={props.options}>
					{(option) => (
						<label
							class={[
								"flex items-center gap-3 cursor-pointer group",
								option.disabled
									? "opacity-50 cursor-not-allowed"
									: "",
							].join(" ")}
						>
							<div class="relative flex items-center justify-center shrink-0">
								<input
									type="radio"
									name={props.name}
									value={option.value}
									checked={props.value === option.value}
									disabled={option.disabled}
									onChange={() =>
										props.onChange?.(option.value)}
									class="peer sr-only"
								/>
								<div
									class={[
										"w-4 h-4 rounded-full border-2 transition-all duration-100 flex items-center justify-center",
										props.value === option.value
											? "border-(--cds-interactive)"
											: "border-(--cds-border-strong-01) group-hover:border-(--cds-border-interactive)",
									].join(" ")}
								>
									{props.value === option.value && (
										<div class="w-2 h-2 rounded-full bg-(--cds-interactive)" />
									)}
								</div>
							</div>
							<div class="flex flex-col">
								<span class="text-sm text-(--cds-text-primary) select-none">
									{option.label}
								</span>
								{option.helperText && (
									<span class="text-xs text-(--cds-text-helper)">
										{option.helperText}
									</span>
								)}
							</div>
						</label>
					)}
				</For>
			</div>
		</fieldset>
	)
}

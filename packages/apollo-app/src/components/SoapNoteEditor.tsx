import { type Component } from "solid-js"

export interface SoapFields {
	subjective: string
	objective: string
	assessment: string
	plan: string
}

const FIELDS: { key: keyof SoapFields; label: string }[] = [
	{ key: "subjective", label: "Subjective" },
	{ key: "objective", label: "Objective" },
	{ key: "assessment", label: "Assessment" },
	{ key: "plan", label: "Plan" },
]

export const SoapNoteEditor: Component<{
	fields: SoapFields
	onChange: (k: keyof SoapFields, v: string) => void
	readonly?: boolean
}> = (props) => (
	<div class="flex flex-col gap-4">
		{FIELDS.map(({ key, label }) => (
			<div class="flex flex-col gap-1">
				<label class="text-xs font-semibold text-text-secondary">
					{label}
				</label>
				<textarea
					rows={4}
					value={props.fields[key]}
					onInput={(e) =>
						props.onChange(
							key,
							(e.target as HTMLTextAreaElement).value,
						)}
					disabled={props.readonly}
					class={[
						"w-full px-3 py-2 font-mono text-sm text-text-primary bg-field",
						"border border-border-strong rounded-sm resize-y outline-none",
						"focus:border-interactive leading-relaxed",
						props.readonly ? "opacity-60 cursor-not-allowed" : "",
					].join(" ")}
				/>
			</div>
		))}
	</div>
)

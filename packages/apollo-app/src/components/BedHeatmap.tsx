import { type Component, For } from "solid-js"

export type BedStatus =
	| "Available"
	| "Occupied"
	| "PendingDischarge"
	| "Maintenance"
export interface Bed {
	bed_id: string
	room: string
	status: BedStatus
}

const BG_CLASS: Record<BedStatus, string> = {
	Available: "bg-success",
	Occupied: "bg-danger",
	PendingDischarge: "bg-warning",
	Maintenance: "bg-layer-03 border border-border-subtle",
}
const TEXT_CLASS: Record<BedStatus, string> = {
	Available: "text-white",
	Occupied: "text-white",
	PendingDischarge: "text-text-primary",
	Maintenance: "text-text-secondary",
}

export const BedHeatmap: Component<{ beds: Bed[] }> = (props) => (
	<div>
		<div
			class="grid gap-1.5"
			style={{
				"grid-template-columns": "repeat(auto-fill, minmax(80px, 1fr))",
			}}
		>
			<For each={props.beds}>
				{(bed) => (
					<div
						class={`h-14 rounded-sm flex flex-col items-center justify-center gap-0.5 ${
							BG_CLASS[bed.status]
						}`}
					>
						<span
							class={`font-mono text-xs font-semibold ${
								TEXT_CLASS[bed.status]
							}`}
						>
							{bed.room}
						</span>
						<span
							class={`text-[0.5rem] opacity-85 ${
								TEXT_CLASS[bed.status]
							}`}
						>
							{bed.status}
						</span>
					</div>
				)}
			</For>
		</div>

		<div class="flex flex-wrap gap-3 mt-3">
			{(Object.entries(BG_CLASS) as [BedStatus, string][]).map((
				[s, cls],
			) => (
				<div class="flex items-center gap-1.5 text-xs text-text-secondary">
					<div class={`w-3 h-3 rounded-sm ${cls}`} />
					{s}
				</div>
			))}
		</div>
	</div>
)

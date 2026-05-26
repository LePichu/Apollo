import { type Component, For } from "solid-js"

type BedStatus = "Available" | "Occupied" | "PendingDischarge" | "Maintenance"
interface Bed {
	bed_id: string
	room: string
	status: BedStatus
}

const cls: Record<BedStatus, string> = {
	Available: "bg-(--cds-support-success) text-white",
	Occupied: "bg-(--cds-support-error) text-white",
	PendingDischarge: "bg-(--cds-support-warning) text-(--cds-text-primary)",
	Maintenance:
		"bg-(--cds-layer-02) border border-(--cds-border-subtle-01) text-(--cds-text-secondary)",
}

export const BedHeatmap: Component<{ beds: Bed[] }> = (props) => (
	<div>
		<div
			class="grid gap-2"
			style={{
				"grid-template-columns": "repeat(auto-fill, minmax(80px, 1fr))",
			}}
		>
			<For each={props.beds}>
				{(bed) => (
					<div
						class={[
							"flex flex-col items-center justify-center h-16 rounded text-xs font-medium",
							cls[bed.status],
						].join(" ")}
					>
						<span class="mono font-semibold">{bed.room}</span>
						<span class="opacity-80 text-[10px]">{bed.status}</span>
					</div>
				)}
			</For>
		</div>
		<div class="flex flex-wrap gap-4 mt-4">
			{(Object.keys(cls) as BedStatus[]).map((s) => (
				<div class="flex items-center gap-2 text-xs text-(--cds-text-secondary)">
					<div class={["w-3 h-3 rounded-sm", cls[s]].join(" ")} />
					{s}
				</div>
			))}
		</div>
	</div>
)

import { type Component, createSignal, For, onCleanup, onMount } from "solid-js"
import { apiFetch } from "~/lib/api"
import { type Bed, BedHeatmap } from "~/components/BedHeatmap"

const AssetMap: Component = () => {
	const [beds, setBeds] = createSignal<Bed[]>([])
	let timer: ReturnType<typeof setInterval>

	const load = () => apiFetch<Bed[]>("/api/v1/beds").then(setBeds)
	onMount(() => {
		load()
		timer = setInterval(load, 10_000)
	})
	onCleanup(() => clearInterval(timer))

	const rooms = () => [...new Set(beds().map((b) => b.room))].sort()
	const bedOf = (room: string) => beds().find((b) => b.room === room)

	const COLOR: Record<string, string> = {
		Available: "var(--cds-support-success)",
		Occupied: "var(--cds-support-error)",
		PendingDischarge: "var(--cds-support-warning)",
		Maintenance: "var(--cds-layer-03)",
	}

	const half = () => Math.ceil(rooms().length / 2)

	return (
		<div>
			<h1 class="font-serif text-3xl font-semibold text-text-primary mb-6">
				Asset Map
			</h1>

			<div class="bg-layer-02 border border-border-subtle rounded-sm p-5 mb-6 overflow-auto">
				<svg width="100%" viewBox="0 0 820 420" class="max-h-[420px]">
					<rect
						x="10"
						y="10"
						width="800"
						height="400"
						fill="none"
						stroke="var(--cds-border-strong-01)"
						stroke-width="2"
						rx="2"
					/>
					<rect
						x="10"
						y="185"
						width="800"
						height="50"
						fill="var(--cds-layer-03)"
						stroke="var(--cds-border-subtle-00)"
						stroke-width="1"
					/>
					<text
						x="410"
						y="215"
						text-anchor="middle"
						font-size="11"
						fill="var(--cds-text-helper)"
						font-family="IBM Plex Mono, monospace"
					>
						Corridor
					</text>

					<For each={rooms().slice(0, half())}>
						{(room, i) => {
							const bed = bedOf(room)
							const x = 20 + i() * 125, y = 25
							return (
								<>
									<rect
										x={x}
										y={y}
										width={110}
										height={140}
										fill={COLOR[
											bed?.status ?? "Maintenance"
										] ?? "var(--cds-layer-03)"}
										stroke="var(--cds-border-subtle-01)"
										stroke-width="1"
										rx="2"
										opacity="0.9"
									/>
									<text
										x={x + 55}
										y={y + 62}
										text-anchor="middle"
										font-size="13"
										font-weight="600"
										fill="white"
										font-family="IBM Plex Mono, monospace"
									>
										{room}
									</text>
									<text
										x={x + 55}
										y={y + 80}
										text-anchor="middle"
										font-size="9"
										fill="white"
										font-family="IBM Plex Sans, sans-serif"
										opacity="0.9"
									>
										{bed?.status ?? "—"}
									</text>
								</>
							)
						}}
					</For>

					<For each={rooms().slice(half())}>
						{(room, i) => {
							const bed = bedOf(room)
							const x = 20 + i() * 125, y = 245
							return (
								<>
									<rect
										x={x}
										y={y}
										width={110}
										height={140}
										fill={COLOR[
											bed?.status ?? "Maintenance"
										] ?? "var(--cds-layer-03)"}
										stroke="var(--cds-border-subtle-01)"
										stroke-width="1"
										rx="2"
										opacity="0.9"
									/>
									<text
										x={x + 55}
										y={y + 62}
										text-anchor="middle"
										font-size="13"
										font-weight="600"
										fill="white"
										font-family="IBM Plex Mono, monospace"
									>
										{room}
									</text>
									<text
										x={x + 55}
										y={y + 80}
										text-anchor="middle"
										font-size="9"
										fill="white"
										font-family="IBM Plex Sans, sans-serif"
										opacity="0.9"
									>
										{bed?.status ?? "—"}
									</text>
								</>
							)
						}}
					</For>
				</svg>
			</div>

			<h2 class="text-xs font-semibold text-text-secondary uppercase tracking-widest mb-3">
				Bed List
			</h2>
			<BedHeatmap beds={beds()} />
		</div>
	)
}

export default AssetMap

import { type Component, createSignal, For, onCleanup, onMount } from "solid-js"
import { apiFetch } from "~/lib/api"
import { TelemetryCard } from "~/components/TelemetryCard"
import { type Bed, BedHeatmap } from "~/components/BedHeatmap"

interface NodeApiRow {
	node_id: string
	room: string
	firmware_version: string
	is_online: boolean
	last_seen_text: string | null
	temperature_c: number | null
	humidity_pct: number | null
	telemetry_ts_text?: string | null
}

interface NodeState {
	node_id: string
	room: string
	temperature_c: number | null
	humidity_pct: number | null
	is_online: boolean
	last_seen: number | null
}

interface AlertItem {
	id: string
	severity: string
	category: string
	message: string
	ts: number
}

const toMillis = (value?: string | null): number | null => {
	if (!value) return null
	const parsed = Date.parse(value)
	return Number.isNaN(parsed) ? null : parsed
}

const normalizeNode = (n: NodeApiRow): NodeState => ({
	node_id: n.node_id,
	room: n.room,
	temperature_c: n.temperature_c,
	humidity_pct: n.humidity_pct,
	is_online: n.is_online,
	last_seen: toMillis(n.telemetry_ts_text) ?? toMillis(n.last_seen_text),
})

const Dashboard: Component = () => {
	const [nodes, setNodes] = createSignal<Map<string, NodeState>>(new Map())
	const [alerts, setAlerts] = createSignal<AlertItem[]>([])
	const [beds, setBeds] = createSignal<Bed[]>([])

	let nodeTimer: ReturnType<typeof setInterval> | undefined

	const loadNodes = async () => {
		const rawNodes = await apiFetch<NodeApiRow[]>("/api/v1/nodes")
		setNodes(new Map(rawNodes.map((n) => [n.node_id, normalizeNode(n)])))
	}

	const loadBeds = async () => {
		const rawBeds = await apiFetch<Bed[]>("/api/v1/beds")
		setBeds(rawBeds)
	}

	onMount(async () => {
		await Promise.all([loadNodes(), loadBeds()])
		nodeTimer = setInterval(loadNodes, 1000)
	})

	onCleanup(() => {
		if (nodeTimer) clearInterval(nodeTimer)
	})

	const SEVERITY: Record<string, string> = {
		critical: "bg-danger text-white",
		warning: "bg-warning text-text-primary",
	}

	return (
		<div>
			<h1 class="mb-6 font-serif text-3xl font-semibold text-text-primary">
				Dashboard
			</h1>

			<div
				class="grid gap-6 items-start"
				style={{ "grid-template-columns": "2fr 1fr" }}
			>
				<div class="flex flex-col gap-6">
					<section>
						<h2 class="mb-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
							Room Telemetry
						</h2>

						<div
							class="grid gap-3"
							style={{
								"grid-template-columns":
									"repeat(auto-fill, minmax(200px, 1fr))",
							}}
						>
							<For
								each={[...nodes().values()]}
								fallback={
									<p class="text-sm text-text-helper">
										No nodes registered.
									</p>
								}
							>
								{(n) => (
									<TelemetryCard
										nodeId={n.node_id}
										room={n.room}
										temperatureC={n.temperature_c}
										humidityPct={n.humidity_pct}
										isOnline={n.is_online}
										lastSeen={n.last_seen}
									/>
								)}
							</For>
						</div>
					</section>

					<section>
						<h2 class="mb-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
							Bed Status
						</h2>
						<BedHeatmap beds={beds()} />
					</section>
				</div>

				<div>
					<section>
						<h2 class="mb-3 text-xs font-semibold uppercase tracking-widest text-text-secondary">
							Alerts
						</h2>

						<div class="max-h-600px overflow-y-auto rounded-sm border border-border-subtle bg-layer-02">
							<For
								each={alerts()}
								fallback={
									<p class="p-6 text-center text-sm text-text-helper">
										No alerts.
									</p>
								}
							>
								{(a) => (
									<div class="flex flex-col gap-1 border-b border-border-subtle-0 px-4 py-3">
										<div class="flex items-center gap-2">
											<span
												class={`rounded-full px-1.5 py-px text-0.625rem font-bold uppercase tracking-wider ${
													SEVERITY[a.severity] ??
														"bg-layer-03 text-text-secondary"
												}`}
											>
												{a.severity}
											</span>
											<span class="text-xs text-text-secondary">
												{a.category}
											</span>
										</div>

										<p class="text-sm text-text-primary">
											{a.message}
										</p>

										<span class="font-mono text-0.625rem text-text-helper">
											{new Date(a.ts).toLocaleString()}
										</span>
									</div>
								)}
							</For>
						</div>
					</section>
				</div>
			</div>
		</div>
	)
}

export default Dashboard

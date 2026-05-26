import { type Component, createSignal, For, onMount } from "solid-js"
import { apiFetch } from "~/lib/api"
import { UPlotChart } from "~/components/UPlotChart"

interface Unit {
	id: string
	name: string
	location: string
	current_temp: number
	min_threshold: number
	max_threshold: number
}
interface Reading {
	ts: number
	temperature_c: number
}

const ColdChain: Component = () => {
	const [units, setUnits] = createSignal<Unit[]>([])
	const [history, setHistory] = createSignal<Record<string, Reading[]>>({})

	onMount(async () => {
		const u = await apiFetch<Unit[]>("/api/v1/coldchain")
		setUnits(u)
		const results = await Promise.all(
			u.map((x) =>
				apiFetch<Reading[]>(`/api/v1/coldchain/${x.id}/history`)
			),
		)
		const h: Record<string, Reading[]> = {}
		u.forEach((x, i) => {
			h[x.id] = results[i]
		})
		setHistory(h)
	})

	const oor = (u: Unit) =>
		u.current_temp < u.min_threshold || u.current_temp > u.max_threshold
	const chartData = (id: string): [number[], number[]] => {
		const h = history()[id] ?? []
		return [h.map((r) => r.ts / 1000), h.map((r) => r.temperature_c)]
	}

	return (
		<div>
			<h1 class="font-serif text-3xl font-semibold text-text-primary mb-6">
				Cold Chain
			</h1>
			<div
				class="grid gap-4"
				style={{
					"grid-template-columns":
						"repeat(auto-fill, minmax(360px, 1fr))",
				}}
			>
				<For
					each={units()}
					fallback={
						<p class="text-sm text-text-helper">
							No units registered.
						</p>
					}
				>
					{(unit) => (
						<div
							class={[
								"bg-layer-02 rounded-sm p-5",
								oor(unit)
									? "border-2 border-danger"
									: "border border-border-subtle",
							].join(" ")}
						>
							<div class="flex justify-between mb-3">
								<div>
									<div class="text-sm font-semibold text-text-primary">
										{unit.name}
									</div>
									<div class="text-xs text-text-secondary mt-0.5">
										{unit.location}
									</div>
								</div>
								{oor(unit) && (
									<span class="text-xs font-bold text-danger uppercase tracking-wider self-start">
										Out of Range
									</span>
								)}
							</div>
							<div class="flex gap-6 mb-4">
								<div>
									<div class="text-xs text-text-secondary mb-0.5">
										Current
									</div>
									<div
										class={`font-mono text-2xl font-semibold ${
											oor(unit)
												? "text-danger"
												: "text-text-primary"
										}`}
									>
										{unit.current_temp.toFixed(1)}°C
									</div>
								</div>
								<div>
									<div class="text-xs text-text-secondary mb-0.5">
										Range
									</div>
									<div class="font-mono text-sm text-text-primary">
										{unit.min_threshold}°C –{" "}
										{unit.max_threshold}°C
									</div>
								</div>
							</div>
							<UPlotChart
								data={chartData(unit.id)}
								series={[{
									label: "Temp (°C)",
									stroke: oor(unit)
										? "var(--cds-support-error)"
										: "var(--cds-interactive)",
								}]}
								height={120}
							/>
						</div>
					)}
				</For>
			</div>
		</div>
	)
}

export default ColdChain

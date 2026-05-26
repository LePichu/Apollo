import type { Component } from "solid-js"

interface TelemetryCardProps {
	nodeId: string
	room: string
	temperatureC: number | null
	humidityPct: number | null
	isOnline: boolean
	lastSeen: number | null
}

export const TelemetryCard: Component<TelemetryCardProps> = (props) => {
	return (
		<article class="bg-layer-02 border border-border-subtle rounded-sm p-4">
			<div class="flex items-start justify-between mb-3 gap-3">
				<div class="min-w-0">
					<p class="text-xs text-text-secondary uppercase tracking-widest truncate">
						{props.room}
					</p>
					<p class="text-sm font-mono text-text-helper truncate">
						{props.nodeId}
					</p>
				</div>

				<span
					class={`shrink-0 text-xs font-semibold uppercase tracking-wider ${
						props.isOnline ? "text-success" : "text-danger"
					}`}
				>
					{props.isOnline ? "Online" : "Offline"}
				</span>
			</div>

			<div class="flex flex-col gap-1">
				<p class="text-2xl font-semibold text-text-primary leading-none">
					{props.temperatureC == null
						? "--.-"
						: props.temperatureC.toFixed(1)}
					°C
				</p>

				<p class="text-sm text-text-secondary">
					Humidity: {props.humidityPct == null
						? "--.-"
						: props.humidityPct.toFixed(1)}
					%
				</p>

				<p class="text-xs text-text-helper">
					{props.lastSeen == null
						? "No recent sample"
						: new Date(props.lastSeen).toLocaleTimeString()}
				</p>
			</div>
		</article>
	)
}

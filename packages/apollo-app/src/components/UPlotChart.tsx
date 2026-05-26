import { type Component, createEffect, onCleanup, onMount } from "solid-js"
import uPlot from "uplot"
import "uplot/dist/uPlot.min.css"

interface Props {
	data: [number[], ...number[][]]
	series: { label: string; stroke: string }[]
	height?: number
}

export const UPlotChart: Component<Props> = (props) => {
	let el!: HTMLDivElement
	let chart: uPlot | null = null

	onMount(() => {
		chart = new uPlot(
			{
				width: el.clientWidth || 400,
				height: props.height ?? 200,
				cursor: { show: false },
				legend: { show: props.series.length > 1 },
				axes: [
					{
						stroke: "var(--cds-text-secondary)",
						grid: { stroke: "var(--cds-border-subtle-00)" },
						ticks: { stroke: "var(--cds-border-subtle-00)" },
						values: (_u, vals) =>
							vals.map((v) =>
								v == null
									? ""
									: new Date(v * 1000).toLocaleTimeString(
										[],
										{ hour: "2-digit", minute: "2-digit" },
									)
							),
					},
					{
						stroke: "var(--cds-text-secondary)",
						grid: { stroke: "var(--cds-border-subtle-00)" },
						ticks: { stroke: "var(--cds-border-subtle-00)" },
					},
				],
				series: [
					{},
					...props.series.map((s) => ({
						label: s.label,
						stroke: s.stroke,
						width: 1.5,
					})),
				],
			},
			props.data as uPlot.AlignedData,
			el,
		)
	})

	createEffect(() => {
		chart?.setData(props.data as uPlot.AlignedData)
	})
	onCleanup(() => chart?.destroy())

	return <div ref={el} class="w-full overflow-hidden" />
}

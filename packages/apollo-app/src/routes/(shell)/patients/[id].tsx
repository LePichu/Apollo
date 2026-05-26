import { type Component, createSignal, For, onMount, Show } from "solid-js"
import { useNavigate, useParams } from "@solidjs/router"
import { apiFetch } from "~/lib/api"
import { UPlotChart } from "~/components/UPlotChart"

interface Patient {
	id: string
	name: string
	dob: string
	room: string
	medications: { name: string; dose: string; frequency: string }[]
}
interface Note {
	id: string
	draft: string
	created_at: string
	verified_at: string | null
}
interface Telemetry {
	ts: number
	temperature_c: number
	humidity_pct: number
}

type Tab = "overview" | "notes" | "telemetry"

const PatientRecord: Component = () => {
	const { id } = useParams()
	const navigate = useNavigate()
	const [patient, setPatient] = createSignal<Patient | null>(null)
	const [notes, setNotes] = createSignal<Note[]>([])
	const [telemetry, setTelemetry] = createSignal<Telemetry[]>([])
	const [tab, setTab] = createSignal<Tab>("overview")

	onMount(async () => {
		const [p, n] = await Promise.all([
			apiFetch<Patient>(`/api/v1/patients/${id}`),
			apiFetch<Note[]>(`/api/v1/patients/${id}/notes`),
		])
		setPatient(p)
		setNotes(n)
	})

	const loadTelemetry = async () => {
		const p = patient()
		if (!p) return
		setTelemetry(
			await apiFetch<Telemetry[]>(
				`/api/v1/telemetry/${p.room}?limit=100`,
			),
		)
	}

	const verifyNote = async (nid: string) => {
		await apiFetch(`/api/v1/patients/${id}/notes/${nid}/verify`, {
			method: "POST",
		})
		setNotes((ns) =>
			ns.map((n) =>
				n.id === nid
					? { ...n, verified_at: new Date().toISOString() }
					: n
			)
		)
	}

	const chartData = (): [number[], number[], number[]] => {
		const t = telemetry()
		return [
			t.map((r) => r.ts / 1000),
			t.map((r) => r.temperature_c),
			t.map((r) => r.humidity_pct),
		]
	}

	const tabCls = (t: Tab) =>
		[
			"h-10 px-5 bg-transparent border-none text-sm cursor-pointer transition-colors duration-100",
			tab() === t
				? "text-interactive border-b-2 border-interactive font-semibold"
				: "text-text-secondary border-b-2 border-transparent hover:text-text-primary",
		].join(" ")

	const thCls =
		"px-3 py-2.5 text-xs font-semibold text-left text-text-secondary uppercase tracking-wider border-b border-border-strong"
	const tdCls =
		"px-3 py-2.5 text-sm text-text-primary border-b border-border-subtle"

	return (
		<Show
			when={patient()}
			fallback={<p class="text-sm text-text-helper">Loading…</p>}
		>
			{(p) => (
				<div>
					<div class="flex items-start justify-between mb-6">
						<div>
							<h1 class="font-serif text-3xl font-semibold text-text-primary mb-1">
								{p().name}
							</h1>
							<span class="font-mono text-xs text-text-helper">
								Room {p().room}
							</span>
						</div>
						<button
							onClick={() => navigate(`/patients/${id}/scribe`)}
							class="h-8 px-4 bg-danger text-white rounded-sm text-sm font-semibold"
						>
							Start Scribe Session
						</button>
					</div>

					<div class="flex border-b border-border-subtle mb-6">
						{(["overview", "notes", "telemetry"] as Tab[]).map((
							t,
						) => (
							<button
								class={tabCls(t)}
								onClick={() => {
									setTab(t)
									if (t === "telemetry") loadTelemetry()
								}}
							>
								{t.charAt(0).toUpperCase() + t.slice(1)}
							</button>
						))}
					</div>

					{}
					<Show when={tab() === "overview"}>
						<div class="grid grid-cols-2 gap-6">
							<div class="bg-layer-02 border border-border-subtle rounded-sm p-5 flex flex-col gap-3">
								{([["Name", p().name], [
									"Date of Birth",
									new Date(p().dob).toLocaleDateString(),
								], ["Room", p().room]] as [string, string][])
									.map(([label, value]) => (
										<div>
											<div class="text-xs text-text-secondary mb-0.5">
												{label}
											</div>
											<div
												class={`text-sm text-text-primary ${
													label === "Room"
														? "font-mono"
														: ""
												}`}
											>
												{value}
											</div>
										</div>
									))}
							</div>

							<div class="bg-layer-02 border border-border-subtle rounded-sm p-5">
								<h3 class="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
									Medications
								</h3>
								<table class="w-full border-collapse">
									<thead>
										<tr>
											{["Name", "Dose", "Frequency"].map((
												h,
											) => <th class={thCls}>{h}</th>)}
										</tr>
									</thead>
									<tbody>
										<For
											each={p().medications}
											fallback={
												<tr>
													<td
														colspan="3"
														class={`${tdCls} text-center text-text-helper`}
													>
														None listed.
													</td>
												</tr>
											}
										>
											{(m) => (
												<tr>
													<td class={tdCls}>
														{m.name}
													</td>
													<td
														class={`${tdCls} font-mono`}
													>
														{m.dose}
													</td>
													<td class={tdCls}>
														{m.frequency}
													</td>
												</tr>
											)}
										</For>
									</tbody>
								</table>
							</div>
						</div>
					</Show>

					{}
					<Show when={tab() === "notes"}>
						<div class="flex flex-col gap-3">
							<For
								each={notes()}
								fallback={
									<p class="text-sm text-text-helper">
										No notes yet.
									</p>
								}
							>
								{(note) => (
									<div class="bg-layer-02 border border-border-subtle rounded-sm p-5">
										<div class="flex justify-between items-start mb-3">
											<span class="font-mono text-xs text-text-helper">
												{new Date(note.created_at)
													.toLocaleString()}
											</span>
											{note.verified_at
												? (
													<span class="text-xs font-semibold text-success">
														Verified
													</span>
												)
												: (
													<button
														onClick={() =>
															verifyNote(note.id)}
														class="h-6 px-3 bg-interactive text-text-on-color rounded-sm text-xs font-semibold"
													>
														Verify & Sign
													</button>
												)}
										</div>
										<p class="font-mono text-sm text-text-primary whitespace-pre-wrap leading-relaxed">
											{note.draft}
										</p>
									</div>
								)}
							</For>
						</div>
					</Show>

					{}
					<Show when={tab() === "telemetry"}>
						<div class="bg-layer-02 border border-border-subtle rounded-sm p-5">
							<UPlotChart
								data={chartData()}
								series={[
									{
										label: "Temp (°C)",
										stroke: "var(--cds-support-error)",
									},
									{
										label: "Humidity %",
										stroke: "var(--cds-interactive)",
									},
								]}
								height={280}
							/>
						</div>
					</Show>
				</div>
			)}
		</Show>
	)
}

export default PatientRecord

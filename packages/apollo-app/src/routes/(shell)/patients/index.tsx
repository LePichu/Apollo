import { type Component, createSignal, For, onMount, Show } from "solid-js"
import { useNavigate } from "@solidjs/router"
import { apiFetch } from "~/lib/api"

interface Patient {
	id: string
	name: string
	room: string
	admitted_at: string
}

const PatientList: Component = () => {
	const navigate = useNavigate()
	const [patients, setPatients] = createSignal<Patient[]>([])
	const [search, setSearch] = createSignal("")
	const [showAdd, setShowAdd] = createSignal(false)
	const [form, setForm] = createSignal({ name: "", dob: "", room: "" })
	let debounce: ReturnType<typeof setTimeout>

	const load = (q = "") =>
		apiFetch<Patient[]>(
			`/api/v1/patients${q ? `?search=${encodeURIComponent(q)}` : ""}`,
		).then(setPatients)

	onMount(() => load())

	const onSearch = (v: string) => {
		setSearch(v)
		clearTimeout(debounce)
		debounce = setTimeout(() => load(v), 300)
	}

	const addPatient = async (e: Event) => {
		e.preventDefault()
		await apiFetch("/api/v1/patients", {
			method: "POST",
			body: JSON.stringify(form()),
		})
		setShowAdd(false)
		setForm({ name: "", dob: "", room: "" })
		load(search())
	}

	const thCls =
		"px-3 py-2.5 text-xs font-semibold text-left text-text-secondary uppercase tracking-wider border-b border-border-strong whitespace-nowrap"
	const tdCls =
		"px-3 py-2.5 text-sm text-text-primary border-b border-border-subtle whitespace-nowrap"

	return (
		<div>
			<div class="flex items-center justify-between mb-6">
				<h1 class="font-serif text-3xl font-semibold text-text-primary">
					Patients
				</h1>
				<button
					onClick={() => setShowAdd(true)}
					class="h-8 px-4 bg-interactive text-text-on-color rounded-sm text-sm font-semibold"
				>
					Add Patient
				</button>
			</div>

			<input
				placeholder="Search patients…"
				value={search()}
				onInput={(e) => onSearch((e.target as HTMLInputElement).value)}
				class="h-8 w-72 px-3 mb-4 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive"
			/>

			<div class="bg-layer-02 border border-border-subtle rounded-sm overflow-auto">
				<table class="w-full border-collapse">
					<thead>
						<tr class="bg-layer-03">
							{["Name", "Room", "Admitted", ""].map((h) => (
								<th class={thCls}>{h}</th>
							))}
						</tr>
					</thead>
					<tbody>
						<For
							each={patients()}
							fallback={
								<tr>
									<td
										colspan="4"
										class={`${tdCls} text-center text-text-helper`}
									>
										No patients found.
									</td>
								</tr>
							}
						>
							{(p) => (
								<tr class="hover:bg-layer-03 transition-colors duration-100">
									<td class={tdCls}>{p.name}</td>
									<td class={`${tdCls} font-mono`}>
										{p.room}
									</td>
									<td class={`${tdCls} font-mono`}>
										{new Date(p.admitted_at)
											.toLocaleDateString()}
									</td>
									<td class={`${tdCls} text-right`}>
										<button
											onClick={() =>
												navigate(`/patients/${p.id}`)}
											class="h-6 px-3 bg-transparent text-interactive border border-interactive rounded-sm text-xs cursor-pointer hover:bg-highlight transition-colors duration-100"
										>
											View
										</button>
									</td>
								</tr>
							)}
						</For>
					</tbody>
				</table>
			</div>

			<Show when={showAdd()}>
				<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
					<div class="bg-layer-01 rounded-sm w-[480px] p-8">
						<h2 class="text-lg font-semibold text-text-primary mb-6">
							Add Patient
						</h2>
						<form onSubmit={addPatient} class="flex flex-col gap-4">
							{(["name", "dob", "room"] as const).map((k) => (
								<div class="flex flex-col gap-1">
									<label class="text-xs font-semibold text-text-secondary capitalize">
										{k === "dob" ? "Date of Birth" : k}
									</label>
									<input
										type={k === "dob" ? "date" : "text"}
										required
										value={form()[k]}
										onInput={(e) =>
											setForm((f) => ({
												...f,
												[k]: (e
													.target as HTMLInputElement)
													.value,
											}))}
										class="h-8 px-3 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive"
									/>
								</div>
							))}
							<div class="flex gap-2 justify-end mt-2">
								<button
									type="button"
									onClick={() => setShowAdd(false)}
									class="h-8 px-4 bg-transparent text-text-primary border border-border-strong rounded-sm text-sm cursor-pointer"
								>
									Cancel
								</button>
								<button
									type="submit"
									class="h-8 px-4 bg-interactive text-text-on-color rounded-sm text-sm font-semibold"
								>
									Save
								</button>
							</div>
						</form>
					</div>
				</div>
			</Show>
		</div>
	)
}

export default PatientList

import {
	type Component,
	createSignal,
	For,
	onCleanup,
	onMount,
	Show,
} from "solid-js"
import { apiFetch } from "~/lib/api"

interface StaffMember {
	id: string
	name: string
	username: string
	role: string
	active: boolean
}
interface SensorNode {
	node_id: string
	room: string
	firmware_version: string
	last_seen: number
	is_online: boolean
}
interface SystemStatus {
	uptime_secs: number
	connected_nodes: number
	db_status: string
	ai_status: string
}
interface Settings {
	inventory_expiry_warn_days: number
	coldchain_checkin_interval_secs: number
}

type Tab = "staff" | "nodes" | "thresholds" | "system"

const ROLES = ["Admin", "Doctor", "Nurse", "Pharmacist", "Technician"]

const Admin: Component = () => {
	const [tab, setTab] = createSignal<Tab>("staff")
	const [staff, setStaff] = createSignal<StaffMember[]>([])
	const [nodes, setNodes] = createSignal<SensorNode[]>([])
	const [status, setStatus] = createSignal<SystemStatus | null>(null)
	const [settings, setSettings] = createSignal<Settings>({
		inventory_expiry_warn_days: 30,
		coldchain_checkin_interval_secs: 60,
	})
	const [showAdd, setShowAdd] = createSignal(false)
	const [addForm, setAddForm] = createSignal({
		name: "",
		username: "",
		password: "",
		role: "Nurse",
	})
	const [saving, setSaving] = createSignal(false)
	let statusTimer: ReturnType<typeof setInterval>

	onMount(async () => {
		const [s, n, cfg] = await Promise.all([
			apiFetch<StaffMember[]>("/api/v1/admin/staff"),
			apiFetch<SensorNode[]>("/api/v1/admin/nodes"),
			apiFetch<Settings>("/api/v1/admin/settings").catch(() =>
				settings()
			),
		])
		setStaff(s)
		setNodes(n)
		setSettings(cfg)
		const loadStatus = () =>
			apiFetch<SystemStatus>("/api/v1/admin/system").then(setStatus)
				.catch(() => {})
		loadStatus()
		statusTimer = setInterval(loadStatus, 30_000)
	})

	onCleanup(() => clearInterval(statusTimer))

	const addStaff = async (e: Event) => {
		e.preventDefault()
		await apiFetch("/api/v1/admin/staff", {
			method: "POST",
			body: JSON.stringify(addForm()),
		})
		setShowAdd(false)
		setAddForm({ name: "", username: "", password: "", role: "Nurse" })
		setStaff(await apiFetch<StaffMember[]>("/api/v1/admin/staff"))
	}

	const deactivate = async (id: string) => {
		await apiFetch(`/api/v1/admin/staff/${id}/deactivate`, {
			method: "POST",
		})
		setStaff((s) => s.map((m) => m.id === id ? { ...m, active: false } : m))
	}

	const saveSettings = async (e: Event) => {
		e.preventDefault()
		setSaving(true)
		await apiFetch("/api/v1/admin/settings", {
			method: "PATCH",
			body: JSON.stringify(settings()),
		})
		setSaving(false)
	}

	const fmtUptime = (s: number) => {
		const d = Math.floor(s / 86400),
			h = Math.floor((s % 86400) / 3600),
			m = Math.floor((s % 3600) / 60)
		return `${d}d ${h}h ${m}m`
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
		<div>
			<h1 class="font-serif text-3xl font-semibold text-text-primary mb-6">
				Admin
			</h1>

			<div class="flex border-b border-border-subtle mb-6">
				{(["staff", "nodes", "thresholds", "system"] as Tab[]).map((
					t,
				) => (
					<button class={tabCls(t)} onClick={() => setTab(t)}>
						{{
							staff: "Staff",
							nodes: "Nodes",
							thresholds: "Alert Thresholds",
							system: "System Status",
						}[t]}
					</button>
				))}
			</div>

			{}
			<Show when={tab() === "staff"}>
				<div class="flex justify-end mb-4">
					<button
						onClick={() => setShowAdd(true)}
						class="h-8 px-4 bg-interactive text-text-on-color rounded-sm text-sm font-semibold"
					>
						Add Staff
					</button>
				</div>
				<div class="bg-layer-02 border border-border-subtle rounded-sm overflow-auto">
					<table class="w-full border-collapse">
						<thead>
							<tr class="bg-layer-03">
								{["Name", "Username", "Role", "Status", ""].map(
									(h) => <th class={thCls}>{h}</th>,
								)}
							</tr>
						</thead>
						<tbody>
							<For
								each={staff()}
								fallback={
									<tr>
										<td
											colspan="5"
											class={`${tdCls} text-center text-text-helper`}
										>
											No staff members.
										</td>
									</tr>
								}
							>
								{(m) => (
									<tr class="hover:bg-layer-03 transition-colors duration-100">
										<td class={tdCls}>{m.name}</td>
										<td class={`${tdCls} font-mono`}>
											{m.username}
										</td>
										<td class={tdCls}>{m.role}</td>
										<td class={tdCls}>
											<span
												class={`text-xs font-semibold ${
													m.active
														? "text-success"
														: "text-text-helper"
												}`}
											>
												{m.active
													? "Active"
													: "Inactive"}
											</span>
										</td>
										<td class={`${tdCls} text-right`}>
											<Show when={m.active}>
												<button
													onClick={() =>
														deactivate(m.id)}
													class="h-6 px-2.5 bg-transparent text-danger border border-danger rounded-sm text-xs hover:bg-notif-error-bg transition-colors duration-100"
												>
													Deactivate
												</button>
											</Show>
										</td>
									</tr>
								)}
							</For>
						</tbody>
					</table>
				</div>
			</Show>

			{}
			<Show when={tab() === "nodes"}>
				<div class="bg-layer-02 border border-border-subtle rounded-sm overflow-auto">
					<table class="w-full border-collapse">
						<thead>
							<tr class="bg-layer-03">
								{[
									"Node ID",
									"Room",
									"Firmware",
									"Last Seen",
									"Online",
								].map((h) => <th class={thCls}>{h}</th>)}
							</tr>
						</thead>
						<tbody>
							<For
								each={nodes()}
								fallback={
									<tr>
										<td
											colspan="5"
											class={`${tdCls} text-center text-text-helper`}
										>
											No nodes registered.
										</td>
									</tr>
								}
							>
								{(n) => (
									<tr class="hover:bg-layer-03 transition-colors duration-100">
										<td
											class={`${tdCls} font-mono text-xs`}
										>
											{n.node_id}
										</td>
										<td class={`${tdCls} font-mono`}>
											{n.room}
										</td>
										<td
											class={`${tdCls} font-mono text-xs`}
										>
											{n.firmware_version}
										</td>
										<td
											class={`${tdCls} font-mono text-xs`}
										>
											{new Date(n.last_seen)
												.toLocaleString()}
										</td>
										<td class={tdCls}>
											<span
												class={`w-2 h-2 rounded-full inline-block ${
													n.is_online
														? "bg-success"
														: "bg-danger"
												}`}
											/>
										</td>
									</tr>
								)}
							</For>
						</tbody>
					</table>
				</div>
			</Show>

			{}
			<Show when={tab() === "thresholds"}>
				<form
					onSubmit={saveSettings}
					class="max-w-sm flex flex-col gap-4"
				>
					{([
						[
							"inventory_expiry_warn_days",
							"Inventory Expiry Warning (days)",
							"number",
						],
						[
							"coldchain_checkin_interval_secs",
							"Cold Chain Check-in Interval (seconds)",
							"number",
						],
					] as [keyof Settings, string, string][]).map((
						[k, label, type],
					) => (
						<div class="flex flex-col gap-1">
							<label class="text-xs font-semibold text-text-secondary">
								{label}
							</label>
							<input
								type={type}
								value={settings()[k]}
								onInput={(e) =>
									setSettings((s) => ({
										...s,
										[k]: Number(
											(e.target as HTMLInputElement)
												.value,
										),
									}))}
								class="h-8 w-32 px-3 font-mono bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive"
							/>
						</div>
					))}
					<button
						type="submit"
						disabled={saving()}
						class="h-8 w-32 bg-interactive text-text-on-color rounded-sm text-sm font-semibold disabled:opacity-70"
					>
						{saving() ? "Saving…" : "Save"}
					</button>
				</form>
			</Show>

			{}
			<Show when={tab() === "system"}>
				<Show
					when={status()}
					fallback={
						<p class="text-sm text-text-helper">
							Loading system status…
						</p>
					}
				>
					{(s) => (
						<div
							class="grid gap-4"
							style={{
								"grid-template-columns":
									"repeat(auto-fill, minmax(200px, 1fr))",
							}}
						>
							{([
								["Uptime", fmtUptime(s().uptime_secs)],
								[
									"Connected Nodes",
									String(s().connected_nodes),
								],
								["DB Status", s().db_status],
								["AI Service", s().ai_status],
							] as [string, string][]).map(([label, value]) => (
								<div class="bg-layer-02 border border-border-subtle rounded-sm p-4">
									<div class="text-xs text-text-secondary mb-1">
										{label}
									</div>
									<div class="font-mono text-lg font-semibold text-text-primary">
										{value}
									</div>
								</div>
							))}
						</div>
					)}
				</Show>
			</Show>

			{}
			<Show when={showAdd()}>
				<div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
					<div class="bg-layer-01 rounded-sm w-[440px] p-8">
						<h2 class="text-lg font-semibold text-text-primary mb-6">
							Add Staff Member
						</h2>
						<form onSubmit={addStaff} class="flex flex-col gap-4">
							{(["name", "username", "password"] as const).map((
								k,
							) => (
								<div class="flex flex-col gap-1">
									<label class="text-xs font-semibold text-text-secondary capitalize">
										{k}
									</label>
									<input
										type={k === "password"
											? "password"
											: "text"}
										required
										value={addForm()[k]}
										onInput={(e) =>
											setAddForm((f) => ({
												...f,
												[k]: (e
													.target as HTMLInputElement)
													.value,
											}))}
										class="h-8 px-3 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive"
									/>
								</div>
							))}
							<div class="flex flex-col gap-1">
								<label class="text-xs font-semibold text-text-secondary">
									Role
								</label>
								<select
									value={addForm().role}
									onChange={(e) =>
										setAddForm((f) => ({
											...f,
											role:
												(e.target as HTMLSelectElement)
													.value,
										}))}
									class="h-8 px-3 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive"
								>
									<For each={ROLES}>
										{(r) => <option value={r}>{r}</option>}
									</For>
								</select>
							</div>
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

export default Admin

import { type Component, createSignal, For, onMount, Show } from "solid-js"
import { apiFetch } from "~/lib/api"

interface Item {
	id: string
	name: string
	category: string
	quantity: number
	unit: string
	location: string
	expiry_date: string | null
}
interface Alert {
	category: string
	message: string
}

const Inventory: Component = () => {
	const [items, setItems] = createSignal<Item[]>([])
	const [alerts, setAlerts] = createSignal<Alert[]>([])
	const [editId, setEditId] = createSignal<string | null>(null)
	const [editQty, setEditQty] = createSignal(0)
	const [toast, setToast] = createSignal(false)
	const [showAdd, setShowAdd] = createSignal(false)
	const [form, setForm] = createSignal({
		name: "",
		category: "",
		quantity: "0",
		unit: "",
		location: "",
		expiry_date: "",
	})
	let toastTimer: ReturnType<typeof setTimeout>

	onMount(async () => {
		const [inv, alr] = await Promise.all([
			apiFetch<Item[]>("/api/v1/inventory"),
			apiFetch<Alert[]>("/api/v1/inventory/alerts").catch(() =>
				[] as Alert[]
			),
		])
		setItems(inv)
		setAlerts(alr)
	})

	const commitEdit = async (id: string) => {
		await apiFetch(`/api/v1/inventory/${id}`, {
			method: "PATCH",
			body: JSON.stringify({ quantity: editQty() }),
		})
		setItems((it) =>
			it.map((x) => x.id === id ? { ...x, quantity: editQty() } : x)
		)
		setEditId(null)
		setToast(true)
		clearTimeout(toastTimer)
		toastTimer = setTimeout(() => setToast(false), 3000)
	}

	const addItem = async (e: Event) => {
		e.preventDefault()
		const f = form()
		await apiFetch("/api/v1/inventory", {
			method: "POST",
			body: JSON.stringify({ ...f, quantity: Number(f.quantity) }),
		})
		setShowAdd(false)
		setItems(await apiFetch<Item[]>("/api/v1/inventory"))
	}

	const thCls =
		"px-3 py-2.5 text-xs font-semibold text-left text-text-secondary uppercase tracking-wider border-b border-border-strong whitespace-nowrap"
	const tdCls =
		"px-3 py-2.5 text-sm text-text-primary border-b border-border-subtle whitespace-nowrap"

	return (
		<div>
			<div class="flex items-center justify-between mb-6">
				<h1 class="font-serif text-3xl font-semibold text-text-primary">
					Inventory
				</h1>
				<button
					onClick={() => setShowAdd(true)}
					class="h-8 px-4 bg-interactive text-text-on-color rounded-sm text-sm font-semibold"
				>
					Add Item
				</button>
			</div>

			<For each={alerts()}>
				{(a) => (
					<div
						role="alert"
						class="px-4 py-2.5 mb-2 bg-notif-warning-bg border border-warning rounded-sm text-sm text-text-primary"
					>
						<strong>{a.category}:</strong> {a.message}
					</div>
				)}
			</For>

			<Show when={toast()}>
				<div class="fixed bottom-6 right-6 px-5 py-3 bg-layer-03 border border-border-subtle rounded-sm text-sm text-text-primary z-50 shadow-lg">
					Quantity updated.
				</div>
			</Show>

			<div class="bg-layer-02 border border-border-subtle rounded-sm overflow-auto">
				<table class="w-full border-collapse">
					<thead>
						<tr class="bg-layer-03">
							{[
								"Name",
								"Category",
								"Qty",
								"Unit",
								"Location",
								"Expiry",
								"",
							].map((h) => <th class={thCls}>{h}</th>)}
						</tr>
					</thead>
					<tbody>
						<For
							each={items()}
							fallback={
								<tr>
									<td
										colspan="7"
										class={`${tdCls} text-center text-text-helper`}
									>
										No items.
									</td>
								</tr>
							}
						>
							{(item) => (
								<tr class="hover:bg-layer-03 transition-colors duration-100">
									<td class={tdCls}>{item.name}</td>
									<td class={tdCls}>{item.category}</td>
									<td
										class={`${tdCls} cursor-pointer`}
										onClick={() => {
											setEditId(item.id)
											setEditQty(item.quantity)
										}}
									>
										{editId() === item.id
											? (
												<input
													type="number"
													value={editQty()}
													autofocus
													onInput={(e) =>
														setEditQty(
															Number(
																(e.target as HTMLInputElement)
																	.value,
															),
														)}
													onBlur={() =>
														commitEdit(item.id)}
													onKeyDown={(e) =>
														e.key === "Enter" &&
														commitEdit(item.id)}
													class="w-18 h-7 px-2 font-mono text-sm bg-field text-text-primary border border-interactive rounded-sm outline-none"
												/>
											)
											: (
												<span class="font-mono">
													{item.quantity}
												</span>
											)}
									</td>
									<td class={tdCls}>{item.unit}</td>
									<td class={tdCls}>{item.location}</td>
									<td class={`${tdCls} font-mono`}>
										{item.expiry_date
											? new Date(item.expiry_date)
												.toLocaleDateString()
											: "—"}
									</td>
									<td class={`${tdCls} text-right`}>
										<button
											onClick={() =>
												apiFetch(
													`/api/v1/inventory/${item.id}/reorder`,
													{ method: "POST" },
												)}
											class="h-6 px-2.5 bg-transparent text-interactive border border-interactive rounded-sm text-xs hover:bg-highlight transition-colors duration-100"
										>
											Reorder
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
					<div class="bg-layer-01 rounded-sm w-[520px] p-8">
						<h2 class="text-lg font-semibold text-text-primary mb-6">
							Add Item
						</h2>
						<form onSubmit={addItem} class="grid grid-cols-2 gap-4">
							{([
								"name",
								"category",
								"quantity",
								"unit",
								"location",
								"expiry_date",
							] as const).map((k) => (
								<div class="flex flex-col gap-1">
									<label class="text-xs font-semibold text-text-secondary capitalize">
										{k.replace("_", " ")}
									</label>
									<input
										type={k === "quantity"
											? "number"
											: k === "expiry_date"
											? "date"
											: "text"}
										required={k !== "expiry_date"}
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
							<div class="col-span-2 flex gap-2 justify-end mt-2">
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

export default Inventory

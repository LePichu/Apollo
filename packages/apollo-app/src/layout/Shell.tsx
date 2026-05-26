import { type Component, For, type JSX } from "solid-js"
import { A, useLocation } from "@solidjs/router"

const NAV = [
	{ href: "/dashboard", label: "Dashboard" },
	{ href: "/patients", label: "Patients" },
	{ href: "/inventory", label: "Inventory" },
	{ href: "/assets", label: "Asset Map" },
	{ href: "/coldchain", label: "Cold Chain" },
	{ href: "/admin", label: "Admin" },
]

export const Shell: Component<{ children: JSX.Element }> = (props) => {
	const loc = useLocation()
	const active = (href: string) =>
		loc.pathname === href || loc.pathname.startsWith(href + "/")

	return (
		<div class="min-h-dvh bg-bg text-text-primary">
			<aside class="fixed inset-y-0 left-0 hidden w-60 border-r border-border-subtle bg-layer-02 lg:block">
				<div class="p-6 font-semibold">Apollo</div>
				<nav class="flex flex-col gap-1 p-2">
					<For each={NAV}>
						{(item) => (
							<A
								href={item.href}
								class={`rounded px-4 py-3 text-sm transition-colors ${
									active(item.href)
										? "bg-highlight text-text-primary"
										: "text-text-secondary hover:bg-layer-03 hover:text-text-primary"
								}`}
							>
								{item.label}
							</A>
						)}
					</For>
				</nav>
			</aside>

			<main class="min-h-dvh p-6 lg:pl-64 lg:p-8">{props.children}</main>
		</div>
	)
}

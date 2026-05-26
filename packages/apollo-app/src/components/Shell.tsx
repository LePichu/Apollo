import { type Component, createSignal, type JSX } from "solid-js"
import { A, useLocation } from "@solidjs/router"
import { Logo } from "@apollo/ui"
import { Icon } from "@apollo/ui"
import Dashboard from "@carbon/icons/es/dashboard/20"
import UserMultiple from "@carbon/icons/es/user--multiple/20"
import InventoryIcon from "@carbon/icons/es/inventory-management/20"
import LocationHazard from "@carbon/icons/es/location--hazard/20"
import TemperatureWater from "@carbon/icons/es/temperature--water/20"
import SettingsIcon from "@carbon/icons/es/settings/20"
import Menu from "@carbon/icons/es/menu/20"
import Close from "@carbon/icons/es/close/20"

const NAV = [
	{ href: "/dashboard", label: "Dashboard", icon: Dashboard },
	{ href: "/patients", label: "Patients", icon: UserMultiple },
	{ href: "/inventory", label: "Inventory", icon: InventoryIcon },
	{ href: "/assets", label: "Asset Map", icon: LocationHazard },
	{ href: "/coldchain", label: "Cold Chain", icon: TemperatureWater },
	{ href: "/admin", label: "Admin", icon: SettingsIcon },
]

export const Shell: Component<{ children: JSX.Element }> = (props) => {
	const loc = useLocation()
	const [open, setOpen] = createSignal(false)
	const active = (href: string) =>
		loc.pathname === href || loc.pathname.startsWith(href + "/")

	return (
		<div class="flex min-h-dvh bg-(--app-bg)">
			{}
			<aside
				class={[
					"fixed inset-y-0 left-0 z-40 flex flex-col w-64 bg-(--app-surface) border-r border-(--cds-border-subtle-00) transition-transform duration-200",
					open()
						? "translate-x-0"
						: "-translate-x-full lg:translate-x-0",
				].join(" ")}
			>
				<div class="flex items-center gap-4 px-6 h-16 border-b border-(--cds-border-subtle-00) shrink-0">
					<Logo class="w-8 h-8 text-(--cds-interactive)" />
					<span
						class="text-base font-semibold"
						style={{ "font-family": "IBM Plex Serif, serif" }}
					>
						Apollo
					</span>
				</div>

				<nav class="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-1">
					{NAV.map((item) => (
						<A
							href={item.href}
							onClick={() => setOpen(false)}
							class={[
								"flex items-center gap-4 px-4 h-10 rounded text-sm transition-colors duration-100",
								active(item.href)
									? "nav-link-active"
									: "text-(--cds-text-secondary) hover:bg-(--cds-background-hover) hover:text-(--cds-text-primary)",
							].join(" ")}
						>
							<Icon icon={item.icon as any} size={20} />
							{item.label}
						</A>
					))}
				</nav>

				<div class="px-6 py-4 text-xs mono text-(--cds-text-helper) border-t border-(--cds-border-subtle-00)">
					Project Apollo · MVP
				</div>
			</aside>

			{open() && (
				<div
					class="fixed inset-0 z-30 bg-(--cds-overlay) lg:hidden"
					onClick={() => setOpen(false)}
				/>
			)}

			<div class="flex-1 flex flex-col lg:pl-64 min-w-0">
				<header class="sticky top-0 z-20 flex items-center h-16 px-6 bg-(--app-surface) border-b border-(--cds-border-subtle-00) gap-4">
					<button
						class="lg:hidden p-2 -ml-2 rounded hover:bg-(--cds-background-hover)"
						onClick={() => setOpen((v) => !v)}
						aria-label="Toggle sidebar"
					>
						<Icon icon={open() ? Close : Menu} size={20} />
					</button>
					<div class="flex-1" />
				</header>
				<main class="flex-1 p-6 lg:p-8">{props.children}</main>
			</div>
		</div>
	)
}

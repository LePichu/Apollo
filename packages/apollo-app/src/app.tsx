import { type Component, type JSX, Suspense } from "solid-js"
import { Router } from "@solidjs/router"
import { FileRoutes } from "@solidjs/start/router"
import { AuthProvider } from "~/lib/auth-context"
import "~/styles/app.css"

const App: Component = () => (
	<Router
		root={(props: { children: JSX.Element }) => (
			<AuthProvider>
				<Suspense
					fallback={
						<div
							style={{
								display: "flex",
								"min-height": "100dvh",
								"align-items": "center",
								"justify-content": "center",
							}}
						>
							<span
								style={{
									"font-family": "IBM Plex Mono, monospace",
									"font-size": "0.75rem",
									color: "var(--cds-text-helper)",
								}}
							>
								Loading…
							</span>
						</div>
					}
				>
					{props.children}
				</Suspense>
			</AuthProvider>
		)}
	>
		<FileRoutes />
	</Router>
)

export default App

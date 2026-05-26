import { type Component, createSignal, Show } from "solid-js"
import { useNavigate } from "@solidjs/router"
import { useAuth } from "~/lib/auth-context"

const Login: Component = () => {
	const navigate = useNavigate()
	const { setTokens } = useAuth()

	const [username, setUsername] = createSignal("")
	const [password, setPassword] = createSignal("")
	const [error, setError] = createSignal<string | null>(null)
	const [loading, setLoading] = createSignal(false)

	const submit = async (e: Event) => {
		e.preventDefault()
		setError(null)
		setLoading(true)

		try {
			const res = await fetch("/api/v1/auth/login", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					username: username(),
					password: password(),
				}),
			})

			if (!res.ok) {
				setError(
					(await res.json().catch(() => ({}))).error ??
						"Invalid credentials",
				)
				return
			}

			const { access_token, refresh_token } = await res.json()
			setTokens(access_token, refresh_token)
			navigate("/dashboard", { replace: true })
		} catch {
			setError("Network error — is the server reachable?")
		} finally {
			setLoading(false)
		}
	}

	return (
		<div class="flex min-h-dvh items-center justify-center bg-bg">
			<div class="w-full max-w-sm px-4">
				<div class="mb-8">
					<h1 class="font-serif text-3xl font-semibold text-text-primary mb-1.5">
						Apollo
					</h1>
					<p class="text-sm text-text-secondary">
						Hospital Intelligence Platform
					</p>
				</div>

				<form onSubmit={submit} class="flex flex-col gap-4">
					<Show when={error()}>
						<div
							role="alert"
							class="px-4 py-3 bg-notif-error-bg border border-danger rounded-sm text-sm text-text-error"
						>
							{error()}
						</div>
					</Show>

					<div class="flex flex-col gap-1">
						<label
							for="username"
							class="text-xs font-semibold text-text-secondary capitalize"
						>
							Username
						</label>
						<input
							id="username"
							name="username"
							required
							autocomplete="username"
							type="text"
							value={username()}
							onInput={(e) =>
								setUsername(
									(e.target as HTMLInputElement).value,
								)}
							class="h-10 px-3 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive w-full"
						/>
					</div>

					<div class="flex flex-col gap-1">
						<label
							for="password"
							class="text-xs font-semibold text-text-secondary capitalize"
						>
							Password
						</label>
						<input
							id="password"
							name="password"
							required
							autocomplete="current-password"
							type="password"
							value={password()}
							onInput={(e) =>
								setPassword(
									(e.target as HTMLInputElement).value,
								)}
							class="h-10 px-3 bg-field text-text-primary border border-border-strong rounded-sm text-sm outline-none focus:border-interactive w-full"
						/>
					</div>

					<button
						type="submit"
						disabled={loading()}
						class="h-10 bg-interactive text-text-on-color border-none rounded-sm text-sm font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
					>
						{loading() ? "Signing in…" : "Sign in"}
					</button>
				</form>
			</div>
		</div>
	)
}

export default Login

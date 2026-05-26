import { type Component, type JSX, Show } from "solid-js"
import { Navigate } from "@solidjs/router"
import { useAuth } from "~/lib/auth-context"

export const ProtectedRoute: Component<{ children: JSX.Element }> = (props) => {
	const auth = useAuth()

	return (
		<Show
			when={auth.isAuthenticated()}
			fallback={<Navigate href="/login" />}
		>
			{props.children}
		</Show>
	)
}

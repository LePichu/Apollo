import { createStore } from "solid-js/store"

const [auth, setAuth] = createStore({
	accessToken: null as string | null,
	refreshToken: null as string | null,
})

export const authStore = auth

export const setTokens = (access: string, refresh: string) => {
	setAuth({
		accessToken: access,
		refreshToken: refresh,
	})
}

export const clearTokens = () => {
	setAuth({
		accessToken: null,
		refreshToken: null,
	})
}

export const getAccessToken = () => auth.accessToken
export const getRefreshToken = () => auth.refreshToken
export const isAuthenticated = () => auth.accessToken !== null

export async function refreshIfNeeded(): Promise<boolean> {
	if (!auth.refreshToken) return false
	try {
		const res = await fetch("/api/v1/auth/refresh", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ refresh_token: auth.refreshToken }),
		})
		if (!res.ok) {
			clearTokens()
			return false
		}
		const data = await res.json()
		setAuth("accessToken", data.access_token)
		return true
	} catch {
		clearTokens()
		return false
	}
}

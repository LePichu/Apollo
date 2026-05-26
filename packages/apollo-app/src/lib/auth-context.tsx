import { createContext, type ParentComponent, useContext } from "solid-js"
import {
	clearTokens,
	getAccessToken,
	getRefreshToken,
	isAuthenticated,
	refreshIfNeeded,
	setTokens,
} from "./auth-store"

type AuthContextValue = {
	getAccessToken: () => string | null
	getRefreshToken: () => string | null
	setTokens: (access: string, refresh: string) => void
	clearTokens: () => void
	isAuthenticated: () => boolean
	refreshIfNeeded: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextValue>()

export const AuthProvider: ParentComponent = (props) => {
	const value: AuthContextValue = {
		getAccessToken,
		getRefreshToken,
		setTokens,
		clearTokens,
		isAuthenticated,
		refreshIfNeeded,
	}

	return (
		<AuthContext.Provider value={value}>
			{props.children}
		</AuthContext.Provider>
	)
}

export const useAuth = () => {
	const ctx = useContext(AuthContext)
	if (!ctx) throw new Error("useAuth must be used within AuthProvider")
	return ctx
}

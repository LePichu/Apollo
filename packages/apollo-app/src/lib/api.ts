import { clearTokens, getAccessToken, refreshIfNeeded } from "./auth-store"

export class ApiError extends Error {
	constructor(
		public status: number,
		message: string,
	) {
		super(message)
		this.name = "ApiError"
	}
}

export async function apiFetch<T>(
	path: string,
	options: RequestInit = {},
): Promise<T> {
	console.log("access token before request", getAccessToken())
	const attempt = () =>
		fetch(path, {
			...options,
			headers: {
				"Content-Type": "application/json",
				...(getAccessToken()
					? { Authorization: `Bearer ${getAccessToken()}` }
					: {}),
				...(options.headers ?? {}),
			},
		})

	let res = await attempt()

	if (res.status === 401) {
		const ok = await refreshIfNeeded()
		if (ok) {
			res = await attempt()
		} else {
			clearTokens()
			window.location.href = "/login"
			throw new ApiError(401, "Session expired")
		}
	}

	if (!res.ok) {
		let msg = res.statusText
		try {
			msg = (await res.json()).error ?? msg
		} catch {
		}
		throw new ApiError(res.status, msg)
	}

	return res.json() as Promise<T>
}

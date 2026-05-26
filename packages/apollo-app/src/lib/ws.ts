import { getAccessToken } from "./auth-store"

export type ServerEvent =
	| {
		type: "telemetry"
		payload: {
			node_id: string
			room: string
			temperature_c: number
			humidity_pct: number
			ts: number
		}
	}
	| {
		type: "alert"
		payload: {
			id: string
			severity: "warning" | "critical"
			category: string
			message: string
			ts: number
		}
	}
	| {
		type: "node_status"
		payload: {
			node_id: string
			is_online: boolean
		}
	}
	| {
		type: "bed_update"
		payload: {
			bed_id: string
			room: string
			status: string
		}
	}

export function createLiveSocket(
	onEvent: (e: ServerEvent) => void,
): () => void {
	let ws: WebSocket | null = null
	let dead = false
	let timer: ReturnType<typeof setTimeout> | null = null

	function clearReconnectTimer() {
		if (timer) {
			clearTimeout(timer)
			timer = null
		}
	}

	function connect() {
		if (dead) return

		const token = getAccessToken()
		if (!token) return

		const proto = location.protocol === "https:" ? "wss" : "ws"
		ws = new WebSocket(
			`${proto}://${location.host}/ws/live/${encodeURIComponent(token)}`,
		)

		ws.onmessage = (e) => {
			if (typeof e.data !== "string") return
			try {
				onEvent(JSON.parse(e.data) as ServerEvent)
			} catch {
			}
		}

		ws.onclose = () => {
			ws = null
			if (!dead) {
				clearReconnectTimer()
				timer = setTimeout(connect, 3000)
			}
		}

		ws.onerror = () => {
			ws?.close()
		}
	}

	connect()

	return () => {
		dead = true
		clearReconnectTimer()
		if (
			ws &&
			(ws.readyState === WebSocket.OPEN ||
				ws.readyState === WebSocket.CONNECTING)
		) {
			ws.close()
		}
		ws = null
	}
}

export type ScribeEvent =
	| { type: "transcript_segment"; payload: { text: string } }
	| { type: "draft_token"; payload: { token: string } }
	| { type: "draft_complete"; payload: { note_id: string } }
	| { type: "error"; payload: { message: string } }

export function createScribeSocket(
	patientId: string,
	onEvent: (e: ScribeEvent) => void,
) {
	const token = getAccessToken()
	if (!token) {
		throw new Error("Cannot open scribe socket without access token")
	}

	const proto = location.protocol === "https:" ? "wss" : "ws"
	const ws = new WebSocket(
		`${proto}://${location.host}/ws/scribe/${patientId}/${
			encodeURIComponent(token)
		}`,
	)

	ws.onmessage = (e) => {
		if (typeof e.data !== "string") return
		try {
			onEvent(JSON.parse(e.data) as ScribeEvent)
		} catch {
		}
	}

	return {
		send: (data: string | ArrayBuffer) => {
			if (ws.readyState === WebSocket.OPEN) ws.send(data)
		},
		close: () => {
			if (
				ws.readyState === WebSocket.OPEN ||
				ws.readyState === WebSocket.CONNECTING
			) {
				ws.close()
			}
		},
	}
}

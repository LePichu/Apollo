import { type Component, createSignal, onCleanup, onMount } from "solid-js"
import { useNavigate, useParams } from "@solidjs/router"
import { apiFetch } from "~/lib/api"
import { createScribeSocket } from "~/lib/ws"
import { type SoapFields, SoapNoteEditor } from "~/components/SoapNoteEditor"
import { ProtectedRoute } from "~/layout/ProtectedRoute"

const ScribeSession: Component = () => {
	const { id } = useParams()
	const navigate = useNavigate()
	const [patientName, setPatientName] = createSignal("")
	const [transcript, setTranscript] = createSignal("")
	const [soap, setSoap] = createSignal<SoapFields>({
		subjective: "",
		objective: "",
		assessment: "",
		plan: "",
	})
	const [ending, setEnding] = createSignal(false)
	const [error, setError] = createSignal<string | null>(null)
	let transcriptEl!: HTMLDivElement
	let audioCtx: AudioContext | null = null
	let wsRef: ReturnType<typeof createScribeSocket> | null = null

	onMount(async () => {
		const p = await apiFetch<{ name: string }>(`/api/v1/patients/${id}`)
		setPatientName(p.name)

		wsRef = createScribeSocket(id, (e) => {
			if (e.type === "transcript_segment") {
				setTranscript((t) => t + e.payload.text + " ")
				transcriptEl?.scrollTo({
					top: transcriptEl.scrollHeight,
					behavior: "smooth",
				})
			} else if (e.type === "draft_token") {
				setSoap((s) => ({
					...s,
					subjective: s.subjective + e.payload.token,
				}))
			} else if (e.type === "draft_complete") {
				navigate(`/patients/${id}`, { replace: true })
			} else if (e.type === "error") {
				setError(e.payload.message)
			}
		})

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: { sampleRate: 16000, channelCount: 1 },
			})
			audioCtx = new AudioContext({ sampleRate: 16000 })
			const src = audioCtx.createMediaStreamSource(stream)
			const proc = audioCtx.createScriptProcessor(4096, 1, 1)
			proc.onaudioprocess = (ev) => {
				const input = ev.inputBuffer.getChannelData(0)
				const pcm = new Int16Array(input.length)
				for (let i = 0; i < input.length; i++) {
					pcm[i] = Math.max(-32768, Math.min(32767, input[i] * 32768))
				}
				wsRef?.send(pcm.buffer)
			}
			src.connect(proc)
			proc.connect(audioCtx.destination)
		} catch (err) {
			setError("Microphone access denied. " + String(err))
		}
	})

	onCleanup(() => {
		audioCtx?.close()
		wsRef?.close()
	})

	const endSession = () => {
		setEnding(true)
		wsRef?.send(JSON.stringify({ type: "end_session" }))
	}

	return (
		<div class="flex flex-col h-dvh overflow-hidden bg-bg">
			{}
			<div class="h-12 shrink-0 flex items-center justify-between px-6 border-b border-border-subtle bg-layer-02">
				<div class="flex items-center gap-3">
					<span class="font-serif text-base font-semibold text-text-primary">
						{patientName()}
					</span>
					<span class="flex items-center gap-1.5 text-xs font-bold text-danger">
						<span class="w-2 h-2 rounded-full bg-danger animate-pulse" />
						Recording
					</span>
				</div>
				<button
					onClick={endSession}
					disabled={ending()}
					class={[
						"h-8 px-4 rounded-sm text-sm font-semibold border-none",
						ending()
							? "bg-layer-03 text-text-secondary"
							: "bg-danger text-white cursor-pointer",
					].join(" ")}
				>
					{ending() ? "Finalising…" : "End Session"}
				</button>
			</div>

			{}
			{error() && (
				<div
					role="alert"
					class="flex items-center justify-between px-6 py-2.5 bg-notif-error-bg border-b border-danger text-sm text-text-error"
				>
					{error()}
					<a
						href={`/patients/${id}`}
						class="font-semibold text-interactive no-underline"
					>
						Return to Patient
					</a>
				</div>
			)}

			{}
			<div class="flex-1 grid grid-cols-2 overflow-hidden">
				<div class="flex flex-col border-r border-border-subtle overflow-hidden">
					<div class="px-4 py-3 border-b border-border-subtle text-xs font-semibold text-text-secondary uppercase tracking-wider shrink-0">
						Live Transcript
					</div>
					<div
						ref={transcriptEl}
						class="flex-1 overflow-y-auto p-4 font-mono text-sm text-text-primary leading-relaxed whitespace-pre-wrap"
					>
						{transcript() || (
							<span class="text-text-helper">
								Transcript will appear here…
							</span>
						)}
					</div>
				</div>

				<div class="flex flex-col overflow-hidden">
					<div class="px-4 py-3 border-b border-border-subtle text-xs font-semibold text-text-secondary uppercase tracking-wider shrink-0">
						SOAP Note Draft
					</div>
					<div class="flex-1 overflow-y-auto p-4">
						<SoapNoteEditor
							fields={soap()}
							onChange={(k, v) =>
								setSoap((s) => ({ ...s, [k]: v }))}
						/>
					</div>
				</div>
			</div>
		</div>
	)
}

export default () => (
	<ProtectedRoute>
		<ScribeSession />
	</ProtectedRoute>
)

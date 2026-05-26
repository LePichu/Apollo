import { type Component, createSignal, For } from "solid-js"
import { Animate } from "./Animate"

interface FileUploaderProps {
	accept?: string
	multiple?: boolean
	onFiles?: (files: File[]) => void
	class?: string
}

export const FileUploader: Component<FileUploaderProps> = (props) => {
	const [files, setFiles] = createSignal<File[]>([])
	const [dragging, setDragging] = createSignal(false)
	let inputRef!: HTMLInputElement

	const addFiles = (incoming: FileList | null) => {
		if (!incoming) return
		const next = [...files(), ...Array.from(incoming)]
		setFiles(next)
		props.onFiles?.(next)
	}

	const remove = (index: number) => {
		const next = files().filter((_, i) => i !== index)
		setFiles(next)
		props.onFiles?.(next)
	}

	return (
		<div class={props.class}>
			<button
				onClick={() => inputRef.click()}
				onDragOver={(e) => {
					e.preventDefault()
					setDragging(true)
				}}
				onDragLeave={() => setDragging(false)}
				onDrop={(e) => {
					e.preventDefault()
					setDragging(false)
					addFiles(e.dataTransfer?.files ?? null)
				}}
				class={[
					"w-full flex flex-col items-center justify-center gap-2 px-6 py-10 border-2 border-dashed text-sm transition-colors duration-150 cursor-pointer",
					dragging()
						? "border-(--cds-border-interactive) bg-(--cds-highlight)"
						: "border-(--cds-border-subtle-01) bg-(--cds-field-01) hover:bg-(--cds-field-hover-01)",
				].join(" ")}
			>
				<span class="text-2xl text-(--cds-icon-secondary)">↑</span>
				<span class="text-(--cds-text-primary) font-medium">
					Drag and drop or click to upload
				</span>
				{props.accept && (
					<span class="text-xs text-(--cds-text-secondary)">
						{props.accept}
					</span>
				)}
			</button>
			<input
				ref={inputRef}
				type="file"
				accept={props.accept}
				multiple={props.multiple}
				class="hidden"
				onChange={(e) => addFiles(e.currentTarget.files)}
			/>
			<For each={files()}>
				{(file, i) => (
					<Animate variant="slide-up" duration={0.12}>
						<div class="flex items-center justify-between px-4 py-2 mt-1 bg-(--cds-layer-01) border border-(--cds-border-subtle-00)">
							<span class="text-sm text-(--cds-text-primary) truncate">
								{file.name}
							</span>
							<span class="text-xs text-(--cds-text-secondary) mx-4 shrink-0">
								{(file.size / 1024).toFixed(1)} KB
							</span>
							<button
								onClick={() => remove(i())}
								aria-label={`Remove ${file.name}`}
								class="text-(--cds-icon-secondary) hover:text-(--cds-icon-primary) transition-colors cursor-pointer shrink-0"
							>
								✕
							</button>
						</div>
					</Animate>
				)}
			</For>
		</div>
	)
}

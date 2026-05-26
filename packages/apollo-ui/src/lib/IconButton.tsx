import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
type ButtonSize = "sm" | "md" | "lg"

interface IconButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant
	size?: ButtonSize
	label: string
}

const variantClasses: Record<ButtonVariant, string> = {
	primary:
		"bg-(--cds-button-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-primary-hover) active:bg-(--cds-button-primary-active)",
	secondary:
		"bg-transparent text-(--cds-button-primary) border border-(--cds-button-primary) hover:bg-(--cds-background-hover)",
	ghost:
		"bg-transparent text-(--cds-text-primary) hover:bg-(--cds-background-hover)",
	danger:
		"bg-(--cds-button-danger-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-danger-hover)",
}

const sizeClasses: Record<ButtonSize, string> = {
	sm: "size-8",
	md: "size-10",
	lg: "size-12",
}

export const IconButton: Component<IconButtonProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"variant",
		"size",
		"label",
		"class",
		"children",
	])

	return (
		<button
			aria-label={local.label}
			class={[
				"inline-flex items-center justify-center transition-colors duration-100 active:scale-90 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
				variantClasses[local.variant ?? "ghost"],
				sizeClasses[local.size ?? "md"],
				local.class,
			].join(" ")}
			{...rest}
		>
			{local.children}
		</button>
	)
}

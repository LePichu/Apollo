import { type Component, splitProps } from "solid-js"
import type { JSX } from "solid-js"

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger"
type ButtonSize = "sm" | "md" | "lg"

interface ButtonProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant
	size?: ButtonSize
}

const variantClasses: Record<ButtonVariant, string> = {
	primary:
		"bg-(--cds-button-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-primary-hover) active:bg-(--cds-button-primary-active)",
	secondary:
		"bg-transparent text-(--cds-button-primary) border border-(--cds-button-primary) hover:bg-(--cds-background-hover) active:bg-(--cds-background-active)",
	ghost:
		"bg-transparent text-(--cds-text-primary) hover:bg-(--cds-background-hover) active:bg-(--cds-background-active)",
	danger:
		"bg-(--cds-button-danger-primary) text-(--cds-text-on-color) hover:bg-(--cds-button-danger-hover) active:bg-(--cds-button-danger-active)",
}

const sizeClasses: Record<ButtonSize, string> = {
	sm: "h-8 px-3 text-xs",
	md: "h-10 px-4 text-sm",
	lg: "h-12 px-6 text-base",
}

export const Button: Component<ButtonProps> = (props) => {
	const [local, rest] = splitProps(props, [
		"variant",
		"size",
		"class",
		"children",
	])

	return (
		<button
			class={[
				"inline-flex items-center justify-center font-medium tracking-wide transition-colors duration-100 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer",
				variantClasses[local.variant ?? "primary"],
				sizeClasses[local.size ?? "md"],
				local.class,
			].join(" ")}
			{...rest}
		>
			{local.children}
		</button>
	)
}

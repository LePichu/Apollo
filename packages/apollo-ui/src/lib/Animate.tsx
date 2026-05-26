import { type Component, type JSX, Show } from "solid-js"
import { Motion, Presence } from "solid-motionone"
import type { VariantDefinition } from "solid-motionone"

type Variant =
	| "fade"
	| "scale"
	| "slide-up"
	| "slide-down"
	| "slide-left"
	| "slide-right"

interface VariantSet {
	initial: VariantDefinition
	animate: VariantDefinition
	exit: VariantDefinition
}

const variants: Record<Variant, VariantSet> = {
	"fade": {
		initial: { opacity: 0 },
		animate: { opacity: 1 },
		exit: { opacity: 0 },
	},
	"scale": {
		initial: { opacity: 0, scale: 0.95 },
		animate: { opacity: 1, scale: 1 },
		exit: { opacity: 0, scale: 0.95 },
	},
	"slide-up": {
		initial: { opacity: 0, y: 8 },
		animate: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: 8 },
	},
	"slide-down": {
		initial: { opacity: 0, y: -8 },
		animate: { opacity: 1, y: 0 },
		exit: { opacity: 0, y: -8 },
	},
	"slide-left": {
		initial: { opacity: 0, x: 8 },
		animate: { opacity: 1, x: 0 },
		exit: { opacity: 0, x: 8 },
	},
	"slide-right": {
		initial: { opacity: 0, x: -8 },
		animate: { opacity: 1, x: 0 },
		exit: { opacity: 0, x: -8 },
	},
}

interface AnimateProps {
	variant?: Variant
	when?: boolean
	duration?: number
	delay?: number
	class?: string
	children?: JSX.Element
}

export const Animate: Component<AnimateProps> = (props) => {
	const v = () => variants[props.variant ?? "fade"]

	const motionProps = () => ({
		initial: v().initial,
		animate: v().animate,
		exit: v().exit,
		transition: {
			duration: props.duration ?? 0.15,
			delay: props.delay ?? 0,
		},
		class: props.class,
	})

	if (props.when === undefined) {
		return (
			<Motion {...motionProps()}>
				{props.children}
			</Motion>
		)
	}

	return (
		<Presence exitBeforeEnter>
			<Show when={props.when}>
				<Motion {...motionProps()}>
					{props.children}
				</Motion>
			</Show>
		</Presence>
	)
}

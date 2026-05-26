import { type Component, type JSX } from "solid-js"
import { Shell } from "~/layout/Shell"
import { ProtectedRoute } from "~/layout/ProtectedRoute"

const ShellLayout: Component<{ children: JSX.Element }> = (props) => (
	<ProtectedRoute>
		<Shell>{props.children}</Shell>
	</ProtectedRoute>
)

export default ShellLayout

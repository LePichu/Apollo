import { defineConfig } from "vite"
import solid from "vite-plugin-solid"
import dts from "vite-plugin-dts"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
	plugins: [
		solid(),
		tailwindcss(),
		dts({ include: ["src/lib"], tsconfigPath: "./tsconfig.json" }),
	],
	build: {
		lib: {
			entry: "src/lib/index.tsx",
			formats: ["es"],
			fileName: "index",
		},
		rollupOptions: {
			external: ["solid-js", "solid-js/web", "solid-js/store"],
			output: {
				preserveModules: true,
				preserveModulesRoot: "src/lib",
			},
		},
	},
})

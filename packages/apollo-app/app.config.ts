import { defineConfig } from "@solidjs/start/config"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
	ssr: false,
	server: {
		preset: "static",
		baseURL: "/",
		routeRules: {
			"/**": { prerender: false },
		},
	},
	vite: {
		plugins: [tailwindcss()],
		resolve: {
			alias: {
				"~": resolve(__dirname, "src"),
			},
		},
		build: {
			target: "esnext",
			outDir: "../../dist/frontend",
		},
		server: {
			proxy: {
				"/api": {
					target: "http://localhost:8080",
					changeOrigin: true,
				},
				"/ws": {
					target: "http://localhost:8080",
					changeOrigin: true,
					ws: true,
				},
			},
		},
	},
})

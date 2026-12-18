/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// GitHub Pages serves the build from https://annchoa.github.io/cuckoo-copy/.
export default defineConfig(({ command }) => ({
	base: command === 'build' ? '/cuckoo-copy/' : '/',
	plugins: [react()],
	server: {
		port: 4000,
		host: true,
		proxy: {
			'/api': {
				target: process.env.API_URL ?? 'http://api:4100',
				rewrite: (path) => path.replace(/^\/api/, ''),
			},
		},
	},
	// The api tests run with `bun test` in the api container.
	test: { environment: 'node', exclude: [...configDefaults.exclude, 'api/**'] },
}))

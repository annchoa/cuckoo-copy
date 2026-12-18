/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages serves the build from https://annchoa.github.io/cuckoo-copy/.
export default defineConfig(({ command }) => ({
	base: command === 'build' ? '/cuckoo-copy/' : '/',
	plugins: [react()],
	server: { port: 4000, host: true },
	test: { environment: 'node' },
}))

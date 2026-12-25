import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
// Relative paths, so the site works on any free host, also inside a sub-folder.
export default defineConfig({ base: './', plugins: [react()] })

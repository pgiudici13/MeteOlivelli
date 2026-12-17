import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base minima: Chrome/Edge 109 e Firefox 115 sono gli ultimi browser per Windows 7.
  build: {
    target: ['chrome109', 'edge109', 'firefox115', 'safari15'],
    cssTarget: ['chrome109', 'edge109', 'firefox115', 'safari15'],
  },
})

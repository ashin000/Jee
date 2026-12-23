import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { tutorPlugin } from './scripts/tutor.js'

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), 'JEE_')
  const enabled = Boolean(command === 'serve' && !isPreview && env.JEE_MODEL_URL && env.JEE_MODEL)
  return {
    base: './',
    plugins: [react(), tutorPlugin(env, enabled)],
    define: { __TUTOR_ENABLED__: JSON.stringify(enabled) },
  }
})

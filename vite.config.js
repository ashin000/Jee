import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { tutorPlugin } from './scripts/tutor.js'

export default defineConfig(({ command, mode, isPreview }) => {
  const env = loadEnv(mode, process.cwd(), ['JEE_', 'GROQ_', 'VITE_'])
  const standalone = mode === 'standalone'
  const local = Boolean(
    !standalone &&
    command === 'serve' &&
    !isPreview &&
    (env.JEE_API_KEY || env.GROQ_API_KEY || (env.JEE_MODEL_URL && env.JEE_MODEL)),
  )
  const cloud = Boolean(
    !standalone &&
    env.VITE_FIREBASE_API_KEY &&
    env.VITE_FIREBASE_PROJECT_ID &&
    env.VITE_FIREBASE_APP_ID &&
    env.VITE_FIREBASE_AUTH_DOMAIN,
  )
  const hosted = Boolean(cloud && command === 'build' && env.VITE_HOSTED_TUTOR === 'true')
  return {
    base: './',
    plugins: [react(), tutorPlugin(env, local)],
    build: { outDir: standalone ? 'dist-offline' : 'dist' },
    define: {
      __TUTOR_ENABLED__: JSON.stringify(local || hosted),
      __HOSTED_TUTOR__: JSON.stringify(hosted),
      __CLOUD_ENABLED__: JSON.stringify(cloud),
      __STANDALONE__: JSON.stringify(standalone),
    },
  }
})

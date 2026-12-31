import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 550, // three.js, učitava se samo na početnoj
    rolldownOptions: {
      output: {
        // React se rijetko mijenja, pa ostaje u kešu kupca i poslije objave nove verzije sajta
        codeSplitting: { groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ }] },
      },
    },
  },
})

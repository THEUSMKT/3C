import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base relativa: funciona em https://theusmkt.github.io/3C/ e em qualquer domínio próprio
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})

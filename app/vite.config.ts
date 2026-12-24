import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Pede as fontes já no começo: o título aparece direto na letra certa. */
const fontesPrimeiro = (): Plugin => ({
  name: 'fontes-primeiro',
  transformIndexHtml: {
    order: 'post',
    handler: (_html, ctx) =>
      Object.keys(ctx.bundle ?? {})
        .filter((f) => f.endsWith('.woff2'))
        .map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `./${f}`, crossorigin: '' }, injectTo: 'head' as const })),
  },
})

// base relativa: funciona em https://theusmkt.github.io/3C/ e em qualquer domínio próprio
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), fontesPrimeiro()],
})

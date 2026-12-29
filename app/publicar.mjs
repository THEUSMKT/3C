// Copia o site pronto (dist) para a raiz do repositório, de onde o GitHub Pages serve a página.
import { cpSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('./dist/', import.meta.url))
const raiz = fileURLToPath(new URL('../', import.meta.url))
for (const pasta of ['assets', 'mascote', 'marca', 'sites', 'equipe']) rmSync(raiz + pasta, { recursive: true, force: true })
cpSync(dist, raiz, { recursive: true })
writeFileSync(raiz + '.nojekyll', '')
console.log('Site copiado para a raiz do repositório.')

import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

/** Lista os arquivos gerados para o service worker guardar tudo na instalação (app abre sem internet). */
const listaOffline = (): Plugin => ({
  name: 'lista-offline',
  generateBundle(_, bundle) {
    const arquivos = Object.keys(bundle).filter((n) => n.startsWith('assets/')).map((n) => `./${n}`)
    this.emitFile({ type: 'asset', fileName: 'precache.json', source: JSON.stringify(arquivos) })
  },
})

// base './' = funciona em qualquer endereço (GitHub Pages publica em /<repositório>/).
export default defineConfig({
  base: './',
  plugins: [react(), listaOffline()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { environment: 'node' },
})

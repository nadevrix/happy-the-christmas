// Publish the GLB inventory on each dev page load and in the static build.
import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

export default defineConfig({
  server: { port: 5173, strictPort: true },
  plugins: [{
    name: 'model-inventory',
    transformIndexHtml() {
      const files = readdirSync('public/models').filter(name => /^[\w.-]+\.glb$/i.test(name))
      return [{ tag:'meta', attrs:{name:'models', content:files.join(' ')} }]
    },
  }],
})

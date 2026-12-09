// Dev only: bundle the page with React and a stub SDK into one HTML file, fed by fixture JSON.
//   node scripts/preview.mjs <fixtures.json> <out-dir>
import { build } from 'esbuild'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [fixtures, out] = process.argv.slice(2)
if (!fixtures || !out) {
  console.error('usage: node scripts/preview.mjs <fixtures.json> <out-dir>')
  process.exit(2)
}
mkdirSync(out, { recursive: true })
const result = await build({
  bundle: true, write: false, entryPoints: ['test/preview/main.tsx'], format: 'iife', jsx: 'automatic', platform: 'browser',
  target: 'es2022', alias: { '@hermes/plugin-sdk': resolve('test/preview/sdk.tsx') },
  define: { FIXTURES: readFileSync(fixtures, 'utf8'), 'process.env.NODE_ENV': '"production"' }
})
const js = result.outputFiles[0].text.replace(/<\/script/g, '<\\/script')
writeFileSync(join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Dashboard preview</title><body><script>${js}</script></body>`)
console.log(join(out, 'index.html'))

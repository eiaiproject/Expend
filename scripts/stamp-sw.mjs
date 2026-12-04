import { readFile, writeFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = new URL('../dist/', import.meta.url)
const file = new URL('sw.js', dist)
const source = await readFile(file, 'utf8')
if (!source.includes('__BUILD_VERSION__') || !source.includes('__PRECACHE_ASSETS__')) {
  throw new Error('Service worker template tidak lengkap.')
}
const assets = (await readdir(new URL('assets/', dist), { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => relative(fileURLToPath(dist), join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .map((path) => '/' + path).sort()
// All JS/CSS chunks are small relative to the OCR models; WASM and language data stay lazy.
const hash = createHash('sha256').update(source).update(await readFile(new URL('index.html', dist)))
const allFiles = (await readdir(dist, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
  .map((entry) => relative(fileURLToPath(dist), join(entry.parentPath, entry.name))).sort()
for (const path of allFiles) hash.update(path).update(await readFile(join(fileURLToPath(dist), path)))
const version = hash.digest('hex').slice(0, 16)
await writeFile(file, source.replaceAll('__BUILD_VERSION__', version)
  .replace('__PRECACHE_ASSETS__', JSON.stringify(assets)))
console.log('Service worker cache:', version, 'precache assets:', assets.length)

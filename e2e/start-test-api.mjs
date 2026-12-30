import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync, unlinkSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourceDb = resolve(projectRoot, 'db.json')
const isolatedDb = resolve(projectRoot, '.playwright-db.json')

if (!existsSync(sourceDb)) {
  console.error(`[PortoLink E2E] File database tidak ditemukan: ${sourceDb}`)
  process.exit(1)
}

let jsonServerCli
try {
  const pkgPath = require.resolve('json-server/package.json', { paths: [projectRoot] })
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf-8'))
  const binRel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin['json-server']
  jsonServerCli = resolve(dirname(pkgPath), binRel)
} catch {
  console.error('[PortoLink E2E] json-server belum terpasang. Jalankan npm install terlebih dahulu.')
  process.exit(1)
}

// Seluruh operasi E2E diarahkan ke salinan ini, bukan db.json utama.
copyFileSync(sourceDb, isolatedDb)

const child = spawn(
  process.execPath,
  [jsonServerCli, isolatedDb, '--port', '3002', '--host', '127.0.0.1', '--foreignKeySuffix', '_fk'],
  {
    cwd: projectRoot,
    stdio: 'inherit'
  }
)

let shuttingDown = false

function removeIsolatedDb() {
  try {
    if (existsSync(isolatedDb)) unlinkSync(isolatedDb)
  } catch (error) {
    console.error(`[PortoLink E2E] Gagal menghapus database sementara: ${error.message}`)
  }
}

function stop(signal = 'SIGTERM') {
  if (shuttingDown) return
  shuttingDown = true
  if (!child.killed) child.kill(signal)
  removeIsolatedDb()
}

process.on('SIGINT', () => stop('SIGINT'))
process.on('SIGTERM', () => stop('SIGTERM'))
process.on('exit', removeIsolatedDb)

child.on('error', error => {
  console.error(`[PortoLink E2E] JSON Server gagal dijalankan: ${error.message}`)
  removeIsolatedDb()
  process.exit(1)
})

child.on('exit', (code, signal) => {
  removeIsolatedDb()
  if (!shuttingDown && code !== 0) {
    console.error(`[PortoLink E2E] JSON Server berhenti (code=${code}, signal=${signal}).`)
  }
  process.exit(code ?? (signal ? 1 : 0))
})

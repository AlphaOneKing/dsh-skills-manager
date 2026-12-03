import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const bundlePath = resolve(process.cwd(), 'client/client.js')
const pluginId = 'dsh-skills-manager'
const expectedPrefix = `window.__ModuleLoader__.load({ id: ${JSON.stringify(pluginId)}, factory: (require) => {`

let content = readFileSync(bundlePath, 'utf8')

// 1. Normalize Rolldown's pretty-printed 3-line banner into the canonical 1-line prefix
if (!content.startsWith(expectedPrefix)) {
  const lines = content.split('\n')
  const multiHead = [
    'window.__ModuleLoader__.load({',
    `\tid: ${JSON.stringify(pluginId)},`,
    '\tfactory: (require) => {',
  ]
  if (lines[0] === multiHead[0] && lines[1] === multiHead[1] && lines[2] === multiHead[2]) {
    lines[0] = expectedPrefix
    lines[1] = ''
    lines[2] = ''
    content = lines.join('\n')
  }
}

// 2. Strip machine-specific absolute paths from virtual CSS chunk comments for deterministic CI builds
content = content.replace(/(dsh-css:)([^\n"]*)(src[/\\][^\n"]*?\.css\.mjs)/g, (_all, prefix, _dir, rel) => {
  return prefix + rel.replaceAll('\\', '/')
})

writeFileSync(bundlePath, content, 'utf8')

// 3. Verify envelope and allowed module-loader externals
if (!content.startsWith(expectedPrefix)) {
  console.error(`verify-client-bundle: expected client/client.js to start with:\n  ${expectedPrefix}`)
  process.exit(1)
}
if (!/\breturn module\.exports;\s*\}\s*\}\);\s*$/.test(content)) {
  console.error('verify-client-bundle: missing expected __ModuleLoader__ closing envelope')
  process.exit(1)
}

const allowedExternals = new Set(['react', 'react/jsx-runtime', 'react-dom'])
const requireRe = /\brequire\(\s*["']([^"']+)["']\s*\)/g
const disallowed = new Set()
for (const match of content.matchAll(requireRe)) {
  const mod = match[1]
  if (!allowedExternals.has(mod)) disallowed.add(mod)
}
if (disallowed.size > 0) {
  console.error(`verify-client-bundle: unexpected external require() calls: ${[...disallowed].join(', ')}`)
  process.exit(1)
}

console.log(`verify-client-bundle: OK (${content.length} bytes, banner & externals verified)`)

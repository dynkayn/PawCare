// Doi hang loat ten mau trong class Tailwind:
//   neutral-*  -> ink-*
//   primary-*  -> brand-*
//   secondary-* -> mint-*
// Chi doi trong chuoi class Tailwind (co tien to bg-/text-/border-/ring-/from-/to-/via-/divide-/placeholder-/shadow-/fill-/stroke-/decorate-/outline-/accent-/caret-...)
// hoac dang "neutral-500" dung rieng trong template string.
import fs from 'node:fs'
import path from 'node:path'

const ROOT = 'src'
const EXTS = new Set(['.js', '.jsx'])

// Khong doi cac file dinh nghia lai bang mau
const SKIP = new Set(['tailwind.config.js'])

const MAP = [
  [/\bneutral-(50|100|200|300|400|500|600|700|800|900|950)\b/g, 'ink-$1'],
  [/\bprimary-(50|100|200|300|400|500|600|700|800|900)\b/g, 'brand-$1'],
  [/\bsecondary-(50|100|200|300|400|500|600|700|800|900)\b/g, 'mint-$1'],
]

let changedFiles = 0
let totalReplacements = 0
const report = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue
      walk(full)
    } else if (EXTS.has(path.extname(entry.name))) {
      if (SKIP.has(entry.name)) continue
      processFile(full)
    }
  }
}

function processFile(file) {
  const original = fs.readFileSync(file, 'utf8')
  let next = original
  let count = 0

  for (const [re, replacement] of MAP) {
    next = next.replace(re, (m, shade) => {
      count += 1
      return replacement.replace('$1', shade)
    })
  }

  if (next !== original) {
    fs.writeFileSync(file, next)
    changedFiles += 1
    totalReplacements += count
    report.push(`${file}: ${count}`)
  }
}

walk(ROOT)
console.log('files changed:', changedFiles)
console.log('total replacements:', totalReplacements)

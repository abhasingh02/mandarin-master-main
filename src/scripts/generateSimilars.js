import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const INPUT_FILE = path.join(__dirname, '../data/MandarinDictionary.json')
const OUTPUT_FILE = path.join(__dirname, '../data/MandarinDictionary.json')

const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'))

function normalize(arr = []) {
  return new Set(arr.map((s) => s.trim()).filter(Boolean))
}

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[;,()]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
}

function overlapScore(a = '', b = '') {
  const aSet = new Set(tokenize(a))
  const bSet = new Set(tokenize(b))

  let count = 0
  for (const w of aSet) {
    if (bSet.has(w)) count++
  }
  return count
}

function findSimilars(target, all) {
  const scored = []
  const toneSet = normalize(target.tones)

  for (const item of all) {
    if (item.symbol === target.symbol) continue
    if (toneSet.has(item.symbol)) continue // ❌ no tones

    let score = 0

    // 🔹 VISUAL STRUCTURE

    // Same stroke count (strongest)
    if (target.strokeCount != null && item.strokeCount === target.strokeCount) {
      score += 4
    }

    // Both radicals
    if (target.isRadical && item.isRadical) {
      score += 2
    }

    // Same traditional form
    if (
      target.traditionalForm &&
      item.traditionalForm &&
      target.traditionalForm === item.traditionalForm
    ) {
      score += 2
    }

    // Shared component hint
    if (target.radical && item.radical) {
      const tRad = target.radical.replace(/\s/g, '')
      const iRad = item.radical.replace(/\s/g, '')

      if (tRad.includes(item.symbol) || iRad.includes(target.symbol)) {
        score += 3
      }
    }

    // 🔹 MEANING / SEMANTIC SIMILARITY

    // Meaning keyword overlap
    score += overlapScore(target.meaning, item.meaning)

    // Category overlap (weaker than meaning)
    if (target.category && item.category && target.category === item.category) {
      score += 1
    }

    if (score > 0) {
      scored.push({ symbol: item.symbol, score })
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((s) => s.symbol)
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .slice(0, 5)
}

const updated = data.map((entry) => ({
  ...entry,
  similars: findSimilars(entry, data),
}))

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(updated, null, 2), 'utf8')

console.log('✅ Visual + meaning based similars updated (tones excluded)')

const STORAGE_KEY = 'mandarin_characters'
const WORDS_KEY = 'wordsCollection'
const SYMBOLS_INDEX_KEY = 'mandarin_symbols_index'

import radicals from 'src/data/kangxi-radicals-ready-only.json'
import baseCharacters from 'src/data/MandarinDictionary.json'
import baseWords from 'src/data/wordsCollectionData.json'
import baseSymbols from 'src/data/symbolsDetailsData.json'

export function showRadicals() {
  return radicals
}

/* --------------------------------
  NORMALIZER
--------------------------------- */
export function normalizeCharacter(char) {
  const pick = (v) => (typeof v === 'string' ? v : v?.word)

  return {
    ...char,
    tones: (char.tones || []).map(pick).filter(Boolean),
    similars: (char.similars || []).map(pick).filter(Boolean),
    examples: [], // ❌ derived, never stored
  }
}

/* --------------------------------
  LOADERS (BASE → LOCAL)
--------------------------------- */
export function loadCharacters() {
  const local = baseCharacters || JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  if (Array.isArray(local)) return local
  return baseCharacters.map(normalizeCharacter)
}

export function loadWordsCollection() {
  const local = baseWords || JSON.parse(localStorage.getItem(WORDS_KEY)) || []
  if (Array.isArray(local)) return local
  return [...baseWords]
}

export function loadSymbolsIndex() {
  const local = baseSymbols || JSON.parse(localStorage.getItem(SYMBOLS_INDEX_KEY)) || []
  if (Array.isArray(local)) return local

  // fallback to bundled index
  localStorage.setItem(SYMBOLS_INDEX_KEY, JSON.stringify(baseSymbols))
  return [...baseSymbols]
}

/* --------------------------------
  SAVERS
--------------------------------- */
export function saveCharacters(list) {
  const normalized = list.map(normalizeCharacter)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized))
  console.log('characters', normalized)

  syncSymbolsIndex(normalized)
}

export function saveWordsCollection(words) {
  localStorage.setItem(WORDS_KEY, JSON.stringify(words))
}

export function saveSymbolsIndex(index) {
  localStorage.setItem(SYMBOLS_INDEX_KEY, JSON.stringify(index))
}

/* --------------------------------
  SYMBOL INDEX
--------------------------------- */
export function syncSymbolsIndex(characters = loadCharacters()) {
  const index = characters.map((c) => ({
    id: c.id,
    symbol: c.symbol,
    pinyin: c.pinyin,
    meaning: c.meaning,
  }))
  saveSymbolsIndex(index)
}

export function symbolExists(symbol) {
  return loadSymbolsIndex().some((s) => s.symbol === symbol)
}

/* --------------------------------
  CRUD
--------------------------------- */
export function addCharacter(char) {
  const all = loadCharacters()

  if (all.some((c) => c.symbol === char.symbol)) return

  all.push(normalizeCharacter(char))
  saveCharacters(all)
}

export function updateCharacter(char) {
  const all = loadCharacters()
  const idx = all.findIndex((c) => c.symbol === char.symbol)

  idx === -1 ? all.push(normalizeCharacter(char)) : (all[idx] = normalizeCharacter(char))

  saveCharacters(all)
}

/* --------------------------------
  LOOKUPS
--------------------------------- */
export function getCharDetails(symbol) {
  return loadCharacters().find((c) => c.symbol === symbol) || null
}

export function getRadDetails(symbol) {
  return radicals.find((r) => r.symbol === symbol) || null
}
export function allCharacters() {
  const map = new Map()
  ;[...radicals, ...loadCharacters()].forEach((c) => map.set(c.symbol, c))
  return [...map.values()]
}

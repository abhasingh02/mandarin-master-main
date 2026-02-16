const STORAGE_KEY = 'mandarin_characters'
const WORDS_KEY = 'wordsCollection'
const SYMBOLS_INDEX_KEY = 'mandarin_symbols_index'

import radicals from 'src/data/kangxi-radicals-ready-only.json'
import baseCharacters from 'src/data/MandarinDictionary.json'
import baseWords from 'src/data/wordsCollectionData.json'
import baseSymbols from 'src/data/symbolsDetailsData.json'

/* --------------------------------
  RADICALS
--------------------------------- */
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
    examples: [], // derived only
  }
}

/* --------------------------------
  LOADERS (BASE + NEW ONLY)
--------------------------------- */

export function loadCharacters() {
  const newChars = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  console.log('baseCharacters', baseCharacters)
  if (baseCharacters.length) {
    return baseCharacters
  }
  const normalizedBase = baseCharacters.map(normalizeCharacter)

  // merge base + new
  const map = new Map()

  normalizedBase.forEach((c) => map.set(c.symbol, c))
  newChars.forEach((c) => map.set(c.symbol, normalizeCharacter(c)))

  return [...map.values()]
}

export function loadWordsCollection() {
  const newWords = JSON.parse(localStorage.getItem(WORDS_KEY)) || []

  return [...baseWords, ...newWords]
}

export function loadSymbolsIndex() {
  const newIndex = JSON.parse(localStorage.getItem(SYMBOLS_INDEX_KEY)) || []

  return [...baseSymbols, ...newIndex]
}

/* --------------------------------
  SAVE ONLY NEW DATA
--------------------------------- */

export function saveCharacters(newList) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newList))
  syncSymbolsIndex(newList)
}

export function saveWordsCollection(newWords) {
  localStorage.setItem(WORDS_KEY, JSON.stringify(newWords))
}

export function saveSymbolsIndex(newIndex) {
  localStorage.setItem(SYMBOLS_INDEX_KEY, JSON.stringify(newIndex))
}

/* --------------------------------
  SYMBOL INDEX
--------------------------------- */

export function syncSymbolsIndex(newCharacters) {
  const index = newCharacters.map((c) => ({
    id: c.id,
    symbol: c.symbol,
    pinyin: c.pinyin,
    meaning: c.meaning,
  }))

  saveSymbolsIndex(index)
}

export function symbolExists(symbol) {
  return loadCharacters().some((c) => c.symbol === symbol)
}

/* --------------------------------
  CRUD (ONLY SAVE NEW)
--------------------------------- */

export function addCharacter(char) {
  const existing = loadCharacters()

  if (existing.some((c) => c.symbol === char.symbol)) return

  const newChars = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []

  newChars.push(normalizeCharacter(char))

  saveCharacters(newChars)
}

export function updateCharacter(char) {
  const newChars = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []

  const idx = newChars.findIndex((c) => c.symbol === char.symbol)

  if (idx === -1) {
    newChars.push(normalizeCharacter(char))
  } else {
    newChars[idx] = normalizeCharacter(char)
  }

  saveCharacters(newChars)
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

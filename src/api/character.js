const STORAGE_KEY = 'mandarin_characters'
import radicals from 'src/data/kangxi-radicals-ready-only.json'
import savedSymbols from 'src/data/MandarinDictionary.json'
import wordsCollection from 'src/data/wordsCollection.json'

    const existingWords = JSON.parse(localStorage.getItem('wordsCollection')) || [...wordsCollection]


export function allCharacters() {
  const map = new Map()

  ;[...radicals, ...savedSymbols].forEach((item) => {
    map.set(item.symbol, item) // symbol is unique key
  })

  return Array.from(map.values())
}

export function showRadicals() {
  return radicals
}
export function loadCharacters() {
  const data = savedSymbols || JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  return data
}
export function loadWordsCollection() {
  return existingWords || []
}

export function saveCharacters(characters) {
  console.log('characters', characters)

  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters))
}

export function getCharDetails(symbol) {
  const all = loadCharacters()
  return all?.find((c) => c.symbol === symbol) || null
}
export function getRadDetails(symbol) {
  const all = showRadicals()
  return all?.find((c) => c.symbol === symbol) || null
}

export function addCharacter(newChar) {
  const all = loadCharacters()
  all.push(newChar)
  saveCharacters(all)
}

// 🔹 Update an existing character
export function updateCharacter(updatedChar) {
  const all = loadCharacters()
  const index = all.findIndex((c) => c.symbol === updatedChar.symbol)

  if (index !== -1) {
    all[index] = updatedChar
  } else {
    // If not found, add new character
    all.push(updatedChar)
  }

  saveCharacters(all)
}

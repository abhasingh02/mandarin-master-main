const STORAGE_KEY = 'mandarin_characters'
import radicals from 'src/data/kangxi-radicals-ready-only.json'
import savedSymbols from 'src/data/MandarinDictionary.json'
export function showRadicals() {
  return radicals
}
export function loadCharacters() {
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
}

export function loadSavedSymbols() {
  return savedSymbols
}

export function saveCharacters(characters) {
  console.log('characters', characters)

  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters))
}

export function getCharDetails(symbol) {
  const all = loadSavedSymbols() ?? loadCharacters()
  return all?.find((c) => c.symbol === symbol) || null
}
export function getRadDetails(symbol) {
  const all = showRadicals()
  return all?.find((c) => c.symbol === symbol) || null
}

export function addCharacter(newChar) {
  const all = loadSavedSymbols() ?? loadCharacters()
  all.push(newChar)
  saveCharacters(all)
}

// 🔹 Update an existing character
export function updateCharacter(updatedChar) {
  const all = loadSavedSymbols() ?? loadCharacters()
  const index = all.findIndex((c) => c.symbol === updatedChar.symbol)

  if (index !== -1) {
    all[index] = updatedChar
  } else {
    // If not found, add new character
    all.push(updatedChar)
  }

  saveCharacters(all)
}

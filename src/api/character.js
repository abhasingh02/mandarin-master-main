const STORAGE_KEY = 'mandarin_characters'
import radicals from 'src/data/kangxi-radicals-ready-only.json'

export function showRadicals() {
  return radicals
}
export function loadCharacters() {
  const data = localStorage.getItem(STORAGE_KEY)
  return data ? JSON.parse(data) : []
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

export function uniqueId() {
  alert('uniqueId called')
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
}

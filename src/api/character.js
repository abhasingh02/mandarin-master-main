const STORAGE_KEY = 'mandarin_characters'
import radicals from 'src/data/characters.json'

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

export function convertCharacterToExcelRow(c) {
  const row = {
    Symbol: c.symbol,
    Pinyin: c.pinyin,
    Meaning: c.meaning,
    Radical: c.radical,
    Phonetic: c.phonetic,
    Notes: c.notes,
  }

  // Tones
  c.tones?.forEach((t, i) => {
    row[`Tone${i + 1} Label`] = t.label
    row[`Tone${i + 1} Word`] = t.word
    row[`Tone${i + 1} Pinyin`] = t.pinyin
    row[`Tone${i + 1} Meaning`] = t.meaning
  })

  // Examples
  c.examples?.forEach((ex, i) => {
    row[`Example${i + 1} Word`] = ex.word
    row[`Example${i + 1} Pinyin`] = ex.pinyin
    row[`Example${i + 1} Meaning`] = ex.meaning
  })

  return row
}

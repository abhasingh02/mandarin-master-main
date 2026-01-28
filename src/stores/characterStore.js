import { defineStore } from 'pinia'
import { loadCharacters, addCharacter, updateCharacter } from 'src/api/character'

export const useCharacterStore = defineStore('character', {
  state: () => ({
    characters: loadCharacters(),
    editChar: null, // currently editing character
    newList: [],
    savedFlashcards: [],
    selectedFile: [],
    stack: [], // e.g. ['你', '好', '学']
    translateText: '',
    translatedText: '',
    apiKeySelect: 0,
  }),

  actions: {
    increament() {
      return this.apiKeySelect + 1
    },
    push(symbol) {
      if (!symbol) return

      const last = this.stack[this.stack.length - 1]
      if (last !== symbol) {
        this.stack.push(symbol)
      }
    },

    pop() {
      return this.stack.pop() || null
    },

    reset() {
      this.stack = []
    },
    getFlashcards() {
      this.savedFlashcards = JSON.parse(localStorage.getItem('list-of-file'))
      return this.savedFlashcards
    },
    setFlashcards(flashcards) {
      const modules = import.meta.glob('/src/data/*.json', { eager: true })
      const files = Object.keys(modules).map((fullPath) => {
        const filename = fullPath.split('/').pop()
        return {
          path: fullPath,
          filename,
        }
      })
      this.savedFlashcards = files
      if (flashcards) {
        this.savedFlashcards.find((f) => f.filename === flashcards.filename) ||
          this.savedFlashcards.push(flashcards)
      }
      localStorage.setItem('list-of-file', JSON.stringify(this.savedFlashcards))
    },

    refresh() {
      this.characters = loadCharacters()
    },

    getCharacter(symbol) {
      return this.characters.find((c) => c.symbol === symbol)
    },

    setEditCharacter(char) {
      this.editChar = JSON.parse(JSON.stringify(char))
    },

    clearEditCharacter() {
      this.editChar = null
    },

    addNewCharacter(data) {
      addCharacter(data)
      this.refresh()
    },

    saveCharacter(data) {
      updateCharacter(data)
      this.refresh()
    },
    saveNewList(newList) {
      this.newList = newList
      // console.log('saveNewList(fileContents)', this.newList)
    },
    uniqueId() {
      return Date.now().toString(36) + Math.random().toString(36).substr(2, 9)
    },
  },
})

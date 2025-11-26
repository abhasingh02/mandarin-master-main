import { defineStore } from 'pinia'
import { loadCharacters, addCharacter, updateCharacter } from 'src/api/character'

export const useCharacterStore = defineStore('character', {
  state: () => ({
    characters: loadCharacters(),
    editChar: null, // currently editing character
    newList: [],
    savedFlashcards: [],
  }),

  actions: {
    getFlashcards() {
      this.savedFlashcards = JSON.parse(localStorage.getItem('list-of-file')) || []
      return this.savedFlashcards
    },
    setFlashcards(flashcards) {
      this.savedFlashcards.push(flashcards)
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
  },
})

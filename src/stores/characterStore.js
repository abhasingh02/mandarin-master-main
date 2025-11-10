import { defineStore } from 'pinia'
import { loadCharacters, addCharacter, updateCharacter } from 'src/api/character'

export const useCharacterStore = defineStore('character', {
  state: () => ({
    characters: loadCharacters() || [],
    editChar: null, // currently editing character
  }),

  actions: {
    refresh() {
      this.characters = loadCharacters()
    },

    getCharacter(symbol) {
      console.log('getCharacter', symbol, this.characters)

      return this.characters?.find((c) => c.symbol === symbol)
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
  },
})

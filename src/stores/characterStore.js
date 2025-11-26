import { defineStore } from 'pinia'
import { loadCharacters, addCharacter, updateCharacter } from 'src/api/character'

export const useCharacterStore = defineStore('character', {
  state: () => ({
    characters: loadCharacters(),
    editChar: null, // currently editing character
    newList: [],
  }),

  actions: {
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

import { t } from 'src/i18n'
// src/mixins/fileMixin.js
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import * as XLSX from 'xlsx'
import { loadCharacters, loadWordsCollection, loadSymbolsIndex } from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
// const $q = useQuasar();
const store = useCharacterStore()

const BIN_ID = '69265642d0ea881f400062d8' // replace with your bin
const API_KEY = '$2a$10$lfWsE2xzXWvxtfqWhqFICuErdKOvW2tOmunO2OoSG35dB08WJnmkG' // replace with your key

const READ_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}/latest`
// const UPDATE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`
// const formattedData =ref([])
const localData = ref([]) // your local JSON data (can be any structure)

export default function useFileMixin() {
  const $q = useQuasar()
  const characters = ref(loadCharacters())

  const exportFile = (data, defaultName) => {
    console.log('data', data)

    const SavedData = data ?? characters.value

    const filenameInput = defaultName || 'MandarinDictionary'

    $q.dialog({
      title: t('Export File'),
      message: t('Enter file name'),
      prompt: {
        model: filenameInput,
        type: 'text',
      },
      cancel: true,
      persistent: true,
    }).onOk((inputName) => {
      const name = inputName?.trim() || 'MandarinDictionary'
      const finalName = name.endsWith('.json') ? name : name + '.json'
      const jsonStr = JSON.stringify(SavedData, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.href = url
      a.download = finalName
      a.click()

      URL.revokeObjectURL(url)
      const newFile = {
        name: finalName,
        filename: name,
        path: 'src/data/' + finalName,
        createdAt: Date.now(),
      }
      store.setFlashcards(newFile)
      $q.notify({ type: 'positive', message: `Exported as ${finalName}` })
    })
  }

  const exportExcel = (data, defaultName) => {
    console.log('data', data)
    const SavedData = data ?? [...characters.value]
    try {
      // Map your data to the 3 columns requested
      const rows = SavedData.map((item) => ({
        Symbol: item.symbol,
        Meaning: item.meaning,
        Pinyin: item.pinyin,
      }))

      // Use the XLSX object safely
      const ws = XLSX.utils.json_to_sheet(rows)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Data')

      // XLSX.writeFile(wb, 'Export.xlsx')
      XLSX.writeFile(wb, `${defaultName}.xlsx`)
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const download = (data, filename) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importFromJSONBin = async () => {
    try {
      const response = await fetch(READ_URL, {
        method: 'GET',
        headers: {
          'X-Master-Key': API_KEY,
        },
      })

      if (!response.ok) throw new Error('Fetch error')

      const json = await response.json()
      localData.value = json.record // JSONBin stores actual data under "record"
      console.log('localData', localData)
      characters.value = localData.value
      // saveCharacters(characters.value)
      $q.notify({
        type: 'positive',
        message: 'Imported from cloud successfully!',
      })
    } catch (error) {
      $q.notify({
        type: 'negative',
        message: 'Import failed: ' + error,
      })
    }
  }

  return {
    exportFile,
    exportExcel,
    // exportToJSONBin,
    importFromJSONBin,
    exportCharacters() {
      download(loadCharacters(), 'MandarinDictionary.json')
    },
    exportWords() {
      download(loadWordsCollection(), 'wordsCollectionData.json')
    },
    exportSymbolsIndex() {
      download(loadSymbolsIndex(), 'symbolsDetailsData.json')
    },
  }
}

// src/mixins/fileMixin.js
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import * as XLSX from 'xlsx';
import { loadCharacters, saveCharacters } from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
// const $q = useQuasar();
const store = useCharacterStore()


const BIN_ID = '69265642d0ea881f400062d8' // replace with your bin
const API_KEY = '$2a$10$lfWsE2xzXWvxtfqWhqFICuErdKOvW2tOmunO2OoSG35dB08WJnmkG' // replace with your key

const READ_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}/latest`
const UPDATE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`
// const formattedData =ref([])
const localData = ref([]) // your local JSON data (can be any structure)

export default function useFileMixin() {
  const $q = useQuasar()
  const characters = ref(loadCharacters())

  const exportFile = (data) => {
    const SavedData=data ?? characters.value
try {
        // Map your data to the 3 columns requested
        const rows = SavedData.map(item => ({
          "Symbol": item.symbol,
          "Meaning": item.meaning,
          "Pinyin": item.pinyin
        }));

        // Use the XLSX object safely
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Data");

        XLSX.writeFile(wb, "Export.xlsx");
      } catch (error) {
        console.error("Export failed:", error);
      }
    const filenameInput = ref('MandarinDictionary')

    $q.dialog({
      title: 'Export File',
      message: 'Enter file name',
      prompt: {
        model: filenameInput.value,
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

//   async function exportToExcel() {
//   // Load the SheetJS library dynamically
//   const XLSX = await import('https://cdn.sheetjs.com/xlsx-0.20.0/package/dist/xlsx.full.min.js');

//   // Create a new worksheet from our JSON data
//   const worksheet = XLSX.utils.json_to_sheet(formattedData);

//   // Create a new workbook and add the worksheet
//   const workbook = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(workbook, worksheet, "Vocabulary");

//   // Export the file
//   XLSX.writeFile(workbook, "Vocabulary_List.xlsx");
// }

  const exportToJSONBin = async () => {
    $q.dialog({
      title: 'Export File',
      message:
        'Are you sure you want to export your data to the cloud? This will overwrite existing data.',
      cancel: true,
      persistent: true,
    }).onOk(async (filename) => {
      // ← make this async
      try {
        const response = await fetch(UPDATE_URL, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Master-Key': API_KEY,
          },
          body: JSON.stringify(characters.value),
        })

        if (!response.ok) throw new Error('Upload failed')

        $q.notify({
          type: 'positive',
          message: `Exported "${filename}" to cloud successfully!`,
        })
      } catch (error) {
        $q.notify({
          type: 'negative',
          message: 'Export failed: ' + error,
        })
      }
    })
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
      saveCharacters(characters.value)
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
    exportToJSONBin,
    importFromJSONBin,
  }
}

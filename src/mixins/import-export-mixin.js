// src/mixins/fileMixin.js
import { ref, nextTick } from 'vue'
import { useQuasar } from 'quasar'
import { loadCharacters, saveCharacters } from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
// const $q = useQuasar();
const store = useCharacterStore()
const BIN_ID = '69265642d0ea881f400062d8' // replace with your bin
const API_KEY = '$2a$10$lfWsE2xzXWvxtfqWhqFICuErdKOvW2tOmunO2OoSG35dB08WJnmkG' // replace with your key

const READ_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}/latest`
const UPDATE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`

const localData = ref([]) // your local JSON data (can be any structure)

export default function useFileMixin() {
  const $q = useQuasar()
  const fileInput = ref(null)
  const characters = ref(loadCharacters())
  const flashcards = ref(characters.value)
  const activeId = ref(null)

  const exportFile = (data) => {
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
      const jsonStr = JSON.stringify(data ? data : characters.value, null, 2)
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

  function importFile() {
    const inp = document.createElement('input')
    inp.type = 'file'
    inp.accept = 'application/json'
    inp.onchange = (e) => {
      const file = e.target.files[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result)
          if (!Array.isArray(data)) throw new Error('Invalid format')
          const items = data.map((c) => ({
            id: c.id || uid(),
            front: c.symbol || '',
            back: c.meaning || '',
            pinyin: c.pinyin,
            createdAt: Date.now(),
          }))
          flashcards.value = items
          activeId.value = items[0]?.id || null
        } catch (err) {
          alert('Failed to import JSON: ' + err.message)
        }
      }
      reader.readAsText(file)
    }
    inp.click()
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  }
  const triggerImport = async () => {
    try {
      await nextTick()
      await nextTick()
      if (fileInput.value) {
        fileInput.value.click()
        return
      }
      const el = document.getElementById('hidden-file-input')
      console.log('el', el)

      if (el) {
        el.click()
        return
      }
      console.warn('File input element not found; import canceled.')
    } catch (err) {
      console.error('Error when opening file picker:', err)
    }
  }
  const handleFile = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        console.log('Imported JSON:', data)
        saveCharacters(data)
        loadCharacters()
      } catch (err) {
        console.log('err', err)
      }
    }
    reader.readAsText(file)
  }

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
    fileInput,
    exportFile,
    importFile,
    triggerImport,
    handleFile,
    exportToJSONBin,
    importFromJSONBin,
  }
}

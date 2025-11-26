// src/mixins/fileMixin.js
import { ref, nextTick } from 'vue'
import { useQuasar } from 'quasar'

export default function useFileMixin() {
  const $q = useQuasar()
  const fileInput = ref(null)

  const exportFile = (data, defaultName = 'ExportedData') => {
    const filenameInput = ref(defaultName)

    $q.dialog({
      title: 'Export File',
      message: 'Enter file name',
      prompt: {
        model: filenameInput.value,
        type: 'text',
      },
      cancel: true,
      persistent: true,
    }).onOk((filename) => {
      const finalName = filename.endsWith('.json') ? filename : filename + '.json'
      const jsonStr = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)

      const a = document.createElement('a')
      a.href = url
      a.download = finalName
      a.click()

      URL.revokeObjectURL(url)
      $q.notify({ type: 'positive', message: `Exported as ${finalName}` })
    })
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
      if (el) {
        el.click()
        return
      }
      console.warn('File input element not found; import canceled.')
    } catch (err) {
      console.error('Error when opening file picker:', err)
    }
  }

  return {
    fileInput,
    exportFile,
    triggerImport,
  }
}

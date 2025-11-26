<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md text-center">📘 Mandarin Dictionary Builder</div>
    <q-input
      v-model="search"
      label="Search or type a Chinese symbol (汉字)"
      outlined
      dense
      class="q-mb-md"
      @keyup.enter="searchSymbol"
    >
      <template v-slot:append>
        <q-icon name="search" class="cursor-pointer" @click="searchSymbol" />
      </template>
    </q-input>

    <q-btn color="primary" icon="add" label="Add New Symbol" class="q-ma-sm" @click="addNew" />
    <q-btn color="primary" icon="volume_up" class="q-ma-sm" @click="speakCharacter" />
    <input
      id="hidden-file-input"
      type="file"
      ref="fileInput"
      accept="application/json"
      @change="handleFile"
      style="display: none"
    />
    <q-btn color="primary" class="q-ma-sm" label="Show All" @click="goToAllSymbols(false)" />
    <q-btn color="primary" class="q-ma-sm" label="Kangxi Radicals" @click="goToAllSymbols(true)" />

    <!-- Dialog -->
    <NewCharDialog v-model="showDialog" :symbol="search" @confirm="addSymbol" />
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import { loadCharacters, showRadicals } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import ImportExportMixin from 'src/mixins/import-export-mixin.js'

export default {
  name: 'IndexPage',
  components: { NewCharDialog },

  setup() {
    const { exportFile, triggerImport, handleFile } = ImportExportMixin()
    const $q = useQuasar()
    const router = useRouter()
    const search = ref('')
    const characters = ref(loadCharacters())
    const radicals = ref(showRadicals())
    const showDialog = ref(false)
    const goToAllSymbols = (data) => {
      router.push({ name: 'all-symbols', query: { kangxi: data } })
    }

    // 🔹 Navigation and actions
    const addNew = () => router.push('/add')
    const goToDetail = (symbol) => router.push(`/char/${symbol}`)
    const speakCharacter = () => {
      const utterance = new SpeechSynthesisUtterance(search.value)
      utterance.lang = 'zh-CN'
      utterance.pitch = 1
      utterance.rate = 0.5
      speechSynthesis.speak(utterance)
      $q.notify('Speaking...', { color: 'blue', position: 'top' })
    }
    const showAddButtons = (newSymbols, existed) => {
      $q.dialog({
        title: 'New Symbols Found',
        message: `
    ${
      existed && existed.length > 0
        ? existed.join(', ') + ' are already existed. '
        : 'No existing symbols. '
    }
    ${
      newSymbols && newSymbols.length > 0
        ? newSymbols.join(', ') + ' are new characters. Do you want to add these symbols?'
        : 'No new symbols to add.'
    }
  `,
        options: {
          type: 'radio',
          model: '',
          items:
            Array.isArray(newSymbols) && newSymbols.length > 0
              ? newSymbols.map((sym) => ({
                  label: `Add "${sym}"`,
                  value: sym,
                }))
              : [],
        },
      }).onOk((symbol) => {
        addSymbol(symbol) // <-- your method
      })
    }

    const searchSymbol = () => {
      const trimmed = (search.value || '').trim()
      if (!trimmed) return
      const numberOfChars = trimmed.split('').map((ch) => ({ symbol: ch }))
      console.log('numberOfChars', numberOfChars)

      const existed = []
      const newChars = []

      // 🔁 loop for numberOfChars
      for (const item of numberOfChars) {
        const sym = item.symbol

        const existsInCharacters = characters.value.some((c) => c.symbol === sym)
        const existsInRadicals = radicals.value.some((r) => r.symbol === sym)

        if (existsInCharacters || existsInRadicals) {
          existed.push(sym)
        } else {
          newChars.push(sym)
        }
      }

      // If duplicates found → show in console and STOP
      if (numberOfChars.length > 1) {
        console.log('more than one', trimmed)
        if (existed.length === numberOfChars.length) {
          $q.dialog({
            message: `These symbols already existed: ${existed.join(', ')}`,
            ok: true,
          })
        } else {
          console.log('newChars', newChars)

          showAddButtons(newChars, existed)
        }
      } else if (numberOfChars.length === 1) {
        console.log('Single character', trimmed)
        const match =
          characters.value.find((c) => c.symbol === trimmed) ||
          radicals.value.find((r) => r.symbol === trimmed)

        if (match) goToDetail(trimmed)
        else showDialog.value = true
      }
    }

    const addSymbol = (addNew) => {
      const symbol = addNew || search.value.trim()
      showDialog.value = false
      router.push({ path: '/add', query: { symbol } })
    }

    return {
      search,
      showDialog,
      addNew,
      goToDetail,
      searchSymbol,
      addSymbol,
      speakCharacter,
      showAddButtons,
      goToAllSymbols,
      exportFile,
      triggerImport,
      handleFile,
    }
  },
}
</script>

<style>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
</style>

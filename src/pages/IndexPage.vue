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

    <q-btn color="primary" icon="add" label="Add New Symbol" class="q-mb-md" @click="addNew" />
    <q-btn color="primary" icon="volume_up" class="q-mb-md q-ml-xl" @click="speakCharacter" />

    <!-- Excel -->

    <q-btn
      color="positive"
      icon="save"
      class="q-mb-md q-ml-md"
      label="Update Excel"
      @click="updateExcelFile"
    />
    <q-btn color="primary" class="q-mb-md q-ml-md" label="Show All" @click="goToAllSymbols" />

    <br /><br />

    <!-- No characters yet -->
    <div v-if="combined.filteredChars.length === 0 && !search">
      <div class="text-grey text-center q-mt-xl">
        No characters yet.<br />
        Click <b>Add New Symbol</b> to start.
      </div>
    </div>

    <!-- Filtered characters -->
    <div class="row q-col-gutter-md justify-center" v-if="combined.filteredChars.length > 0">
      <q-card
        v-for="char in combined.filteredChars"
        :key="char.symbol"
        class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
        @click="goToDetail(char.symbol)"
      >
        <q-card-section>
          <div>{{ char.id || char.index }}</div>

          <div class="text-h4">{{ char.symbol }}</div>
        </q-card-section>
      </q-card>
    </div>
    <br /><br />
    <br /><br />
    <p style="text-decoration-color: blue">Radicals:</p>
    <!-- Radicals -->
    <div class="row q-col-gutter-md justify-center">
      <q-card
        v-for="rad in combined.filteredRads"
        :key="rad.symbol"
        class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
        @click="goToDetail(rad.symbol)"
      >
        <q-card-section>
          <div>{{ rad.id }}</div>
          <div class="text-h4">{{ rad.symbol }}</div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Dialog -->
    <NewCharDialog v-model="showDialog" :symbol="search" @confirm="addSymbol" />
  </q-page>
</template>

<script>
import { useRouter } from 'vue-router'
import { loadCharacters, showRadicals, convertCharacterToExcelRow } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useQuasar } from 'quasar'
import * as XLSX from 'xlsx'

export default {
  name: 'IndexPage',
  components: { NewCharDialog },

  setup() {
    const $q = useQuasar()
    const router = useRouter()
    const search = ref('')
    const characters = ref(loadCharacters())
    const radicals = ref(showRadicals())
    const showDialog = ref(false)
    const visibleItems = ref([])
    const goToAllSymbols = () => {
      router.push('/all-symbols')
    }

    const updateVisibleItems = () => {
      const reversed = [...characters.value].reverse()
      const screenWidth = window.innerWidth
      const itemsPerRow = Math.floor(screenWidth / 120)
      visibleItems.value = reversed.slice(0, itemsPerRow)
    }

    onMounted(() => {
      updateVisibleItems()
      window.addEventListener('resize', updateVisibleItems)
    })

    onBeforeUnmount(() => {
      window.removeEventListener('resize', updateVisibleItems)
    })

    // ✅ Combined Computed
    const combined = computed(() => {
      // --- Character filtering ---
      let filteredChars
      if (!search.value) {
        const reversed = [...characters.value].reverse()
        const screenWidth = window.innerWidth
        const itemsPerRow = Math.floor(screenWidth / 120)
        filteredChars = reversed.slice(0, itemsPerRow)
      } else {
        filteredChars = characters.value.filter(
          (c) =>
            c.symbol.includes(search.value) ||
            c.meaning?.includes(search.value) ||
            c.pinyin?.includes(search.value),
        )
      }

      // --- Radicals filtering (can later apply search filter) ---
      const filteredRads = radicals.value

      return {
        filteredChars,
        filteredRads,
      }
    })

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

    const updateExcelFile = () => {
      const merged = characters.value.slice()
      // loadExcel().then((workbook) => {
      //   console.log('Workbook loaded:', workbook)

      //   const existingSheet = workbook.Sheets['Characters']
      //   const existingData = XLSX.utils.sheet_to_json(existingSheet)

      //   // Merge existing data with current characters
      //   for (const existingChar of existingData) {
      //     const exists = merged.some((c) => c.symbol === existingChar.symbol)
      //     if (!exists) {
      //       merged.push(existingChar)
      //     }
      //   }
      //   console.log('existingData', existingData, characters.value)
      //   console.log('merged', merged)
      //   // Convert to Excel
      //   const rows = merged.map((c) => convertCharacterToExcelRow(c))
      //   const worksheet = XLSX.utils.json_to_sheet(rows)
      //   const newWorkbook = XLSX.utils.book_new()

      //   XLSX.utils.book_append_sheet(newWorkbook, worksheet, 'Characters')
      //   XLSX.writeFile(newWorkbook, 'MandarinDictionary.xlsx')

      //   $q.notify({ message: 'Excel Updated (Previous data preserved)', color: 'positive' })
      // })
      const rows = merged.map((c) => convertCharacterToExcelRow(c))
      const worksheet = XLSX.utils.json_to_sheet(rows)
      const workbook = XLSX.utils.book_new()

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Characters')
      XLSX.writeFile(workbook, 'MandarinDictionary.xlsx')
    }
    // async function loadExcel() {
    //   const res = await fetch('/MandarinDictionary.xlsx')
    //   const buffer = await res.arrayBuffer()
    //   return XLSX.read(buffer, { type: 'array' })
    // }

    return {
      search,
      showDialog,
      combined,
      addNew,
      goToDetail,
      searchSymbol,
      addSymbol,
      speakCharacter,
      showAddButtons,
      updateExcelFile,
      goToAllSymbols,
    }
  },
}
</script>

<style>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
</style>

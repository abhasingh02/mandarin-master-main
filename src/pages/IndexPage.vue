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

    <div v-if="filtered.length === 0 && !search">
      <div class="text-grey text-center q-mt-xl">
        No characters yet.<br />
        Click <b>Add New Symbol</b> to start.
      </div>
    </div>

    <div class="row q-col-gutter-md justify-center" v-if="filtered.length > 0">
      <q-card
        v-for="char in filtered"
        :key="char.symbol"
        class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
        @click="goToDetail(char.symbol)"
      >
        <q-card-section>
          <q-img v-if="char.image" :src="char.image" style="height: 80px; width: auto" />
          <div class="text-h4">{{ char.symbol }}</div>
          <div class="text-caption text-grey">{{ char.meaning }}</div>
        </q-card-section>
      </q-card>
    </div>

    <!-- Use the reusable dialog -->
    <NewCharDialog v-model="showDialog" :symbol="search" @confirm="addSymbol" />
  </q-page>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { loadCharacters } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'

export default {
  name: 'IndexPage',
  components: {
    NewCharDialog,
  },
  setup() {
    const router = useRouter()
    const search = ref('')
    const characters = ref(loadCharacters())
    const showDialog = ref(false)

    const filtered = computed(() => {
      if (!search.value) return characters.value
      return characters.value.filter(
        (c) =>
          c.symbol.includes(search.value) ||
          c.meaning.toLowerCase().includes(search.value.toLowerCase()),
      )
    })

    function addNew() {
      router.push('/add')
    }

    function goToDetail(symbol) {
      router.push(`/char/${symbol}`)
    }

    function searchSymbol() {
      if (!search.value.trim()) return
      const symbol = search.value.trim()
      const match = characters.value.find((c) => c.symbol === symbol)

      if (match) {
        goToDetail(symbol)
      } else {
        showDialog.value = true
      }
    }

    function addSymbol() {
      showDialog.value = false
      router.push({ path: '/add', query: { symbol: search.value.trim() } })
    }

    return {
      search,
      showDialog,
      filtered,
      addNew,
      goToDetail,
      searchSymbol,
      addSymbol,
    }
  },
}
</script>

<style>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
</style>

<template>
  <q-page class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" class="q-mb-md" />

    <div class="text-h5 q-mb-md">{{ kangxi ? 'Kangxi Radicals' : 'All Symbols' }}</div>
    <br />
    <div class="row q-col-gutter-md">
      <q-card
        v-for="char in allChars"
        :key="char.symbol"
        class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
        @click="goToDetail(char.symbol)"
      >
        <q-card-section>
          <div>{{ char.index || char.id }}</div>
          <div class="text-h4">{{ char.symbol }}</div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { loadCharacters, saveCharacters, showRadicals } from 'src/api/character'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const allChars = ref([])
const kangxi = route.query.kangxi === 'true'

onMounted(() => {
  updateList()
})

function updateList() {
  const kangxiRadicals = showRadicals()
  const saved = loadCharacters() || []

  // Build fast-lookup maps
  const radicalMap = new Map(kangxiRadicals.map((r) => [r.symbol, r.id]))

  let indexCounter = 215

  // Assign index in ONE pass
  const updatedSaved = saved.map((item) => {
    const radicalIndex = radicalMap.get(item.symbol)

    return {
      ...item,
      index: radicalIndex ?? indexCounter++,
      isRadical: radicalIndex !== undefined,
    }
  })

  // Sort once
  updatedSaved.sort((a, b) => a.index - b.index)

  saveCharacters(updatedSaved)

  // Final list
  if (kangxi) {
    allChars.value = kangxiRadicals
  } else {
    allChars.value = updatedSaved.filter((item) => !radicalMap.has(item.symbol))
  }
}

const goToDetail = (symbol) => router.push(`/char/${symbol}`)
</script>

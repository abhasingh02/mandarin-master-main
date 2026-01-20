<template>
  <q-page class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" class="q-mb-md" />

    <div class="text-h5 justify-center q-mb-md">
      {{ kangxi ? 'Kangxi Radicals' : 'All Symbols' }}
      <q-select
        v-model="rowsPerPage"
        :options="[20, 24, 28, 30, 40, 50, 60, 100]"
        dense
        outlined
        label="Items per page"
        class="q-mb-md"
        style="max-width: 180px"
      />
    </div>

    <!-- PAGINATION -->
    <div class="row justify-center q-mt-lg">
      <q-pagination
        v-model="page"
        :max="maxPages"
        :max-pages="8"
        boundary-numbers
        direction-links
        color="primary"
      />
    </div>
    <br />
    <!-- CARD GRID -->
    <!-- CARD GRID WRAPPER (HEIGHT LOCKED) -->
    <div class="grid-wrapper">
      <div class="row q-col-gutter-md">
        <transition-group name="card-slide" class="card-transition">
          <q-card
            v-for="char in paginatedChars"
            :key="char.symbol + '-' + page"
            class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
            @click="goToDetail(char.symbol)"
          >
            <q-card-section>
              <div>{{ char.index || char.id }}</div>
              <div class="text-h4">{{ char.symbol }}</div>
            </q-card-section>
          </q-card>
        </transition-group>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { loadCharacters, saveCharacters, showRadicals } from 'src/api/character'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()
const allChars = ref([])
const kangxi = route.query.kangxi === 'true'

onMounted(() => {
  updateList()
})

// pagination state
const page = ref(1)
const rowsPerPage = ref(40)
watch(rowsPerPage, () => {
  page.value = 1
})

// computed paginated data
const paginatedChars = computed(() => {
  const start = (page.value - 1) * rowsPerPage.value
  return allChars.value.slice(start, start + rowsPerPage.value)
})

// total pages
const maxPages = computed(() => Math.ceil(allChars.value.length / rowsPerPage.value))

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
<style scoped>
/* transition wrapper invisible to layout */
.card-transition {
  display: contents;
}

/* 🔒 freeze grid area */
.grid-wrapper {
  min-height: 70vh; /* adjust if needed */
  overflow: hidden;
}

/* card-only animation */
.card-slide-enter-active,
.card-slide-leave-active {
  transition:
    transform 0.22s ease,
    opacity 0.22s ease;
  will-change: transform, opacity;
}

.card-slide-enter-from {
  opacity: 0;
  transform: translateX(24px);
}

.card-slide-leave-to {
  opacity: 0;
  transform: translateX(-24px);
}
</style>

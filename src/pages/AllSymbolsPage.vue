<template>
  <q-page class="symbols-page q-pa-md q-pa-lg-xl">
    <div class="symbols-content">
      <q-btn flat no-caps icon="arrow_back" :label="t('Back')" class="symbols-back" @click="$router.back()" />

      <section class="symbols-hero">
        <div class="symbols-hero-copy">
          <div class="symbols-eyebrow">{{ t('YOUR CHARACTER LIBRARY') }}</div>
          <h1>{{ kangxi ? t('Kangxi radicals') : t('Explore characters') }}</h1>
          <p>
            {{ kangxi
              ? t('Discover the building blocks behind Chinese characters.')
              : t('Browse your collection and open any character to learn more.') }}
          </p>
        </div>
        <div class="symbols-count">
          <q-avatar color="white" text-color="green-9" icon="translate" />
          <div>
            <strong>{{ allChars.length.toLocaleString() }}</strong>
            <span>{{ kangxi ? t('radicals') : t('characters') }}</span>
          </div>
        </div>
      </section>

      <section class="symbols-toolbar">
        <div class="symbols-results">
          <div class="text-weight-bold">{{ t('Your collection') }}</div>
          <div class="text-caption text-grey-7">
            {{ t('Showing') }} {{ firstVisibleIndex }}–{{ lastVisibleIndex }} {{ t('of') }} {{ allChars.length }}
          </div>
        </div>
        <q-select
          v-model="rowsPerPage"
          :options="[20, 24, 28, 30, 40, 50, 60, 100]"
          dense
          outlined
          emit-value
          map-options
          :label="t('Per page')"
          class="symbols-page-size"
        />
      </section>

      <div v-if="maxPages > 1" class="pagination-wrap">
        <q-pagination
          v-model="page"
          :max="maxPages"
          :max-pages="7"
          boundary-numbers
          direction-links
          color="primary"
        />
      </div>

      <div v-if="paginatedChars.length" class="grid-wrapper">
        <transition-group name="card-slide" tag="div" class="character-grid">
          <q-card
            v-for="char in paginatedChars"
            :key="char.symbol + '-' + page"
            flat
            clickable
            v-ripple
            class="symbol-card"
            :aria-label="`Open ${char.symbol}${char.pinyin ? `, ${char.pinyin}` : ''}`"
            @click="goToDetail(char.symbol)"
          >
            <div class="symbol-card-top">
              <span class="symbol-index">{{ char.index || char.id }}</span>
              <q-badge v-if="kangxi || char.isRadical" color="green-1" text-color="green-9">
                {{ t('Radical') }}
              </q-badge>
            </div>
            <div class="symbol-glyph">{{ char.symbol }}</div>
            <div class="symbol-pinyin">{{ char.pinyin || t('Explore character') }}</div>
            <div v-if="char.meaning" class="symbol-meaning">{{ char.meaning }}</div>
            <q-icon name="arrow_outward" class="symbol-open-icon" />
          </q-card>
        </transition-group>
      </div>

      <q-card v-else flat class="empty-symbols">
        <q-avatar color="green-1" text-color="green-9" icon="translate" size="58px" />
        <div class="text-h6 q-mt-md">{{ t('No characters to show') }}</div>
        <div class="text-body2 text-grey-7">{{ t('Add a character to start growing your collection.') }}</div>
      </q-card>

      <div v-if="maxPages > 1" class="pagination-wrap pagination-bottom">
        <q-pagination
          v-model="page"
          :max="maxPages"
          :max-pages="7"
          boundary-numbers
          direction-links
          color="primary"
        />
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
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

const firstVisibleIndex = computed(() =>
  allChars.value.length ? (page.value - 1) * rowsPerPage.value + 1 : 0,
)
const lastVisibleIndex = computed(() => Math.min(page.value * rowsPerPage.value, allChars.value.length))

// total pages
const maxPages = computed(() => Math.max(1, Math.ceil(allChars.value.length / rowsPerPage.value)))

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
.symbols-page {
  min-height: calc(100vh - 68px);
  background: var(--page-background, #f7f8fa);
}

.symbols-content {
  width: min(100%, 1160px);
  margin: 0 auto;
}

.symbols-back {
  margin: 0 0 16px -8px;
  color: #68727a;
}

.symbols-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  min-height: 190px;
  padding: 28px 34px;
  border-radius: 22px;
  background: linear-gradient(120deg, #58cc02, #8bdb4c);
  color: #fff;
  box-shadow: 0 6px 0 #46a302;
}

.symbols-eyebrow {
  margin-bottom: 8px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 0.69rem;
  font-weight: 900;
  letter-spacing: 1px;
}

.symbols-hero h1 {
  margin: 0;
  font-size: clamp(1.7rem, 3vw, 2.3rem);
  font-weight: 900;
  letter-spacing: -0.5px;
}

.symbols-hero p {
  max-width: 540px;
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.9);
  line-height: 1.5;
}

.symbols-count {
  display: flex;
  min-width: 155px;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid rgba(255, 255, 255, 0.45);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.17);
}

.symbols-count > div {
  display: flex;
  flex-direction: column;
}

.symbols-count strong {
  font-size: 1.15rem;
  line-height: 1.2;
}

.symbols-count span {
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.78rem;
}

.symbols-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin: 28px 0 16px;
}

.symbols-page-size {
  width: 140px;
}

.symbols-page-size :deep(.q-field__control) {
  min-height: 42px;
  border-radius: 12px !important;
  background: #fff;
}

.pagination-wrap {
  display: flex;
  justify-content: center;
  margin: 16px 0 20px;
}

.grid-wrapper {
  min-height: 55vh;
}

.character-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(142px, 1fr));
  gap: 14px;
}

.symbol-card {
  position: relative;
  display: flex;
  min-height: 168px;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  padding: 12px 12px 15px;
  border: 1px solid #e5e9ec !important;
  border-bottom: 4px solid #dfe4e8 !important;
  border-radius: 17px !important;
  background: #fff;
  box-shadow: 0 2px 8px rgba(39, 50, 59, 0.03) !important;
  cursor: pointer;
  transition:
    transform 160ms ease,
    box-shadow 160ms ease,
    border-color 160ms ease;
}

.symbol-card:hover {
  transform: translateY(-3px) !important;
  border-color: #b8dfa0 !important;
  box-shadow: 0 8px 18px rgba(48, 121, 13, 0.1) !important;
}

.symbol-card-top {
  display: flex;
  width: 100%;
  min-height: 23px;
  align-items: center;
  justify-content: space-between;
}

.symbol-index {
  color: #a0a7ad;
  font-size: 0.7rem;
  font-weight: 800;
}

.symbol-card-top .q-badge {
  border-radius: 7px;
  font-size: 0.62rem;
  font-weight: 800;
}

.symbol-glyph {
  display: grid;
  width: 66px;
  height: 66px;
  place-items: center;
  margin: 5px 0 7px;
  border-radius: 18px;
  background: #f2faed;
  color: #399500;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 2.3rem;
  font-weight: 700;
  line-height: 1;
}

.symbol-pinyin {
  color: #515b62;
  font-size: 0.84rem;
  font-weight: 800;
}

.symbol-meaning {
  display: -webkit-box;
  max-width: 100%;
  margin-top: 3px;
  overflow: hidden;
  color: #8a9298;
  font-size: 0.68rem;
  line-height: 1.35;
  text-align: center;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}

.symbol-open-icon {
  position: absolute;
  right: 10px;
  bottom: 10px;
  color: #bdc5cb;
  font-size: 15px;
}

.empty-symbols {
  display: flex;
  min-height: 280px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  border: 1px solid #e5e8eb !important;
  border-radius: 20px !important;
  background: #fff;
  text-align: center;
}

.card-slide-enter-active,
.card-slide-leave-active {
  transition:
    transform 180ms ease,
    opacity 180ms ease;
}

.card-slide-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.card-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 599px) {
  .symbols-page {
    padding: 14px !important;
  }

  .symbols-hero {
    align-items: flex-start;
    flex-direction: column;
    padding: 23px 20px;
    border-radius: 19px;
  }

  .symbols-count {
    min-width: 0;
    padding: 8px 12px;
  }

  .symbols-toolbar {
    align-items: flex-start;
    margin-top: 24px;
  }

  .symbols-page-size {
    width: 120px;
  }

  .character-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .symbol-card {
    min-height: 152px;
  }
}

@media (min-width: 600px) and (max-width: 899px) {
  .character-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>

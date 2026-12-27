<template>
  <q-page class="q-pa-md">
    <!-- Header -->
    <div class="text-h5 text-weight-bold q-mb-md text-primary">{{ t('Words Dictionary') }}</div>

    <!-- Search and Filter -->
    <div class="row q-mb-md q-gutter-md">
      <q-input
        v-model="searchQuery"
        :label="t('Search word or pinyin')"
        outlined
        dense
        class="col"
        @keyup.enter="performSearch"
      >
        <template v-slot:prepend>
          <q-icon name="search" />
        </template>
      </q-input>

      <q-btn color="primary" icon="search" :label="t('Search')" @click="performSearch" />

      <q-btn color="secondary" icon="clear" :label="t('Clear')" @click="clearSearch" />
    </div>

    <!-- Word Count -->
    <div class="q-mb-md">
      <q-chip color="blue-1" text-color="blue-9">
        {{ t('Showing') }} {{ filteredWords.length }} {{ t('of') }} {{ allWords.length }} {{ t('Words') }}
      </q-chip>
    </div>
    <!-- Custom Pagination -->
    <div v-if="totalPages > 1" class="row items-center justify-center q-mt-lg q-gutter-xs">
      <!-- First -->
      <q-btn icon="first_page" flat round :disable="currentPage === 1" @click="currentPage = 1" />

      <!-- Previous -->
      <q-btn icon="chevron_left" flat round :disable="currentPage === 1" @click="currentPage--" />

      <!-- Leading dots -->
      <span v-if="visiblePages[0] > 1">...</span>

      <!-- Page numbers -->
      <q-btn
        v-for="page in visiblePages"
        :key="page"
        round
        flat
        :label="page"
        :class="page === currentPage ? 'text-purple' : 'text-primary text-caption'"
        :unelevated="page === currentPage"
        @click="currentPage = page"
      />

      <!-- Trailing dots -->
      <span v-if="visiblePages.at(-1) < totalPages">...</span>

      <!-- Next -->
      <q-btn
        icon="chevron_right"
        flat
        round
        :disable="currentPage === totalPages"
        @click="currentPage++"
      />

      <!-- Last -->
      <q-btn
        icon="last_page"
        flat
        round
        :disable="currentPage === totalPages"
        @click="currentPage = totalPages"
      />
    </div>

    <!-- Words Grid/List -->
    <div v-if="filteredWords.length > 0" class="row q-gutter-md">
      <q-card
        v-for="word in paginatedWords"
        :key="word.id"
        flat
        bordered
        class="col-12 col-sm-6 col-md-4 word-card"
      >
        <q-card-section>
          <q-btn flat icon="arrow_back" :label="t('Back')" @click="goBack()" class="q-mb-md" />
          <!-- Mandarin Word (Large) -->
          <div class="text-center q-mb-md">
            <div class="text-h4 text-weight-bold text-primary">
              {{ word.word }}
            </div>
            <div class="text-subtitle2 text-grey-7">{{ word.pinyin }}</div>
          </div>

          <!-- Meaning -->
          <div class="bg-grey-1 q-pa-md rounded-borders q-mb-md">
            <div class="text-caption text-grey-7 q-mb-xs">{{ t('Meaning') }}</div>
            <div class="text-body1 text-weight-medium">{{ word.meaning }}</div>
          </div>

          <!-- Character Breakdown -->
          <div class="q-mb-md">
            <div class="text-caption text-grey-7 q-mb-xs">{{ t('Characters') }}</div>
            <div class="row q-gutter-xs">
              <div v-for="(symbol, idx) in word.symbols" :key="idx" class="character-chip">
                <q-btn
                  flat
                  round
                  dense
                  :label="symbol.char"
                  class="char-btn"
                  @click="onCharacterClick(symbol)"
                >
                  <q-tooltip> {{ symbol.char }} ({{ symbol.pinyin }}) </q-tooltip>
                </q-btn>
              </div>
            </div>
          </div>

          <!-- Pronunciation Button -->
          <q-btn
            outline
            color="primary"
            icon="volume_up"
            :label="t('Pronounce')"
            size="sm"
            class="full-width"
            @click="speakWord(word.word)"
          />
        </q-card-section>
      </q-card>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center q-pa-lg">
      <q-icon name="search_off" size="64px" color="grey-5" />
      <div class="text-h6 text-grey-7 q-mt-md">{{ t('No words found matching \x22') }}{{ searchQuery }}"</div>
    </div>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
// import { useCharacterStore } from 'src/stores/characterStore'
import wordsCollection from 'src/data/wordsCollectionData.json'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()
// const store = useCharacterStore()

const allWords = ref([])
const searchQuery = ref('')
const currentPage = ref(1)
const itemsPerPage = ref(6)
const prev = ref(null)
onMounted(() => {
  allWords.value = wordsCollection
  console.log('route', route)
  prev.value = route.query.from === 'char' ? route.query.symbol : null
  const initialQuery = (route.query.q || '').toString().trim()
  if (initialQuery) {
    searchQuery.value = initialQuery
    performSearch()
  }
})

const filteredWords = computed(() => {
  if (!searchQuery.value.trim()) {
    return allWords.value
  }

  const query = searchQuery.value.toLowerCase().trim()

  return allWords.value.filter((word) => {
    const matchWord = word.word?.toLowerCase().includes(searchQuery.value?.toLowerCase())
    const matchPinyin = word.pinyin.toLowerCase().includes(query)
    const matchMeaning = word.meaning.toLowerCase().includes(query)
    return matchWord || matchPinyin || matchMeaning
  })
})

const totalPages = computed(() => Math.ceil(filteredWords.value.length / itemsPerPage.value))

const visiblePages = computed(() => {
  const range = 1
  let start = currentPage.value - range
  let end = currentPage.value + range

  if (start < 1) {
    end += 1 - start
    start = 1
  }

  if (end > totalPages.value) {
    start -= end - totalPages.value
    end = totalPages.value
  }

  start = Math.max(start, 1)

  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
})

const paginatedWords = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value
  const end = start + itemsPerPage.value
  return filteredWords.value.slice(start, end)
})

const performSearch = () => {
  currentPage.value = 1
}
const goBack = () => {
  prev.value ? router.push(`/char/${prev.value}`) : router.back()
}

const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

function speakWord(symbol) {
  if (window.cordova && window.TTS) {
    window.TTS.speak(
      {
        text: symbol,
        locale: 'zh-CN',
        rate: 0.5,
        pitch: 1.0,
      },
      () => console.log('Native TTS Success'),
      (err) => $q.notify({ type: 'negative', message: t('TTS Error: ') + err }),
    )
    $q.notify({ type: 'positive', message: t('Speaking ') + symbol })
  }
  // 2. Electron / Web / Localhost Fallback
  else if (window.speechSynthesis) {
    // Stop any existing speech
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(symbol)
    utterance.lang = 'zh-CN'
    utterance.pitch = 1
    utterance.rate = 0.5
    window.speechSynthesis.speak(utterance)
  } else {
    $q.notify({ type: 'warning', message: t('TTS not supported on this device') })
  }
}

const onCharacterClick = (symbol) => {
  console.log('Character clicked:', symbol)
  // Navigate to character detail page
  router.push(`/char/${symbol.char}`)
}
</script>

<style scoped>
.word-card {
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.word-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.character-chip {
  display: inline-block;
}

.char-btn {
  font-size: 20px;
  font-weight: bold;
  color: var(--q-primary);
  border: 1px solid var(--q-primary);
  border-radius: 8px;
  padding: 8px 12px;
  min-width: 50px;
  transition: all 0.2s ease;
}

.char-btn:hover {
  background-color: var(--q-primary);
  color: white;
}
</style>

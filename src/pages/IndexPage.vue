<template>
  <q-page class="home-page q-pa-md q-pa-lg-xl">
    <div class="home-content">
      <section class="welcome-banner">
        <div class="welcome-copy">
          <div class="eyebrow">{{ t('YOUR DAILY PRACTICE') }}</div>
          <h1>
            {{ t('Make a little progress') }}<br class="gt-xs" />
            {{ t('every day.') }}
          </h1>
          <p>{{ t('Find a character, explore its meaning, and grow your Mandarin one step at a time.') }}</p>
        </div>
        <div class="welcome-art" aria-hidden="true">
          <div class="welcome-character">学</div>
          <div class="art-sparkle sparkle-one">✦</div>
          <div class="art-sparkle sparkle-two">✦</div>
          <div class="art-dot"></div>
        </div>
        <div class="welcome-search">
          <q-input
            v-model="search"
            class="character-search"
            :label="t('Search a word or Chinese character')"
            :placeholder="t('Try 你好 or hello')"
            outlined
            @keyup.enter="searchSymbol"
          >
            <template v-slot:prepend><q-icon name="search" /></template>
            <template v-slot:append>
              <q-btn
                round
                unelevated
                color="primary"
                icon="arrow_forward"
                :aria-label="t('Search')"
                :loading="isTranslating"
                @click="searchSymbol"
              />
            </template>
          </q-input>
        </div>
      </section>

      <section class="quick-actions">
        <div class="section-heading">
          <div>
            <div class="eyebrow">{{ t('PICK UP WHERE YOU LEFT OFF') }}</div>
            <h2>{{ t('What would you like to learn?') }}</h2>
          </div>
        </div>
        <div class="row q-col-gutter-md">
          <div class="col-12 col-sm-6 col-lg-3">
            <q-card class="action-card action-green" flat clickable @click="addNew">
              <q-card-section>
                <q-avatar class="action-icon" color="green-2" text-color="green-9" icon="add" />
                <div class="action-title">{{ t('New character') }}</div>
                <div class="action-copy">{{ t('Add a symbol to your collection') }}</div>
                <q-icon name="arrow_forward" class="action-arrow" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <q-card class="action-card action-blue" flat clickable @click="goToAllSymbols(false)">
              <q-card-section>
                <q-avatar class="action-icon" color="blue-1" text-color="blue-8" icon="grid_view" />
                <div class="action-title">{{ t('Explore characters') }}</div>
                <div class="action-copy">{{ t('Browse your Mandarin library') }}</div>
                <q-icon name="arrow_forward" class="action-arrow" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <q-card class="action-card action-orange" flat clickable @click="goToAllSymbols(true)">
              <q-card-section>
                <q-avatar
                  class="action-icon"
                  color="orange-2"
                  text-color="orange-10"
                  icon="account_tree"
                />
                <div class="action-title">{{ t('Kangxi radicals') }}</div>
                <div class="action-copy">{{ t('Learn the building blocks') }}</div>
                <q-icon name="arrow_forward" class="action-arrow" />
              </q-card-section>
            </q-card>
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <q-card
              class="action-card action-purple"
              flat
              clickable
              @click="router.push('/flashcard')"
            >
              <q-card-section>
                <q-avatar class="action-icon" color="purple-1" text-color="purple-8" icon="style" />
                <div class="action-title">{{ t('Flashcards') }}</div>
                <div class="action-copy">{{ t('Review words at your pace') }}</div>
                <q-icon name="arrow_forward" class="action-arrow" />
              </q-card-section>
            </q-card>
          </div>
        </div>
      </section>

      <section v-if="missingSymbols.length" class="missing-section">
        <q-card flat class="missing-card">
          <q-card-section class="row items-center no-wrap">
            <q-avatar color="amber-2" text-color="amber-10" icon="lightbulb" />
            <div class="q-ml-md col">
              <div class="text-weight-bold">{{ t('Characters to discover') }}</div>
              <div class="text-caption text-grey-7">
                {{ unexplained.length }} {{ t('characters in your words are not in your collection yet.') }}
              </div>
            </div>
          </q-card-section>
          <q-separator />
          <q-card-section class="missing-symbols">
            <q-chip
              v-for="char in missingSymbols"
              :key="char"
              clickable
              color="amber-1"
              text-color="amber-10"
              @click="onCharacterClick(char)"
            >
              {{ char }}
            </q-chip>
          </q-card-section>
        </q-card>
      </section>

      <div class="row q-col-gutter-lg q-mt-md">
        <div class="col-12 col-lg-7">
          <q-card flat class="dashboard-card full-height">
            <q-card-section class="row items-center">
              <q-avatar color="blue-1" text-color="blue-8" icon="forum" />
              <div class="q-ml-md">
                <div class="dashboard-title">{{ t('Practice sentences') }}</div>
                <div class="text-caption text-grey-7">{{ t('Read, listen, and build confidence') }}</div>
              </div>
              <q-space />
              <div class="row items-center no-wrap sentence-counter">
                <q-input
                  v-model.number="sentenceJump"
                  type="number"
                  dense
                  borderless
                  input-class="text-right text-weight-bold"
                  class="jump-input"
                  style="width: 48px"
                  @focus="$event.target.select()"
                />
                <span class="text-caption text-grey-7">{{ t('of') }} {{ allSentences.length }}</span>
              </div>
            </q-card-section>
            <q-separator />
            <q-list separator class="sentence-list">
              <q-item v-for="(item, index) in paginatedSentences" :key="item.id">
                <q-item-section avatar>
                  <q-avatar color="green-1" text-color="green-9" size="sm">
                    {{ sentencePage * 5 + index + 1 }}
                  </q-avatar>
                </q-item-section>
                <q-item-section>
                  <q-item-label class="sentence-text">{{ item.text }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <div class="row no-wrap">
                    <q-btn
                      flat
                      round
                      dense
                      icon="content_copy"
                      size="sm"
                      :aria-label="t('Copy sentence')"
                      @click="copySentence(item.text)"
                    >
                      <q-tooltip>{{ t('Copy sentence') }}</q-tooltip>
                    </q-btn>
                    <q-btn
                      flat
                      round
                      dense
                      icon="volume_up"
                      size="sm"
                      :aria-label="t('Speak sentence')"
                      @click="speakText(item.text, 'en')"
                    />
                  </div>
                </q-item-section>
              </q-item>
            </q-list>
            <q-card-actions align="between" class="sentence-pagination">
              <q-btn
                flat
                no-caps
                icon="chevron_left"
                :label="t('Previous')"
                :disable="sentencePage === 0"
                @click="sentencePage--"
              />
              <q-btn
                flat
                no-caps
                icon-right="chevron_right"
                :label="t('Next')"
                :disable="(sentencePage + 1) * 5 >= allSentences.length"
                @click="sentencePage++"
              />
            </q-card-actions>
          </q-card>
        </div>

        <div class="col-12 col-lg-5">
          <q-card flat class="dashboard-card translation-card full-height">
            <q-card-section class="row items-center">
              <q-avatar color="purple-1" text-color="purple-8" icon="translate" />
              <div class="q-ml-md">
                <div class="dashboard-title">{{ t('Sentence translator') }}</div>
                <div class="text-caption text-grey-7">{{ t('Practice in both directions') }}</div>
              </div>
              <q-space />
              <q-btn
                flat
                dense
                no-caps
                color="primary"
                icon="swap_horiz"
                :label="sourceLang === 'en' ? 'EN → 中文' : '中文 → EN'"
                @click="swapLanguage"
              />
            </q-card-section>
            <q-separator />
            <q-card-section>
              <q-input
                v-model="sourceText"
                :label="sourceLang === 'en' ? t('Write in English') : t('Write in Mandarin')"
                outlined
                type="textarea"
                autogrow
                class="translator-input"
              >
                <template v-slot:append>
                  <q-btn
                    flat
                    round
                    dense
                    icon="volume_up"
                    :disable="!sourceText"
                    :aria-label="t('Speak source text')"
                    @click="speakText(sourceText, sourceLang)"
                  />
                </template>
              </q-input>
              <q-btn
                color="primary"
                unelevated
                no-caps
                icon="translate"
                :label="t('Translate')"
                :loading="isTranslating"
                class="full-width q-mb-md"
                @click="translateSentence"
              />
              <div class="translation-result">
                <div class="row items-center q-mb-sm">
                  <span class="text-caption text-grey-7">{{ t('YOUR TRANSLATION') }}</span>
                  <q-space />
                  <q-btn
                    flat
                    round
                    dense
                    icon="volume_up"
                    :disable="!translatedText"
                    :aria-label="t('Speak translation')"
                    @click="speakText(translatedText, sourceLang === 'en' ? 'zh' : 'en')"
                  />
                </div>
                <div class="text-body1 text-weight-medium">
                  {{ translatedText || t('Your translation will appear here.') }}
                </div>
              </div>
              <div v-if="highlightedChars?.length" class="q-mt-md">
                <div class="text-caption text-grey-7 q-mb-sm">{{ t('Tap a character to explore it') }}</div>
                <q-chip
                  v-for="c in highlightedChars"
                  :key="c.char"
                  clickable
                  :color="c.isNew ? 'red-1' : 'green-1'"
                  :text-color="c.isNew ? 'red-9' : 'green-9'"
                  @click="onCharacterClick(c)"
                >
                  {{ c.char }}
                </q-chip>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      <section class="data-tools q-mt-lg">
        <div class="row items-center q-col-gutter-md">
          <div class="col-12 col-md">
            <div class="text-weight-bold">{{ t('Your learning library') }}</div>
            <div class="text-caption text-grey-7">{{ t('Export a backup or create a spreadsheet.') }}</div>
          </div>
          <div class="col-12 col-md-auto row q-gutter-sm">
            <q-btn-dropdown color="white" text-color="dark" outline no-caps :label="t('Export data')">
              <q-list>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportFile(symbolsIndex, 'symbolsDetailsData')"
                >
                  <q-item-section avatar><q-icon name="download" /></q-item-section>
                  <q-item-section>{{ t('Symbols') }}</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportFile(storeWordsCollection, 'wordsCollectionData')"
                >
                  <q-item-section avatar><q-icon name="download" /></q-item-section>
                  <q-item-section>{{ t('Words') }}</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportFile(characters, 'MandarinDictionary')"
                >
                  <q-item-section avatar><q-icon name="download" /></q-item-section>
                  <q-item-section>{{ t('Dictionary') }}</q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
            <q-btn-dropdown color="primary" unelevated no-caps :label="t('Create Excel')">
              <q-list>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportExcel(symbolsIndex, 'symbolsDetailsData')"
                >
                  <q-item-section avatar><q-icon name="table_view" /></q-item-section>
                  <q-item-section>{{ t('Symbols') }}</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportExcel(storeWordsCollection, 'wordsCollectionData')"
                >
                  <q-item-section avatar><q-icon name="table_view" /></q-item-section>
                  <q-item-section>{{ t('Words') }}</q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="exportExcel(characters, 'MandarinDictionary')"
                >
                  <q-item-section avatar><q-icon name="table_view" /></q-item-section>
                  <q-item-section>{{ t('Dictionary') }}</q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>
            <q-btn
              color="white"
              text-color="dark"
              outline
              no-caps
              icon="volume_up"
              :label="t('Hear Mandarin')"
              @click="speakCharacter(search)"
            />
          </div>
        </div>
      </section>
    </div>

    <!-- Dialog -->
    <NewCharDialog v-model="showDialog" :symbol="search" @confirm="addSymbol" />
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, computed, onMounted } from 'vue'
import { useQuasar, copyToClipboard } from 'quasar'
import { useRouter } from 'vue-router'
import { useCharacterStore } from 'src/stores/characterStore'
import {
  loadCharacters,
  showRadicals,
  loadWordsCollection,
  loadSymbolsIndex,
} from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { fetchCharacterInfoJson } from 'src/services/dictionary'
import ImportExportMixin from 'src/mixins/import-export-mixin.js'

import sentence from 'src/data/sentence.json'
const { exportFile, exportExcel } = ImportExportMixin()

const geminiModels = ['gemini-2.5-flash-lite', 'gemini-2.5-flash']

async function generateGeminiContent(genAI, prompt) {
  let lastError

  for (const modelName of geminiModels) {
    try {
      return await genAI.getGenerativeModel({ model: modelName }).generateContent(prompt)
    } catch (error) {
      lastError = error
      const status = error?.status
      const canTryFallback =
        status === 404 || status === 429 || (Number.isFinite(status) && status >= 500)

      if (!canTryFallback) throw error
    }
  }

  throw lastError
}

function isGeminiTemporarilyUnavailable(error) {
  return error?.status === 429 || error?.status === 503 || error?.status >= 500
}

const store = useCharacterStore()

const $q = useQuasar()
const router = useRouter()
const search = ref('')
const characters = ref(loadCharacters())
const storeWordsCollection = ref(loadWordsCollection())
const radicals = ref(showRadicals())
const symbolsIndex = ref(loadSymbolsIndex())
const showDialog = ref(false)
const isTranslating = ref(false)
const sourceText = ref('')
const translatedText = ref('')
const sourceLang = ref('en') // 'en' | 'zh'
const highlightedChars = ref([])
const count = ref(store.apiKeySelect || 0)
// const jumpIndex = ref(null)

// 🔹 NEW: Sentence Logic
const allSentences = ref([])
const sentencePage = ref(0)

const unexplained = ref([])

onMounted(async () => {
  try {
    unexplained.value = findUnexplainedSymbols(
      characters.value,
      storeWordsCollection.value,
    ).missingSymbols
    console.log('unexplained', unexplained.value)

    // Fetches the JSON file provided in the context
    allSentences.value = sentence
    sourceText.value = store.translateText || ''
    translatedText.value = store.translatedText || ''
    if (store.translatedText) {
      analyzeCharacters(store.translatedText)
    }
    // console.log('sentence', sentence)
  } catch (err) {
    console.error('Error loading sentences:', err)
  }
})

const missingSymbols = computed(() => unexplained.value?.slice(0, 10))

const copySentence = (text) => {
  // Removes the ** if they still exist in some strings, otherwise copies plain text
  const cleanText = text.replace(/\*\*/g, '')

  copyToClipboard(cleanText)
    .then(() => {
      $q.notify({
        message: t('Sentence copied!'),
        color: 'positive',
        icon: 'check',
        timeout: 1000,
        position: 'top',
      })
    })
    .catch(() => {
      $q.notify({
        message: t('Copy failed'),
        color: 'negative',
      })
    })
}

const sentenceJump = computed({
  get() {
    // Returns the number of the first sentence currently visible (1-based)
    return sentencePage.value * 5 + 1
  },
  set(val) {
    if (val !== null && val > 0 && val <= allSentences.value.length) {
      // Calculate which page index (0-based) contains this sentence number
      sentencePage.value = Math.floor((val - 1) / 5)
    }
  },
})

const goToAllSymbols = (data) => {
  router.push({ name: 'all-symbols', query: { kangxi: data } })
}
const paginatedSentences = computed(() => {
  const start = sentencePage.value * 5
  return allSentences.value.slice(start, start + 5)
})

// 🔹 Navigation and actions
const addNew = () => router.push('/add')
const goToDetail = (symbol) => router.push(`/char/${symbol}`)

function speakCharacter(symbol) {
  const match = symbol?.match(/[\u4e00-\u9fff]/)
  const textToSpeak = match ? match[0] : symbol
  speakMandarinText(textToSpeak)
}

function speakMandarinText(text) {
  if (!text) return
  if (window.cordova && window.TTS) {
    window.TTS.speak(
      {
        text,
        locale: 'zh-CN',
        rate: 0.5,
        pitch: 1.0,
      },
      () => console.log('Native TTS Success'),
      (err) => $q.notify({ type: 'negative', message: t('TTS Error: ') + err }),
    )
    $q.notify({
      type: 'positive',
      message: text.length > 1 ? t('Speaking Mandarin text') : t('Speaking ') + text,
    })
  }
  else if (window.speechSynthesis) {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    utterance.pitch = 1
    utterance.rate = 0.5
    window.speechSynthesis.speak(utterance)
  } else {
    $q.notify({ type: 'warning', message: t('TTS not supported on this device') })
  }
}
const showAddButtons = (newSymbols, existed) => {
  $q.dialog({
    title: t('New Symbols Found'),
    message: `
    ${
      existed && existed.length > 0
        ? existed.join(', ') + t(' are already existed. ')
        : t('No existing symbols. ')
    }
    ${
      newSymbols && newSymbols.length > 0
        ? newSymbols.join(', ') + t(' are new characters. Do you want to add these symbols?')
        : t('No new symbols to add.')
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

const swapLanguage = () => {
  console.log('sourceLang', sourceLang)

  sourceLang.value = sourceLang.value === 'en' ? 'zh' : 'en'
  sourceText.value = ''
  translatedText.value = ''
  highlightedChars.value = []
}

const translateSentence = async () => {
  console.log('sourceText', sourceText.value, sourceLang.value)
  store.translateText = sourceText.value
  if (!sourceText.value.trim()) return
  isTranslating.value = true

  try {
    const genAI = new GoogleGenerativeAI('AIzaSyA9Nb_htPdCgp3Y21a2Bq2meinCn2UvIvw')

    const prompt =
      sourceLang.value === 'en'
        ? `
Translate the following English sentence into SIMPLIFIED MANDARIN CHINESE.

Rules:
- Output ONLY the Chinese sentence
- No explanation
- No pinyin
- No quotes

Sentence:
${sourceText.value}
`
        : `
Translate the following Mandarin Chinese sentence into natural English.

Rules:
- Output ONLY the English sentence
- No explanation
- No quotes

Sentence:
${sourceText.value}
`

    const result = await generateGeminiContent(genAI, prompt)

    let output = result.response.text().trim()

    // 🔥 REMOVE Gemini meta text like:
    // "The English translation of 'xxx' is:"
    output = output
      .replace(/^The English translation of .*? is:\s*/i, '')
      .replace(/^The Mandarin translation of .*? is:\s*/i, '')
      .replace(/^Translation:\s*/i, '')
      .replace(/["“”]/g, '')
      .trim()

    translatedText.value = output
    store.translatedText = output

    // ✅ Character check ONLY when output is Mandarin
    if (sourceLang.value === 'en' && /[\u4e00-\u9fff]/.test(output)) {
      analyzeCharacters(output)
    } else {
      highlightedChars.value = []
    }
  } catch (e) {
    console.error(e)
    $q.notify({
      color: 'negative',
      message: isGeminiTemporarilyUnavailable(e)
        ? t('Gemini is busy right now. Please try again shortly.')
        : t('Translation failed'),
    })
  } finally {
    isTranslating.value = false
  }
}

const analyzeCharacters = (text) => {
  const hanChars = [...text].filter((c) => /[\u4e00-\u9fff]/.test(c))

  highlightedChars.value = hanChars.map((char) => {
    const exists =
      characters.value.some((c) => c.symbol === char) ||
      radicals.value.some((r) => r.symbol === char)

    return { char, isNew: !exists }
  })

  // const newOnes = highlightedChars.value.filter((c) => c.isNew).map((c) => c.char)
  // if (newOnes.length) {
  //   showAddButtons(newOnes)
  // }
}

const speakText = (text, lang) => {
  if (!text) return
  if (lang === 'zh') {
    speakMandarinText(text)
    return
  }

  if (!window.speechSynthesis) return

  speechSynthesis.cancel()

  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  utter.pitch = 1 // neutral
  utter.rate = 0.9 // clear & natural
  utter.volume = 0.6

  const setVoice = () => {
    const voices = speechSynthesis.getVoices()

    // Prefer high-quality, clear voices
    const clearVoice =
      voices.find((v) => v.lang === lang && /google/i.test(v.name)) ||
      voices.find((v) => v.lang === lang && /natural|enhanced/i.test(v.name)) ||
      voices.find((v) => v.lang === lang)

    if (clearVoice) utter.voice = clearVoice

    speechSynthesis.speak(utter)
  }

  if (speechSynthesis.getVoices().length) {
    setVoice()
  } else {
    speechSynthesis.onvoiceschanged = setVoice
  }
}

const searchSymbol = async () => {
  let trimmed = (search.value || '').trim()
  if (!trimmed) return

  // 1. Check if input is English (Latin characters)
  const isEnglish = /^[A-Za-z\s]+$/.test(trimmed)

  if (isEnglish) {
    isTranslating.value = true
    try {
      const genAI = new GoogleGenerativeAI('AIzaSyCjCMY6zFDRHaqHF5Di9x71HD69NL31bAM')

      const prompt = `Translate the English word "${trimmed}" into a single Chinese Hanzi character. Output ONLY the character, no pinyin, no explanation.`
      const result = await generateGeminiContent(genAI, prompt)
      const translatedChar = result.response.text().trim()

      if (translatedChar) {
        // Update the search value and proceed with the new character
        search.value = translatedChar
        trimmed = translatedChar
      }
    } catch (error) {
      console.log('error', error)
      $q.notify({
        color: 'negative',
        message: isGeminiTemporarilyUnavailable(error)
          ? t('Gemini is busy right now. Please try again shortly.')
          : t('Character translation failed'),
      })
      return
    } finally {
      isTranslating.value = false
    }
  }

  // 2. YOUR ORIGINAL LOGIC (Now using the translated or original Chinese symbol)
  const numberOfChars = trimmed.split('').map((ch) => ({ symbol: ch }))

  const existed = []
  const newChars = []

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

  // 3. Handle Dialogs/Navigation
  if (numberOfChars.length > 1) {
    if (existed.length === numberOfChars.length) {
      $q.dialog({
        message: `These symbols already existed: ${existed.join(', ')}`,
        ok: true,
      })
    } else {
      showAddButtons(newChars, existed)
    }
  } else if (numberOfChars.length === 1) {
    const match =
      characters.value.find((c) => c.symbol === trimmed) ||
      radicals.value.find((r) => r.symbol === trimmed) ||
      characters.value.find((c) => c.variant === trimmed)

    if (match) {
      goToDetail(trimmed)
    } else {
      // NEW SYMBOL CASE: Show your "Add New Symbol" dialog
      showDialog.value = true
    }
  }
}

const onCharacterClick = (charObj) => {
  console.log(typeof charObj, 'charObj', charObj)
  if (typeof charObj === 'string') {
    search.value = charObj
    searchSymbol()
    return
  }
  const char = charObj.char

  if (charObj.isNew) {
    // 🟥 New character → open Add dialog
    search.value = char
    showDialog.value = true
  } else {
    // 🟩 Existing character → go to detail page
    router.push(`/char/${char}`)
  }
}

const isChineseChar = (char) => /[\u4E00-\u9FFF\u3400-\u4DBF]/.test(char)

/**
 * Find characters used in tones, examples, similars
 * that are NOT defined as symbol anywhere in the file
 */
function findUnexplainedSymbols(characters, wordsCollection) {
  const explained = new Set()
  const used = new Set()

  /* -----------------------------
   1️⃣ Explained = dictionary symbols
  ------------------------------ */
  characters.forEach((item) => {
    if (item?.symbol && typeof item.symbol === 'string') {
      explained.add(item.symbol)
    }
  })

  /* -----------------------------
   Helpers
  ------------------------------ */
  const extractChars = (text = '') => {
    if (typeof text !== 'string') return
    for (const ch of text) {
      if (isChineseChar(ch)) used.add(ch)
    }
  }

  const extractFromEntry = (entry) => {
    if (!entry) return
    if (typeof entry === 'string') extractChars(entry)
    else extractChars(entry.word)
  }

  /* -----------------------------
   2️⃣ Scan tones & similars
  ------------------------------ */
  characters.forEach((item) => {
    item.tones?.forEach(extractFromEntry)
    item.similars?.forEach(extractFromEntry)
  })

  /* -----------------------------
   3️⃣ Scan wordsCollection (EXAMPLES)
  ------------------------------ */
  wordsCollection.forEach((word) => {
    // prefer structured symbols if present
    if (Array.isArray(word.symbols)) {
      word.symbols.forEach((s) => {
        if (s?.char && isChineseChar(s.char)) {
          used.add(s.char)
        }
      })
    } else {
      // fallback to word text
      extractChars(word.word)
    }
  })

  /* -----------------------------
   4️⃣ Missing = used − explained
  ------------------------------ */
  const missing = [...used].filter((ch) => !explained.has(ch))

  console.log('used:', used.size)
  console.log('explained:', explained.size)
  console.log('missing:', missing.length)

  return {
    explainedCount: explained.size,
    usedCount: used.size,
    missingCount: missing.length,
    missingSymbols: missing.sort(),
  }
}

async function addSymbol(addNew) {
  const symbol = addNew || search.value.trim()
  showDialog.value = false
  // Placeholder for save functionality
  try {
    await fetchCharacterInfoJson(symbol).then((data) => {
      const charDetails = JSON.parse(data)
      console.log('SaveDetails called with result:', charDetails)
      charDetails.id = store.uniqueId()
      charDetails.created = new Date().toISOString()
      charDetails.edited = true
      store.setEditCharacter(charDetails)
      router.push({
        path: '/add',
        query: { symbol: symbol, editing: true },
      })
    })
  } catch (error) {
    console.log('count', count.value)

    if (count.value > 7) {
      $q.notify({
        color: 'negative',
        message: 'All attempts to fetch character details failed. Please try again later.',
      })
      return
    }
    $q.notify({
      color: 'negative',
      message: 'Try Again. ' + count.value,
    })
    console.log('Error saving character details:', error)
  }
  // router.push({ path: '/newchardetails', query: { symbol } })
}
</script>

<style scoped>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
/* The base state of the input */
.jump-input {
  background: transparent;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

/* Change color when the user clicks/focuses it */
.jump-input.q-field--focused {
  background: rgba(25, 118, 210, 0.1); /* Light blue tint (Primary) */
  border-bottom: 2px solid var(--q-primary);
}

/* Optional: change text color on focus */
.jump-input.q-field--focused input {
  color: var(--q-primary) !important;
}

/* Remove spin buttons for a cleaner look if desired */
.jump-input input::-webkit-outer-spin-button,
.jump-input input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style>

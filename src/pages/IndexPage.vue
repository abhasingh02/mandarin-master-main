<template>
  <q-page class="q-pa-md">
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
    <q-btn color="primary" class="q-ma-sm" label="Show All" @click="goToAllSymbols(false)" />
    <q-btn color="primary" class="q-ma-sm" label="Kangxi Radicals" @click="goToAllSymbols(true)" />
    <q-btn-dropdown color="primary" class="q-ma-sm" label="Export Data"
      ><q-list>
        <q-item clickable @click="exportFile(symbolsIndex, 'symbolsDetailsData')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Symbols</q-item-section>
        </q-item>
        <q-item clickable @click="exportFile(storeWordsCollection, 'wordsCollectionData')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Words</q-item-section>
        </q-item>
        <q-item clickable @click="exportFile(characters, 'MandarinDictionary')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Dictionary</q-item-section>
        </q-item>
      </q-list>
    </q-btn-dropdown>
    <q-btn-dropdown color="primary" class="q-ma-sm" label="Create Excel"
      ><q-list>
        <q-item clickable @click="exportExcel(symbolsIndex, 'symbolsDetailsData')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Symbols</q-item-section>
        </q-item>
        <q-item clickable @click="exportExcel(storeWordsCollection, 'wordsCollectionData')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Words</q-item-section>
        </q-item>
        <q-item clickable @click="exportExcel(characters, 'MandarinDictionary')">
          <q-btn flat round dense icon="download" />
          <q-item-section>Dictionary</q-item-section>
        </q-item>
      </q-list>
    </q-btn-dropdown>
    <div v-if="missingSymbols.length" class="text-center">
      <div class="text-bold text-secondary q-mb-xs">
        Missing characters (10 of {{ unexplained?.length }})
      </div>

      <span
        v-for="char in missingSymbols"
        :key="char"
        class="q-mr-sm cursor-pointer text-red"
        @click="onCharacterClick(char)"
      >
        {{ char }}
      </span>
    </div>

    <q-card flat bordered class="q-pa-sm q-mt-md bg-blue-grey-1">
      <div class="row items-center q-px-md q-pt-sm">
        <div class="text-subtitle2 text-uppercase text-weight-bold text-blue-grey-7">
          Practice Sentences
        </div>
        <q-space />

        <!-- <div class="row items-center no-wrap">
          <q-input
            v-model.number="sentenceJump"
            type="number"
            flat
            bg-color="white"
            input-class="text-right"
            @focus="$event.target.select()"
          />
          <div class="text-caption q-ml-xs">of {{ allSentences.length }}</div>
        </div> -->
        <div class="row items-center no-wrap">
          <q-input
            v-model.number="sentenceJump"
            type="number"
            dense
            borderless
            input-class="text-right text-weight-bold transition-color"
            class="jump-input"
            style="width: 60px"
            @focus="$event.target.select()"
          />
          <div class="text-caption q-ml-xs text-blue-grey-7">of {{ allSentences.length }}</div>
        </div>
      </div>

      <q-card-section>
        <q-list bordered separator class="bg-white rounded-borders">
          <q-item v-for="(item, index) in paginatedSentences" :key="item.id">
            <q-item-section avatar>
              <q-avatar color="blue-grey-6" text-color="white" size="sm">
                {{ sentencePage * 5 + index + 1 }}
              </q-avatar>
            </q-item-section>

            <q-item-section>
              <q-item-label>
                <span>{{ item.text }}</span>
              </q-item-label>
            </q-item-section>

            <q-item-section side>
              <div class="row no-wrap">
                <q-btn
                  flat
                  round
                  dense
                  icon="content_copy"
                  size="sm"
                  class="q-mr-xs"
                  @click="copySentence(item.text)"
                >
                  <q-tooltip>Copy Sentence</q-tooltip>
                </q-btn>

                <q-btn
                  flat
                  round
                  dense
                  icon="volume_up"
                  size="sm"
                  @click="speakText(item.text, 'en')"
                />
              </div>
            </q-item-section>
          </q-item>
        </q-list>
      </q-card-section>

      <q-card-actions align="center">
        <q-btn
          flat
          icon="chevron_left"
          label="Prev"
          :disable="sentencePage === 0"
          @click="sentencePage--"
        />
        <q-btn
          flat
          icon-right="chevron_right"
          label="Next"
          :disable="(sentencePage + 1) * 5 >= allSentences.length"
          @click="sentencePage++"
        />
      </q-card-actions>
    </q-card>
    <!-- 🔁 Sentence Translator (NEW FEATURE) -->
    <q-card flat bordered class="q-pa-md q-mt-md">
      <div class="row items-center q-mb-sm">
        <div class="text-subtitle1">
          Translation
          <span class="text-purple q-ml-sm" @click="swapLanguage">
            {{ sourceLang === 'en' ? 'English → Mandarin' : 'Mandarin → English' }}
          </span>
        </div>
      </div>

      <!-- Source sentence -->
      <q-input
        v-model="sourceText"
        :label="sourceLang === 'en' ? 'English sentence' : 'Mandarin sentence'"
        outlined
        type="textarea"
        class="q-mb-sm"
      >
        <!-- 🔊 Speak button inside input -->
        <template v-slot:append>
          <q-btn
            flat
            round
            dense
            icon="volume_up"
            :disable="!sourceText"
            @click="speakText(sourceText, sourceLang)"
          >
            <q-tooltip>Speak</q-tooltip>
          </q-btn>
        </template>
      </q-input>

      <q-btn
        color="primary"
        icon="translate"
        label="Translate"
        :loading="isTranslating"
        @click="translateSentence"
        class="q-mb-sm"
      />

      <!-- Translation result -->
      <q-card flat bordered class="q-pa-md q-mb-sm bg-grey-1">
        <div class="row items-center q-mb-xs">
          <div class="text-caption text-grey-7">Translation</div>

          <q-space />

          <q-btn
            color="primary"
            flat
            round
            dense
            icon="volume_up"
            :disable="!translatedText"
            @click="speakText(translatedText, sourceLang === 'en' ? 'zh' : 'en')"
          >
            <q-tooltip>Speak</q-tooltip>
          </q-btn>
        </div>

        <div class="text-body1 text-weight-medium">
          {{ translatedText || '—' }}
        </div>
      </q-card>

      <!-- Highlight new / existing characters -->
      <div v-if="highlightedChars?.length">
        <div class="text-caption text-grey-7 q-mb-xs">Character check (🟥 new | 🟩 existing)</div>

        <span
          v-for="c in highlightedChars"
          :key="c.char"
          :class="[c.isNew ? 'text-red text-bold' : 'text-green', 'cursor-pointer']"
          class="q-mr-sm"
          @click="onCharacterClick(c)"
        >
          {{ c.char }}
        </span>
      </div>
    </q-card>

    <!-- Dialog -->
    <NewCharDialog v-model="showDialog" :symbol="search" @confirm="addSymbol" />
  </q-page>
</template>

<script setup>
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
        message: 'Sentence copied!',
        color: 'positive',
        icon: 'check',
        timeout: 1000,
        position: 'top',
      })
    })
    .catch(() => {
      $q.notify({
        message: 'Copy failed',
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
  const match = symbol.match(/[\u4e00-\u9fff]/)
  const textToSpeak = match ? match[0] : symbol

  if (window.cordova && window.TTS) {
    window.TTS.speak(
      {
        text: textToSpeak,
        locale: 'zh-CN',
        rate: 0.5,
        pitch: 1.0,
      },
      () => console.log('Native TTS Success'),
      (err) => $q.notify({ type: 'negative', message: 'TTS Error: ' + err }),
    )
    $q.notify({ type: 'positive', message: 'Speaking ' + textToSpeak })
  }
  // 2. Electron / Web / Localhost Fallback
  else if (window.speechSynthesis) {
    // Stop any existing speech
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    utterance.lang = 'zh-CN'
    utterance.pitch = 1
    utterance.rate = 0.5
    window.speechSynthesis.speak(utterance)
  } else {
    $q.notify({ type: 'warning', message: 'TTS not supported on this device' })
  }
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
    const genAI = new GoogleGenerativeAI('AIzaSyCjCMY6zFDRHaqHF5Di9x71HD69NL31bAM')
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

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

    const result = await model.generateContent(prompt)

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
    $q.notify({ color: 'negative', message: 'Translation failed' })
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
    speakCharacter(text)
  } else {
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
}

const searchSymbol = async () => {
  let trimmed = (search.value || '').trim()
  if (!trimmed) return

  // 1. Check if input is English (Latin characters)
  const isEnglish = /^[A-Za-z\s]+$/.test(trimmed)

  if (isEnglish) {
    isTranslating.value = true
    try {
      // Setup Gemini (Replace with your actual API key)
      const genAI = new GoogleGenerativeAI('AIzaSyCjCMY6zFDRHaqHF5Di9x71HD69NL31bAM')
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

      const prompt = `Translate the English word "${trimmed}" into a single Chinese Hanzi character. Output ONLY the character, no pinyin, no explanation.`
      const result = await model.generateContent(prompt)
      const translatedChar = result.response.text().trim()

      if (translatedChar) {
        // Update the search value and proceed with the new character
        search.value = translatedChar
        trimmed = translatedChar
      }
    } catch (error) {
      console.log('error', error)
      ;async (text) => {
        try {
          // Check if the browser supports the native translator
          const canTranslate = await window.ai.translator.capabilities()

          if (canTranslate.available !== 'no') {
            const translator = await window.ai.translator.create({
              sourceLanguage: 'en',
              targetLanguage: 'zh', // Mandarin
            })
            return await translator.translate(text)
          }
        } catch (err) {
          console.error('Native AI failed, falling back to Gemini...', err)
          $q.notify({ color: 'negative', message: 'Translation failed' })

          return null
        }
      }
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

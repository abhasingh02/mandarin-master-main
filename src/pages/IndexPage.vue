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
import { ref } from 'vue'
import { useQuasar } from 'quasar'
import { useRouter } from 'vue-router'
import { useCharacterStore } from 'src/stores/characterStore'
import { loadCharacters, showRadicals } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { fetchCharacterInfoJson } from 'src/services/dictionary'

const store = useCharacterStore()

const $q = useQuasar()
const router = useRouter()
const search = ref('')
const characters = ref(loadCharacters())
const radicals = ref(showRadicals())
const showDialog = ref(false)
const isTranslating = ref(false)
const sourceText = ref('')
const translatedText = ref('')
const sourceLang = ref('en') // 'en' | 'zh'
const highlightedChars = ref([])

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

const swapLanguage = () => {
  console.log('sourceLang', sourceLang)

  sourceLang.value = sourceLang.value === 'en' ? 'zh' : 'en'
  sourceText.value = ''
  translatedText.value = ''
  highlightedChars.value = []
}

const translateSentence = async () => {
  if (!sourceText.value.trim()) return
  isTranslating.value = true

  try {
    const genAI = new GoogleGenerativeAI('AIzaSyA9Nb_htPdCgp3Y21a2Bq2meinCn2UvIvw')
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

  const newOnes = highlightedChars.value.filter((c) => c.isNew).map((c) => c.char)
  if (newOnes.length) {
    showAddButtons(newOnes)
  }
}

const speakText = (text, lang) => {
  if (!text) return
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang === 'zh' ? 'zh-CN' : 'en-US'
  utter.rate = 0.9
  speechSynthesis.speak(utter)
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
      radicals.value.find((r) => r.symbol === trimmed)

    if (match) {
      goToDetail(trimmed)
    } else {
      // NEW SYMBOL CASE: Show your "Add New Symbol" dialog
      showDialog.value = true
    }
  }
}

const onCharacterClick = (charObj) => {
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
    console.log('Error saving character details:', error)
  }
  // router.push({ path: '/newchardetails', query: { symbol } })
}
</script>

<style>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
</style>

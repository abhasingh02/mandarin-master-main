<template>
  <!-- Loader -->
  <div v-if="loading" class="flex flex-center q-my-xl">
    <q-spinner color="primary" size="50px" />
  </div>
  <q-page v-else class="q-pa-md">
    <q-btn flat icon="arrow_back" :label="t('Back')" @click="$router.back()" />
    <div class="text-h5 q-my-md text-center">
      {{ isEditMode ? t('✏️ Edit Character') : t('➕ Add New Character') }}
    </div>

    <q-form @submit.prevent="saveCharacter" class="q-gutter-md">
      <q-input v-model="symbol" :label="t('Symbol (汉字)')" outlined required />
      <q-input v-model="pinyin" :label="t('Pinyin')" outlined />
      <q-input v-model="meaning" :label="t('Meaning')" outlined />
      <q-input
        v-model="radical"
        :label="t('Radical and Structure')"
        :placeholder="t('Click to edit Radical and Structure')"
        outlined
        readonly
        @click="(openMeaningDialog(), (inputType = 'radical'))"
        input-class="text-transparent"
        style="caret-color: transparent"
      />
      <q-input
        v-model="notes"
        :label="t('Notes')"
        outlined
        readonly
        @click="(openMeaningDialog(), (inputType = 'notes'))"
        input-class="text-transparent"
        style="caret-color: transparent"
      />
      <div class="q-gutter-md">
        <div class="row q-col-gutter-md q-mb-sm" v-for="(tone, i) in tones" :key="i">
          <div class="col">
            {{ tone.label }}
            <q-input v-model="tone.word" :label="t('Word')" outlined dense />
          </div>

          <div class="col">
            {{ t('Pinyin') }}
            <q-input v-model="tone.pinyin" :label="t('Pinyin')" outlined dense />
          </div>

          <div class="col">
            {{ t('Meaning(s)') }}
            <q-input v-model="tone.meaning" :label="t('Meaning')" outlined dense />
          </div>
        </div>
      </div>

      <q-separator class="q-my-md" />

      <div class="text-subtitle2">{{ t('Examples:') }}</div>
      <div v-for="(ex, i) in examples" :key="i" class="row q-col-gutter-md q-mb-sm">
        <div class="col">
          <q-input v-model="ex.word" :label="t('Word')" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.pinyin" :label="t('Pinyin')" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.meaning" :label="t('Meaning')" outlined />
        </div>
        <div class="col-auto flex items-center">
          <q-btn
            v-if="i < examples.length - 1"
            dense
            flat
            icon="delete"
            color="negative"
            @click="removeExample(i)"
          />
          <q-btn v-else dense flat icon="add" color="primary" @click="addExample(ex)" />
        </div>
      </div>
      <div class="text-subtitle2">{{ t('Similar-looking Characters:') }}</div>
      <div v-for="(ex, i) in similars" :key="i" class="row q-col-gutter-md q-mb-sm">
        <div class="col">
          <q-input v-model="ex.word" :label="t('Word')" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.pinyin" :label="t('Pinyin')" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.meaning" :label="t('Meaning')" outlined />
        </div>
        <div class="col-auto flex items-center">
          <q-btn
            v-if="i < similars.length - 1"
            dense
            flat
            icon="delete"
            color="negative"
            @click="removeSimilar(i)"
          />
          <q-btn v-else dense flat icon="add" color="primary" @click="addSimilar(ex)" />
        </div>
      </div>
      <div class="text-center">
        <q-btn
          :label="isEditMode ? t('Update Character') : t('Save Character')"
          color="primary"
          type="submit"
        />
      </div>
    </q-form>

    <!-- Meaning Editor Dialog -->
    <q-dialog v-model="showMeaningDialog" persistent>
      <q-card style="min-width: 600px; max-width: 90vw">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">{{ t('Meaning') }}</div>
          <q-btn flat round dense icon="close" @click="closeMeaningDialog" />
        </q-card-section>

        <q-card-section>
          <q-editor
            v-model="tempMeaning"
            toolbar-bg="primary"
            :toolbar="[
              ['bold', 'italic', 'underline'],
              [
                {
                  label: $q.lang.editor.formatting,
                  icon: $q.iconSet.editor.formatting,
                  list: 'no-icons',
                  options: ['p', 'h3', 'h4', 'h5', 'h6', 'code'],
                },
                {
                  label: $q.lang.editor.fontSize,
                  icon: $q.iconSet.editor.fontSize,
                  fixedLabel: true,
                  fixedIcon: true,
                  list: 'no-icons',
                  options: ['size-1', 'size-2', 'size-3', 'size-4', 'size-5', 'size-6', 'size-7'],
                },
              ],
            ]"
            min-height="200px"
            :placeholder="t('Write formatted meaning here...')"
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat :label="t('Cancel')" color="secondary" @click="closeMeaningDialog" />
          <q-btn flat :label="t('Save')" color="primary" @click="saveMeaning" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  addCharacter,
  updateCharacter,
  loadCharacters,
  showRadicals,
  loadWordsCollection,
  loadSymbolsIndex,
  saveSymbolsIndex,
} from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
import { fetchCharacterInfoJson } from 'src/services/dictionary'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const store = useCharacterStore()
const router = useRouter()
const route = useRoute()
const allChars = loadCharacters()
const kangxiRadicals = showRadicals()
const existingWords = loadWordsCollection()

// Form fields
const symbol = ref(route.query.symbol || '')
const loading = ref(false)
const edited = ref(false)
const pinyin = ref('')
const meaning = ref('')
const inputType = ref('')
const radical = ref('')
const category = ref('')
const strokeCount = ref(0)
const isSimplified = ref(false)
const traditionalForm = ref('')
const index = ref(null)
const id = ref(null)
const notes = ref('')
const created = ref('')
const examples = ref([{ word: '', pinyin: '', meaning: '' }])
const similars = ref([{ word: '', pinyin: '', meaning: '' }])
const tones = ref([{ word: '', pinyin: '', meaning: '' }])

// Dialog state
const showMeaningDialog = ref(false)
const tempMeaning = ref('')

// Determine edit mode
const isEditMode = computed(() => route.query.editing === 'true')
const data = store.editChar || store.getCharacter(route.query.symbol)

onMounted(() => {
  if (isEditMode.value && data) {
    console.log(data.symbol, 'data', data)
    if (data.edited === undefined) {
      data.edited = false
    }
    if (!data.edited && !data.radical) {
      loading.value = true
      SaveDetails(data.symbol)
    }
    fillForm(data)
  } else if (route.query.symbol && !isEditMode.value) {
    fillForm({
      symbol: route.query.symbol,
    })
  } else {
    // New character mode: ensure form is empty
    fillForm({
      symbol: '',
      edited: false,
      pinyin: '',
      meaning: '',
      radical: '',
      category: '',
      strokeCount: 0,
      isSimplified: false,
      traditionalForm: '',
      notes: '',
      id: null,
      index: null,
      created: Date.now(),
      tones: [{ word: '', pinyin: '', meaning: '' }],
      examples: [{ word: '', pinyin: '', meaning: '' }],
      similars: [{ word: '', pinyin: '', meaning: '' }],
    })
  }
})

async function SaveDetails(char) {
  try {
    await fetchCharacterInfoJson(char).then((response) => {
      const charDetails = JSON.parse(response)
      console.log('SaveDetails called with result:', charDetails)
      charDetails.id = store.uniqueId()
      charDetails.created = new Date().toISOString()
      charDetails.edited = true
      store.setEditCharacter(charDetails)
      fillForm(charDetails)
      loading.value = false
    })
  } catch (error) {
    console.log('Error saving character details:', error)
    loading.value = false
  }
}
function addTonesAndSimilarsToSymbolsIndex(charData) {
  const symbolsIndex = loadSymbolsIndex()

  const ensureSymbol = (entry) => {
    if (!entry?.word) return null

    const symbol = entry.word.trim()
    if (!symbol) return null

    const exists = symbolsIndex.some((s) => s.symbol === symbol)

    if (!exists) {
      symbolsIndex.push({
        id: store.uniqueId(),
        symbol,
        pinyin: entry.pinyin || '',
        meaning: entry.meaning || '',
      })
    }

    return symbol
  }

  const tonesSymbols = charData.tones.map(ensureSymbol).filter(Boolean)

  const similarSymbols = charData.similars.map(ensureSymbol).filter(Boolean)

  // persist updated symbols index
  saveSymbolsIndex(symbolsIndex)

  return {
    tones: tonesSymbols,
    similars: similarSymbols,
  }
}

function fillForm(data) {
  console.log(data, 'filling form====')
  id.value = data.id || ''
  index.value = data.index || ''
  symbol.value = data.symbol || ''
  edited.value = data.edited || false
  category.value = data.category || ''
  strokeCount.value = data.strokeCount || 0
  isSimplified.value = data.isSimplified || false
  traditionalForm.value = data.traditionalForm || ''
  pinyin.value = data.pinyin || ''
  meaning.value = data.meaning || ''
  radical.value = data.radical || ''
  notes.value = data.notes || ''

  created.value = data.created || Date.now()
  tones.value = data.tones?.length
    ? JSON.parse(JSON.stringify(data.tones))
    : [{ word: '', pinyin: '', meaning: '' }]
  examples.value = data.examples?.length
    ? JSON.parse(JSON.stringify(data.examples))
    : [{ word: '', pinyin: '', meaning: '' }]
  similars.value = data.similars?.length
    ? JSON.parse(JSON.stringify(data.similars))
    : [{ word: '', pinyin: '', meaning: '' }]
}

// QEditor handlers
function openMeaningDialog() {
  if (inputType.value === 'notes') {
    tempMeaning.value = notes.value
  } else if (inputType.value === 'radical') {
    tempMeaning.value = radical.value
  }
  showMeaningDialog.value = true
}

function closeMeaningDialog() {
  showMeaningDialog.value = false
}

function saveMeaning() {
  if (inputType.value === 'notes') {
    notes.value = tempMeaning.value
  } else if (inputType.value === 'radical') {
    radical.value = tempMeaning.value
  }
  closeMeaningDialog()
}

// Example controls
function addExample(item) {
  const hasEmptyField = !item.word.trim() || !item.pinyin.trim() || !item.meaning.trim()
  if (!hasEmptyField) examples.value.push({ word: '', pinyin: '', meaning: '' })
}

function addSimilar(item) {
  const hasEmptyField = !item.word.trim() || !item.pinyin.trim() || !item.meaning.trim()
  if (!hasEmptyField) similars.value.push({ word: '', pinyin: '', meaning: '' })
}

function removeExample(i) {
  examples.value.splice(i, 1)
}

function removeSimilar(i) {
  similars.value.splice(i, 1)
}

// Save character and add examples to words collection
async function saveCharacter() {
  allChars.sort((a, b) => a.index - b.index)
  const lastIndex = allChars[allChars.length - 2].index
  let newIndex
  newIndex = kangxiRadicals.findIndex((c) => c.symbol === symbol.value)
  const isRadical = newIndex !== -1

  if (!isRadical) {
    newIndex = allChars.findIndex((c) => c.symbol === symbol.value)
    if (newIndex === -1) {
      newIndex = lastIndex + 1
    }
  } else {
    newIndex += 1
  }

  const charData = {
    id: id.value ? id.value : store.uniqueId(),
    index: newIndex,
    symbol: symbol.value,
    isRadical: isRadical,
    pinyin: pinyin.value,
    meaning: meaning.value,
    radical: radical.value,
    category: category.value,
    strokeCount: strokeCount.value,
    isSimplified: isSimplified.value,
    traditionalForm: traditionalForm.value,
    notes: notes.value,
    created: created.value ?? Date.now(),
    tones: tones.value,
    examples: examples.value,
    similars: similars.value,
    edited: true,
  }

  // 🔹 NEW: Add examples to Words Collection
  await addExamplesToWordsCollection(charData)
  await addTonesAndSimilarsToSymbolsIndex(charData)
  // Save character
  if (route.query.symbol && route.query.editing) {
    updateCharacter(charData)
    $q.notify({ message: t('✅ Character updated successfully!'), color: 'positive' })
  } else {
    addCharacter(charData)
    $q.notify({ message: t('✅ Character saved successfully!'), color: 'positive' })
  }

  router.push(`/char/${charData.symbol}`)
  // router.push('/home')
}

/**
 * Add examples from character to wordsCollection
 * Filters out empty examples and prevents duplicates
 */
async function addExamplesToWordsCollection(charData) {
  try {
    // Filter out empty examples
    const validExamples = charData.examples.filter(
      (ex) => ex.word?.trim() && ex.pinyin?.trim() && ex.meaning?.trim(),
    )

    if (validExamples.length === 0) {
      return { added: 0, total: 0 }
    }

    // Get existing words from localStorage or use default collection

    let addedCount = 0
    const addedWords = []

    // Create word entries from examples
    validExamples.forEach((example, idx) => {
      // Check if word already exists
      const wordExists = existingWords.some((w) => w.word === example.word)

      if (!wordExists) {
        // Extract individual characters
        const symbols = [...example.word].map((char) => ({
          char: char,
          pinyin: '',
          clickable: true,
        }))

        // Create new word entry
        const newWord = {
          id: `wc${Date.now()}_${idx}`,
          word: example.word,
          pinyin: example.pinyin,
          meaning: example.meaning,
          category: charData.category || 'Other',
          createdDate: new Date().toISOString(),
          symbols: symbols,
        }

        existingWords.push(newWord)
        addedWords.push(newWord)
        addedCount++

        console.log('Added word:', newWord)
      }
    })

    // Save updated collection to localStorage
    if (addedCount > 0) {
      $q.notify({
        message: `✅ Added ${addedCount} of ${validExamples.length} example(s) to Words Collection!`,
        color: 'positive',
        timeout: 2500,
        position: 'top',
      })
    } else if (validExamples.length > 0) {
      $q.notify({
        message: '⚠️ All examples already exist in Words Collection',
        color: 'info',
        timeout: 2000,
        position: 'top',
      })
    }

    return { added: addedCount, total: validExamples.length, words: addedWords }
  } catch (error) {
    console.error('Error adding examples to wordsCollection:', error)
    $q.notify({
      message: '❌ Could not add examples to Words Collection',
      color: 'negative',
      timeout: 2500,
      position: 'top',
    })
    return { added: 0, total: 0, error: error.message }
  }
}
</script>

<style scoped>
.q-editor__content {
  min-height: 150px;
}
</style>

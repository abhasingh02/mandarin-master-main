<template>
  <!-- Loader -->
  <div v-if="loading" class="flex flex-center q-my-xl">
    <q-spinner color="primary" size="50px" />
  </div>
  <q-page v-else class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" />
    <div class="text-h5 q-my-md text-center">
      {{ isEditMode ? '✏️ Edit Character' : '➕ Add New Character' }}
    </div>

    <q-form @submit.prevent="saveCharacter" class="q-gutter-md">
      <q-input v-model="symbol" label="Symbol (汉字)" outlined required />
      <q-input v-model="pinyin" label="Pinyin" outlined />
      <q-input v-model="meaning" label="Meaning" outlined />
      <q-input
        v-model="radical"
        label="Radical and Structure"
        placeholder="Click to edit Radical and Structure"
        outlined
        readonly
        @click="(openMeaningDialog(), (inputType = 'radical'))"
        input-class="text-transparent"
        style="caret-color: transparent"
      />
      <q-input
        v-model="notes"
        label="Notes"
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
            <q-input v-model="tone.word" label="Word" outlined dense />
          </div>

          <div class="col">
            Pinyin
            <q-input v-model="tone.pinyin" label="Pinyin" outlined dense />
          </div>

          <div class="col">
            Meaning(s)
            <q-input v-model="tone.meaning" label="Meaning" outlined dense />
          </div>
        </div>
      </div>

      <q-separator class="q-my-md" />

      <div class="text-subtitle2">Examples:</div>
      <div v-for="(ex, i) in examples" :key="i" class="row q-col-gutter-md q-mb-sm">
        <div class="col">
          <q-input v-model="ex.word" label="Word" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.pinyin" label="Pinyin" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.meaning" label="Meaning" outlined />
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
      <div class="text-subtitle2">Similar-looking Characters:</div>
      <div v-for="(ex, i) in similars" :key="i" class="row q-col-gutter-md q-mb-sm">
        <div class="col">
          <q-input v-model="ex.word" label="Word" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.pinyin" label="Pinyin" outlined />
        </div>
        <div class="col">
          <q-input v-model="ex.meaning" label="Meaning" outlined />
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
          :label="isEditMode ? 'Update Character' : 'Save Character'"
          color="primary"
          type="submit"
        />
      </div>
    </q-form>

    <!-- Meaning Editor Dialog -->
    <q-dialog v-model="showMeaningDialog" persistent>
      <q-card style="min-width: 600px; max-width: 90vw">
        <q-card-section class="row items-center justify-between">
          <div class="text-h6">Meaning</div>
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
            placeholder="Write formatted meaning here..."
          />
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cancel" color="secondary" @click="closeMeaningDialog" />
          <q-btn flat label="Save" color="primary" @click="saveMeaning" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { addCharacter, updateCharacter, loadCharacters, showRadicals } from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
import { fetchCharacterInfoJson } from 'src/services/dictionary'

import { useQuasar } from 'quasar'
const $q = useQuasar()

const store = useCharacterStore()

const router = useRouter()
const route = useRoute()
const allChars = loadCharacters()
const kangxiRadicals = showRadicals()

// form fields
const symbol = ref(route.query.symbol || '')
const loading = ref(false)
const edited = ref(false)
const pinyin = ref('')
const meaning = ref('')
const inputType = ref('')
const radical = ref('')
const index = ref(null)
const id = ref(null)
const notes = ref('')
const created = ref('')
const examples = ref([{ word: '', pinyin: '', meaning: '' }])
const similars = ref([{ word: '', pinyin: '', meaning: '' }])
const tones = ref([
  { label: '1st Tone (High & Flat)', word: '', pinyin: '', meaning: '' },
  { label: '2nd Tone (Rising)', word: '', pinyin: '', meaning: '' },
  { label: '3rd Tone (Falling & Rising)', word: '', pinyin: '', meaning: '' },
  { label: '4th Tone (Sharp Falling)', word: '', pinyin: '', meaning: '' },
])
// dialog state
const showMeaningDialog = ref(false)
const tempMeaning = ref('')

// determine edit mode
const isEditMode = computed(() => (route.query.editing === 'true' ? true : false))
const data = store.editChar || store.getCharacter(route.query.symbol)

onMounted(() => {
  // const edtiMode = route.query.editing === 'true' ? true : false
  if (isEditMode.value && data) {
    console.log(data.symbol, 'data', data)
    if (data.edited === undefined) {
      data.edited = false
    }
    if (!data.edited && !data.radical) {
      // router.push({
      //   path: '/newchardetails',
      //   query: { symbol: data.symbol },
      // })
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
      notes: '',
      id: null,
      index: null,
      created: Date.now(),
      tones: [
        { label: '1st Tone (High & Flat)', word: '', pinyin: '', meaning: '' },
        { label: '2nd Tone (Rising)', word: '', pinyin: '', meaning: '' },
        { label: '3rd Tone (Falling & Rising)', word: '', pinyin: '', meaning: '' },
        { label: '4th Tone (Sharp Falling)', word: '', pinyin: '', meaning: '' },
      ],
      examples: [{ word: '', pinyin: '', meaning: '' }],
      similars: [{ word: '', pinyin: '', meaning: '' }],
    })
  }
})

async function SaveDetails(char) {
  // Placeholder for save functionality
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
      // router.push({
      //   path: '/add',
      //   query: { symbol: charDetails.symbol, editing: true },
      // })
    })
  } catch (error) {
    console.log('Error saving character details:', error)
  }
}

function fillForm(data) {
  console.log(data, 'filling form====')
  id.value = data.id || ''
  index.value = data.index || ''
  symbol.value = data.symbol || ''
  edited.value = data.edited || false
  pinyin.value = data.pinyin || ''
  meaning.value = data.meaning || ''
  radical.value = data.radical || ''
  notes.value = data.notes || ''
  created.value = data.created || Date.now()
  tones.value = (data.tones && JSON.parse(JSON.stringify(data.tones))) || [
    { label: '1st Tone (High & Flat)', word: '', pinyin: '', meaning: '' },
    { label: '2nd Tone (Rising)', word: '', pinyin: '', meaning: '' },
    { label: '3rd Tone (Falling & Rising)', word: '', pinyin: '', meaning: '' },
    { label: '4th Tone (Sharp Falling)', word: '', pinyin: '', meaning: '' },
  ]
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
    console.log('notes', notes)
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
    console.log('notes', notes)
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
  examples.value.splice(i, 1)
}
// Save
async function saveCharacter() {
  allChars.sort((a, b) => a.index - b.index)
  const lastIndex = allChars[allChars.length - 2].index
  let index
  index = kangxiRadicals.findIndex((c) => c.symbol === symbol.value)
  const isRadical = index !== -1
  if (!isRadical) {
    index = allChars.findIndex((c) => c.symbol === symbol.value)
    if (index === -1) {
      index = lastIndex + 1
    }
  } else {
    index += 1
  }
  const charData = {
    id: id.value ? id.value : store.uniqueId(),
    index: index,
    symbol: symbol.value,
    isRadical: isRadical,
    pinyin: pinyin.value,
    meaning: meaning.value,
    radical: radical.value,
    notes: notes.value,
    created: created.value ?? Date.now(),
    tones: tones.value,
    examples: examples.value,
    similars: similars.value,
    edited: true,
  }

  if (route.query.symbol && route.query.editing) {
    updateCharacter(charData)
    $q.notify({ message: '✅ Character updated successfully!', color: 'positive' })
  } else {
    addCharacter(charData)
    $q.notify({ message: '✅ Character updated successfully!', color: 'positive' })
  }
  router.push('/home')
}
</script>

<style scoped>
.q-editor__content {
  min-height: 150px;
}
</style>

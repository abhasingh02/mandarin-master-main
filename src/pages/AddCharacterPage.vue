<template>
  <q-page class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" />
    <div class="text-h5 q-my-md text-center">
      {{ isEditMode ? '✏️ Edit Character' : '➕ Add New Character' }}
    </div>

    <q-form @submit.prevent="saveCharacter" class="q-gutter-md">
      <q-input v-model="symbol" label="Symbol (汉字)" outlined required />
      <q-input v-model="pinyin" label="Pinyin" outlined />
      <q-input
        v-model="meaningDisplay"
        label="Meaning"
        outlined
        readonly
        @click="openMeaningDialog"
        autogrow
        type="textarea"
      />
      <q-input v-model="radical" label="Radical" outlined />
      <q-input v-model.number="strokes" label="Stroke Count" outlined type="number" />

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
            :toolbar="[
              ['bold', 'italic', 'underline'],
              ['unordered', 'ordered'],
              ['undo', 'redo'],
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
import { addCharacter, updateCharacter } from 'src/api/character'
import { useCharacterStore } from 'src/stores/characterStore'
const store = useCharacterStore()

const router = useRouter()
const route = useRoute()

// form fields
const symbol = ref(route.query.symbol || '')
const pinyin = ref('')
const meaning = ref('')
const meaningDisplay = ref('')
const radical = ref('')
const strokes = ref('')
const examples = ref([{ word: '', pinyin: '', meaning: '' }])

// dialog state
const showMeaningDialog = ref(false)
const tempMeaning = ref('')

// determine edit mode
const isEditMode = computed(() => !!symbol.value)

onMounted(() => {
  const data = store.editChar || store.getCharacter(route.query.symbol)
  const edtiMode = route.query.editing === 'true' ? true : false
  if (edtiMode && data) {
    fillForm(data)
  } else if (route.query.symbol && !edtiMode) {
    fillForm({
      symbol: route.query.symbol,
    })
  } else {
    // New character mode: ensure form is empty
    fillForm({
      symbol: '',
      pinyin: '',
      meaning: '',
      radical: '',
      strokes: '',
      examples: [{ word: '', pinyin: '', meaning: '' }],
    })
  }
})

function fillForm(data) {
  symbol.value = data.symbol || ''
  pinyin.value = data.pinyin || ''
  meaning.value = data.meaning || ''
  meaningDisplay.value = data.meaning?.replace(/<[^>]+>/g, '') || ''
  radical.value = data.radical || ''
  strokes.value = data.strokes || ''
  examples.value = data.examples?.length
    ? JSON.parse(JSON.stringify(data.examples))
    : [{ word: '', pinyin: '', meaning: '' }]
}

// QEditor handlers
function openMeaningDialog() {
  tempMeaning.value = meaning.value
  showMeaningDialog.value = true
}
function closeMeaningDialog() {
  showMeaningDialog.value = false
}
function saveMeaning() {
  meaning.value = tempMeaning.value
  meaningDisplay.value = tempMeaning.value.replace(/<[^>]+>/g, '')
  closeMeaningDialog()
}

// Example controls
function addExample(item) {
  const hasEmptyField = !item.word.trim() || !item.pinyin.trim() || !item.meaning.trim()
  if (!hasEmptyField) examples.value.push({ word: '', pinyin: '', meaning: '' })
}
function removeExample(i) {
  examples.value.splice(i, 1)
}

// Save
async function saveCharacter() {
  const charData = {
    symbol: symbol.value,
    pinyin: pinyin.value,
    meaning: meaning.value,
    radical: radical.value,
    strokes: strokes.value,
    examples: examples.value,
  }

  if (route.query.symbol && route.query.editing) {
    updateCharacter(charData)
    alert('✅ Character updated successfully!')
  } else {
    addCharacter(charData)
    alert('✅ Character added successfully!')
  }
  router.push('/')
}
</script>

<style scoped>
.q-editor__content {
  min-height: 150px;
}
</style>

<template>
  <q-page class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" />
    <div class="text-h5 q-my-md text-center">➕ Add New Character</div>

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
      >
      </q-input>
      <q-input v-model="radical" label="Radical" outlined />
      <q-input v-model.number="strokes" label="Stroke Count" outlined type="number" />

      <q-file v-model="imageFile" label="Character Image" outlined accept="image/*" />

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
        <q-btn label="Save Character" color="primary" type="submit" />
      </div>
    </q-form>

    <!-- QEditor Dialog for Meaning -->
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
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { addCharacter } from 'src/api/character'

const router = useRouter()
const route = useRoute()

// prefill if symbol passed from search
const symbol = ref(route.query.symbol || '')
const pinyin = ref('')
const meaning = ref('')
const meaningDisplay = ref('')
const radical = ref('')
const strokes = ref('')
const imageFile = ref(null)
const examples = ref([{ word: '', pinyin: '', meaning: '' }])

// QDialog for Meaning
const showMeaningDialog = ref(false)
const tempMeaning = ref('')

function openMeaningDialog() {
  tempMeaning.value = meaning.value
  showMeaningDialog.value = true
}

function closeMeaningDialog() {
  showMeaningDialog.value = false
}

function saveMeaning() {
  meaning.value = tempMeaning.value
  meaningDisplay.value = tempMeaning.value.replace(/<[^>]+>/g, '') // strip HTML for input display
  closeMeaningDialog()
}

function addExample(item) {
  const hasEmptyField = !item.word.trim() || !item.pinyin.trim() || !item.meaning.trim()
  if (!hasEmptyField) {
    examples.value.push({ word: '', pinyin: '', meaning: '' })
  }
}

function removeExample(index) {
  examples.value.splice(index, 1)
}

async function saveCharacter() {
  let imageUrl = ''
  if (imageFile.value) {
    imageUrl = await readFileAsDataUrl(imageFile.value)
  }

  const newChar = {
    symbol: symbol.value,
    pinyin: pinyin.value,
    meaning: meaning.value,
    radical: radical.value,
    strokes: strokes.value,
    image: imageUrl,
    examples: examples.value,
  }

  addCharacter(newChar)
  alert('✅ Character added successfully!')
  router.push('/')
}

function readFileAsDataUrl(file) {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => resolve(e.target.result)
    reader.readAsDataURL(file)
  })
}
</script>

<style scoped>
.q-editor__content {
  min-height: 150px;
}
</style>

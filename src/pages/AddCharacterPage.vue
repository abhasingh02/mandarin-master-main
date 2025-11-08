<template>
  <q-page class="q-pa-md">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" />
    <div class="text-h5 q-my-md text-center">➕ Add New Character</div>

    <q-form @submit.prevent="saveCharacter" class="q-gutter-md">
      <q-input v-model="symbol" label="Symbol (汉字)" outlined required />
      <q-input v-model="pinyin" label="Pinyin" outlined />
      <q-input v-model="meaning" label="Meaning" outlined />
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
          <q-btn v-else dense flat icon="add" color="negative" @click="addExample(ex)" />
        </div>
      </div>

      <div class="text-center">
        <q-btn label="Save Character" color="primary" type="submit" />
      </div>
    </q-form>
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
const radical = ref('')
const strokes = ref('')
const imageFile = ref(null)
const examples = ref([{ word: '', pinyin: '', meaning: '' }])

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

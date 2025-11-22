<template>
  <div class="q-pa-md">
    <!-- ADD FLASHCARD FORM -->
    <q-card flat bordered class="q-pa-md q-mb-md">
      <q-card-section class="text-h6"> Add Flashcard </q-card-section>
      <q-card-section class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <q-input v-model="front" label="Front (term)" filled />
        </div>

        <div class="col-12 col-sm-6">
          <q-input v-model="back" label="Back (definition)" filled />
        </div>
      </q-card-section>

      <q-card-actions align="right">
        <q-btn color="primary" label="Add" @click="addFlashcard" />
        <q-btn color="secondary" label="Clear" flat @click="clearInputs" />
      </q-card-actions>
    </q-card>

    <!-- GENERATE AREA -->
    <q-card flat bordered class="q-pa-md">
      <q-card-section class="text-h6"> Generate From Lines </q-card-section>

      <q-card-section>
        <q-input
          type="textarea"
          v-model="generateText"
          label="Format: front|back (one per line)"
          filled
          autogrow
        />
      </q-card-section>

      <q-card-actions align="right" class="q-gutter-sm">
        <q-btn color="primary" label="Generate" @click="generateFromText" />
        <q-btn color="primary" outline label="Append" @click="appendGenerated" />
        <q-btn color="accent" label="Import JSON" @click="importJSON" />
        <q-btn color="accent" outline label="Export JSON" @click="exportJSON" />
      </q-card-actions>
    </q-card>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const STORAGE_KEY = 'flashcards.v1'

const front = ref('')
const back = ref('')
const generateText = ref('')
const flashcards = ref(loadFromStorage())
const activeId = ref(flashcards.value.length ? flashcards.value[0].id : null)
const flipped = ref(false)

const newFront = ref('')
const newBack = ref('')

watch(flashcards, (val) => saveToStorage(val), { deep: true })
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.warn('Failed to save flashcards', e)
  }
}

const clearInputs = () => {
  front.value = ''
  back.value = ''
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch (e) {
    console.warn('Failed to load flashcards', e)
    return []
  }
}
function addFlashcard() {
  const front = (newFront.value || '').trim()
  const back = (newBack.value || '').trim()
  if (!front && !back) return
  const card = { id: uid(), front, back, createdAt: Date.now() }
  flashcards.value.unshift(card)
  clearInputs()
  activeId.value = card.id
  flipped.value = false
}
function appendGenerated() {
  const generated = parseGenerateText(generateText.value)
  if (!generated.length) return
  const items = generated.map((c) => ({ ...c, id: uid(), createdAt: Date.now() }))
  flashcards.value = items.concat(flashcards.value)
  activeId.value = items[0].id
}

function generateFromText() {
  // Replace existing with generated
  const generated = parseGenerateText(generateText.value)
  if (!generated.length) return
  flashcards.value = generated.map((c) => ({ ...c, id: uid(), createdAt: Date.now() }))
  activeId.value = flashcards.value.length ? flashcards.value[0].id : null
}
function parseGenerateText(text) {
  const lines = (text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const out = []
  for (const line of lines) {
    // Accept "front|back" or "front - back" or tab-separated
    let [front, back] = line.split('|')
    if (back === undefined) [front, back] = line.split('\t')
    if (back === undefined) [front, back] = line.split(' - ')
    if (back === undefined) {
      // if no separator, use whole line as front
      front = line
      back = ''
    }
    out.push({ front: front.trim(), back: (back || '').trim() })
  }
  return out
}

function importJSON() {
  const inp = document.createElement('input')
  inp.type = 'file'
  inp.accept = 'application/json'
  inp.onchange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result)
        if (!Array.isArray(data)) throw new Error('Invalid format')
        const items = data.map((c) => ({
          id: c.id || uid(),
          front: c.symbol || '',
          back: c.pinyin + '<br/>(' + c.meaning + ')' || '',
          createdAt: Date.now(),
        }))
        flashcards.value = items.concat(flashcards.value)
        activeId.value = items[0].id
      } catch (err) {
        alert('Failed to import JSON: ' + err.message)
      }
    }
    reader.readAsText(file)
  }
  inp.click()
}

function exportJSON() {
  const data = JSON.stringify(flashcards.value, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'flashcards.json'
  a.click()
  URL.revokeObjectURL(url)
}
</script>

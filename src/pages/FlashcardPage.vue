<template>
  <div class="flashcard-page">
    <h4>Flashcards</h4>

    <div class="add-form">
      <input v-model="newFront" placeholder="Front (term)" />
      <input v-model="newBack" placeholder="Back (definition)" />
      <button @click="addFlashcard">Add</button>
      <button @click="clearInputs">Clear</button>
    </div>

    <div class="generate-area">
      <label>Generate from lines (format: front|back). One per line:</label>
      <textarea v-model="generateText" rows="4" placeholder="你好|Hello\n谢谢|Thank you"></textarea>
      <div class="generate-actions">
        <button @click="generateFromText">Generate</button>
        <button @click="appendGenerated">Append (keep existing)</button>
        <button @click="importJSON">Import JSON</button>
        <button @click="exportJSON">Export JSON</button>
      </div>
    </div>

    <div class="search-area">
      <input v-model="query" placeholder="Search front/back..." />
      <button @click="clearAll">Delete All</button>
    </div>

    <section class="list-and-view">
      <div class="list">
        <h5>List ({{ filtered.length }})</h5>
        <ul>
          <li v-for="card in filtered" :key="card.id" :class="{ active: card.id === activeId }">
            <div class="item-main" @click="selectCard(card.id)">
              <div class="front">{{ card.front }}</div>
              <!-- <div class="back">{{ card.back }}</div> -->
            </div>
            <div class="item-actions">
              <button @click.stop="startEdit(card)">Edit</button>
              <button @click.stop="deleteFlashcard(card.id)">Delete</button>
            </div>
          </li>
        </ul>
      </div>

      <div class="viewer" v-if="active">
        <h5>Viewer</h5>
        <div class="flashcard" @click="flip">
          <div class="face" :class="{ flipped: flipped }">
            <div class="face-front">{{ active.front }}</div>
            <div class="face-back" v-html="active.back"></div>
          </div>
        </div>

        <div class="nav">
          <button @click="prevCard">&lt; Prev</button>
          <button @click="nextCard">Next &gt;</button>
          <span>{{ activeIndex + 1 }} / {{ flashcards.length }}</span>
        </div>
      </div>
    </section>

    <div class="edit-modal" v-if="editing">
      <div class="modal-content">
        <h3>Edit Card</h3>
        <input v-model="editDraft.front" />
        <input v-model="editDraft.back" />
        <div class="modal-actions">
          <button @click="applyEdit">Save</button>
          <button @click="cancelEdit">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

/*
  FlashcardPage.vue
  - Simple CRUD for flashcards persisted to localStorage
  - Generate from plain text (front|back per line)
  - Export/import JSON
  - Viewer with flip & navigation
*/

const STORAGE_KEY = 'flashcards.v1'

const flashcards = ref(loadFromStorage())
const newFront = ref('')
const newBack = ref('')
const generateText = ref('')
const query = ref('')
const activeId = ref(flashcards.value.length ? flashcards.value[0].id : null)
const flipped = ref(false)

const editing = ref(false)
const editDraft = ref({ id: null, front: '', back: '' })

watch(flashcards, (val) => saveToStorage(val), { deep: true })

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

function saveToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.warn('Failed to save flashcards', e)
  }
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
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

function deleteFlashcard(id) {
  if (!confirm('Delete this card?')) return
  const idx = flashcards.value.findIndex((c) => c.id === id)
  if (idx !== -1) {
    flashcards.value.splice(idx, 1)
    if (activeId.value === id) {
      activeId.value = flashcards.value.length ? flashcards.value[0].id : null
    }
  }
}

function startEdit(card) {
  editing.value = true
  editDraft.value = { id: card.id, front: card.front, back: card.back }
}

function applyEdit() {
  const draft = editDraft.value
  const i = flashcards.value.findIndex((c) => c.id === draft.id)
  if (i !== -1) {
    flashcards.value[i].front = (draft.front || '').trim()
    flashcards.value[i].back = (draft.back || '').trim()
  }
  editing.value = false
}

function cancelEdit() {
  editing.value = false
}

function clearInputs() {
  newFront.value = ''
  newBack.value = ''
}

function clearAll() {
  if (!confirm('Delete ALL flashcards? This cannot be undone.')) return
  flashcards.value = []
  activeId.value = null
}

function generateFromText() {
  // Replace existing with generated
  const generated = parseGenerateText(generateText.value)
  if (!generated.length) return
  flashcards.value = generated.map((c) => ({ ...c, id: uid(), createdAt: Date.now() }))
  activeId.value = flashcards.value.length ? flashcards.value[0].id : null
}

function appendGenerated() {
  const generated = parseGenerateText(generateText.value)
  if (!generated.length) return
  const items = generated.map((c) => ({ ...c, id: uid(), createdAt: Date.now() }))
  flashcards.value = items.concat(flashcards.value)
  activeId.value = items[0].id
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

const filtered = computed(() => {
  const q = (query.value || '').toLowerCase().trim()
  if (!q) return flashcards.value
  return flashcards.value.filter(
    (c) => (c.front || '').toLowerCase().includes(q) || (c.back || '').toLowerCase().includes(q),
  )
})

const active = computed(() => flashcards.value.find((c) => c.id === activeId.value) || null)
const activeIndex = computed(() => {
  return Math.max(
    0,
    flashcards.value.findIndex(
      (c) => c.id === (activeId.value || (flashcards.value[0] && flashcards.value[0].id)),
    ),
  )
})

function selectCard(id) {
  activeId.value = id
  flipped.value = false
}

function flip() {
  flipped.value = !flipped.value
}

function prevCard() {
  if (!flashcards.value.length) return
  const idx = flashcards.value.findIndex((c) => c.id === activeId.value)
  const nextIdx = idx <= 0 ? flashcards.value.length - 1 : idx - 1
  activeId.value = flashcards.value[nextIdx].id
  flipped.value = false
}

function nextCard() {
  if (!flashcards.value.length) return
  const idx = flashcards.value.findIndex((c) => c.id === activeId.value)
  const nextIdx = idx === -1 || idx >= flashcards.value.length - 1 ? 0 : idx + 1
  activeId.value = flashcards.value[nextIdx].id
  flipped.value = false
}
</script>
<style scoped>
/* ---------- Base ---------- */
.flashcard-page {
  margin: 16px;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    'Helvetica Neue',
    Arial;
  color: #222;
}

/* ---------- Inputs & Buttons ---------- */
.add-form,
.generate-actions,
.search-area {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.add-form input {
  flex: 1 1 120px;
}

.add-form button {
  padding: 8px 12px;
}

/* ---------- Generate area ---------- */
.generate-area textarea {
  width: 100%;
  padding: 8px;
  margin-top: 6px;
}

.generate-actions button {
  flex: 1;
  min-width: 110px;
}

/* ---------- List + Viewer Wrapper ---------- */
.list-and-view {
  display: flex;
  gap: 20px;
  margin-top: 16px;
}

/* ---------- Force Mobile Layout ---------- */
@media (max-width: 768px) {
  .list-and-view {
    flex-direction: column;
  }

  .list,
  .viewer {
    width: 100% !important;
  }

  /* Flashcard resize */
  .flashcard {
    max-width: 100%;
    height: 320px; /* better for mobile */
  }

  .face-front,
  .face-back {
    font-size: 1.2rem;
    padding: 12px;
  }

  .nav {
    justify-content: space-between;
  }

  .item-actions button {
    font-size: 0.8rem;
    padding: 4px 8px;
  }
}

/* ---------- List ---------- */
.list {
  width: 45%;
  border: 1px solid #eee;
  padding: 12px;
  border-radius: 6px;
  background: #fafafa;
  max-height: 60vh;
  overflow: auto;
}

.list ul {
  padding: 0;
  margin: 0;
  list-style: none;
}

.list li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 8px;
  border-bottom: 1px dashed #eee;
  align-items: center;
}

.list li.active {
  background: #f0f9ff;
}

.item-main {
  flex: 1;
  cursor: pointer;
}

.item-main .front {
  font-weight: 600;
}

/* ---------- Viewer ---------- */
.viewer {
  width: 55%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* ---------- Flashcard ---------- */
.flashcard {
  perspective: 1000px;
  width: 100%;
  max-width: 300px;
  height: 500px;
  margin: auto;
}

.face {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.5s;
}

.face.flipped {
  transform: rotateY(180deg);
}

.face-front,
.face-back {
  position: absolute;
  backface-visibility: hidden;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  font-size: 1.6rem;
}

.face-front {
  background: linear-gradient(180deg, #fff, #f7fbff);
  border: 1px solid #e6f0ff;
}

.face-back {
  background: linear-gradient(180deg, #fff, #fff7f2);
  transform: rotateY(180deg);
  border: 1px solid #ffe6d6;
}

/* ---------- Modal ---------- */
.edit-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  padding: 16px;
  border-radius: 8px;
  width: 90%;
  max-width: 360px;
}

.modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
</style>

<!-- <style scoped>
.flashcard-page {
  max-width: 1000px;
  margin: 20px auto;
  font-family:
    system-ui,
    -apple-system,
    'Segoe UI',
    Roboto,
    'Helvetica Neue',
    Arial;
  color: #222;
}

.controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.add-form {
  display: flex;
  gap: 8px;
  align-items: center;
}

.add-form input {
  padding: 8px;
  flex: 1;
}

.add-form button {
  padding: 8px 12px;
}

.generate-area {
  grid-column: 2;
}

.generate-area textarea {
  width: 100%;
  padding: 8px;
  margin-top: 6px;
}

.generate-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.search-area {
  grid-column: 1 / -1;
  display: flex;
  gap: 8px;
  margin-top: 8px;
  align-items: center;
}

.list-and-view {
  display: flex;
  gap: 20px;
}

.list {
  width: 45%;
  border: 1px solid #eee;
  padding: 12px;
  border-radius: 6px;
  background: #fafafa;
  max-height: 60vh;
  overflow: auto;
}

.list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.list li {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 8px;
  border-bottom: 1px dashed #eee;
  align-items: center;
}

.list li.active {
  background: #f0f9ff;
}

.item-main {
  flex: 1;
  cursor: pointer;
}

.item-main .front {
  font-weight: 600;
}

.item-main .back {
  font-size: 0.9em;
  color: #555;
}

.item-actions button {
  margin-left: 6px;
}

.viewer {
  width: 55%;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.flashcard {
  perspective: 1000px;
  width: 100%;
  max-width: 300px;
  height: 500px;
}

.face {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.5s;
}

.face.flipped {
  transform: rotateY(180deg);
}

.face-front,
.face-back {
  position: absolute;
  backface-visibility: hidden;
  width: 100%;
  height: 100%;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  box-sizing: border-box;
  font-size: 1.6rem;
}

.face-front {
  background: linear-gradient(180deg, #fff, #f7fbff);
  border: 1px solid #e6f0ff;
}

.face-back {
  background: linear-gradient(180deg, #fff, #fff7f2);
  transform: rotateY(180deg);
  border: 1px solid #ffe6d6;
  color: #222;
}

.nav {
  display: flex;
  gap: 8px;
  align-items: center;
}

.edit-modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-content {
  background: white;
  padding: 16px;
  border-radius: 8px;
  min-width: 320px;
}

.modal-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}
</style> -->

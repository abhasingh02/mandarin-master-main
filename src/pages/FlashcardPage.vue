<template>
  <q-page class="q-pa-md">
    <h6>Flashcards</h6>
    <div class="q-gutter-sm">
      <div row class="justify-center">
        <q-btn-toggle
          glossy
          v-model="slide"
          :options="[
            { label: 'Create', value: 'Create' },
            { label: 'List', value: 'List' },
            { label: 'View', value: 'View' },
            { label: 'Edit', value: 'Edit' },
          ]"
        />
        <div>
          <q-carousel animated v-model="slide" infinite height="60vh">
            <q-carousel-slide name="Create">
              <FlashcardAdd />
            </q-carousel-slide>
            <q-carousel-slide name="List">
              <FlashcardList
                :cards="filtered"
                :active-id="activeId"
                @select="selectCard"
                @edit="startEdit"
                @delete="deleteFlashcard"
              />
            </q-carousel-slide>
            <q-carousel-slide name="View">
              <div>
                <!-- NAV BUTTONS -->
                <div class="nav-buttons">
                  <q-btn color="primary" outline label="⟨ Prev" @click="prevCard" />
                  <q-btn color="primary" outline label="Next ⟩" @click="nextCard" />
                  <div class="text-caption">{{ activeIndex + 1 }} / {{ flashcards.length }}</div>
                </div>

                <!-- FLASHCARD -->
                <div class="flashcard" @click="flip">
                  <div class="card-inner" :class="{ flipped: flipped }">
                    <div class="card-face card-front">{{ active.front }}</div>
                    <div class="card-face card-back text-pre-line" v-html="active.back"></div>
                  </div>
                </div>
              </div>
            </q-carousel-slide>

            <q-carousel-slide name="Edit">
              <div class="list-and-view q-gutter-md">
                <q-card flat bordered class="list q-pa-sm">
                  <q-card-section class="text-h6"> List ({{ filtered.length }}) </q-card-section>

                  <q-list separator bordered>
                    <q-item
                      v-for="card in filtered"
                      :key="card.id"
                      clickable
                      :active="card.id === activeId"
                      active-class="bg-blue-1"
                      @click="selectCard(card.id)"
                    >
                      <!-- MAIN TEXT -->
                      <q-item-section>
                        <div class="text-weight-medium">
                          {{ card.front }}
                        </div>
                      </q-item-section>

                      <!-- ACTIONS -->
                      <q-item-section side class="q-gutter-xs">
                        <q-btn
                          size="sm"
                          color="primary"
                          flat
                          label="Edit"
                          @click.stop="startEdit(card)"
                        />

                        <q-btn
                          size="sm"
                          color="negative"
                          flat
                          label="Delete"
                          @click.stop="deleteFlashcard(card.id)"
                        />
                      </q-item-section>
                    </q-item>
                  </q-list>
                </q-card>
              </div>
              <br />
              <div class="search-area q-pa-sm q-gutter-sm row items-center">
                <!-- SEARCH INPUT -->
                <div class="col">
                  <q-input
                    v-model="query"
                    filled
                    dense
                    clearable
                    placeholder="Search front/back..."
                    prefix="🔍"
                  />
                </div>

                <!-- DELETE ALL BUTTON -->
                <div>
                  <q-btn color="negative" flat label="Delete All" @click="clearAll" />
                </div>
              </div>
            </q-carousel-slide>
          </q-carousel>
        </div>
      </div>
    </div>
    <q-dialog v-model="editing">
      <q-card class="q-pa-md" style="min-width: 350px; max-width: 500px">
        <q-card-section class="bg-primary text-white text-center">
          <div class="text-h6">Edit Flashcard</div>
        </q-card-section>
        <q-card-section class="q-gutter-md">
          <q-input outlined v-model="editDraft.front" label="Front (Term)" dense />
          <q-input
            outlined
            v-model="editDraft.back"
            label="Back (Definition)"
            type="textarea"
            autogrow
            dense
          />
        </q-card-section>
        <q-separator />
        <q-card-section class="row justify-end q-gutter-sm">
          <q-btn color="primary" unelevated label="Save" @click="applyEdit" />
          <q-btn color="negative" flat label="Cancel" @click="cancelEdit" />
        </q-card-section>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import FlashcardAdd from 'src/components/FlashcardAdd.vue'
import FlashcardList from 'src/components/FlashcardList.vue'

/*
  FlashcardPage.vue
  - Simple CRUD for flashcards persisted to localStorage
  - Generate from plain text (front|back per line)
  - Export/import JSON
  - Viewer with flip & navigation
*/

const flashcards = ref(loadFromStorage())
const STORAGE_KEY = 'flashcards.v1'

const query = ref('')
const activeId = ref(flashcards.value.length ? flashcards.value[0].id : null)
const flipped = ref(false)
const slide = ref('soft-jazz')
const editing = ref(false)
const editDraft = ref({ id: null, front: '', back: '' })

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

function clearAll() {
  if (!confirm('Delete ALL flashcards? This cannot be undone.')) return
  flashcards.value = []
  activeId.value = null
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
/* full height slide */
.view-full {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  /* Removes scroll */
  overflow: hidden;
}

/* navigation buttons */
.nav-buttons {
  margin-bottom: 50px;
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Reduce flashcard height for mobile */
.flashcard {
  width: 30vh;
  max-width: 2500px;
  height: 400px; /* ↓ smaller so it fits screen */
  perspective: 1000px;
  margin: auto;
}

/* inner flip card */
.card-inner {
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s;
}

.card-inner.flipped {
  transform: rotateY(180deg);
}

.card-face {
  position: absolute;
  width: 100%;
  height: 100%;
  padding: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem; /* slightly smaller for mobile */
  border-radius: 12px;
  backface-visibility: hidden;
}

.card-front {
  background: #d6e8fa;
  border: 1px solid #e6f0ff;
}

.card-back {
  background: #fbe7db;
  transform: rotateY(180deg);
}
</style>

<template>
  <q-page class="q-pa-md text-center">
    <div class="row items-center justify-between q-mb-md">
      <q-btn icon="delete" flat color="negative" size="md" @click="deleteSymbol()"> </q-btn>
      <q-btn flat icon="arrow_back" label="Back" @click="goBack()" class="q-mb-md" />

      <q-btn icon="edit" flat color="primary" size="md" @click="confirmEdit = true"> </q-btn>
    </div>

    <!-- No data yet -->
    <div v-if="!details" class="text-grey q-mt-xl">⚠️ Character not found.</div>

    <!-- Details shown -->
    <div v-else>
      <q-card>
        <!-- Title Row -->
        <div
          class="text-h2"
          @click="$router.push({ name: 'writing', params: { symbol: details.symbol } })"
        >
          {{ details.symbol }}
        </div>

        <div class="text-h5 clickable-item text-primary" @click="speakText(details.symbol)">
          {{ details.pinyin }}
          <!-- <q-btn icon="volume_up" flat size="md" @click="speakText(details.symbol)"> </q-btn> -->
        </div>
        <div>
          <q-btn
            icon="draw"
            flat
            color="primary"
            size="md"
            @click="$router.push({ name: 'writing', params: { symbol: details.symbol } })"
          />
        </div>
        <div class="text-left q-pa-md">
          <div class="text-body1 q-mb-md" v-html="details.meaning"></div>
          <q-separator class="q-my-md" />
          <div>
            <span class="text-bold"> Radical and Structure: </span>
            <div
              class="text-body1 q-mb-md"
              v-html="formatRadical(details.radical)"
              @click="onRadicalClick"
            ></div>
          </div>

          <q-separator class="q-my-md" />
          <span class="text-bold"> Tones:</span>
          <div v-if="details.tones?.length">
            <table class="q-table q-my-md">
              <thead class="text-italic normal-header">
                <tr>
                  <th>Tones</th>
                  <th>Word</th>
                  <th>Pinyin</th>
                  <th>Meaning</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="(tn, i) in details.tones" :key="i">
                  <td>{{ toneLabel(tn.pinyin) }}</td>
                  <td class="clickable-item text-primary" @click="openChar(tn.word)">
                    {{ tn.word }}
                  </td>
                  <td>
                    <span class="text-primary" @click="speakText(tn.word)"> {{ tn.pinyin }} </span>
                  </td>
                  <td>{{ tn.meaning }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <q-separator class="q-my-md" />
          <span class="text-bold"> Examples:</span>
          <div v-if="details.examples?.length">
            <div v-for="(ex, i) in details.examples" :key="i" class="q-my-xs">
              <!-- clickable only for individual symbols -->
              <span v-for="(char, j) in ex.word.split('')" :key="j">
                <q-btn flat dense color="primary" class="q-mx-xs" @click="openChar(char)">
                  {{ char }}
                </q-btn>
              </span>
              <span class="q-ml-sm">
                ( <span class="text-primary" @click="speakText(ex.word)"> {{ ex.pinyin }} </span>) —
                {{ ex.meaning }}
              </span>
            </div>
          </div>
          <q-separator class="q-my-md" />
          <span class="text-bold">Similar-looking Characters:</span>
          <div v-if="details.similars?.length">
            <div v-for="(sm, i) in details.similars" :key="i" class="q-my-xs">
              <!-- clickable only for individual symbols -->
              <span v-for="(char, j) in sm.word.split('')" :key="j">
                <q-btn flat dense color="primary" class="q-mx-xs" @click="openChar(char)">
                  {{ char }}
                </q-btn>
              </span>
              <span class="q-ml-sm">
                ( <span class="text-primary" @click="speakText(sm.word)"> {{ sm.pinyin }} </span>) —
                {{ sm.meaning }}
              </span>
            </div>
          </div>
          <q-separator class="q-my-md" />
          <div>
            <span class="text-bold"> Summary: </span>
            <div class="text-body1 q-mb-md" v-html="details.notes"></div>
          </div>
        </div>
      </q-card>
    </div>
    <!-- ⚠️ Confirm Edit Dialog -->
    <q-dialog v-model="confirmEdit" persistent>
      <q-card>
        <q-card-section class="text-h6"> Confirm Edit </q-card-section>

        <q-card-section>
          Are you sure you want to edit the details of "<b>{{ details.symbol }}</b
          >"?
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="No" color="negative" v-close-popup />
          <q-btn flat label="Yes" color="primary" @click="goToEditPage" />
        </q-card-actions>
      </q-card>
    </q-dialog>
    <NewCharDialog v-model="showDialog" :symbol="pendingChar" @confirm="addSymbol" />
  </q-page>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCharDetails, getRadDetails, allCharacters, saveCharacters } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'
import { useCharacterStore } from 'src/stores/characterStore'
import { fetchCharacterInfoJson } from 'src/services/dictionary'

import { useQuasar } from 'quasar'
const $q = useQuasar()

const route = useRoute()
const router = useRouter()

// reactive state
const details = ref(null)
const showDialog = ref(false)
const pendingChar = ref('')
const confirmEdit = ref(false)
const store = useCharacterStore()
const allChars = allCharacters()

// load first character
loadCharacter(route.params.symbol)

// watch for route changes (like when user clicks another symbol)
watch(
  () => route.params.symbol,
  (newSymbol) => {
    loadCharacter(newSymbol)
  },
)

// function: open symbol from examples
function openChar(char) {
  console.log('char clicked:', char)

  const found = allChars.find((c) => c.symbol === char)

  if (found) {
    store.push(route.params.symbol)
    // ✅ character exists → replace current page (no new history)
    router.replace(`/char/${char}`)
    // refresh details
    loadCharacter(char)
  } else {
    // ❌ character not found → show dialog
    pendingChar.value = char
    showDialog.value = true
  }
}

function formatRadical(radical) {
  console.log('radical', radical)

  if (!radical) return ''

  // extract first Chinese character
  const match = radical.match(/^[\u4e00-\u9fff]/)
  if (!match) return radical

  const char = match[0]

  return radical.replace(
    char,
    `<span class="clickable-item text-primary" data-char="${char}">${char}</span>`,
  )
}

function onRadicalClick(event) {
  const target = event.target

  if (target.classList.contains('clickable-item')) {
    const char = target.dataset.char
    openChar(char)
  }
}

function toneLabel(pinyin) {
  const tone = getTone(pinyin)
  return (
    {
      1: 'High & Flat',
      2: 'Rising',
      3: 'Falling–Rising',
      4: 'Falling',
    }[tone] || ''
  )
}
function getTone(pinyin) {
  if (!pinyin) return null

  // 1st tone (flat)
  if (/[āēīōūǖ]/.test(pinyin)) return 1

  // 2nd tone (rising)
  if (/[áéíóúǘ]/.test(pinyin)) return 2

  // 3rd tone (falling–rising)
  if (/[ǎěǐǒǔǚ]/.test(pinyin)) return 3

  // 4th tone (falling)
  if (/[àèìòùǜ]/.test(pinyin)) return 4

  // neutral or unknown
  return null
}

// function: load character details
function loadCharacter(symbol) {
  const char = getCharDetails(symbol)
  if (!char) {
    details.value = getRadDetails(symbol)
  } else {
    details.value = char
  }
}

// function: add missing symbol
function addSymbol() {
  showDialog.value = false
  // router.push({
  //   path: '/newchardetails',
  //   query: { symbol: pendingChar.value },
  // })
  SaveDetails(pendingChar.value)
}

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
      router.push({
        path: '/add',
        query: { symbol: charDetails.symbol, editing: true },
      })
    })
  } catch (error) {
    console.log('Error saving character details:', error)
  }
}
function goToEditPage() {
  store.setEditCharacter(details.value)
  confirmEdit.value = false
  router.push({
    path: '/add',
    query: { symbol: details.value.symbol, editing: true },
  })
}

function speakText(symbol) {
  const match = symbol.match(/[\u4e00-\u9fff]/)
  const firstChinese = match.index === 0 ? symbol : match[0]
  const utterance = new SpeechSynthesisUtterance(firstChinese || symbol)
  utterance.lang = 'zh-CN' // Set the language
  // Optional: Set voice, pitch, rate
  // utterance.voice = ...
  utterance.pitch = 1
  utterance.rate = 0.5

  speechSynthesis.speak(utterance)
}

const goBack = () => {
  const prev = store.pop()
  console.log('prev', prev)

  if (prev) {
    router.push(`/char/${prev}`)
  } else {
    router.back()
  }
}

function deleteSymbol() {
  $q.dialog({
    title: 'Delete Symbol',
    message: `Are you sure you want to delete "${details.value.symbol}"?`,
    persistent: true,
    ok: {
      label: 'Yes',
      color: 'negative',
    },
    cancel: {
      label: 'No',
      color: 'primary',
    },
  })
    .onOk(() => {
      const index = allChars.findIndex((item) => item.symbol === details.value?.symbol)

      if (index !== -1) {
        allChars.splice(index, 1)
        saveCharacters(allChars)
        router.push('/home')
        $q.notify({ type: 'positive', message: 'Symbol deleted successfully' })
      }
    })
    .onCancel(() => {
      $q.notify({ type: 'info', message: 'Delete cancelled' })
    })
}
</script>

<style>
.text-h2 {
  font-size: 3rem;
}
.normal-header th {
  font-weight: bolder;
  font-style: normal;
}
.clickable-item {
  cursor: pointer;
  font-weight: 600;
}

.clickable-item:hover {
  background: #dbe8ff;
  color: #1976d2;
}
</style>

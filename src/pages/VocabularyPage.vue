<template>
  <q-page padding class="row justify-center">
    <div style="max-width: 900px; width: 100%">
      <div class="row items-center q-mb-md">
        <q-icon name="storage" color="primary" size="52px" class="q-mr-md" />
        <div class="text-h5">{{ t('Smart Vocabulary – LingoBaby') }}</div>
      </div>

      <q-input v-model="text" filled :label="t('Type a sentence')" @keyup.enter="onAdd" />

      <div class="row q-gutter-sm q-mt-md">
        <q-btn color="primary" :label="t('Add Sentence')" @click="onAdd" />
        <q-btn color="secondary" :label="t('Search Word')" @click="onSearch" />
        <q-btn color="orange-9" :label="t('Export JSON')" icon="download" @click="onExportJSON" />

        <q-btn color="blue-7" :label="t('Download Doc')" icon="article" @click="onDownloadDoc" />
        <q-btn color="green-7" :label="t('Download Excel')" icon="table_view" @click="onDownloadExcel" />
        <q-btn flat :label="t('Reset')" color="grey" @click="clearAll" />
      </div>

      <q-separator spaced />

      <q-table
        v-if="vocabulary.length > 0"
        :title="t('Vocabulary Data')"
        :rows="vocabulary"
        :columns="columns"
        row-key="word"
        class="q-mt-md"
      >
        <template #body-cell-actions="props">
          <q-td align="center">
            <div class="row no-wrap q-gutter-xs">
              <!-- ⬆ MOVE UP -->
              <q-btn
                flat
                round
                dense
                icon="keyboard_arrow_up"
                :disable="props.rowIndex === 0"
                @click="moveUp(props.rowIndex)"
              >
                <q-tooltip>{{ t('Move Up') }}</q-tooltip>
              </q-btn>

              <!-- ⬇ MOVE DOWN -->
              <q-btn
                flat
                round
                dense
                icon="keyboard_arrow_down"
                :disable="props.rowIndex === vocabulary.length - 1"
                @click="moveDown(props.rowIndex)"
              >
                <q-tooltip>{{ t('Move Down') }}</q-tooltip>
              </q-btn>

              <!-- 📋 COPY -->
              <q-btn
                flat
                round
                dense
                color="primary"
                icon="content_copy"
                @click="copyWord(props.row)"
              >
                <q-tooltip>{{ t('Copy') }}</q-tooltip>
              </q-btn>

              <!-- 🗑 DELETE -->
              <q-btn
                flat
                round
                dense
                color="negative"
                icon="delete"
                @click="deleteWord(props.row.word)"
              >
                <q-tooltip>{{ t('Delete') }}</q-tooltip>
              </q-btn>
            </div>
          </q-td>
        </template>
      </q-table>

      <q-card flat bordered class="q-pa-sm q-mt-md bg-blue-grey-1">
        <div class="row items-center q-px-md q-pt-sm">
          <div class="text-subtitle2 text-uppercase text-weight-bold text-blue-grey-7">
            {{ t('Practice sentences') }}
          </div>
          <q-space />
          <div class="row items-center no-wrap">
            <q-input
              v-model.number="sentenceJump"
              type="number"
              dense
              borderless
              input-class="text-right text-weight-bold transition-color"
              class="jump-input"
              style="width: 60px"
              @focus="$event.target.select()"
            />
            <div class="text-caption q-ml-xs text-blue-grey-7">{{ t('of') }} {{ savedSenetences.length }}</div>
          </div>
        </div>

        <q-card-section>
          <q-list bordered separator class="bg-white rounded-borders">
            <q-item v-for="(item, index) in paginatedSentences" :key="item.id">
              <q-item-section avatar>
                <q-avatar color="blue-grey-6" text-color="white" size="sm">
                  {{ sentencePage * 5 + index + 1 }}
                </q-avatar>
              </q-item-section>

              <q-item-section>
                <q-item-label>
                  <span>{{ item.text }}</span>
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                <div class="row no-wrap">
                  <q-btn
                    flat
                    round
                    dense
                    icon="content_copy"
                    size="sm"
                    class="q-mr-xs"
                    @click="copySentence(item.text)"
                  >
                    <q-tooltip>{{ t('Copy sentence') }}</q-tooltip>
                  </q-btn>

                  <q-btn
                    flat
                    round
                    dense
                    icon="volume_up"
                    size="sm"
                    @click="speakText(item.text, 'en')"
                  />
                </div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card-section>

        <q-card-actions align="center">
          <q-btn
            flat
            icon="chevron_left"
            :label="t('Prev')"
            :disable="sentencePage === 0"
            @click="sentencePage--"
          />
          <q-btn
            flat
            icon-right="chevron_right"
            :label="t('Next')"
            :disable="(sentencePage + 1) * 5 >= allSentences.length"
            @click="sentencePage++"
          />
        </q-card-actions>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, computed, onMounted } from 'vue'
import { exportFile, copyToClipboard, useQuasar } from 'quasar'
import sentence from 'src/data/sentence.json'

const $q = useQuasar()

/* ------------------ STATE ------------------ */
const text = ref('')
const sentencePage = ref(0)
const savedSenetences = ref([])
const vocabulary = ref(JSON.parse(localStorage.getItem('lingobaby_data') || '[]'))

// const columns = [
//   { name: 'word', label: t('Word'), field: 'word', align: 'left', sortable: true },
//   { name: 'sentence', label: t('Original Sentence'), field: 'sentence', align: 'left' },
//   { name: 'datetime', label: t('Date Added'), field: 'datetime', align: 'right' },
// ]
const columns = computed(() => [
  { name: 'word', label: t('Word'), field: 'word', align: 'left', sortable: true },
  { name: 'sentence', label: t('Original Sentence'), field: 'sentence', align: 'left' },
  { name: 'datetime', label: t('Date Added'), field: 'datetime', align: 'right' },

  // 🔴 Action column
  {
    name: 'actions',
    label: t('Actions'),
    field: 'actions',
    align: 'center',
  },
])

onMounted(async () => {
  try {
    // Fetches the JSON file provided in the context
    savedSenetences.value = sentence
    console.log('sentence', sentence)
  } catch (err) {
    console.error('Error loading sentences:', err)
  }
})
/* ------------------ COMPUTED ------------------ */
const allSentences = computed(() =>
  vocabulary.value.map((v, i) => ({
    id: i,
    text: v.sentence,
  })),
)

const paginatedSentences = computed(() => {
  const start = sentencePage.value * 5
  return savedSenetences.value.slice(start, start + 5)
})

const sentenceJump = computed({
  get() {
    return sentencePage.value * 5 + 1
  },
  set(val) {
    if (val > 0 && val <= savedSenetences.value.length) {
      sentencePage.value = Math.floor((val - 1) / 5)
    }
  },
})

/* ------------------ METHODS ------------------ */
function saveToLocal() {
  localStorage.setItem('lingobaby_data', JSON.stringify(vocabulary.value))
}

function onAdd() {
  if (!text.value.trim()) return

  const words = text.value
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)

  const existingWords = vocabulary.value.map((v) => v.word)

  words.forEach((word) => {
    if (word && !existingWords.includes(word)) {
      vocabulary.value.push({
        word,
        sentence: text.value,
        datetime: new Date().toLocaleString(),
      })
    }
  })

  saveToLocal()
  text.value = ''
}

function moveUp(index) {
  if (index === 0) return
  swap(index, index - 1)
}

function moveDown(index) {
  if (index === vocabulary.value.length - 1) return
  swap(index, index + 1)
}

function swap(i, j) {
  const temp = vocabulary.value[i]
  vocabulary.value[i] = vocabulary.value[j]
  vocabulary.value[j] = temp

  saveToLocal()
}

function copyWord(row) {
  const text = `${row.word} — ${row.sentence}`

  copyToClipboard(text)
    .then(() => {
      $q.notify({
        message: t('Copied to clipboard'),
        color: 'positive',
        icon: 'check',
        timeout: 1000,
      })
    })
    .catch(() => {
      $q.notify({
        message: t('Copy failed'),
        color: 'negative',
      })
    })
}

function deleteWord(word) {
  $q.dialog({
    title: t('Confirm Delete'),
    message: `Delete "${word}" from vocabulary?`,
    cancel: true,
    persistent: true,
  }).onOk(() => {
    vocabulary.value = vocabulary.value.filter((v) => v.word !== word)
    saveToLocal()

    $q.notify({
      color: 'negative',
      message: t('Word deleted'),
    })
  })
}

function onExportJSON() {
  const data = JSON.stringify(vocabulary.value, null, 2)
  const ok = exportFile('vocabulary.json', data, 'application/json')

  if (ok) {
    $q.notify({
      color: 'positive',
      message: 'JSON Exported Successfully',
    })
  }
}

function clearAll() {
  vocabulary.value = []
  localStorage.removeItem('lingobaby_data')
}

function copySentence(text) {
  const cleanText = text.replace(/\*\*/g, '')

  copyToClipboard(cleanText)
    .then(() => {
      $q.notify({
        message: t('Sentence copied!'),
        color: 'positive',
        icon: 'check',
        timeout: 1000,
      })
    })
    .catch(() => {
      $q.notify({ message: t('Copy failed'), color: 'negative' })
    })
}

function speakText(symbol, lang = 'en-US') {
  const match = symbol.match(/[\u4e00-\u9fff]/)
  const textToSpeak = match ? match[0] : symbol

  if (window.cordova && window.TTS) {
    window.TTS.speak(
      {
        text: textToSpeak,
        locale: 'zh-CN',
        rate: 0.5,
        pitch: 1.0,
      },
      () => console.log('Native TTS Success'),
      (err) => $q.notify({ type: 'negative', message: t('TTS Error: ') + err }),
    )
    $q.notify({ type: 'positive', message: t('Speaking ') + textToSpeak })
  }
  // 2. Electron / Web / Localhost Fallback
  else if (window.speechSynthesis) {
    // Stop any existing speech
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(textToSpeak)
    utterance.lang = lang
    utterance.pitch = 1
    utterance.rate = 0.5
    window.speechSynthesis.speak(utterance)
  } else {
    $q.notify({ type: 'warning', message: t('TTS not supported on this device') })
  }
}

function onSearch() {
  $q.notify({
    message: 'Search not implemented yet',
    color: 'info',
  })
}
/* Add this function inside your <script setup> methods area */

/* --- Helper for UI Highlighting --- */
// function highlightInSentence(sentence, word) {
//   if (!word) return sentence
//   const regex = new RegExp(`(${word})`, 'gi')
//   // Use Quasar's 'bg-yellow-6' or a standard hex code for the background
//   return sentence.replace(
//     regex,
//     '<span style="background-color: #ffeb3b; padding: 2px 4px; border-radius: 2px; font-weight: bold;">$1</span>',
//   )
// }

/* --- Updated Word Export --- */
function onDownloadDoc() {
  if (vocabulary.value.length === 0) return

  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head><meta charset='utf-8'><style>
      table { border-collapse: collapse; width: 100%; }
      th, td { border: 1px solid #ccc; padding: 8px; font-family: Arial; }
      .highlight { background-color: yellow; } /* Word compatible highlight */
    </style></head>
    <body>
      <h2>Vocabulary Report</h2>
      <table>
        <tr><th>Word</th><th>Original Sentence</th><th>Date</th></tr>`

  let rows = ''
  vocabulary.value.forEach((v) => {
    // Apply yellow highlight to the word within the sentence for the Doc
    const docHighlight = v.sentence.replace(
      new RegExp(`(${v.word})`, 'gi'),
      '<span class="highlight">$1</span>',
    )

    rows += `
      <tr>
        <td><b>${v.word}</b></td>
        <td>${docHighlight}</td>
        <td>${v.datetime}</td>
      </tr>`
  })

  const fullHtml = header + rows + '</table></body></html>'
  const blob = new Blob([fullHtml], { type: 'application/msword' })
  exportFile('LingoBaby_Vocabulary.doc', blob)
}

function onDownloadExcel() {
  if (vocabulary.value.length === 0) {
    $q.notify({ message: t('No data to export'), color: 'warning' })
    return
  }

  // 1. Define Column Headers
  const headers = ['#', 'Word', 'Original Sentence', 'Date Added']

  // 2. Map data to rows
  // We use map to ensure each field is a clean string without HTML
  const rows = vocabulary.value.map((v, index) => [
    index + 1,
    v.word,
    v.sentence, // Raw sentence without <mark> or <span> tags
    v.datetime,
  ])

  // 3. Construct CSV Content
  // We join headers and rows with commas, and handle potential commas in sentences by wrapping in quotes
  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(',')),
  ].join('\r\n')

  // 4. Export using Quasar utility
  // Using 'text/csv' with a Byte Order Mark (BOM) helps Excel recognize UTF-8 characters
  const status = exportFile('LingoBaby_Vocabulary.csv', '\ufeff' + csvContent, 'text/csv')

  if (status) {
    $q.notify({
      color: 'positive',
      message: 'Excel-compatible CSV downloaded',
      icon: 'grid_on',
    })
  }
}
</script>

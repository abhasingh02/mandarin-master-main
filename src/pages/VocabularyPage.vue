<template>
  <q-page padding class="row justify-center">
    <div style="max-width: 900px; width: 100%">
      <!-- APP HEADER WITH ICON -->
      <div class="row items-center q-mb-md">
        <img v-if="iconUrl" :src="iconUrl" alt="icon" style="height: 52px; margin-right: 12px" />
        <div class="text-h5">Smart Vocabulary – LingoBaby</div>
      </div>

      <!-- INPUT BOX -->
      <q-input v-model="text" filled label="Type a sentence or word" @keyup.enter="onAdd" />

      <!-- BUTTONS -->
      <div class="row q-gutter-sm q-mt-md">
        <q-btn color="primary" label="Add Sentence" @click="onAdd" />
        <q-btn color="secondary" label="Search Word" @click="onSearch" />
        <q-btn color="grey-7" label="Download Excel" @click="onDownloadExcel" />
        <q-btn color="grey-7" label="Download Doc" @click="onDownloadDoc" />
        <q-btn flat label="Reload Icon" @click="loadIcon" />
      </div>

      <q-separator spaced />

      <!-- RESULT CARD -->
      <q-card v-if="message" class="q-pa-md q-mt-md">
        <div v-html="message"></div>
      </q-card>

      <!-- FOUND WORD CARD -->
      <q-card v-if="found" class="q-pa-md q-mt-md">
        <div><strong>Word:</strong> {{ found.word }}</div>
        <div><strong>Sentence:</strong> {{ found.sentence }}</div>
        <div><strong>Explanation:</strong> {{ found.explanation }}</div>
        <div><strong>Added:</strong> {{ found.datetime }}</div>
      </q-card>
    </div>
  </q-page>
</template>

<script>
import API from 'src/services/api'
import { saveAs } from 'file-saver'

export default {
  name: 'VocabularyPage',

  data() {
    return {
      text: '',
      message: '',
      found: null,
      iconUrl: null,
    }
  },

  mounted() {
    this.loadIcon()
  },

  methods: {
    // ADD SENTENCE
    async onAdd() {
      if (!this.text.trim()) return

      try {
        const r = await API.addSentence(this.text.trim())

        if (r.data.status === 'ok') {
          this.message = `<b>Added Successfully!</b><br>New words: ${r.data.new_words.join(', ')}`
          this.found = null
          this.text = ''
        } else {
          this.message = `❌ Error: ${r.data.message}`
        }
      } catch (err) {
        this.message = `❌ Server Error: ${err.message}`
      }
    },

    // SEARCH WORD
    async onSearch() {
      if (!this.text.trim()) return

      try {
        const r = await API.searchWord(this.text.trim())

        if (r.data.status === 'found') {
          this.found = r.data
          this.message = ''
        } else {
          this.found = null
          this.message = `❌ Word '${r.data.word}' not found.`
        }
      } catch (err) {
        this.message = `❌ Error: ${err.message}`
      }
    },

    // DOWNLOAD EXCEL
    async onDownloadExcel() {
      try {
        const r = await API.downloadExcel()
        const blob = new Blob([r.data], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })
        saveAs(blob, 'SmartVocabularyNotes.xlsx')
      } catch (err) {
        this.message = '❌ Excel download failed: ' + err.message
      }
    },

    // DOWNLOAD WORD DOC
    async onDownloadDoc() {
      try {
        const r = await API.downloadDoc()
        const blob = new Blob([r.data], {
          type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        })
        saveAs(blob, 'HighlightedNotes.docx')
      } catch (err) {
        this.message = '❌ DOC download failed: ' + err.message
      }
    },

    // LOAD ICON FROM BACKEND
    async loadIcon() {
      try {
        const r = await API.downloadIcon()
        const url = URL.createObjectURL(new Blob([r.data], { type: r.headers['content-type'] }))
        this.iconUrl = url
      } catch (err) {
        console.warn('Icon not loaded:', err.message)
        this.iconUrl = null
      }
    },
  },
}
</script>

<style scoped></style>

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
        <q-btn color="primary" label="Add" @click="emitAdd" />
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
        <q-btn color="primary" label="Generate" @click="emitGenerate" />
        <q-btn color="primary" outline label="Append" @click="emitAppend" />
        <q-btn color="accent" label="Import JSON" @click="emitImport" />
        <q-btn color="accent" outline label="Export JSON" @click="emitExport" />
      </q-card-actions>
    </q-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const front = ref('')
const back = ref('')
const generateText = ref('')

// Emits
const emit = defineEmits(['add', 'clear', 'generate', 'append', 'import', 'export'])

// Handlers
const emitAdd = () => {
  emit('add', { front: front.value, back: back.value })
}

const clearInputs = () => {
  front.value = ''
  back.value = ''
  emit('clear')
}

const emitGenerate = () => emit('generate', generateText.value)
const emitAppend = () => emit('append', generateText.value)
const emitImport = () => emit('import')
const emitExport = () => emit('export')
</script>

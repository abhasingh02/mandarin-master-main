<template>
  <q-page class="q-pa-md text-center">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" class="q-mb-md" />

    <!-- No data yet -->
    <div v-if="!details" class="text-grey q-mt-xl">⚠️ Character not found.</div>

    <!-- Details shown -->
    <div v-else>
      <img v-if="details.image" :src="details.image" class="q-mb-md" style="max-height: 150px" />
      <div class="text-h2">{{ details.symbol }}</div>
      <div class="text-h5 text-primary">{{ details.pinyin }}</div>
      <div class="text-body1 q-mb-md" v-html="details.meaning"></div>

      <q-separator class="q-my-md" />
      <div>Radical: {{ details.radical }}</div>
      <div>Stroke Count: {{ details.strokes }}</div>

      <q-separator class="q-my-md" />
      <div class="text-subtitle2 q-mb-sm">Examples:</div>

      <div v-if="details.examples?.length">
        <div v-for="(ex, i) in details.examples" :key="i" class="q-my-xs">
          <!-- clickable only for individual symbols -->
          <span v-for="(char, j) in ex.word.split('')" :key="j">
            <q-btn flat dense color="primary" class="q-mx-xs" @click="openChar(char)">
              {{ char }}
            </q-btn>
          </span>
          <span class="q-ml-sm">({{ ex.pinyin }}) — {{ ex.meaning }}</span>
        </div>
      </div>
    </div>

    <!-- Dialog for missing symbol -->
    <!-- <q-dialog v-model="showDialog" persistent>
      <q-card>
        <q-card-section class="text-h6"> Symbol "{{ pendingChar }}" not found </q-card-section>
        <q-card-section> Do you want to add this new symbol to your dictionary? </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="No" color="negative" v-close-popup />
          <q-btn flat label="Yes" color="primary" @click="addSymbol" />
        </q-card-actions>
      </q-card>
    </q-dialog> -->
    <NewCharDialog v-model="showDialog" :symbol="pendingChar" @confirm="addSymbol" />
  </q-page>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCharDetails, loadCharacters } from 'src/api/character'
import NewCharDialog from 'src/components/NewCharDialog.vue'

const route = useRoute()
const router = useRouter()

// reactive state
const details = ref(null)
const showDialog = ref(false)
const pendingChar = ref('')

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

  const allChars = loadCharacters()
  const found = allChars.find((c) => c.symbol === char)

  if (found) {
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

// function: load character details
function loadCharacter(symbol) {
  const char = getCharDetails(symbol)
  details.value = char
}

// function: add missing symbol
function addSymbol() {
  showDialog.value = false
  router.push({ path: '/add', query: { symbol: pendingChar.value } })
}
</script>

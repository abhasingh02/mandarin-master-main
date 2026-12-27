<template>
  <q-page class="flex flex-center q-pa-md">
    <div style="max-width: 500px; width: 100%">
      <q-card flat bordered class="q-pa-lg">
        <q-spinner v-if="!result" size="50px" />
        <div v-if="result" class="markdown-content q-mt-xl" v-html="parsedResult"></div>
        <q-btn v-if="result" @click="SaveDetails">{{ t('Edit') }}</q-btn>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, computed, onMounted } from 'vue'
import { marked } from 'marked'
import { useRouter, useRoute } from 'vue-router'
import { useCharacterStore } from 'src/stores/characterStore'
import { fetchCharacterInfoJson } from 'src/services/dictionary'
const router = useRouter()
const route = useRoute()

const store = useCharacterStore()

const char = ref('')
const result = ref('')
const loading = ref(false)

onMounted(() => {
  if (route.query.symbol) {
    char.value = route.query.symbol
    search()
  }
  // Optionally, you can pre-fill the character input for testing
  // char.value = '男'
})

// This converts the raw Markdown text from Gemini into HTML
const parsedResult = computed(() => {
  return marked.parse(result.value)
})

async function search() {
  if (!char.value) return
  loading.value = true
  try {
    result.value = await fetchCharacterInfoJson(char.value)
  } catch (error) {
    console.error('API Error:', error)
    result.value = 'Error fetching data. Check your API key and connection.'
    if (route.query.symbol) {
      // If there was an error during initial load, clear the query param
      router.push({
        path: '/add',
        query: { symbol: char.value, editing: false },
      })
    }
  } finally {
    loading.value = false
  }
}

async function SaveDetails() {
  // Placeholder for save functionality
  try {
    await fetchCharacterInfoJson(char.value).then((data) => {
      const charDetails = JSON.parse(data)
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
</script>

<style scoped>
/* Styling to ensure the AI's table and lists look nice in Quasar */
.markdown-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 15px 0;
}

.markdown-content :deep(th),
.markdown-content :deep(td) {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}

.markdown-content :deep(th) {
  background-color: #f5f5f5;
}

.markdown-content :deep(h2) {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #1976d2; /* Quasar Primary Color */
}
</style>

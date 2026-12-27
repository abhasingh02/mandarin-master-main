<template>
  <q-page class="detail-page q-pa-md q-pa-lg-xl">
    <div class="detail-container">
      <div class="detail-toolbar">
        <q-btn flat no-caps icon="arrow_back" :label="t('Back')" class="back-button" @click="goBack" />
        <div v-if="details" class="detail-actions">
          <q-btn
            flat
            round
            icon="home"
            color="primary"
            :aria-label="t('Go to home')"
            @click="$router.push('/home')"
          />
          <q-btn
            flat
            round
            icon="edit"
            color="primary"
            :aria-label="t('Edit character')"
            @click="confirmEdit = true"
          />
          <q-btn
            flat
            round
            icon="delete"
            color="negative"
            :aria-label="t('Delete character')"
            @click="deleteSymbol"
          />
        </div>
      </div>

      <q-card v-if="!details" flat class="not-found-card">
        <q-avatar color="grey-2" text-color="grey-7" icon="search_off" size="64px" />
        <div class="text-h6 q-mt-md">{{ t('Character not found') }}</div>
        <div class="text-body2 text-grey-7 q-mt-xs">{{ t('It may have been removed from your library.') }}</div>
        <q-btn color="primary" unelevated no-caps icon="home" :label="t('Back to learning')" class="q-mt-lg" to="/home" />
      </q-card>

      <div v-else class="character-detail">
        <div class="row q-col-gutter-lg items-stretch">
          <div class="col-12 col-md-4">
            <q-card flat class="character-hero full-height">
              <div class="character-eyebrow">{{ t('CHARACTER STUDY') }}</div>
              <button
                type="button"
                class="character-glyph"
                :aria-label="`Practice writing ${details.symbol}`"
                @click="$router.push({ name: 'writing', params: { symbol: details.symbol } })"
              >
                {{ details.symbol }}
              </button>
              <div class="character-pronunciation">
                <span>{{ details.pinyin || t('Pinyin unavailable') }}</span>
                <q-btn
                  flat
                  round
                  dense
                  icon="volume_up"
                  color="primary"
                  :aria-label="t('Play pronunciation')"
                  @click="speakText(details.symbol)"
                />
              </div>
              <q-btn
                color="primary"
                unelevated
                no-caps
                icon="draw"
                :label="t('Practice writing')"
                class="writing-button"
                @click="$router.push({ name: 'writing', params: { symbol: details.symbol } })"
              />
              <div class="character-quick-stats">
                <div>
                  <strong>{{ details.tones?.length || 0 }}</strong>
                  <span>{{ t('tone variants') }}</span>
                </div>
                <div>
                  <strong>{{ details.examples?.length || 0 }}</strong>
                  <span>{{ t('examples') }}</span>
                </div>
              </div>
            </q-card>
          </div>

          <div class="col-12 col-md-8">
            <div class="detail-info-grid">
              <q-card flat class="detail-info-card meaning-card">
                <div class="info-label"><q-icon name="lightbulb" /> {{ t('Meaning') }}</div>
                <div class="info-content" v-html="details.meaning || 'No meaning has been added yet.'" />
              </q-card>

              <q-card flat class="detail-info-card">
                <div class="info-label"><q-icon name="account_tree" /> {{ t('RADICAL & STRUCTURE') }}</div>
                <div
                  class="info-content clickable-radical"
                  v-html="formatRadical(details.radical) || 'Not specified'"
                  @click="onRadicalClick"
                />
              </q-card>

              <q-card v-if="details.variant" flat class="detail-info-card">
                <div class="info-label"><q-icon name="swap_horiz" /> {{ t('VARIANT') }}</div>
                <div class="info-content" v-html="details.variant" />
              </q-card>

              <q-card v-if="details.notes" flat class="detail-info-card">
                <div class="info-label"><q-icon name="notes" /> {{ t('Notes') }}</div>
                <div class="info-content" v-html="details.notes" />
              </q-card>
            </div>
          </div>
        </div>

        <q-card flat class="explore-card q-mt-lg">
          <q-card-section class="explore-heading">
            <div>
              <div class="info-label">{{ t('GO A LITTLE FURTHER') }}</div>
              <div class="text-h6 text-weight-bold">{{ t('Explore this character') }}</div>
            </div>
            <q-btn-toggle
              v-model="slide"
              unelevated
              no-caps
              toggle-color="primary"
              toggle-text-color="white"
              class="explore-tabs"
              :options="[
                { label: t('examples'), value: 'examples' },
                { label: t('Pinyin'), value: 'tones' },
                { label: t('Lookalikes'), value: 'lookalikes' },
              ]"
            />
          </q-card-section>
          <q-separator />
          <q-carousel
            v-model="slide"
            animated
            transition-prev="slide-right"
            transition-next="slide-left"
            class="explore-carousel"
          >
            <q-carousel-slide name="examples" class="explore-slide">
              <template v-if="details.examples?.length">
                <div class="example-content">
                  <div class="example-word">
                    <q-btn
                      v-for="(char, index) in currentExample.word?.split('') || []"
                      :key="index"
                      flat
                      no-caps
                      class="example-character"
                      @click="openChar(char)"
                    >
                      {{ char }}
                    </q-btn>
                  </div>
                  <div class="example-pronunciation">
                    <span>{{ currentExample.pinyin }}</span>
                    <q-btn
                      flat
                      round
                      dense
                      icon="volume_up"
                      color="primary"
                      :aria-label="t('Play example pronunciation')"
                      @click="speakText(currentExample.word)"
                    />
                  </div>
                  <div class="example-meaning">{{ currentExample.meaning }}</div>
                  <q-btn
                    outline
                    no-caps
                    color="primary"
                    icon-right="arrow_forward"
                    :label="t('Find this word')"
                    class="q-mt-md"
                    @click="goToWord(currentExample.word)"
                  />
                </div>
                <div class="carousel-controls">
                  <span>{{ currentExampleIndex + 1 }} / {{ details.examples.length }}</span>
                  <div class="row q-gutter-sm">
                    <q-btn
                      flat
                      no-caps
                      icon="chevron_left"
                      :label="t('Previous')"
                      :disable="currentExampleIndex === 0"
                      @click="prevExample"
                    />
                    <q-btn
                      flat
                      no-caps
                      icon-right="chevron_right"
                      :label="t('Next')"
                      :disable="currentExampleIndex === details.examples.length - 1"
                      @click="nextExample"
                    />
                  </div>
                </div>
              </template>
              <div v-else class="empty-explore">
                <q-icon name="menu_book" size="36px" />
                <span>{{ t('No examples available yet.') }}</span>
              </div>
            </q-carousel-slide>

            <q-carousel-slide name="tones" class="explore-slide">
              <q-list v-if="details.tones?.length" separator class="related-list">
                <q-item v-for="(tone, index) in details.tones" :key="index" class="related-item">
                  <q-item-section avatar>
                    <div class="related-characters">
                      <q-btn
                        v-for="(char, charIndex) in tone.word?.split('') || []"
                        :key="charIndex"
                        flat
                        no-caps
                        class="related-character"
                        @click="openChar(char)"
                      >
                        {{ char }}
                      </q-btn>
                    </div>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ tone.toneType || t('Tone variant') }}</q-item-label>
                    <q-item-label caption>{{ tone.meaning || t('Meaning not available') }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      flat
                      no-caps
                      icon="volume_up"
                      :label="tone.pinyin || t('Listen')"
                      color="primary"
                      @click="speakText(tone.word)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              <div v-else class="empty-explore">
                <q-icon name="graphic_eq" size="36px" />
                <span>{{ t('No tone variations available.') }}</span>
              </div>
            </q-carousel-slide>

            <q-carousel-slide name="lookalikes" class="explore-slide">
              <q-list v-if="details.similars?.length" separator class="related-list">
                <q-item v-for="(similar, index) in details.similars" :key="index" class="related-item">
                  <q-item-section avatar>
                    <div class="related-characters">
                      <q-btn
                        v-for="(char, charIndex) in (typeof similar === 'string' ? similar : similar.word).split('')"
                        :key="charIndex"
                        flat
                        no-caps
                        class="related-character"
                        @click="openChar(char)"
                      >
                        {{ char }}
                      </q-btn>
                    </div>
                  </q-item-section>
                  <q-item-section v-if="typeof similar !== 'string'">
                    <q-item-label class="text-weight-bold">{{ similar.pinyin || t('Pinyin unavailable') }}</q-item-label>
                    <q-item-label caption>{{ similar.meaning || t('Meaning not available') }}</q-item-label>
                  </q-item-section>
                  <q-item-section side v-if="typeof similar !== 'string'">
                    <q-btn
                      flat
                      round
                      dense
                      icon="volume_up"
                      color="primary"
                      :aria-label="t('Play similar character pronunciation')"
                      @click="speakText(similar.word)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              <div v-else class="empty-explore">
                <q-icon name="auto_awesome" size="36px" />
                <span>{{ t('No similar characters found.') }}</span>
              </div>
            </q-carousel-slide>
          </q-carousel>
        </q-card>
      </div>
    </div>

    <q-dialog v-model="confirmEdit" persistent>
      <q-card>
        <q-card-section class="text-h6"> {{ t('Confirm Edit') }} </q-card-section>

        <q-card-section>
          {{ t('Are you sure you want to edit the details of \x22') }}<b>{{ details.symbol }}</b
          >"?
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat :label="t('No')" color="negative" v-close-popup />
          <q-btn flat :label="t('Yes')" color="primary" @click="goToEditPage" />
        </q-card-actions>
      </q-card>
    </q-dialog>
    <NewCharDialog v-model="showDialog" :symbol="pendingChar" @confirm="addSymbol" />
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, watch, onMounted, computed } from 'vue' // Added onMounted and computed
import { useRoute, useRouter } from 'vue-router'
import {
  getCharDetails,
  getRadDetails,
  loadCharacters,
  saveCharacters,
  loadWordsCollection,
  loadSymbolsIndex,
} from 'src/api/character'

import NewCharDialog from 'src/components/NewCharDialog.vue'
import { useCharacterStore } from 'src/stores/characterStore'
import { fetchCharacterInfoJson } from 'src/services/dictionary'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const route = useRoute()
const router = useRouter()

const details = ref(null)
const showDialog = ref(false)
const pendingChar = ref('')
const confirmEdit = ref(false)
const isCordovaReady = ref(false) // Track Cordova state

const store = useCharacterStore()
const allChars = loadCharacters()
const slide = ref('examples')
loadCharacter(route.params.symbol)
const currentExampleIndex = ref(0)

// Computed property to grab the currently active example object safely
const currentExample = computed(() => {
  return details.value?.examples?.[currentExampleIndex.value] || {}
})

// Navigation logic routines
const nextExample = () => {
  if (currentExampleIndex.value < details.value.examples.length - 1) {
    currentExampleIndex.value++
  }
}

const prevExample = () => {
  if (currentExampleIndex.value > 0) {
    currentExampleIndex.value--
  }
}
onMounted(() => {
  // Listen for the Cordova "Ready" event
  document.addEventListener(
    'deviceready',
    () => {
      isCordovaReady.value = true
      console.log('Cordova Native Bridge Ready')
    },
    false,
  )
})

/* --------------------------------
  WATCH ROUTE CHANGE
--------------------------------- */
watch(
  () => route.params.symbol,
  (newSymbol) => {
    loadCharacter(newSymbol)
  },
)

function getToneType(pinyin) {
  if (!pinyin) return ''

  if (/[āēīōūǖ]/.test(pinyin)) return 'High & Flat'
  if (/[áéíóúǘ]/.test(pinyin)) return 'Rising'
  if (/[ǎěǐǒǔǚ]/.test(pinyin)) return 'Falling–Rising'
  if (/[àèìòùǜ]/.test(pinyin)) return 'Falling'
  return ''
}

function lookupSymbol(symbol) {
  return loadSymbolsIndex().find((s) => s.symbol === symbol) || null
}

/* --------------------------------
  LOAD CHARACTER (UPDATED CORE)
--------------------------------- */
function loadCharacter(symbol) {
  const char = getCharDetails(symbol)

  if (!char) {
    details.value = getRadDetails(symbol)
    return
  }

  const examples = loadWordsCollection()
    .filter((word) => word.symbols?.some((s) => s.char === symbol))
    .map((word) => ({
      word: word.word,
      pinyin: word.pinyin,
      meaning: word.meaning,
    }))

  details.value = {
    ...char,
    tones: (char.tones || []).map((tn) => {
      if (typeof tn === 'object') {
        return {
          ...tn,
          toneType: getToneType(tn.pinyin),
        }
      }
      const meta = lookupSymbol(tn)
      return {
        word: tn,
        pinyin: meta?.pinyin || '',
        meaning: meta?.meaning || '',
        toneType: getToneType(meta?.pinyin),
      }
    }),
    similars: (char.similars || []).map((sm) => {
      if (typeof sm === 'object') return sm

      const meta = lookupSymbol(sm)
      return {
        word: sm,
        pinyin: meta?.pinyin || '',
        meaning: meta?.meaning || '',
      }
    }),
    examples,
  }
}

function openChar(char) {
  const found = allChars.find((c) => {
    if (c.variant && c.variant === char) {
      char = c.symbol
      return c
    }
    return c.traditionalForm === char || c.symbol === char
  })

  if (found) {
    store.push(route.params.symbol)
    router.replace(`/char/${char}`)
    loadCharacter(char)
  } else {
    pendingChar.value = char
    showDialog.value = true
  }
}

function formatRadical(radical) {
  if (!radical) return ''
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
    openChar(target.dataset.char)
  }
}

function addSymbol() {
  showDialog.value = false
  SaveDetails(pendingChar.value)
}

async function SaveDetails(char) {
  try {
    const response = await fetchCharacterInfoJson(char)
    const charDetails = JSON.parse(response)

    charDetails.id = store.uniqueId()
    charDetails.created = new Date().toISOString()
    charDetails.edited = true

    store.setEditCharacter(charDetails)
    router.push({
      path: '/add',
      query: { symbol: charDetails.symbol, editing: true },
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
  if (!symbol) return
  // const match = symbol.match(/[\u4e00-\u9fff]/)
  // const textToSpeak = match ? match[0] : symbol

  if (window.cordova && window.TTS) {
    window.TTS.speak(
      {
        text: symbol,
        locale: 'zh-CN',
        rate: 0.5,
        pitch: 1.0,
      },
      () => console.log('Native TTS Success'),
      (err) => $q.notify({ type: 'negative', message: t('TTS Error: ') + err }),
    )
    $q.notify({ type: 'positive', message: t('Speaking ') + symbol })
  }
  // 2. Electron / Web / Localhost Fallback
  else if (window.speechSynthesis) {
    // Stop any existing speech
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(symbol)
    utterance.lang = 'zh-CN'
    utterance.pitch = 1
    utterance.rate = 0.5
    window.speechSynthesis.speak(utterance)
  } else {
    $q.notify({ type: 'warning', message: t('TTS not supported on this device') })
  }
}

const goBack = () => {
  const prev = store.pop()
  prev ? router.push(`/char/${prev}`) : router.back()
}

function deleteSymbol() {
  $q.dialog({
    title: t('Delete Symbol'),
    message: `Are you sure you want to delete "${details.value.symbol}"?`,
    persistent: true,
    ok: { label: t('Yes'), color: 'negative' },
    cancel: { label: t('No'), color: 'primary' },
  }).onOk(() => {
    const index = allChars.findIndex((item) => item.symbol === details.value?.symbol)

    if (index !== -1) {
      allChars.splice(index, 1)
      saveCharacters(allChars)
      router.push('/home')
      $q.notify({ type: 'positive', message: t('Symbol deleted successfully') })
    }
  })
}

function goToWord(word) {
  if (!word) return
  router.push({
    path: '/words',
    query: { q: word, symbol: details.value.symbol, from: 'char' },
  })
}
</script>

<style scoped>
.detail-page {
  min-height: calc(100vh - 68px);
  background: var(--page-background, #f7f8fa);
}

.detail-container {
  width: min(100%, 1120px);
  margin: 0 auto;
}

.detail-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.back-button {
  color: #68727a;
}

.detail-actions {
  display: flex;
  align-items: center;
  gap: 5px;
}

.detail-actions .q-btn {
  width: 42px;
  height: 42px;
  border: 1px solid #e6e9ec;
  border-radius: 13px !important;
  background: #fff;
}

.character-hero {
  display: flex;
  min-height: 420px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 28px;
  border: 1px solid #e5e9e3 !important;
  border-radius: 22px !important;
  background:
    radial-gradient(circle at 85% 12%, rgba(255, 255, 255, 0.9) 0 7px, transparent 8px),
    linear-gradient(155deg, #f1fbe9, #ffffff 78%);
  box-shadow: 0 4px 14px rgba(45, 70, 37, 0.045) !important;
  text-align: center;
}

.character-hero:hover,
.detail-page :deep(.q-card:hover) {
  transform: none !important;
  box-shadow: 0 4px 14px rgba(45, 70, 37, 0.045) !important;
}

.character-eyebrow,
.info-label {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #859087;
  font-size: 0.68rem;
  font-weight: 900;
  letter-spacing: 1px;
}

.character-glyph {
  display: grid;
  width: 190px;
  height: 190px;
  place-items: center;
  margin: 20px 0 12px;
  border: 1px solid #e6efdf;
  border-radius: 35px;
  background: #fff;
  color: #399500;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 7.5rem;
  font-weight: 500;
  line-height: 1;
  box-shadow: 0 6px 0 #e3f0d8;
  cursor: pointer;
  transition:
    transform 160ms ease,
    box-shadow 160ms ease;
}

.character-glyph:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 0 #e3f0d8;
}

.character-pronunciation {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #445047;
  font-size: 1.15rem;
  font-weight: 800;
}

.writing-button {
  width: 100%;
  max-width: 230px;
  min-height: 46px;
  margin-top: 14px;
  border-radius: 13px !important;
  box-shadow: 0 3px 0 #46a302;
}

.character-quick-stats {
  display: flex;
  width: 100%;
  justify-content: center;
  gap: 30px;
  margin-top: 23px;
  padding-top: 18px;
  border-top: 1px solid #e7eee2;
}

.character-quick-stats > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.character-quick-stats strong {
  color: #465146;
  font-size: 1rem;
}

.character-quick-stats span {
  color: #7f8980;
  font-size: 0.73rem;
}

.detail-info-grid {
  display: grid;
  height: 100%;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: stretch;
  gap: 14px;
}

.detail-info-card {
  min-height: 150px;
  padding: 20px;
  border: 1px solid #e6e9ec !important;
  border-radius: 18px !important;
  background: #fff;
  box-shadow: 0 3px 12px rgba(39, 50, 59, 0.035) !important;
}

.meaning-card {
  grid-column: 1 / -1;
  min-height: 190px;
  background: linear-gradient(140deg, #fff, #fafff6);
}

.info-label {
  margin-bottom: 12px;
}

.info-label .q-icon {
  color: #58a91a;
  font-size: 17px;
}

.info-content {
  color: #4b5359;
  font-size: 0.97rem;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.detail-page :deep(.clickable-item) {
  border-radius: 6px;
  color: #399500;
  cursor: pointer;
  font-weight: 800;
}

.detail-page :deep(.clickable-item:hover) {
  background: #effbe8;
}

.explore-card {
  overflow: hidden;
  border: 1px solid #e5e8eb !important;
  border-radius: 20px !important;
  background: #fff;
  box-shadow: 0 3px 12px rgba(39, 50, 59, 0.035) !important;
}

.explore-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 24px;
}

.explore-heading .info-label {
  margin-bottom: 5px;
}

.explore-heading .text-h6 {
  color: #3c3c3c;
}

.explore-tabs {
  padding: 4px;
  border-radius: 13px;
  background: #f2f4f5;
}

.explore-tabs .q-btn {
  min-height: 36px;
  border-radius: 10px !important;
  color: #707980;
  font-size: 0.8rem;
  font-weight: 800;
}

.explore-tabs .q-btn--active {
  box-shadow: 0 2px 6px rgba(35, 45, 52, 0.12);
}

.explore-carousel {
  min-height: 330px;
  background: #fff;
}

.explore-slide {
  min-height: 330px;
  padding: 18px 24px 24px;
}

.example-content {
  display: flex;
  min-height: 225px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.example-word,
.related-characters {
  display: flex;
  align-items: center;
  gap: 5px;
}

.example-character {
  min-width: 54px;
  height: 60px;
  border-radius: 13px !important;
  background: #f1fbe9;
  color: #399500 !important;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 2rem;
  font-weight: 800;
}

.example-pronunciation {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 14px;
  color: #414c43;
  font-size: 1rem;
  font-weight: 800;
}

.example-meaning {
  max-width: 560px;
  color: #727a80;
  line-height: 1.55;
}

.carousel-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid #eff0f2;
  color: #818990;
  font-size: 0.8rem;
  font-weight: 700;
}

.related-list .related-item {
  min-height: 72px;
  padding: 10px 12px;
  border-radius: 12px !important;
}

.related-list .related-item:hover {
  background: #f8faf7;
  transform: none;
}

.related-character {
  min-width: 42px;
  height: 42px;
  border-radius: 12px !important;
  background: #f1fbe9;
  color: #399500 !important;
  font-family: 'Noto Sans SC', sans-serif;
  font-size: 1.4rem;
  font-weight: 800;
}

.empty-explore,
.not-found-card {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: #818990;
  text-align: center;
}

.empty-explore {
  min-height: 260px;
  gap: 12px;
}

.empty-explore .q-icon {
  color: #9dcf7a;
}

.not-found-card {
  min-height: 350px;
  padding: 32px;
  border: 1px solid #e5e8eb !important;
  border-radius: 20px !important;
  background: #fff;
  box-shadow: none !important;
}

@media (max-width: 699px) {
  .detail-page {
    padding: 14px !important;
  }

  .detail-toolbar {
    margin-bottom: 14px;
  }

  .character-hero {
    min-height: 0;
    padding: 24px 18px;
  }

  .character-glyph {
    width: 150px;
    height: 150px;
    border-radius: 29px;
    font-size: 6rem;
  }

  .detail-info-grid {
    grid-template-columns: 1fr;
  }

  .meaning-card {
    grid-column: auto;
  }

  .detail-info-card {
    min-height: 0;
  }

  .explore-heading {
    align-items: flex-start;
    flex-direction: column;
    padding: 18px;
  }

  .explore-tabs {
    width: 100%;
  }

  .explore-tabs .q-btn {
    flex: 1;
    padding: 0 8px;
  }

  .explore-slide {
    padding: 12px 14px 18px;
  }

  .related-item {
    gap: 8px;
  }

  .related-item :deep(.q-item__section--side) .q-btn {
    max-width: 116px;
    font-size: 0.75rem;
  }
}

@media (max-width: 420px) {
  .back-button {
    padding: 0 8px;
  }

  .detail-actions {
    gap: 1px;
  }

  .detail-actions .q-btn {
    width: 38px;
    height: 38px;
  }

  .carousel-controls {
    align-items: flex-start;
    flex-direction: column;
    gap: 8px;
  }

  .carousel-controls .row {
    width: 100%;
    justify-content: space-between;
  }
}
</style>

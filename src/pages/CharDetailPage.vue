<template>
  <q-page class="q-pa-md text-center">
    <q-btn flat icon="arrow_back" label="Back" @click="$router.back()" class="q-mb-md" />

    <div v-if="!details" class="text-grey q-mt-xl">⚠️ Character not found.</div>

    <div v-else>
      <img v-if="details.image" :src="details.image" class="q-mb-md" style="max-height: 150px" />
      <div class="text-h2">{{ details.symbol }}</div>
      <div class="text-h5 text-primary">{{ details.pinyin }}</div>
      <div class="text-body1 q-mb-md">{{ details.meaning }}</div>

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
  </q-page>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { getCharDetails } from 'src/api/character'

const route = useRoute()
const router = useRouter()
const symbol = route.params.symbol
const details = getCharDetails(symbol)

function openChar(char) {
  router.push(`/char/${char}`)
}
</script>

<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md text-center">📘 Mandarin Dictionary Builder</div>

    <q-input v-model="search" label="Search by symbol or meaning" outlined dense class="q-mb-md">
      <template v-slot:append>
        <q-icon name="search" />
      </template>
    </q-input>

    <q-btn color="primary" icon="add" label="Add New Symbol" class="q-mb-md" @click="addNew" />

    <div v-if="filtered.length === 0" class="text-grey text-center q-mt-lg">
      No matching symbols found.
    </div>

    <div class="row q-col-gutter-md justify-center">
      <q-card
        v-for="char in filtered"
        :key="char.symbol"
        class="col-3 col-sm-2 text-center cursor-pointer hover-shadow"
        @click="goToDetail(char.symbol)"
      >
        <q-card-section>
          <q-img v-if="char.image" :src="char.image" style="height: 80px; width: auto" />
          <div class="text-h4">{{ char.symbol }}</div>
          <div class="text-caption text-grey">{{ char.meaning }}</div>
        </q-card-section>
      </q-card>
    </div>
  </q-page>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { loadCharacters } from 'src/api/character'

const router = useRouter()
const search = ref('')
const characters = ref(loadCharacters())

const filtered = computed(() => {
  if (!search.value) return characters.value
  return characters.value.filter(
    (c) =>
      c.symbol.includes(search.value) ||
      c.meaning.toLowerCase().includes(search.value.toLowerCase()),
  )
})

function addNew() {
  router.push('/add')
}

function goToDetail(symbol) {
  router.push(`/char/${symbol}`)
}
</script>

<style>
.hover-shadow:hover {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}
</style>

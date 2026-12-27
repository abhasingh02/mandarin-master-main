<template>
  <q-page class="q-pa-md text-center">
    <div class="row items-center justify-between q-mb-md">
      <q-btn flat icon="arrow_back" :label="t('Back')" @click="$router.back()" class="q-mb-md" />
    </div>
    <h6 class="text-purple">{{ t('Writing Symbol') }}</h6>

    <q-btn color="primary" class="q-ma-sm" @click="renderCharacter">{{ t('Show') }} </q-btn>
    <q-btn color="primary" class="q-ma-sm" @click="animateStroke">{{ t('Animate') }} </q-btn>
    <q-btn color="primary" class="q-ma-sm" @click="quizUser">{{ t('Practice') }}</q-btn>
    <div id="character-target" class="drawing-board"></div>

    <p v-if="message">{{ message }}</p>
  </q-page>
</template>

<script setup>
import { t } from 'src/i18n'
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import HanziWriter from 'hanzi-writer'

const route = useRoute()

const message = ref('')
let writer = null

const symbol = ref(route.params.symbol || '')

onMounted(() => {
  renderCharacter()
})

const renderCharacter = () => {
  // Clear previous instance
  document.getElementById('character-target').innerHTML = ''

  writer = HanziWriter.create('character-target', symbol.value, {
    width: 300,
    height: 300,
    padding: 5,
    showOutline: true,
    strokeAnimationSpeed: 1,
    delayBetweenStrokes: 200,
  })
}

const animateStroke = () => {
  if (writer) writer.animateCharacter()
}

const quizUser = () => {
  if (writer) {
    writer.quiz({
      onMistake: (strokeData) => {
        message.value = `Try again! Mistake on stroke ${strokeData.strokeNum}`
      },
      onComplete: (summaryData) => {
        if (summaryData.totalMistakes > 0)
          message.value =
            'Good effort! You made ' +
            summaryData.totalMistakes +
            ' mistakes while writing the character.'
        else message.value = 'Perfect! You wrote it correctly with no mistakes.'
      },
    })
  }
}
</script>

<style scoped>
.drawing-board {
  border: 2px solid #333;
  width: 310px;
  margin: 20px auto;
  background-color: #fff;
  /* Red grid lines common in calligraphy practice */
  background-image:
    linear-gradient(to right, #ffcccc 1px, transparent 1px),
    linear-gradient(to bottom, #ffcccc 1px, transparent 1px);
  background-size: 50% 50%;
}

.controls {
  margin-bottom: 20px;
}

input {
  padding: 8px;
  font-size: 1.2rem;
  width: 150px;
}

button {
  margin-left: 10px;
  padding: 8px 15px;
  cursor: pointer;
}
</style>

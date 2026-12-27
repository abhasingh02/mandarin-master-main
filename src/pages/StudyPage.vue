<template>
  <q-page class="study">
    <section class="course">
      <div class="row items-center justify-between q-gutter-sm">
        <div>
          <div class="text-overline">{{ t('Study language') }}</div>
          <h1>{{ courses[target].name }}</h1>
        </div>
        <q-select
          outlined
          bg-color="white"
          dense
          emit-value
          map-options
          option-value="code"
          option-label="name"
          :options="options"
          :model-value="target"
          @update:model-value="selectCourse"
          :aria-label="t('Study language')"
        />
      </div>
      <div class="row justify-between q-my-sm">
        <span>{{ t('Learned') }}</span
        ><strong>{{ known.length }} / {{ total }}</strong>
      </div>
      <q-linear-progress
        rounded
        size="8px"
        color="teal"
        track-color="white"
        :value="known.length / total"
      />
    </section>
    <q-tabs class="gt-sm q-my-md" no-caps active-color="teal" align="justify">
      <q-route-tab
        v-for="link in studyLinks"
        :key="link.to"
        :to="link.to"
        :label="t(link.label)"
        exact
      />
    </q-tabs>
    <div class="row items-center q-my-md q-col-gutter-sm">
      <div class="col">
        <q-select
          outlined
          dense
          bg-color="white"
          :label="t('Lesson')"
          emit-value
          map-options
          :options="topics.map((topic, i) => ({ label: t(topic), value: i }))"
          :model-value="unit"
          @update:model-value="selectUnit"
        />
      </div>
      <q-btn
        flat
        round
        icon="shuffle"
        :aria-label="t('Shuffle')"
        @click="restart(true)"
        v-if="mode !== 'words'"
      />
    </div>
    <template v-if="mode === 'words'">
      <q-input
        outlined
        dense
        clearable
        bg-color="white"
        :label="t('Search')"
        v-model="query"
        class="q-mb-md"
      />
      <q-list bordered separator class="panel">
        <q-item v-for="item in results" :key="item.en" clickable @click="openWord(item)">
          <q-item-section
            ><q-item-label class="text-h6" :lang="target">{{ item[target].term }}</q-item-label>
            <q-item-label caption>{{ item[target].reading }}</q-item-label>
            <q-item-label>{{ meaning(item) }}</q-item-label></q-item-section
          >
          <q-item-section side
            ><q-icon v-if="known.includes(item.en)" name="check_circle" color="teal"
          /></q-item-section>
          <q-item-section side
            ><q-btn
              round
              flat
              icon="volume_up"
              :aria-label="t('Play pronunciation')"
              @click.stop="speak(item)"
          /></q-item-section>
        </q-item>
        <q-item v-if="!results.length">{{ t('No results') }}</q-item>
      </q-list>
    </template>
    <section v-else-if="done" class="panel text-center q-pa-xl">
      <q-icon name="emoji_events" size="52px" color="amber-8" />
      <h2>{{ t('Lesson complete') }}</h2>
      <p v-if="quiz">{{ t('Score') }} · {{ score }} / {{ deck.length }}</p>
      <q-btn unelevated no-caps color="teal" :label="t('Try again')" @click="restart(true)" />
      <q-btn
        flat
        no-caps
        :label="t('Next lesson')"
        @click="selectUnit((unit + 1) % topics.length)"
      />
    </section>
    <section v-else class="panel q-pa-lg text-center">
      <div class="row items-center justify-between text-grey-8">
        <span>{{ t(topics[unit]) }} · {{ index + 1 }} / {{ deck.length }}</span>
        <q-btn
          round
          flat
          color="teal"
          icon="volume_up"
          :aria-label="t('Play pronunciation')"
          @click="speak(current)"
        />
      </div>
      <div class="term" :lang="target">{{ current[target].term }}</div>
      <div v-if="current[target].reading" class="reading">
        {{ courses[target].reading }} · {{ current[target].reading }}
      </div>
      <template v-if="quiz">
        <div class="q-gutter-y-sm q-mt-md">
          <q-btn
            v-for="choice in choices"
            :key="choice.en"
            class="full-width"
            no-caps
            :outline="!answer || (choice !== current && choice !== answer)"
            unelevated
            :color="
              answer && choice === current
                ? 'teal'
                : answer && choice === answer
                  ? 'negative'
                  : 'blue-grey-8'
            "
            :label="meaning(choice)"
            @click="guess(choice)"
          />
        </div>
        <div v-if="answer" aria-live="polite" class="q-mt-md">
          {{ answer === current ? t('Correct!') : t('Answer') + ' · ' + meaning(current) }}
        </div>
      </template>
      <div v-else class="q-my-lg">
        <q-btn
          v-if="mode === 'cards' && !revealed"
          outline
          no-caps
          color="teal"
          :label="t('Show meaning')"
          @click="revealed = true"
        />
        <template v-else
          ><h2>{{ meaning(current) }}</h2>
          <q-btn
            flat
            no-caps
            color="teal"
            :icon="known.includes(current.en) ? 'check_circle' : 'radio_button_unchecked'"
            :label="known.includes(current.en) ? t('Learned') : t('Mark as learned')"
            @click="toggleKnown"
          />
        </template>
      </div>
      <div class="row items-center justify-between q-mt-lg">
        <q-btn
          v-if="!quiz"
          flat
          no-caps
          :disable="index === 0"
          icon="chevron_left"
          :label="t('Previous')"
          @click="step(-1)"
        />
        <span v-else>{{ t('Score') }} · {{ score }}</span>
        <q-btn
          unelevated
          color="teal"
          no-caps
          :disable="quiz && !answer"
          icon-right="chevron_right"
          :label="index === deck.length - 1 ? t('Finish') : t('Next')"
          @click="step(1)"
        />
      </div>
    </section>
    <q-banner v-if="voiceError" rounded class="bg-orange-1 q-mt-md">{{
      t('Voice unavailable')
    }}</q-banner>
    <q-btn
      v-if="target === 'zh'"
      class="q-mt-md full-width"
      flat
      no-caps
      icon="translate"
      to="/mandarin"
      :label="t('Mandarin library')"
    />
  </q-page>
</template>
<script setup>
import { computed, ref, watch, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t, locale, sinoLanguages } from 'src/i18n'
import { courses, topics, lessons, studyLinks } from 'src/data/courses'
const route = useRoute(),
  router = useRouter()
const options = computed(() =>
  sinoLanguages.map((l) => ({
    ...l,
    name: locale.value === 'en' ? (l.code === 'zh' ? 'Mandarin' : l.name) : courses[l.code].name,
  })),
)
const mode = computed(() => route.meta.study)
const quiz = computed(() => mode.value === 'practice')
const saved = localStorage.getItem('sino.target')
const target = ref(Object.hasOwn(courses, saved) ? saved : 'zh')
const unit = ref(0),
  index = ref(0),
  revealed = ref(false),
  answer = ref(null),
  score = ref(0),
  query = ref(''),
  voiceError = ref(false)
const deck = ref([]),
  known = ref([])
const total = lessons.flat().length
const key = computed(() => 'sino.course.' + target.value)
function save() {
  localStorage.setItem(key.value, JSON.stringify({ unit: unit.value, known: known.value }))
}
function selectCourse(code) {
  target.value = code
  localStorage.setItem('sino.target', code)
  const state = JSON.parse(localStorage.getItem(key.value) || '{}')
  known.value = state.known || []
  selectUnit(state.unit || 0)
}
function selectUnit(value) {
  unit.value = value
  save()
  restart(quiz.value)
}
function shuffled(items) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
function restart(random = false) {
  stopVoice()
  deck.value = random ? shuffled(lessons[unit.value]) : lessons[unit.value]
  index.value = 0
  score.value = 0
  answer.value = null
  revealed.value = false
  query.value = ''
}
const current = computed(() => deck.value[index.value])
const done = computed(() => index.value >= deck.value.length)
const choices = computed(() =>
  shuffled([current.value, ...shuffled(deck.value.filter((x) => x !== current.value)).slice(0, 3)]),
)
function meaning(item) {
  return locale.value === 'en' || locale.value === target.value ? item.en : item[locale.value].term
}
function step(n) {
  index.value += n
  answer.value = null
  revealed.value = false
  stopVoice()
}
function toggleKnown() {
  const id = current.value.en
  known.value = known.value.includes(id)
    ? known.value.filter((x) => x !== id)
    : [...known.value, id]
  save()
}
function guess(choice) {
  if (answer.value) return
  answer.value = choice
  if (choice === current.value) {
    score.value++
    if (!known.value.includes(choice.en)) toggleKnown()
  }
}
const results = computed(() =>
  lessons.flat().filter((item) => {
    const { term, reading } = item[target.value]
    return [term, reading, meaning(item), item.en].some((x) =>
      x?.toLowerCase().includes(query.value?.trim().toLowerCase() || ''),
    )
  }),
)
async function openWord(item) {
  const lesson = lessons.findIndex((list) => list.some((x) => x.en === item.en))
  await router.push('/home')
  selectUnit(lesson)
  index.value = deck.value.findIndex((x) => x.en === item.en)
}
let utterance
function stopVoice() {
  if (utterance) {
    utterance.onerror = null
    window.speechSynthesis.cancel()
    utterance = null
  }
  voiceError.value = false
}
function speak(item) {
  stopVoice()
  const synth = window.speechSynthesis
  if (!synth || !window.SpeechSynthesisUtterance) {
    voiceError.value = true
    return
  }
  utterance = new SpeechSynthesisUtterance(item[target.value].term)
  utterance.lang = courses[target.value].voice
  const voice = synth
    .getVoices()
    .find((v) => v.lang === utterance.lang || (target.value === 'yue' && v.lang === 'zh-HK'))
  if (voice) {
    utterance.voice = voice
    utterance.lang = voice.lang
  }
  utterance.rate = 0.85
  utterance.onerror = () => {
    voiceError.value = true
  }
  synth.speak(utterance)
}
selectCourse(target.value)
watch(mode, () => restart(quiz.value))
onUnmounted(stopVoice)
</script>
<style scoped>
.study {
  max-width: 790px;
  margin: auto;
  padding: 24px 16px 48px;
  color: #193c42;
}
.course,
.panel {
  border-radius: 22px;
  box-shadow: 0 6px 24px #183d4210;
}
.course {
  background: linear-gradient(120deg, #133e45, #13665d);
  color: white;
  padding: 22px 26px;
}
.course :deep(.q-field__control) {
  border-radius: 12px;
  min-width: 135px;
}
.panel {
  background: white;
  border: 1px solid #dae8e5;
}
h1,
h2 {
  font-weight: 700;
  letter-spacing: normal;
  margin: 6px 0;
  line-height: 1.35;
  font-size: clamp(24px, 4vw, 34px);
}
h2 {
  font-size: 22px;
}
.term {
  margin: 36px 0 14px;
  font-size: clamp(30px, 6vw, 52px);
  font-weight: 600;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.reading {
  font-size: 17px;
  color: #526674;
}
@media (max-width: 500px) {
  .course,
  .panel {
    padding: 16px;
  }
  .study {
    padding: 14px 10px 32px;
  }
  .course :deep(.q-field__control) {
    min-width: 110px;
  }
}
</style>

<template>
  <!-- Reusable Add Confirmation Dialog -->
  <q-dialog v-model="internalModel" persistent>
    <q-card>
      <q-card-section class="text-h6"> {{ t('Symbol \x22') }}{{ symbol }}" {{ t('not found') }} </q-card-section>

      <q-card-section> {{ t('Do you want to add this new symbol to your dictionary?') }} </q-card-section>

      <q-card-actions align="right">
        <q-btn flat :label="t('No')" color="negative" v-close-popup @click="emitCancel" />
        <q-btn flat :label="t('Yes')" color="primary" @click="emitConfirm" />
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>

<script setup>
import { t } from 'src/i18n'
import { computed } from 'vue'

// ✅ Destructure props directly (no unused var warning)
const { modelValue, symbol } = defineProps({
  modelValue: Boolean,
  symbol: String,
})

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

// ✅ Computed internal binding to sync with parent v-model
const internalModel = computed({
  get: () => modelValue,
  set: (value) => emit('update:modelValue', value),
})

// Emitters for parent
function emitConfirm() {
  emit('update:modelValue', false)
  emit('confirm')
}

function emitCancel() {
  emit('update:modelValue', false)
  emit('cancel')
}
</script>

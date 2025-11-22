<template>
  <div class="list-and-view q-gutter-md">
    <q-card flat bordered class="list q-pa-sm">
      <q-card-section class="text-h6"> List ({{ cards.length }}) </q-card-section>

      <q-list separator bordered>
        <q-item
          v-for="card in cards"
          :key="card.id"
          clickable
          :active="card.id === activeId"
          active-class="bg-blue-1"
          @click="emitSelect(card.id)"
        >
          <q-item-section>
            <div class="text-weight-medium">
              {{ card.front }}
            </div>
          </q-item-section>

          <q-item-section side class="q-gutter-xs">
            <q-btn size="sm" color="primary" flat label="Edit" @click.stop="emitEdit(card)" />
            <q-btn
              size="sm"
              color="negative"
              flat
              label="Delete"
              @click.stop="emitDelete(card.id)"
            />
          </q-item-section>
        </q-item>
      </q-list>
    </q-card>
  </div>
</template>

<script setup>
const { cards, activeId } = defineProps({
  cards: Array,
  activeId: [String, Number],
})

const emit = defineEmits(['select', 'edit', 'delete'])

const emitSelect = (id) => emit('select', id)
const emitEdit = (card) => emit('edit', card)
const emitDelete = (id) => emit('delete', id)
</script>

<style scoped>
.list {
  max-height: 80vh;
  overflow-y: auto;
}
</style>

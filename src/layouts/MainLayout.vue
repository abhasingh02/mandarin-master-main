<template>
  <q-layout view="hHh Lpr lFf" class="app-shell">
    <q-header class="app-header">
      <q-toolbar class="app-toolbar">
        <q-btn
          flat
          round
          dense
          icon="menu"
          class="lt-md app-menu-toggle"
          :aria-label="t('Open navigation')"
          @click="drawerOpen = !drawerOpen"
        />
        <div class="brand-mark gt-sm" aria-hidden="true">文</div>
        <q-toolbar-title class="app-toolbar-title"> SinoNest </q-toolbar-title>
        <q-select
          v-model="locale"
          dense
          borderless
          emit-value
          map-options
          :options="languages"
          option-value="code"
          option-label="native"
          :label="t('Interface')"
          style="min-width: 106px"
        >
          <template #prepend><q-icon name="language" /></template>
        </q-select>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above :width="258" class="app-drawer">
      <div class="drawer-brand">
        <div class="brand-mark">文</div>
        <div>
          <div class="brand-name">SinoNest</div>
          <div class="brand-caption">{{ t('A little practice, every day') }}</div>
        </div>
      </div>

      <div class="drawer-label">{{ t('LEARN') }}</div>
      <q-list class="drawer-nav">
        <q-item
          v-for="link in studyLinks"
          :key="link.to"
          :to="link.to"
          class="nav-item"
          exact-active-class="nav-item-active"
          ><q-item-section avatar><q-icon :name="link.icon" /></q-item-section
          ><q-item-section>{{ t(link.label) }}</q-item-section></q-item
        >
      </q-list>
      <q-expansion-item
        icon="translate"
        :label="t('Mandarin library')"
        :default-opened="!$route.meta.study"
      >
        <q-list class="drawer-nav">
          <q-item
            v-for="item in learningLinks"
            :key="item.to"
            clickable
            v-ripple
            :to="item.to"
            exact-active-class="nav-item-active"
            class="nav-item"
          >
            <q-item-section avatar>
              <q-icon :name="item.icon" />
            </q-item-section>
            <q-item-section>{{ item.label }}</q-item-section>
            <q-item-section v-if="item.to === '/mandarin'" side>
              <q-icon name="chevron_right" size="18px" />
            </q-item-section>
          </q-item>
        </q-list>

        <div class="drawer-label q-mt-lg">{{ t('YOUR TOOLS') }}</div>
        <q-list class="drawer-nav">
          <q-item clickable v-ripple class="nav-item" @click="routePage('/exports')">
            <q-item-section avatar><q-icon name="download" /></q-item-section>
            <q-item-section>{{ t('Export data') }}</q-item-section>
          </q-item>
          <q-item clickable v-ripple class="nav-item" @click="exportToJSONBin()">
            <q-item-section avatar><q-icon name="cloud_sync" /></q-item-section>
            <q-item-section>{{ t('Cloud sync') }}</q-item-section>
          </q-item>
        </q-list>
      </q-expansion-item>
      <div class="drawer-note">
        <q-icon name="lightbulb" color="amber-8" size="20px" />
        <span>{{ t('Small steps add up. Keep your learning streak going!') }}</span>
      </div>
    </q-drawer>

    <q-page-container class="app-page-container">
      <router-view />
    </q-page-container>

    <q-footer class="mobile-bottom-nav lt-md">
      <q-tabs
        dense
        no-caps
        align="justify"
        active-color="primary"
        indicator-color="transparent"
        class="mobile-tabs"
      >
        <q-route-tab
          v-for="link in studyLinks"
          :key="link.to"
          :to="link.to"
          :icon="link.icon"
          :label="t(link.label)"
          exact
      /></q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { studyLinks } from 'src/data/courses'
import { t, locale, languages, setupLanguage } from 'src/i18n'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import ImportExportMixin from '../mixins/import-export-mixin.js'
import { loadCharacters } from 'src/api/character'

setupLanguage()
const characters = ref(loadCharacters())
const drawerOpen = ref(false)
const router = useRouter()
const { exportFile, exportToJSONBin } = ImportExportMixin()

const learningLinks = computed(() => [
  { label: t('Mandarin library'), icon: 'school', to: '/mandarin' },

  { label: t('Characters'), icon: 'translate', to: '/all-symbols' },
  { label: t('Flashcards'), icon: 'style', to: '/flashcard' },
  { label: t('Vocabulary builder'), icon: 'edit_note', to: '/vocabulary' },
  { label: t('Word dictionary'), icon: 'menu_book', to: '/words' },
  { label: t('Add a character'), icon: 'add_circle', to: '/add' },
])

function routePage(pageName) {
  if (pageName === '/exports') {
    exportFile(characters.value)
    return
  }

  router.push(pageName)
}
</script>

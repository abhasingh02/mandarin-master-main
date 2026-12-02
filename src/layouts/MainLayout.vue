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
          aria-label="Open navigation"
          @click="drawerOpen = !drawerOpen"
        />
        <div class="brand-mark gt-sm" aria-hidden="true">文</div>
        <q-toolbar-title class="app-toolbar-title">
          <span class="gt-sm">Your learning space</span>
          <span class="lt-md">Mandarin Master</span>
        </q-toolbar-title>
        <q-chip class="learning-stat" icon="auto_stories" color="green-1" text-color="green-9">
          {{ characters.length }} characters
        </q-chip>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="drawerOpen" show-if-above :width="258" class="app-drawer">
      <div class="drawer-brand">
        <div class="brand-mark">文</div>
        <div>
          <div class="brand-name">Mandarin Master</div>
          <div class="brand-caption">A little practice, every day</div>
        </div>
      </div>

      <div class="drawer-label">LEARN</div>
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
          <q-item-section v-if="item.to === '/home'" side>
            <q-icon name="chevron_right" size="18px" />
          </q-item-section>
        </q-item>
      </q-list>

      <div class="drawer-label q-mt-lg">YOUR TOOLS</div>
      <q-list class="drawer-nav">
        <q-item clickable v-ripple class="nav-item" @click="routePage('/exports')">
          <q-item-section avatar><q-icon name="download" /></q-item-section>
          <q-item-section>Export data</q-item-section>
        </q-item>
        <q-item clickable v-ripple class="nav-item" @click="exportToJSONBin()">
          <q-item-section avatar><q-icon name="cloud_sync" /></q-item-section>
          <q-item-section>Cloud sync</q-item-section>
        </q-item>
      </q-list>

      <div class="drawer-note">
        <q-icon name="lightbulb" color="amber-8" size="20px" />
        <span>Small steps add up. Keep your learning streak going!</span>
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
        <q-route-tab to="/home" exact icon="home" label="Home" />
        <q-route-tab to="/flashcard" icon="style" label="Cards" />
        <q-route-tab to="/words" icon="menu_book" label="Words" />
        <q-route-tab to="/vocabulary" icon="edit_note" label="Practice" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import ImportExportMixin from '../mixins/import-export-mixin.js'
import { loadCharacters } from 'src/api/character'

const characters = ref(loadCharacters())
const drawerOpen = ref(false)
const router = useRouter()
const { exportFile, exportToJSONBin } = ImportExportMixin()

const learningLinks = [
  { label: 'Home', icon: 'home', to: '/home' },
  { label: 'Characters', icon: 'translate', to: '/all-symbols' },
  { label: 'Flashcards', icon: 'style', to: '/flashcard' },
  { label: 'Vocabulary builder', icon: 'edit_note', to: '/vocabulary' },
  { label: 'Word dictionary', icon: 'menu_book', to: '/words' },
  { label: 'Add a character', icon: 'add_circle', to: '/add' },
]

function routePage(pageName) {
  if (pageName === '/exports') {
    exportFile(characters.value)
    return
  }

  router.push(pageName)
}
</script>

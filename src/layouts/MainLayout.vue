<template>
  <q-layout view="lHh Lpr lFf">
    <!-- HEADER -->
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-toolbar-title> Mandarin Master </q-toolbar-title>
        <q-btn flat round dense icon="home" @click="$router.push('/')" />
      </q-toolbar>
    </q-header>

    <!-- MAIN CONTENT -->
    <q-page-container>
      <router-view />
    </q-page-container>

    <!-- FOOTER (optional) -->
    <q-footer class="bg-grey-2 text-center text-grey-8">
      <div class="q-pa-sm text-caption">© 2025 Mandarin Master</div>
    </q-footer>
  </q-layout>
</template>

<script setup>
// No extra JS needed here
</script>

<style>
.q-layout {
  min-height: 100vh;
}
</style>

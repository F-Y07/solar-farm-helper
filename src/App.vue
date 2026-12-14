<script setup>
import TabBar from './components/TabBar.vue'
</script>

<template>
  <router-view v-slot="{ Component }">
    <component :is="Component" />
  </router-view>
  <TabBar />
</template>

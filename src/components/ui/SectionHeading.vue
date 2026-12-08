<script setup lang="ts">
import { vReveal } from '../../composables/reveal'
import Divider from './Divider.vue'

defineProps<{ id: string; eyebrow: string; title: string }>()
</script>

<template>
  <header v-reveal class="mx-auto mb-12 max-w-2xl text-center">
    <p class="eyebrow">{{ eyebrow }}</p>
    <h2 :id="id" class="script mt-2 mb-3 text-5xl xs:text-6xl" style="font-weight: 400">{{ title }}</h2>
    <Divider />
    <div v-if="$slots.default" class="mt-4 text-pretty"><slot /></div>
  </header>
</template>

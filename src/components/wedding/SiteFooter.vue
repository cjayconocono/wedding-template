<script setup lang="ts">
import { useSite } from '../../composables/useSite'
import Divider from '../ui/Divider.vue'
import Monogram from '../ui/Monogram.vue'

const { content } = useSite()
</script>

<template>
  <footer class="section on-dark pb-24 text-center">
    <div class="wrap max-w-xl">
      <img v-if="content.closingPhoto" :src="content.closingPhoto" alt="" loading="lazy" class="arch framed mx-auto mb-10 aspect-[3/4] w-64 object-cover" />
      <Monogram class="mx-auto h-28 w-28 text-cream" />
      <p class="mx-auto mt-6 max-w-sm font-display text-xl italic">{{ content.closingMessage }}</p>
      <p class="script mt-6 text-5xl">{{ content.couple.first }} &amp; {{ content.couple.second }}</p>
      <Divider class="my-4" />
      <p class="eyebrow">{{ content.dateLabel }}</p>
      <p class="mt-2 text-lg">{{ content.couple.hashtag }}</p>
      <a href="#top" class="btn mt-8">Back to top</a>
    </div>
  </footer>
</template>

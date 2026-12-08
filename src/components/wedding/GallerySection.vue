<script setup lang="ts">
import { ref } from 'vue'
import { vReveal } from '../../composables/reveal'
import { useSite } from '../../composables/useSite'
import Lightbox from '../ui/Lightbox.vue'
import SectionHeading from '../ui/SectionHeading.vue'

const { content } = useSite()
const selected = ref<number | null>(null)
</script>

<template>
  <section id="gallery" class="section on-dark" aria-labelledby="gallery-title">
    <div class="wrap">
      <SectionHeading id="gallery-title" eyebrow="Captured moments" title="Gallery" />
      <ul v-if="content.gallery.length" class="columns-2 gap-3" :class="content.gallery.length < 5 ? 'mx-auto max-w-2xl' : 'md:columns-3'">
        <li v-for="(photo, i) in content.gallery" :key="photo.src" v-reveal class="mb-3 break-inside-avoid">
          <button type="button" class="block w-full cursor-zoom-in overflow-hidden border border-gold/60 p-1" :aria-label="`Open photo: ${photo.alt}`" @click="selected = i">
            <img :src="photo.thumb || photo.src" :alt="photo.alt" :width="photo.width" :height="photo.height" loading="lazy" decoding="async" class="h-auto w-full transition-transform duration-500 hover:scale-105" />
          </button>
        </li>
      </ul>
      <!-- Only reachable in development: the section is hidden from guests while empty. -->
      <ul v-else class="grid grid-cols-2 gap-3 md:grid-cols-3">
        <li v-for="n in 6" :key="n" class="grid aspect-[4/5] place-items-center border border-dashed border-goldlight p-3 text-center text-sm">
          [Draft: prenup photo {{ n }}]
        </li>
      </ul>
    </div>
    <Lightbox v-if="selected !== null" :photos="content.gallery" :start="selected" @close="selected = null" />
  </section>
</template>

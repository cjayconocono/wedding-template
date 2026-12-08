<script setup lang="ts">
import { useSite } from '../../composables/useSite'
import SectionHeading from '../ui/SectionHeading.vue'

const { content } = useSite()
</script>

<template>
  <section id="faq" class="section paper" aria-labelledby="faq-title">
    <div class="wrap max-w-2xl">
      <SectionHeading id="faq-title" eyebrow="Good to know" title="Questions & Answers" />
      <div class="framed bg-ivory">
        <details v-for="item in content.faqs" :key="item.id" class="group border-b border-champagne last:border-0">
          <summary class="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 [&::-webkit-details-marker]:hidden">
            <h3 class="text-xl">{{ item.question }}</h3>
            <span class="text-2xl text-ink transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p class="px-5 pb-5 whitespace-pre-line">
            <template v-if="item.answer">{{ item.answer }}</template>
            <span v-else class="hint">[Draft: no answer yet. Hidden from guests until answered and confirmed.]</span>
          </p>
        </details>
      </div>
      <p v-if="content.coordinator.name" class="mt-8 text-center">
        Wedding coordinator: <strong>{{ content.coordinator.name }}</strong>
        <a v-if="content.coordinator.phone" class="mt-1 block underline" :href="`tel:${content.coordinator.phone.replace(/[^+\d]/g, '')}`">{{ content.coordinator.phone }}</a>
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { vReveal } from '../../composables/reveal'
import { showDrafts, useSite } from '../../composables/useSite'
import SectionHeading from '../ui/SectionHeading.vue'

const { content } = useSite()
</script>

<template>
  <section id="story" class="section paper" aria-labelledby="story-title">
    <div class="wrap max-w-3xl">
      <SectionHeading id="story-title" eyebrow="How it began" title="Our Love Story">
        <p v-if="content.storyIntro" class="whitespace-pre-line">{{ content.storyIntro }}</p>
        <p v-else-if="showDrafts" class="hint">[Draft: a short introduction to your story]</p>
      </SectionHeading>
      <ol class="space-y-10">
        <li v-for="(item, i) in content.story" :key="item.id" v-reveal class="grid items-center gap-5 xs:grid-cols-2">
          <div class="arch framed mx-auto grid aspect-[3/4] w-full max-w-56 place-items-center overflow-hidden bg-cream" :class="{ 'xs:order-2': i % 2 }">
            <img v-if="item.photo" :src="item.photo" :alt="item.title" loading="lazy" class="h-full w-full object-cover" />
            <span v-else class="script text-5xl text-ink" aria-hidden="true">D&amp;R</span>
          </div>
          <div class="text-center" :class="i % 2 ? 'xs:text-right' : 'xs:text-left'">
            <p v-if="item.dateLabel" class="eyebrow">{{ item.dateLabel }}</p>
            <h3 class="text-3xl">{{ item.title }}</h3>
            <p v-if="item.body" class="mt-2 whitespace-pre-line">{{ item.body }}</p>
            <p v-else class="hint">[Draft: your own words and a photo go here. Hidden from guests until confirmed.]</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

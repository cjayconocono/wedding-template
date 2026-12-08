<script setup lang="ts">
import { vReveal } from '../../composables/reveal'
import { showDrafts, useSite } from '../../composables/useSite'
import { palette } from '../../config/wedding'
import SectionHeading from '../ui/SectionHeading.vue'

const { content } = useSite()
</script>

<template>
  <section id="attire" class="section paper" aria-labelledby="attire-title">
    <div class="wrap">
      <SectionHeading id="attire-title" eyebrow="Dress code" title="Our Attire">
        <p class="font-display text-2xl italic">{{ content.theme }}</p>
      </SectionHeading>

      <ul class="mx-auto flex max-w-3xl flex-wrap justify-center gap-3" aria-label="Wedding colour palette">
        <li v-for="(colour, i) in palette" :key="colour.hex" v-reveal="i * 90" class="swatch card">
          <span class="chip" :class="`tone-${i}`" :style="{ backgroundColor: colour.hex }" />
          <span class="name">{{ colour.name }}</span>
        </li>
      </ul>

      <!-- Original illustrations: an embroidered barong and a butterfly-sleeved terno. -->
      <div v-reveal class="mx-auto my-12 flex max-w-lg items-end justify-center gap-6">
        <figure class="figure">
          <svg viewBox="0 0 120 200" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" role="img" aria-label="Illustration of a Barong Tagalog">
            <circle cx="60" cy="20" r="13" />
            <path d="M50 36 32 44l-12 62 10 3 10-45v70h40V64l10 45 10-3-12-62-18-8-10 10z" fill="#e8dcc5" />
            <path d="m50 36 10 10 10-10M60 46v52" />
            <path v-for="n in 6" :key="n" :d="`M52 ${52 + n * 9}l3 3-3 3-3-3zm16 0 3 3-3 3-3-3z`" stroke="#bc974c" />
            <path d="M42 134v60h13l5-44 5 44h13v-60" fill="#462d20" fill-opacity=".85" />
            <path d="M40 195h16m8 0h16" />
          </svg>
          <figcaption class="eyebrow">Barong</figcaption>
        </figure>
        <figure class="figure">
          <svg viewBox="0 0 140 200" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" role="img" aria-label="Illustration of a Filipiniana terno with butterfly sleeves">
            <circle cx="70" cy="22" r="13" />
            <path d="M60 12c4-10 22-8 22 4 6 0 7 12-1 12" />
            <path d="M58 46C42 20 18 30 24 74l30-14zm24 0c16-26 40-16 34 28L86 60z" fill="#d5c3a9" />
            <path d="M33 40c0 14 8 20 18 20M27 54c6 8 14 10 22 8m58-22c0 14-8 20-18 20m24-6c-6 8-14 10-22 8" stroke="#bc974c" />
            <path d="M58 46q12 10 24 0l4 14-5 38H59l-5-38z" fill="#a66a47" fill-opacity=".8" />
            <path d="M59 98C54 130 40 160 26 194h88c-14-34-28-64-33-96z" fill="#a66a47" fill-opacity=".8" />
            <path d="M64 100c-2 30-10 62-18 94m30-94c2 30 10 62 18 94M70 100v94" stroke="#e8dcc5" />
            <path d="M59 98h22" stroke="#bc974c" stroke-width="3" />
          </svg>
          <figcaption class="eyebrow">Filipiniana</figcaption>
        </figure>
      </div>

      <div class="flex flex-wrap justify-center gap-6">
        <article v-for="(guide, i) in content.attire" :key="guide.id" v-reveal="(i % 3) * 90" class="framed w-full max-w-xs bg-ivory p-6 text-center">
          <h3 class="text-2xl">{{ guide.title }}</h3>
          <p v-if="guide.suggestions" class="mt-2 text-sm">{{ guide.suggestions }}</p>
          <p v-if="guide.requirement" class="mt-3 text-sm font-semibold text-ink">{{ guide.requirement }}</p>
          <p v-if="showDrafts && !guide.suggestions && !guide.requirement" class="hint">[Draft: attire guidance to follow]</p>
        </article>
      </div>
      <p v-if="!content.attire.some((a) => a.requirement)" class="hint mt-8 text-center">These are suggestions to inspire you.</p>
    </div>
  </section>
</template>

<style scoped>
.swatch { width: calc((100% - 1.5rem) / 3); max-width: 8.5rem; padding: .4rem; text-align: center; }
.chip { display: block; aspect-ratio: 3 / 4; }
.tone-0 { background-image: repeating-linear-gradient(60deg, rgb(255 255 255 / .55) 0 1px, transparent 1px 5px), linear-gradient(135deg, rgb(255 255 255 / .5), transparent 55%); }
.tone-4 { background-image: linear-gradient(125deg, rgb(255 255 255 / .35), transparent 40% 60%, rgb(70 45 32 / .18)); }
.name { display: flex; align-items: center; justify-content: center; min-height: 3rem; font-family: var(--font-display); font-weight: 600; font-size: .75rem; letter-spacing: .1em; text-transform: uppercase; line-height: 1.3; }
.figure { margin: 0; text-align: center; flex: 1; min-width: 0; }
.figure svg { width: 100%; max-width: 11rem; margin: 0 auto .5rem; }
</style>

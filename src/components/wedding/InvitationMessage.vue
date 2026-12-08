<script setup lang="ts">
import { computed } from 'vue'
import { vReveal } from '../../composables/reveal'
import { showDrafts, useSite } from '../../composables/useSite'
import Divider from '../ui/Divider.vue'
import Monogram from '../ui/Monogram.vue'
import Sampaguita from '../ui/Sampaguita.vue'

const { state, content } = useSite()
const families = computed(() =>
  [
    { label: 'Parents of the Bride', names: content.value.invitation.brideParents },
    { label: 'Parents of the Groom', names: content.value.invitation.groomParents },
  ].filter((f) => f.names.length || showDrafts),
)
</script>

<template>
  <section id="invitation" class="section pina" aria-labelledby="invitation-title">
    <div v-reveal class="wrap card framed max-w-2xl px-5 py-12 text-center xs:px-12">
      <Sampaguita class="corner tl text-gold" />
      <Sampaguita class="corner br text-gold" />
      <Monogram class="mx-auto h-24 w-24 text-choco" />

      <div v-if="state.invitation" class="mt-8" data-testid="greeting">
        <p class="script text-4xl">Dear {{ state.invitation.displayName }},</p>
        <p v-if="state.invitation.message" class="mt-2 whitespace-pre-line">{{ state.invitation.message }}</p>
        <p class="eyebrow mt-3">
          We have reserved {{ state.invitation.seats }} {{ state.invitation.seats === 1 ? 'seat' : 'seats' }} in your honour
        </p>
        <Divider class="mt-6" />
      </div>
      <p v-else-if="state.status === 'invalid'" class="mt-8 border border-gold bg-cream px-4 py-3 text-sm" role="status">
        We could not open that personal invitation link. Please check the link you were sent, or message the couple.
        You are still welcome to read the details below.
      </p>

      <div v-if="families.length" class="mt-8 grid gap-6 xs:grid-cols-2">
        <div v-for="family in families" :key="family.label">
          <p class="eyebrow">{{ family.label }}</p>
          <p v-for="name in family.names" :key="name" class="font-display text-xl">{{ name }}</p>
          <p v-if="!family.names.length" class="hint">[Draft: parents’ names to follow]</p>
        </div>
      </div>

      <h2 id="invitation-title" class="mt-8">
        <span class="eyebrow block">{{ content.invitation.lead }}</span>
        <span class="mt-2 block text-xl text-pretty italic">{{ content.invitation.body }}</span>
        <span class="script mt-6 block text-[2.6rem] xs:text-6xl" style="font-weight: 400">{{ content.couple.first }} &amp; {{ content.couple.second }}</span>
      </h2>

      <Divider class="my-6" />

      <p class="font-display text-2xl font-semibold">{{ content.dateLabel }}</p>
      <p class="mt-1">
        {{ content.ceremonyTimeLabel }} at <strong>{{ content.ceremony.name }}</strong><br />
        <span class="text-cocoa">{{ content.ceremony.alias }}, Makati City</span>
      </p>
      <p class="eyebrow mt-5">Reception to follow</p>
      <p><strong>{{ content.reception.name }}</strong><br /><span class="text-cocoa">Santol St., Quezon City</span></p>

      <blockquote v-if="content.invitation.verse" class="mt-8 font-display text-xl italic">
        “{{ content.invitation.verse }}”
        <footer class="eyebrow mt-2 not-italic">{{ content.invitation.verseSource }}</footer>
      </blockquote>
    </div>
  </section>
</template>

<style scoped>
.corner { position: absolute; width: 6.5rem; opacity: .55; pointer-events: none; }
.tl { top: 0; left: 0; transform: scale(-1, -1); }
.br { bottom: 0; right: 0; }
</style>

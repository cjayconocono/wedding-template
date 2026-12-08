<script setup lang="ts">
import { computed } from 'vue'
import { vReveal } from '../../composables/reveal'
import { useSite } from '../../composables/useSite'
import SectionHeading from '../ui/SectionHeading.vue'

const { content } = useSite()
// Single-honour groups sit side by side; sponsor pairs span the card.
const groups = computed(() => [...content.value.entourage].sort((a, b) => a.order - b.order))
</script>

<template>
  <section id="entourage" class="section pina" aria-labelledby="entourage-title">
    <div class="wrap max-w-3xl">
      <SectionHeading id="entourage-title" eyebrow="Those who stand with us" title="Our Entourage" />
      <div class="card framed grid gap-x-6 gap-y-10 px-4 py-10 text-center xs:grid-cols-2 xs:px-8">
        <div v-for="group in groups" :key="group.id" v-reveal :class="{ 'xs:col-span-2': group.layout === 'pairs' }">
          <h3 class="eyebrow border-b border-gold/50 pb-2">{{ group.title }}</h3>
          <ul class="mt-3 space-y-2 font-display text-xl">
            <li v-for="(member, i) in group.members" :key="i">
              <div v-if="group.layout === 'pairs'" class="grid grid-cols-2 gap-3">
                <span class="text-right text-balance">{{ member.name }}</span>
                <span class="text-left text-balance">{{ member.partner }}</span>
              </div>
              <template v-else>{{ member.name }}</template>
              <span v-if="member.role" class="block font-body text-xs italic text-cocoa">{{ member.role }}</span>
            </li>
            <li v-if="!group.members.length" class="hint font-body">[Draft: names to follow]</li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

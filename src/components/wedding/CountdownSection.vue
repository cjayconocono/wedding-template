<script setup lang="ts">
import { computed, toRef } from 'vue'
import { vReveal } from '../../composables/reveal'
import { useCountdown } from '../../composables/useCountdown'
import { useSite } from '../../composables/useSite'
import CalendarMenu from '../ui/CalendarMenu.vue'
import Divider from '../ui/Divider.vue'

const { content } = useSite()
const left = useCountdown(toRef(() => content.value.ceremonyStart))
const units = computed(() => [
  { label: 'Days', value: left.value.days },
  { label: 'Hours', value: left.value.hours },
  { label: 'Minutes', value: left.value.minutes },
  { label: 'Seconds', value: left.value.seconds },
])
</script>

<template>
  <section id="countdown" class="section on-dark text-center" aria-labelledby="countdown-title">
    <div v-reveal class="wrap max-w-3xl">
      <p class="eyebrow">Counting down to</p>
      <h2 id="countdown-title" class="script mt-2 mb-3 text-5xl xs:text-6xl" style="font-weight: 400">Our Forever</h2>
      <Divider />

      <p v-if="left.done" class="my-10 font-display text-3xl text-balance" role="status">{{ content.celebrationMessage }}</p>
      <template v-else>
        <!-- Screen readers get one calm sentence instead of a value changing every second. -->
        <p class="sr-only">{{ left.days }} days to go until the wedding.</p>
        <div class="my-10 grid grid-cols-4" aria-hidden="true">
          <div v-for="unit in units" :key="unit.label" class="unit">
            <span class="number" :data-testid="`countdown-${unit.label.toLowerCase()}`">{{ String(unit.value).padStart(2, '0') }}</span>
            <span class="label">{{ unit.label }}</span>
          </div>
        </div>
      </template>

      <p class="mb-6">{{ content.dateLabel }} · {{ content.ceremonyTimeLabel }} Philippine time</p>
      <CalendarMenu />
    </div>
  </section>
</template>

<style scoped>
.unit { display: flex; flex-direction: column; align-items: center; min-width: 0; }
.unit + .unit { border-left: 1px solid rgb(220 192 127 / .45); }
.number { font-family: var(--font-display); font-size: clamp(2.4rem, 11vw, 4.5rem); line-height: 1; font-variant-numeric: tabular-nums lining-nums; }
.label { margin-top: .6rem; font-size: clamp(.6rem, 2.6vw, .75rem); letter-spacing: .2em; text-transform: uppercase; color: var(--color-goldlight); }
</style>

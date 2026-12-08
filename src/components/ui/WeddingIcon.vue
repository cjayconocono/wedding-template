<script setup lang="ts">
import type { TimelineIconName } from '../../types/wedding'

defineProps<{ name: TimelineIconName }>()
</script>

<template>
  <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <template v-if="name === 'church'">
      <path d="M32 3v9m-4-5.500h8" />
      <path d="M18 58V27l14-15 14 15v31M18 36 6 43v15m40-22 12 7v15M4 58h56" />
      <path d="M26 58V46c0-4 3-7 6-9 3 2 6 5 6 9v12M32 40v18" />
      <circle cx="32" cy="28" r="5" fill="#bc974c" fill-opacity=".35" />
      <path d="M32 23v10m-5-5h10M11 47v5m42-5v5" />
    </template>
    <template v-else-if="name === 'rings'">
      <circle cx="24" cy="40" r="17" />
      <circle cx="24" cy="40" r="13" />
      <circle cx="42" cy="36" r="17" />
      <circle cx="42" cy="36" r="13" />
      <path d="m37 14 5-8 5 8-5 6zm0 0h10" fill="#bc974c" fill-opacity=".45" />
    </template>
    <template v-else-if="name === 'camera'">
      <path d="M6 20h12l5-7h18l5 7h12v35H6z" />
      <circle cx="32" cy="37" r="13" />
      <path d="M32 45c-5-3-8-6-8-10a4.300 4.300 0 0 1 8-2 4.300 4.300 0 0 1 8 2c0 4-3 7-8 10Z" fill="#bc974c" fill-opacity=".6" />
      <path d="M10 15h7m33 11h3" />
    </template>
    <template v-else-if="name === 'car'">
      <path d="M5 44v-8l8-3 7-13h22l8 13 9 3v11h-6M5 44h5m12 3h18" />
      <path d="M20 33h30M22 33l4-9h6v9m5 0v-9h5l5 9" />
      <circle cx="16" cy="47" r="6" fill="#bc974c" fill-opacity=".3" />
      <circle cx="48" cy="47" r="6" fill="#bc974c" fill-opacity=".3" />
      <path d="M32 14c-4-6-12-3-8 2 2 2 6 0 8-2Zm0 0c4-6 12-3 8 2-2 2-6 0-8-2Zm0 0-4 8m4-8 4 8" />
    </template>
    <template v-else-if="name === 'toast'">
      <path d="m8 12 17-3 3 15c1 6-3 11-8 12s-10-2-11-8zM20 36l4 20m-9 2 18-4" />
      <path d="m56 12-17-3-3 15c-1 6 3 11 8 12s10-2 11-8zM44 36l-4 20m9 2-18-4" />
      <path d="M9.500 22 27 19c1 8-2 13-7 14s-9-3-10.500-11Zm45 0L37 19c-1 8 2 13 7 14s9-3 10.500-11Z" fill="#bc974c" fill-opacity=".45" stroke="none" />
      <path d="M32 2v6m-8-4 3 4m13-4-3 4" />
    </template>
    <template v-else-if="name === 'dinner'">
      <circle cx="32" cy="32" r="29" />
      <circle cx="32" cy="32" r="23" stroke="#bc974c" />
      <path d="M22 17v9c0 3 2 5 4 5s4-2 4-5v-9m-4 0v30" />
      <ellipse cx="40" cy="24" rx="5" ry="8" />
      <path d="M40 32v15" />
    </template>
    <template v-else-if="name === 'cake'">
      <path d="M8 58h48M12 58V40h40v18M18 40V28h28v12M24 28v-9h16v9" />
      <path d="M12 45c3 6 7 6 10 0 3 6 7 6 10 0 3 6 7 6 10 0 3 6 7 6 10 0M18 33c2 4 5 4 7 0 2 4 5 4 7 0 2 4 5 4 7 0 2 4 5 4 7 0" />
      <path d="M32 19c-7-2-8-9-3-10 3-1 3 3 3 3s0-4 3-3c5 1 4 8-3 10Z" fill="#bc974c" fill-opacity=".5" />
    </template>
    <template v-else-if="name === 'party'">
      <path d="m7 58 13-35 22 21zM16 34l14 15M12 44l8 9" />
      <path d="m20 23 22 21c-3-8-14-19-22-21Z" fill="#bc974c" fill-opacity=".45" />
      <path d="M30 18c0-5 6-5 5-10m6 22c5-1 5-7 11-6M38 22l7-7" />
      <circle cx="47" cy="40" r="2.500" />
      <circle cx="25" cy="9" r="2.500" />
      <circle cx="54" cy="12" r="2.500" />
      <path d="m55 33 3 3m-6 14 5 1" />
    </template>
    <template v-else>
      <path d="M14 60 38 24M50 60 26 24" />
      <g transform="translate(40 18)"><path v-for="n in 8" :key="n" d="M0-5v-9" :transform="`rotate(${n * 45})`" /></g>
      <g transform="translate(24 18)"><path v-for="n in 8" :key="n" d="M0-4v-6" :transform="`rotate(${n * 45 + 22})`" /></g>
      <circle cx="40" cy="18" r="2.500" fill="#bc974c" />
      <circle cx="24" cy="18" r="2.500" fill="#bc974c" />
      <path d="M32 54c-4-2-7-5-7-8a3.700 3.700 0 0 1 7-2 3.700 3.700 0 0 1 7 2c0 3-3 6-7 8Z" fill="#bc974c" fill-opacity=".5" />
    </template>
  </svg>
</template>

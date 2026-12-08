<script setup lang="ts">
/** A sampaguita sprig drawn as embroidery-style line art. */
const flowers = [
  { x: 62, y: 62, s: 1 },
  { x: 104, y: 40, s: 0.72 },
  { x: 34, y: 108, s: 0.6 },
]
const leaves = [
  { x: 58, y: 74, r: 150, s: 1.1 },
  { x: 70, y: 58, r: -15, s: 1 },
  { x: 92, y: 50, r: 55, s: 0.8 },
  { x: 40, y: 98, r: 200, s: 0.9 },
  { x: 118, y: 34, r: -40, s: 0.7 },
]
const buds = [
  { x: 136, y: 20, r: 55 },
  { x: 14, y: 134, r: -130 },
  { x: 104, y: 74, r: 135 },
]
</script>

<template>
  <svg viewBox="0 0 160 160" fill="none" aria-hidden="true" focusable="false">
    <path d="M6 152C30 124 34 92 62 62S112 40 148 8M62 62c20 4 34 8 42 18" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" />
    <g v-for="(leaf, i) in leaves" :key="'l' + i" :transform="`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r}) scale(${leaf.s})`">
      <path d="M0 0C9-15 30-14 42-2 30 12 10 13 0 0Z" fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1" />
      <path d="M3 0C16-3 26-3 36-2M14-2l7-6M18-2l8 6" stroke="currentColor" stroke-width=".7" />
    </g>
    <g v-for="(flower, i) in flowers" :key="'f' + i" :transform="`translate(${flower.x} ${flower.y}) scale(${flower.s})`">
      <path v-for="n in 7" :key="n" d="M0 0C-9-8-7-22 0-24 7-22 9-8 0 0Z" :transform="`rotate(${n * 51.4})`" fill="#fffdf8" stroke="currentColor" stroke-width="1" />
      <path v-for="n in 5" :key="'i' + n" d="M0 0C-4-4-4-11 0-13 4-11 4-4 0 0Z" :transform="`rotate(${n * 72 + 25})`" fill="#fffdf8" stroke="currentColor" stroke-width=".8" />
      <circle r="3" fill="#bc974c" />
    </g>
    <g v-for="(bud, i) in buds" :key="'b' + i" :transform="`translate(${bud.x} ${bud.y}) rotate(${bud.r})`">
      <path d="M0 0C-6-4-5-13 0-17 5-13 6-4 0 0Z" fill="#fffdf8" stroke="currentColor" stroke-width="1" />
      <path d="M0 8V0m-4-3L0 1l4-4" stroke="currentColor" stroke-width="1" />
    </g>
  </svg>
</template>

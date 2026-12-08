<template>
  <!-- Calado (drawn-thread) inspired rule with a blossom at the centre. -->
  <svg viewBox="0 0 240 24" class="mx-auto h-6 w-56 max-w-full text-gold" fill="none" stroke="currentColor" aria-hidden="true">
    <path d="M0 12h78M162 12h78" stroke-width="1" />
    <path d="M78 12l7-6 7 6-7 6zm14 0 7-6 7 6-7 6zm42 0 7-6 7 6-7 6zm14 0 7-6 7 6-7 6z" stroke-width="1" />
    <g transform="translate(120 12)">
      <path v-for="n in 8" :key="n" d="M0 0C-4-3-3-9 0-11 3-9 4-3 0 0Z" :transform="`rotate(${n * 45})`" stroke-width="1" />
      <circle r="2" fill="currentColor" stroke="none" />
    </g>
  </svg>
</template>

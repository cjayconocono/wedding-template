<template>
  <svg viewBox="0 0 200 200" role="img" aria-label="Monogram of Donna and Rain">
    <circle cx="100" cy="100" r="96" fill="none" stroke="#bc974c" stroke-width="1.5" />
    <circle cx="100" cy="100" r="89" fill="none" stroke="#bc974c" stroke-width=".8" stroke-dasharray="1 5" stroke-linecap="round" />
    <circle cx="100" cy="100" r="82" fill="none" stroke="#bc974c" stroke-width=".8" />
    <g fill="currentColor" font-family="'Pinyon Script', cursive" text-anchor="middle">
      <text x="68" y="118" font-size="88">D</text>
      <text x="136" y="138" font-size="88">R</text>
    </g>
    <g fill="#bc974c">
      <path v-for="n in 6" :key="n" d="M100 38c-3-4-2-9 0-11 2 2 3 7 0 11Z" :transform="`rotate(${n * 60} 100 38)`" />
      <path v-for="n in 6" :key="'b' + n" d="M100 164c-3-4-2-9 0-11 2 2 3 7 0 11Z" :transform="`rotate(${n * 60} 100 164)`" />
    </g>
  </svg>
</template>

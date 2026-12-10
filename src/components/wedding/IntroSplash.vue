<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useSite } from '../../composables/useSite'
import Monogram from '../ui/Monogram.vue'
import Sampaguita from '../ui/Sampaguita.vue'

const emit = defineEmits<{ done: [] }>()
const { content } = useSite()
const leaving = ref(false)
const timers: ReturnType<typeof setTimeout>[] = []

/** Three seconds on screen, then a 0.7 s fade. People who ask for reduced motion get a brief, still welcome. */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const HOLD = reduced ? 700 : 3000
const FADE = reduced ? 50 : 700

onMounted(() => {
  timers.push(setTimeout(() => (leaving.value = true), HOLD))
  timers.push(setTimeout(() => emit('done'), HOLD + FADE))
})
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="intro pina" :class="{ leaving }" role="status" :aria-label="`${content.couple.first} and ${content.couple.second}, opening your invitation`">
    <Sampaguita class="sprig sprig-tl text-toffee" />
    <Sampaguita class="sprig sprig-br text-toffee" />

    <div class="stage" aria-hidden="true">
      <div class="medallion">
        <span class="glow" />
        <Monogram class="mono text-choco" />
      </div>
      <p class="eyebrow lead">The wedding of</p>
      <p class="script names">{{ content.couple.first }} &amp; {{ content.couple.second }}</p>
      <span class="rule" />
      <p class="eyebrow date">{{ content.dateLabel }}</p>
    </div>
  </div>
</template>

<style scoped>
.intro { position: fixed; inset: 0; z-index: 70; display: grid; place-items: center; overflow: hidden; text-align: center; padding: 1.25rem; }
.intro::before { content: ""; position: absolute; inset: .6rem; border: var(--hairline); outline: var(--hairline); outline-offset: -6px; pointer-events: none; animation: fade 1.2s ease both; }
.stage { position: relative; display: flex; flex-direction: column; align-items: center; }
.sprig { position: absolute; width: clamp(6rem, 24vw, 13rem); pointer-events: none; animation: bloom 1.6s var(--ease-soft) both; }
.sprig-tl { top: 0; left: 0; transform: scale(-1, -1) rotate(-8deg); }
.sprig-br { bottom: 0; right: 0; animation-delay: .15s; }

.medallion { position: relative; width: clamp(8rem, 38vw, 11rem); aspect-ratio: 1; margin-bottom: 1.5rem; }
.mono { position: relative; width: 100%; height: 100%; }
.glow { position: absolute; inset: -30%; background: radial-gradient(closest-side, rgb(188 151 76 / .38), transparent); animation: glow 3s ease-in-out both; }

/* The monogram draws itself: outer ring first, then the inner rings, the initials and the sampaguita. */
.mono :deep(circle:nth-of-type(1)) { stroke-dasharray: 604; stroke-dashoffset: 604; transform-box: fill-box; transform-origin: center; rotate: -90deg; animation: draw 1.5s var(--ease-soft) .2s forwards; }
.mono :deep(circle:nth-of-type(2)), .mono :deep(circle:nth-of-type(3)) { animation: fade .9s ease 1s both; }
.mono :deep(text) { animation: rise .9s var(--ease-soft) both; }
.mono :deep(text:nth-of-type(1)) { animation-delay: 1.05s; }
.mono :deep(text:nth-of-type(2)) { animation-delay: 1.3s; }
.mono :deep(g:last-of-type path) { transform-box: fill-box; transform-origin: center; animation: pop .5s var(--ease-soft) both; }
.mono :deep(g:last-of-type path:nth-of-type(odd)) { animation-delay: 1.5s; }
.mono :deep(g:last-of-type path:nth-of-type(even)) { animation-delay: 1.75s; }

.lead { animation: rise .8s var(--ease-soft) 1.7s both; }
.names { margin: .1rem 0 .6rem; font-size: clamp(2.6rem, 12vw, 4rem); line-height: 1.05; animation: unveil 1s var(--ease-soft) 1.9s both; }
.rule { display: block; width: 9rem; max-width: 50vw; height: 1px; margin-bottom: .8rem; background: linear-gradient(90deg, transparent, #bc974c, transparent); transform-origin: center; animation: grow .8s var(--ease-soft) 2.35s both; }
.date { animation: rise .8s var(--ease-soft) 2.5s both; }

.leaving { animation: out .7s ease forwards; }
.leaving .stage { animation: recede .7s ease forwards; }

@keyframes draw { to { stroke-dashoffset: 0; } }
@keyframes fade { from { opacity: 0; } }
@keyframes rise { from { opacity: 0; translate: 0 12px; } }
@keyframes unveil { from { opacity: 0; translate: 0 14px; filter: blur(6px); letter-spacing: .08em; } }
@keyframes pop { from { opacity: 0; scale: .2; } }
@keyframes grow { from { opacity: 0; scale: 0 1; } }
@keyframes bloom { from { opacity: 0; scale: .85; } }
@keyframes glow { 0% { opacity: 0; scale: .6; } 55%, 100% { opacity: 1; scale: 1; } }
@keyframes out { to { opacity: 0; visibility: hidden; } }
@keyframes recede { to { scale: 1.04; } }
</style>

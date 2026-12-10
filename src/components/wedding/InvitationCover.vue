<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useMusic } from '../../composables/useMusic'
import { useSite } from '../../composables/useSite'
import Monogram from '../ui/Monogram.vue'
import Sampaguita from '../ui/Sampaguita.vue'

const props = defineProps<{ waiting?: boolean }>()
const emit = defineEmits<{ opened: [] }>()
const { state, content } = useSite()
const music = useMusic()
const opening = ref(false)
const root = ref<HTMLElement>()
const guestName = computed(() => state.invitation?.displayName ?? '')
let timer: ReturnType<typeof setTimeout> | undefined
const OPENING_MS = 4500 // keep in step with the delays in the <style> block below
const petals = Array.from({ length: 11 }, (_, n) => ({
  '--x': `${6 + n * 8.6}%`,
  '--delay': `${0.6 + ((n * 7) % 11) * 0.09}s`,
  '--drift': `${(n % 2 ? 1 : -1) * (24 + ((n * 13) % 40))}px`,
  '--spin': `${(n % 2 ? 1 : -1) * (200 + n * 25)}deg`,
  '--size': `${0.55 + (n % 3) * 0.16}rem`,
}))

function open() {
  if (opening.value) return
  opening.value = true
  const { enabled, src, volume } = content.value.music
  if (enabled) music.play(src, volume) // inside the tap, so autoplay rules allow it
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  // A slow, unhurried ceremony: seal breaks, flap opens, the card rises, petals fall, then the page appears.
  timer = setTimeout(() => emit('opened'), reduced ? 50 : OPENING_MS)
}

// Focus the dialog itself: keyboard users Tab to the button, touch users see no stray ring.
onMounted(() => root.value?.focus({ preventScroll: true }))
// While the welcome intro plays the cover is inert; hand focus over once it ends.
watch(() => props.waiting, async (waiting) => {
  if (waiting) return
  await nextTick()
  root.value?.focus({ preventScroll: true })
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div ref="root" tabindex="-1" class="cover pina outline-none" :class="{ opening }" :inert="waiting" role="dialog" aria-modal="true" aria-labelledby="cover-title">
    <Sampaguita class="sprig sprig-tl text-toffee" />
    <Sampaguita class="sprig sprig-br text-toffee" />

    <span v-for="(style, n) in petals" :key="n" class="petal" :style="style" aria-hidden="true" />

    <div class="inner">
      <p class="eyebrow">The wedding of</p>
      <h1 id="cover-title" class="script names">{{ content.couple.first }} &amp; {{ content.couple.second }}</h1>
      <p class="eyebrow">{{ content.dateLabel }}</p>

      <div class="envelope" aria-hidden="true">
        <div class="glow" />
        <div class="back" />
        <div class="letter card">
          <Monogram class="h-16 w-16 text-choco" />
          <p class="script text-2xl">You are invited</p>
          <p class="eyebrow" style="font-size: .6rem">17 · 07 · 2027</p>
        </div>
        <svg class="front" viewBox="0 0 400 280" preserveAspectRatio="none">
          <path d="M0 0 200 160 0 280Z" fill="#ddccb0" />
          <path d="M400 0 200 160 400 280Z" fill="#ddccb0" />
          <path d="M0 280 200 130 400 280Z" fill="#e4d5bb" />
          <path d="M0 280 200 130 400 280M0 0l176 141M400 0 224 141" fill="none" stroke="#bc974c" stroke-opacity=".55" />
        </svg>
        <div class="flap" />
        <div class="seal"><span class="script">D&amp;R</span></div>
        <p v-if="guestName" class="addressee script">{{ guestName }}</p>
      </div>

      <p class="message">
        <span v-if="guestName" class="mb-1 block font-semibold">Dear {{ guestName }},</span>
        {{ content.invitation.lead }} {{ content.invitation.body }}
      </p>
      <button type="button" class="btn btn-solid" :disabled="opening" @click="open">Open Invitation</button>
    </div>
  </div>
</template>

<style scoped>
.cover { position: fixed; inset: 0; z-index: 60; display: flex; overflow-y: auto; overflow-x: hidden; text-align: center; padding: 1.25rem; }
.cover::before { content: ""; position: absolute; inset: .6rem; border: var(--hairline); outline: var(--hairline); outline-offset: -6px; pointer-events: none; }
.inner { margin: auto; display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 30rem; position: relative; }
.names { font-size: clamp(2.6rem, 12vw, 4rem); margin: .1rem 0 .25rem; }
.sprig { position: absolute; width: clamp(6rem, 24vw, 13rem); pointer-events: none; }
.sprig-tl { top: 0; left: 0; transform: scale(-1, -1) rotate(-8deg); transform-origin: center; }
.sprig-br { bottom: 0; right: 0; }
.message { max-width: 22rem; min-height: 6.5rem; margin: 1.1rem auto .75rem; font-size: .9375rem; }

.envelope {
  --w: min(78vw, 22rem, 52vh);
  position: relative; width: var(--w); height: calc(var(--w) * .7); margin-top: calc(var(--w) * .2);
  perspective: 900px; filter: drop-shadow(0 20px 22px rgb(70 45 32 / .25));
}
.back, .front, .letter, .flap { position: absolute; }
.back { inset: 0; background: #bda684; }
.letter {
  left: 6%; right: 6%; top: 5%; height: 90%; z-index: 1;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  border: var(--hairline); transition: transform 1.5s var(--ease-soft) 1.9s;
}
.front { inset: 0; width: 100%; height: 100%; z-index: 2; }
.flap {
  left: 0; right: 0; top: 0; height: 58%; z-index: 3; transform-origin: top;
  background: linear-gradient(#d3bf9e, #e0d0b4); clip-path: polygon(0 0, 100% 0, 50% 100%);
  transition: transform 1.2s var(--ease-soft) .75s, z-index 0s linear 1.35s;
}
.seal {
  position: absolute; z-index: 4; left: 50%; top: 56%; translate: -50% -50%;
  width: 22%; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(circle at 35% 30%, #c58a63, #8d5535 70%); color: #fbf0dc;
  box-shadow: 0 0 0 3px #9c603f, 0 4px 8px rgb(70 45 32 / .45), inset 0 0 0 5px rgb(255 235 200 / .2);
  transition: opacity .7s ease .1s, scale .7s ease .1s;
}
/* A soft ring of light as the seal gives way. */
.seal::after { content: ""; position: absolute; inset: -6%; border-radius: 50%; border: 1px solid #bc974c; opacity: 0; }
.opening .seal::after { animation: ring 1.1s ease-out .1s both; }
.glow { position: absolute; inset: -40% -30%; opacity: 0; pointer-events: none; background: radial-gradient(closest-side, rgb(188 151 76 / .5), transparent); transition: opacity 1.4s ease 1.7s; }
.opening .glow { opacity: 1; }
.petal {
  position: absolute; z-index: 5; top: -2rem; left: var(--x); width: var(--size); height: calc(var(--size) * 1.45);
  border-radius: 80% 0 80% 0; pointer-events: none; opacity: 0;
  background: radial-gradient(circle at 30% 25%, #fffdf8, #f1e3c8); box-shadow: 0 1px 3px rgb(70 45 32 / .3);
}
.opening .petal { animation: fall 3.2s ease-in-out var(--delay) both; }
@keyframes ring { 0% { opacity: .9; scale: 1; } 100% { opacity: 0; scale: 2.3; } }
@keyframes fall {
  0% { opacity: 0; translate: 0 0; rotate: 0deg; }
  12% { opacity: .95; }
  100% { opacity: 0; translate: var(--drift) 105vh; rotate: var(--spin); }
}
@keyframes approach { to { scale: 1.1; } }
.seal span { font-size: calc(var(--w) * .075); }
.addressee { position: absolute; z-index: 2; bottom: 4%; left: 8%; right: 8%; font-size: calc(var(--w) * .075); line-height: 1.1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.inner > :not(.envelope) { transition: opacity .6s ease; }
.opening .inner > :not(.envelope) { opacity: 0; }
/* The card is sealed inside until opened, so don't paint its text before then. */
.letter > * { visibility: hidden; }
.opening .letter > * { visibility: visible; }
.opening .seal { opacity: 0; scale: 1.35; }
.opening .addressee { opacity: 0; transition: opacity .5s; }
.opening .flap { transform: rotateX(180deg); z-index: 0; }
.opening .letter { transform: translateY(-48%) scale(1.04); }
.opening .envelope { animation: approach 1.2s ease-in-out 3.1s both; }
.cover.opening { animation: leave .8s ease 3.7s forwards; }
@keyframes leave { to { opacity: 0; visibility: hidden; } }

/* Phones held sideways: shrink everything so the button stays on screen. */
@media (max-height: 32rem) {
  .cover { padding: .75rem; }
  .names { font-size: 2.25rem; margin: 0; }
  .envelope { --w: 32vh; margin-top: 1.25rem; }
  .message { min-height: 0; max-width: 34rem; margin: .5rem auto; font-size: .8125rem; line-height: 1.45; }
  .opening .letter { transform: translateY(-30%); }
}
</style>

<script setup lang="ts">
import { useSite } from '../../composables/useSite'
import CalendarMenu from '../ui/CalendarMenu.vue'
import Divider from '../ui/Divider.vue'
import Sampaguita from '../ui/Sampaguita.vue'

const { content } = useSite()
</script>

<template>
  <header id="top" class="hero paper">
    <div class="window arch framed" :class="{ photo: content.hero.photo }">
      <template v-if="content.hero.photo">
        <img
          :src="content.hero.photo"
          :alt="`${content.couple.first} and ${content.couple.second}`"
          class="portrait arch"
          fetchpriority="high"
          :style="{ '--focus-sm': content.hero.focusMobile, '--focus-lg': content.hero.focusDesktop }"
        />
        <div class="scrim arch" />
      </template>
      <!-- Capiz-shell window panes. -->
      <div v-else class="capiz arch" aria-hidden="true" />

      <div class="copy">
        <p class="eyebrow">Together forever begins</p>
        <h1 class="script names">
          <span>{{ content.couple.first }}</span>
          <span class="amp">&amp;</span>
          <span>{{ content.couple.second }}</span>
        </h1>
        <Divider />
        <p class="date">{{ content.dateLabel }}</p>
        <p class="eyebrow mt-1">{{ content.couple.hashtag }}</p>
      </div>
    </div>

    <Sampaguita class="sprig left drift text-toffee" />
    <Sampaguita class="sprig right drift text-toffee" />

    <div class="mt-6 flex w-full flex-col items-center gap-4">
      <CalendarMenu label="Save the Date" />
      <a href="#invitation" class="cue">
        <span class="eyebrow">Scroll</span>
        <svg viewBox="0 0 16 28" class="bob h-7 w-4 text-gold" fill="none" stroke="currentColor" aria-hidden="true"><path d="M8 0v25m-6-6 6 7 6-7" /></svg>
      </a>
    </div>
  </header>
</template>

<style scoped>
.hero { position: relative; min-height: 100svh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4.5rem 1.25rem 2rem; overflow: hidden; text-align: center; }
.window { position: relative; width: min(100% - .75rem, 32rem); min-height: min(68svh, 40rem); display: flex; align-items: center; justify-content: center; padding: 3.5rem 1rem 2.5rem; background: var(--color-ivory); }
.capiz {
  position: absolute; inset: 10px; pointer-events: none; opacity: .6;
  background:
    linear-gradient(rgb(188 151 76 / .28) 1px, transparent 1px) 0 0 / 100% 36px,
    linear-gradient(90deg, rgb(188 151 76 / .28) 1px, transparent 1px) center 0 / 36px 100%,
    radial-gradient(circle at 30% 30%, rgb(255 255 255 / .9), transparent 70%) 0 0 / 36px 36px,
    var(--color-cream);
  -webkit-mask-image: radial-gradient(ellipse 62% 48% at 50% 54%, transparent 55%, #000 100%);
  mask-image: radial-gradient(ellipse 62% 48% at 50% 54%, transparent 55%, #000 100%);
}
.copy { position: relative; }
.names { display: flex; flex-direction: column; align-items: center; font-size: clamp(3.5rem, min(21vw, 14svh), 7.5rem); line-height: .98; margin: .75rem 0; font-weight: 400; }
.amp { font-size: .55em; color: var(--color-toffee); }
.date { font-family: var(--font-display); font-weight: 600; font-size: clamp(1.1rem, 4.6vw, 1.5rem); letter-spacing: .14em; text-transform: uppercase; margin-top: .75rem; }

.portrait { position: absolute; inset: 8px; width: calc(100% - 16px); height: calc(100% - 16px); object-fit: cover; object-position: var(--focus-sm); }
.scrim { position: absolute; inset: 8px; background: linear-gradient(transparent 30%, rgb(35 20 12 / .82) 78%); }
.photo { align-items: flex-end; }
.photo .copy, .photo .copy .eyebrow, .photo .amp { color: var(--color-ivory); }
.photo .names { font-size: clamp(3.4rem, 16vw, 5.5rem); }

.sprig { position: absolute; width: clamp(5rem, 20vw, 14rem); pointer-events: none; }
.left { left: -1rem; top: 3.25rem; transform: scale(-1, 1) rotate(90deg); }
.right { right: -1rem; bottom: 8rem; }
.cue { display: flex; flex-direction: column; align-items: center; gap: .25rem; text-decoration: none; }
.bob { animation: bob 2.2s ease-in-out infinite; }
@keyframes bob { 50% { transform: translateY(6px); } }
@media (min-width: 64rem) { .portrait { object-position: var(--focus-lg); } }
@media (max-width: 22.4rem) { .date { font-size: .95rem; letter-spacing: .06em; } }
</style>

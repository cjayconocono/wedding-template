<script setup lang="ts">
import { vReveal } from '../../composables/reveal'
import { useSite } from '../../composables/useSite'
import { formatTime } from '../../utils/time'
import SectionHeading from '../ui/SectionHeading.vue'
import WeddingIcon from '../ui/WeddingIcon.vue'

const { content } = useSite()
</script>

<template>
  <section id="timeline" class="section paper" aria-labelledby="timeline-title">
    <div class="wrap max-w-2xl">
      <SectionHeading id="timeline-title" eyebrow="The order of the day" title="Wedding Timeline">
        <p v-if="content.timeline.some((e) => !e.confirmed)" class="hint">
          Only the ceremony time is final. Items marked “subject to change” are still being arranged.
        </p>
      </SectionHeading>
      <ol class="timeline">
        <li v-for="event in content.timeline" :key="event.id" v-reveal class="item">
          <div class="body">
            <WeddingIcon :name="event.icon" class="icon" />
            <h3 class="title">{{ event.title }}</h3>
            <p class="time">{{ formatTime(event.time) }}</p>
            <p v-if="event.description" class="desc">{{ event.description }}</p>
            <p v-if="!event.confirmed" class="tentative">subject to change</p>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
/* Single column on small phones: spine on the left. */
.timeline { --spine: 6px; --x: 4px; --reach: 1.75rem; position: relative; list-style: none; margin: 0; padding: 0; }
.timeline::before { content: ""; position: absolute; top: 2.25rem; bottom: 2.25rem; left: var(--x); width: var(--spine); background: var(--color-toffee); }
.item { position: relative; padding: .75rem 0 .75rem calc(var(--x) + var(--spine) + var(--reach)); }
.item::before { content: ""; position: absolute; top: 3rem; left: calc(var(--x) + var(--spine)); width: var(--reach); height: 2px; background: var(--color-toffee); }
.item::after {
  content: ""; position: absolute; top: calc(3rem + 1px); left: calc(var(--x) + var(--spine) + var(--reach)); width: 9px; height: 9px;
  translate: -50% -50%; rotate: 45deg; background: var(--color-gold);
}
.body { text-align: center; max-width: 17rem; margin-inline: auto; }
.icon { width: 4.5rem; height: 4.5rem; margin: 0 auto .5rem; color: var(--color-toffee); }
.title { font-size: 1.0625rem; letter-spacing: .09em; text-transform: uppercase; color: var(--color-ink); }
.time { font-family: var(--font-display); font-weight: 600; font-size: 1.25rem; font-variant-numeric: lining-nums; }
.desc { font-size: .875rem; color: var(--color-cocoa); line-height: 1.5; margin-top: .25rem; }
.tentative { display: inline-block; margin-top: .4rem; padding: 0 .6rem; font-size: .75rem; font-style: italic; border: 1px dashed var(--color-gold); }

/* From 360px: central spine with events alternating, as in the couple's reference. */
@media (min-width: 22.5rem) {
  .timeline { --reach: .75rem; --spine: 5px; }
  .timeline::before { left: calc(50% - var(--spine) / 2); }
  .item { width: 50%; margin-left: 50%; padding: 0 0 1.5rem calc(var(--reach) + .5rem); }
  .item + .item { margin-top: -3rem; }
  .item::before { left: calc(var(--spine) / 2); width: var(--reach); }
  .item::after { left: calc(var(--spine) / 2 + var(--reach)); }
  .item:nth-child(even) { margin-left: 0; padding-left: 0; padding-right: calc(var(--reach) + .5rem); }
  .item:nth-child(even)::before { left: auto; right: calc(var(--spine) / 2); }
  .item:nth-child(even)::after { left: auto; right: calc(var(--spine) / 2 + var(--reach) - 9px); }
  .title { font-size: .875rem; letter-spacing: .06em; }
  .desc { font-size: .8125rem; }
  .icon { width: 4rem; height: 4rem; }
}
@media (min-width: 30rem) {
  .timeline { --reach: 1.75rem; --spine: 6px; }
  .item + .item { margin-top: -3.5rem; }
  .title { font-size: 1.0625rem; letter-spacing: .09em; }
  .desc { font-size: .875rem; }
  .icon { width: 4.5rem; height: 4.5rem; }
}
@media (min-width: 48rem) {
  .timeline { --reach: 4rem; }
  .icon { width: 5.5rem; height: 5.5rem; }
}
</style>

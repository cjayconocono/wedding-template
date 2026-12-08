<script setup lang="ts">
import { computed, reactive } from 'vue'
import { vReveal } from '../../composables/reveal'
import { useSite } from '../../composables/useSite'
import { directionsUrl, mapEmbedUrl } from '../../utils/url'
import SectionHeading from '../ui/SectionHeading.vue'
import WeddingIcon from '../ui/WeddingIcon.vue'

const { content } = useSite()
const maps = reactive<Record<string, boolean>>({})

const venues = computed(() => [
  { id: 'ceremony', kind: 'The Ceremony', icon: 'church' as const, venue: content.value.ceremony, time: content.value.ceremonyTimeLabel },
  { id: 'reception', kind: 'The Reception', icon: 'toast' as const, venue: content.value.reception, time: content.value.receptionTime || 'Time to be announced' },
])
</script>

<template>
  <section id="venues" class="section pina" aria-labelledby="venues-title">
    <div class="wrap">
      <SectionHeading id="venues-title" eyebrow="Where to find us" title="Ceremony & Reception" />
      <div class="grid items-start gap-10 md:grid-cols-2">
        <article v-for="(item, i) in venues" :key="item.id" :id="item.id" v-reveal="i * 120" class="card framed arch px-5 pt-5 pb-8 text-center">
          <div class="arch grid aspect-[5/4] place-items-center overflow-hidden bg-cream">
            <img v-if="item.venue.photo" :src="item.venue.photo" :alt="item.venue.name" loading="lazy" class="h-full w-full object-cover" />
            <WeddingIcon v-else :name="item.icon" class="h-32 w-32 text-toffee" />
          </div>
          <p class="eyebrow mt-6">{{ item.kind }}</p>
          <h3 class="mt-2 text-3xl text-balance">{{ item.venue.name }}</h3>
          <p v-if="item.venue.alias" class="italic text-cocoa">also known as {{ item.venue.alias }}</p>
          <p v-if="item.venue.hall" class="font-semibold">{{ item.venue.hall }}</p>
          <p class="mt-3">{{ item.venue.address }}</p>
          <p class="mt-3 font-display text-xl font-semibold">{{ content.dateLabel }}<br />{{ item.time }}</p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <a class="btn btn-solid" :href="directionsUrl(item.venue.mapsQuery)" target="_blank" rel="noopener noreferrer">Get Directions</a>
            <button type="button" class="btn" :aria-expanded="!!maps[item.id]" @click="maps[item.id] = !maps[item.id]">
              {{ maps[item.id] ? 'Hide Map' : 'View Map' }}
            </button>
          </div>
          <iframe
            v-if="maps[item.id]"
            class="mt-5 aspect-square w-full border border-gold xs:aspect-video"
            :src="mapEmbedUrl(item.venue.mapsQuery)"
            :title="`Map of ${item.venue.name}`"
            loading="lazy"
          />
        </article>
      </div>
    </div>
  </section>
</template>

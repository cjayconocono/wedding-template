<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSite } from '../../composables/useSite'
import { siteUrl } from '../../config/wedding'
import { buildIcs, googleCalendarUrl, outlookCalendarUrl, type CalendarEvent } from '../../utils/calendar'

defineProps<{ label?: string }>()
const { content } = useSite()
const menu = ref<HTMLDetailsElement>()

const event = computed<CalendarEvent>(() => {
  const c = content.value
  return {
    uid: 'ceremony-2027-07-17@itsdonnaberain',
    title: `${c.couple.first} & ${c.couple.second}'s Wedding`,
    start: c.ceremonyStart,
    end: c.calendarEnd,
    location: `${c.ceremony.name}, ${c.ceremony.address}`,
    description: [
      `Wedding ceremony at ${c.ceremonyTimeLabel} (Philippine time), ${c.ceremony.name} (${c.ceremony.alias}).`,
      `Reception: ${c.reception.name}, ${c.reception.address}.`,
      `${c.couple.hashtag} ${siteUrl}`,
    ].join('\n'),
  }
})

function download() {
  const url = URL.createObjectURL(new Blob([buildIcs(event.value)], { type: 'text/calendar;charset=utf-8' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'donna-and-rain-wedding.ics' })
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  menu.value?.removeAttribute('open')
}
</script>

<template>
  <details ref="menu" class="inline-block w-full max-w-xs text-center">
    <summary class="btn list-none [&::-webkit-details-marker]:hidden">{{ label ?? 'Add to Calendar' }}</summary>
    <ul class="card framed mx-auto mt-4 divide-y divide-champagne text-choco">
      <li><a class="item" :href="googleCalendarUrl(event)" target="_blank" rel="noopener noreferrer">Google Calendar</a></li>
      <li><button type="button" class="item" @click="download">Apple Calendar</button></li>
      <li><a class="item" :href="outlookCalendarUrl(event)" target="_blank" rel="noopener noreferrer">Outlook Calendar</a></li>
      <li><button type="button" class="item" @click="download">Download .ics file</button></li>
    </ul>
  </details>
</template>

<style scoped>
.item { display: block; width: 100%; padding: .75rem 1rem; min-height: 2.75rem; cursor: pointer; text-align: center; text-decoration: none; font-size: .9375rem; }
.item:hover { background: var(--color-cream); }
</style>

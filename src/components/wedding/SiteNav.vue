<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useSite } from '../../composables/useSite'
import type { SectionId } from '../../types/wedding'

const { sections } = useSite()
const open = ref(false)
const scrolled = ref(false)
const menuButton = ref<HTMLButtonElement>()

const links = computed(() =>
  ([
    ['invitation', 'Invitation'], ['story', 'Our Story'], ['venues', 'Venues'], ['timeline', 'Timeline'],
    ['entourage', 'Entourage'], ['attire', 'Attire'], ['gallery', 'Gallery'], ['gifts', 'Gifts'], ['faq', 'FAQ'],
  ] as [SectionId, string][]).filter(([id]) => sections.value[id]),
)

const onScroll = () => (scrolled.value = window.scrollY > window.innerHeight * 0.6)
const onKey = (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || !open.value) return
  open.value = false
  menuButton.value?.focus()
}
onMounted(() => {
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('keydown', onKey)
  onScroll()
})
onBeforeUnmount(() => {
  removeEventListener('scroll', onScroll)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <nav class="bar" :class="{ solid: scrolled || open }" aria-label="Wedding sections">
    <a href="#top" class="script text-2xl no-underline" @click="open = false">D &amp; R</a>
    <ul class="hidden items-center gap-5 lg:flex">
      <li v-for="[id, label] in links" :key="id"><a :href="`#${id}`" class="link">{{ label }}</a></li>
    </ul>
    <div class="flex items-center gap-2">
      <a v-if="sections.rsvp" href="#rsvp" class="btn btn-solid small" @click="open = false">RSVP</a>
      <button ref="menuButton" type="button" class="btn small lg:!hidden" :aria-expanded="open" aria-controls="site-menu" @click="open = !open">
        {{ open ? 'Close' : 'Menu' }}
      </button>
    </div>
    <ul v-show="open" id="site-menu" class="menu paper lg:!hidden">
      <li v-for="[id, label] in links" :key="id">
        <a :href="`#${id}`" class="link block py-3" @click="open = false">{{ label }}</a>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 40; display: flex; align-items: center; justify-content: space-between;
  gap: .75rem; padding: .4rem max(.9rem, env(safe-area-inset-right)) .4rem max(.9rem, env(safe-area-inset-left));
  transition: background var(--duration-fast), box-shadow var(--duration-fast);
}
.bar.solid { background: rgb(250 246 238 / .97); box-shadow: 0 1px 0 rgb(188 151 76 / .5); }
.link { font-family: var(--font-display); font-weight: 600; font-size: .8125rem; letter-spacing: .18em; text-transform: uppercase; text-decoration: none; }
.link:hover { color: var(--color-ink); }
.small { min-height: 2.75rem; padding: .35rem 1rem; font-size: .75rem; }
.menu { position: absolute; top: 100%; left: 0; right: 0; text-align: center; padding: .5rem 1rem 1.25rem; max-height: calc(100dvh - 4rem); overflow-y: auto; border-bottom: var(--hairline); }
</style>

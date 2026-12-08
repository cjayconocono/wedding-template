<script setup lang="ts">
import { watch } from 'vue'
import { useMusic } from '../../composables/useMusic'
import { useSite } from '../../composables/useSite'

const { content } = useSite()
const { playing, failed, play, pause } = useMusic()
// The "off" switch can arrive after the guest has already tapped Open Invitation.
watch(() => content.value.music.enabled, (enabled) => !enabled && pause(), { immediate: true })

const toggle = () => (playing.value ? pause() : play(content.value.music.src, content.value.music.volume))
</script>

<template>
  <button
    v-if="content.music.enabled && content.music.src && !failed"
    type="button"
    class="music"
    :aria-pressed="playing"
    aria-label="Background music"
    :title="content.music.title || 'Background music'"
    @click="toggle"
  >
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
      <path v-if="!playing" d="M3 3l18 18" />
    </svg>
  </button>
</template>

<style scoped>
.music {
  position: fixed; z-index: 45; right: max(1rem, env(safe-area-inset-right)); bottom: max(1rem, env(safe-area-inset-bottom));
  width: 3rem; height: 3rem; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
  background: var(--color-choco); color: var(--color-cream); border: 1px solid var(--color-gold); box-shadow: var(--shadow-paper);
}
</style>

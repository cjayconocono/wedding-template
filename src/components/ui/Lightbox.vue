<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { GalleryPhoto } from '../../types/wedding'

const props = defineProps<{ photos: readonly GalleryPhoto[]; start: number }>()
const emit = defineEmits<{ close: [] }>()

const dialog = ref<HTMLDialogElement>()
const index = ref(props.start)
const photo = computed(() => props.photos[index.value]!)
const step = (by: number) => (index.value = (index.value + by + props.photos.length) % props.photos.length)

let startX: number | null = null
const down = (event: PointerEvent) => (startX = event.clientX)
function up(event: PointerEvent) {
  if (startX === null) return
  const distance = event.clientX - startX
  startX = null
  if (Math.abs(distance) > 45) step(distance < 0 ? 1 : -1)
}

// Fetch the neighbours so swiping feels immediate.
watch(index, (i) => {
  for (const by of [1, -1]) {
    const next = props.photos[(i + by + props.photos.length) % props.photos.length]
    if (next) new Image().src = next.src
  }
}, { immediate: true })

// A modal <dialog> provides the focus trap, Esc to close and an inert background.
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    class="lightbox on-dark"
    aria-label="Photo viewer"
    @close="emit('close')"
    @keydown.left="step(-1)"
    @keydown.right="step(1)"
  >
    <div class="flex items-center justify-between gap-4 p-3">
      <p class="eyebrow" aria-live="polite">{{ index + 1 }} / {{ photos.length }}</p>
      <button type="button" class="btn" @click="dialog?.close()">Close</button>
    </div>
    <figure class="stage" @pointerdown="down" @pointerup="up" @pointercancel="startX = null">
      <Transition name="fade" mode="out-in">
        <img :key="photo.src" :src="photo.src" :alt="photo.alt" draggable="false" />
      </Transition>
      <figcaption v-if="photo.caption" class="mt-3 px-4 font-display text-lg italic">{{ photo.caption }}</figcaption>
    </figure>
    <div v-if="photos.length > 1" class="flex justify-center gap-4 p-4">
      <button type="button" class="btn" @click="step(-1)">Previous</button>
      <button type="button" class="btn" @click="step(1)">Next</button>
    </div>
  </dialog>
</template>

<style scoped>
.lightbox { width: 100vw; height: 100dvh; max-width: none; max-height: none; margin: 0; border: 0; padding: 0; background: #1f130c; }
.lightbox[open] { display: flex; flex-direction: column; }
.stage { flex: 1; min-height: 0; margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; touch-action: pan-y pinch-zoom; user-select: none; }
.stage img { max-width: 100%; min-height: 0; max-height: 100%; object-fit: contain; }
.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>

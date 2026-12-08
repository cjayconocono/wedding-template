<script setup lang="ts">
import { onMounted, ref } from 'vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog ref="dialog" :aria-label="title" @close="emit('close')">
    <div class="mb-3 flex items-center justify-between gap-3">
      <h2 style="margin: 0">{{ title }}</h2>
      <button type="button" class="abtn" @click="dialog?.close()">Close</button>
    </div>
    <slot />
  </dialog>
</template>

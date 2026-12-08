<script setup lang="ts" generic="T">
const props = defineProps<{ list: T[]; index: number; label: string }>()

function move(by: number) {
  const to = props.index + by
  if (to < 0 || to >= props.list.length) return
  const [item] = props.list.splice(props.index, 1)
  props.list.splice(to, 0, item!)
}
function remove() {
  if (confirm(`Remove this ${props.label}?`)) props.list.splice(props.index, 1)
}
</script>

<template>
  <div class="actions">
    <button type="button" class="abtn" :disabled="index === 0" :aria-label="`Move ${label} up`" @click="move(-1)">↑</button>
    <button type="button" class="abtn" :disabled="index === list.length - 1" :aria-label="`Move ${label} down`" @click="move(1)">↓</button>
    <button type="button" class="abtn danger" @click="remove">Remove</button>
  </div>
</template>

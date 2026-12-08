import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { getTimeLeft } from '../utils/time'

export function useCountdown(target: Ref<string>) {
  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => { timer = setInterval(() => (now.value = Date.now()), 1000) })
  onBeforeUnmount(() => clearInterval(timer))
  return computed(() => getTimeLeft(target.value, now.value))
}

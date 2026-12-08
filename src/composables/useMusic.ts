import { ref } from 'vue'

const playing = ref(false)
const failed = ref(false)
let audio: HTMLAudioElement | undefined

/** Call play() directly from a tap so mobile browsers allow it. */
export function useMusic() {
  function play(src: string, volume: number) {
    if (!src) return
    if (!audio) {
      audio = new Audio(src)
      audio.loop = true
      audio.preload = 'none'
      audio.addEventListener('play', () => (playing.value = true))
      audio.addEventListener('pause', () => (playing.value = false))
      audio.addEventListener('error', () => (failed.value = true))
    }
    audio.volume = Math.min(1, Math.max(0, volume))
    audio.play().catch(() => (playing.value = false))
  }
  const pause = () => audio?.pause()
  return { playing, failed, play, pause }
}

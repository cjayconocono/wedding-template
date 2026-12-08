<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useSite } from '../../composables/useSite'
import type { Wish } from '../../services/public'
import SectionHeading from '../ui/SectionHeading.vue'

const { state } = useSite()
const root = ref<HTMLElement>()
const wishes = ref<Wish[]>([])
const name = ref('')
const message = ref('')
const sent = ref(false)
const sending = ref(false)
const failure = ref('')
let observer: IntersectionObserver | undefined

// Read the wishes only if the guest actually scrolls this far.
async function load() {
  try {
    const { fetchWishes } = await import('../../services/public')
    wishes.value = await fetchWishes()
  } catch {
    wishes.value = []
  }
}
onMounted(() => {
  observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer?.disconnect()
    load()
  }, { rootMargin: '400px' })
  observer.observe(root.value!)
})
onBeforeUnmount(() => observer?.disconnect())

watch(() => state.invitation, async (invitation) => {
  if (!invitation) return
  name.value ||= invitation.displayName.slice(0, 80)
  const { hasSentWish } = await import('../../services/public')
  sent.value = await hasSentWish(state.token).catch(() => false)
}, { immediate: true })

async function submit() {
  failure.value = ''
  if (!name.value.trim() || !message.value.trim()) {
    failure.value = 'Please add your name and a message.'
    return
  }
  sending.value = true
  try {
    const { sendWish } = await import('../../services/public')
    await sendWish(state.token, name.value.trim(), message.value.trim())
    sent.value = true
  } catch {
    failure.value = 'We could not send your wish. Please try again.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section id="guestbook" ref="root" class="section paper" aria-labelledby="guestbook-title">
    <div class="wrap max-w-3xl">
      <SectionHeading id="guestbook-title" eyebrow="Leave us a note" title="Wedding Wishes" />

      <ul v-if="wishes.length" class="mb-10 columns-1 gap-4 xs:columns-2">
        <li v-for="wish in wishes" :key="wish.id" class="framed mb-5 break-inside-avoid bg-ivory p-5 text-center">
          <p class="whitespace-pre-line italic">“{{ wish.message }}”</p>
          <p class="eyebrow mt-3">{{ wish.name }}</p>
        </li>
      </ul>

      <div v-if="state.status === 'valid'" class="card framed mx-auto max-w-lg p-6 text-center">
        <p v-if="sent" role="status">Thank you. Your wish will appear once the couple has read it.</p>
        <form v-else class="space-y-4" novalidate @submit.prevent="submit">
          <label class="field"><span>Your name</span><input v-model="name" class="input" maxlength="80" /></label>
          <label class="field"><span>Your wish for us</span><textarea v-model="message" class="input" rows="3" maxlength="500" /></label>
          <p v-if="failure" class="error-text" role="alert">{{ failure }}</p>
          <button type="submit" class="btn btn-solid" :disabled="sending">{{ sending ? 'Sending…' : 'Send wish' }}</button>
        </form>
      </div>
      <p v-else class="text-center">Open your personal invitation link to leave a wish.</p>
    </div>
  </section>
</template>

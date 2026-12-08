<script setup lang="ts">
import { computed, ref } from 'vue'
import { vReveal } from '../../composables/reveal'
import { useSite } from '../../composables/useSite'
import { safeHttpsUrl } from '../../utils/url'
import SectionHeading from '../ui/SectionHeading.vue'

const { state } = useSite()
const links = computed(() => state.gifts.links.map((l) => ({ ...l, url: safeHttpsUrl(l.url) })).filter((l) => l.url))
const copied = ref('')

async function copy(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copied.value = value
    setTimeout(() => (copied.value = ''), 2500)
  } catch {
    window.prompt('Copy this number:', value) // some in-app browsers block the clipboard
  }
}
</script>

<template>
  <section id="gifts" class="section pina" aria-labelledby="gifts-title">
    <div class="wrap max-w-2xl text-center">
      <SectionHeading id="gifts-title" eyebrow="With gratitude" title="Gift Guide">
        <p class="whitespace-pre-line">{{ state.gifts.message }}</p>
      </SectionHeading>
      <div v-reveal class="flex flex-wrap justify-center gap-6">
        <div v-for="account in state.gifts.accounts" :key="account.accountNumber" class="card framed w-full max-w-xs p-6">
          <p class="eyebrow">{{ account.label }}</p>
          <p class="mt-2">{{ account.accountName }}</p>
          <p class="font-display text-2xl font-semibold break-all" style="font-variant-numeric: lining-nums">{{ account.accountNumber }}</p>
          <button type="button" class="btn mt-3" @click="copy(account.accountNumber)">
            {{ copied === account.accountNumber ? 'Copied' : 'Copy number' }}
          </button>
        </div>
      </div>
      <img v-if="state.gifts.qrImage" :src="state.gifts.qrImage" alt="Payment QR code" loading="lazy" class="card framed mx-auto mt-8 w-56 p-3" />
      <ul v-if="links.length" class="mt-8 flex flex-wrap justify-center gap-3">
        <li v-for="link in links" :key="link.url">
          <a class="btn" :href="link.url" target="_blank" rel="noopener noreferrer">{{ link.label }}</a>
        </li>
      </ul>
      <p class="sr-only" role="status">{{ copied ? 'Account number copied' : '' }}</p>
    </div>
  </section>
</template>

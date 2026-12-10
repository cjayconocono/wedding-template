<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AttireSection from '../components/wedding/AttireSection.vue'
import CountdownSection from '../components/wedding/CountdownSection.vue'
import EntourageSection from '../components/wedding/EntourageSection.vue'
import FaqSection from '../components/wedding/FaqSection.vue'
import GallerySection from '../components/wedding/GallerySection.vue'
import GiftSection from '../components/wedding/GiftSection.vue'
import GuestbookSection from '../components/wedding/GuestbookSection.vue'
import HeroSection from '../components/wedding/HeroSection.vue'
import IntroSplash from '../components/wedding/IntroSplash.vue'
import InvitationCover from '../components/wedding/InvitationCover.vue'
import InvitationMessage from '../components/wedding/InvitationMessage.vue'
import MusicButton from '../components/wedding/MusicButton.vue'
import RsvpSection from '../components/wedding/RsvpSection.vue'
import SiteFooter from '../components/wedding/SiteFooter.vue'
import SiteNav from '../components/wedding/SiteNav.vue'
import StorySection from '../components/wedding/StorySection.vue'
import TimelineSection from '../components/wedding/TimelineSection.vue'
import VenueSection from '../components/wedding/VenueSection.vue'
import { showDrafts, startSite, useSite } from '../composables/useSite'

startSite()
const { sections } = useSite()
const opened = ref(false)

// The 3-second welcome plays once per browser tab. Storage can be blocked (some in-app browsers), so never rely on it.
const INTRO_KEY = 'dr-intro-seen'
const seenIntro = () => {
  try { return sessionStorage.getItem(INTRO_KEY) === '1' } catch { return false }
}
const intro = ref(!seenIntro())
function introDone() {
  intro.value = false
  try { sessionStorage.setItem(INTRO_KEY, '1') } catch { /* private mode: it simply plays again next time */ }
}
const main = ref<HTMLElement>()

watch(opened, (value) => (document.documentElement.style.overflow = value ? '' : 'hidden'), { immediate: true })
onBeforeUnmount(() => (document.documentElement.style.overflow = ''))

async function reveal() {
  opened.value = true
  await nextTick()
  main.value?.focus({ preventScroll: true })
}
</script>

<template>
  <IntroSplash v-if="intro" @done="introDone" />
  <InvitationCover v-if="!opened" :waiting="intro" @opened="reveal" />
  <div :inert="!opened">
    <p v-if="showDrafts" class="draft">Development preview: drafts visible. Add ?live=1 for the guest view.</p>
    <SiteNav />
    <main ref="main" tabindex="-1" class="outline-none">
      <HeroSection />
      <InvitationMessage v-if="sections.invitation" />
      <CountdownSection v-if="sections.countdown" />
      <StorySection v-if="sections.story" />
      <VenueSection v-if="sections.venues" />
      <TimelineSection v-if="sections.timeline" />
      <EntourageSection v-if="sections.entourage" />
      <AttireSection v-if="sections.attire" />
      <GallerySection v-if="sections.gallery" />
      <GiftSection v-if="sections.gifts" />
      <FaqSection v-if="sections.faq" />
      <RsvpSection v-if="sections.rsvp" />
      <GuestbookSection v-if="sections.guestbook" />
    </main>
    <SiteFooter />
  </div>
  <MusicButton v-if="opened" />
</template>

<style scoped>
.draft { position: fixed; bottom: 0; left: 0; z-index: 50; margin: 0; padding: .2rem .6rem; font-size: .7rem; background: #462d20; color: #e8dcc5; }
</style>

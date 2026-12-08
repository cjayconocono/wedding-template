<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import ListControls from '../../components/admin/ListControls.vue'
import { describeError } from '../../composables/useGuests'
import { loadSite, publishSite, type SiteModel } from '../../services/admin'
import type { EntourageGroup, SectionId, TimelineIconName } from '../../types/wedding'
import { formatMembers, fromManilaInput, parseMembers, toManilaInput } from '../../utils/adminForms'
import { safeHttpsUrl } from '../../utils/url'

const ICONS: TimelineIconName[] = ['church', 'rings', 'camera', 'car', 'toast', 'dinner', 'cake', 'party', 'sendoff']
const SECTIONS: [SectionId, string][] = [
  ['invitation', 'Invitation message'], ['countdown', 'Countdown'], ['story', 'Love story'], ['venues', 'Venues'],
  ['timeline', 'Timeline'], ['entourage', 'Entourage'], ['attire', 'Attire'], ['gallery', 'Gallery'],
  ['gifts', 'Gift guide'], ['faq', 'FAQ'], ['rsvp', 'RSVP'], ['guestbook', 'Guestbook'],
]

const site = ref<SiteModel>()
const saved = ref('')
const busy = ref(false)
const failure = ref('')
const notice = ref('')

const dirty = computed(() => !!site.value && JSON.stringify(site.value) !== saved.value)
const content = computed(() => site.value!.content)

/** A textarea bound to a list of lines. */
const lines = (list: string[]) => list.join('\n')
const toLines = (event: Event) => (event.target as HTMLTextAreaElement).value.split('\n').map((l) => l.trim()).filter(Boolean)
const readMembers = (event: Event, group: EntourageGroup) =>
  (group.members = parseMembers((event.target as HTMLTextAreaElement).value, group.layout))
const newId = () => Math.random().toString(36).slice(2, 10)

async function load() {
  try {
    site.value = await loadSite()
    saved.value = JSON.stringify(site.value)
  } catch (e) {
    failure.value = describeError(e)
  }
}

async function publish() {
  failure.value = ''
  notice.value = ''
  const model = site.value!
  const badLink = model.gifts.links.find((l) => !safeHttpsUrl(l.url))
  if (badLink) return (failure.value = `Gift link "${badLink.label || badLink.url}" must start with https://`)
  model.content.timeline.forEach((event, i) => (event.order = i))
  model.content.entourage.forEach((group, i) => (group.order = i))
  busy.value = true
  try {
    // RSVP and guestbook switches belong to other pages: keep their latest values.
    model.settings = (await loadSite()).settings
    await publishSite(model)
    saved.value = JSON.stringify(model)
    notice.value = 'Published. Guests see the changes the next time they open the invitation.'
  } catch (e) {
    failure.value = describeError(e)
  } finally {
    busy.value = false
  }
}

const warnUnload = (event: BeforeUnloadEvent) => { if (dirty.value) event.preventDefault() }
onBeforeRouteLeave(() => !dirty.value || confirm('Leave without publishing your changes?'))
onMounted(() => {
  load()
  addEventListener('beforeunload', warnUnload)
})
onBeforeUnmount(() => removeEventListener('beforeunload', warnUnload))
</script>

<template>
  <h1>Wedding content</h1>
  <p v-if="failure" class="alert" role="alert">{{ failure }}</p>
  <p v-if="!site && !failure" role="status">Loading…</p>

  <form v-if="site" class="space-y-3 pb-24" @submit.prevent="publish">
    <details class="panel" open>
      <summary><strong>Date, time and venues</strong></summary>
      <div class="grid2 mt-3">
        <label class="alabel">Date shown to guests<input v-model="content.dateLabel" class="ainput" /></label>
        <label class="alabel">Ceremony time shown<input v-model="content.ceremonyTimeLabel" class="ainput" /></label>
        <label class="alabel">Ceremony start (countdown, calendar)
          <input :value="toManilaInput(content.ceremonyStart)" class="ainput" type="datetime-local" @change="content.ceremonyStart = fromManilaInput(($event.target as HTMLInputElement).value) || content.ceremonyStart" />
        </label>
        <label class="alabel">Calendar end time (estimate)
          <input :value="toManilaInput(content.calendarEnd)" class="ainput" type="datetime-local" @change="content.calendarEnd = fromManilaInput(($event.target as HTMLInputElement).value) || content.calendarEnd" />
        </label>
        <label class="alabel">Reception time<input v-model="content.receptionTime" class="ainput" placeholder="e.g. 6:30 PM" /></label>
        <label class="alabel">Theme<input v-model="content.theme" class="ainput" /></label>
      </div>
      <div v-for="venue in [content.ceremony, content.reception]" :key="venue === content.ceremony ? 'c' : 'r'">
        <h2>{{ venue === content.ceremony ? 'Ceremony' : 'Reception' }}</h2>
        <div class="grid2">
          <label class="alabel">Name<input v-model="venue.name" class="ainput" /></label>
          <label class="alabel">Also known as<input v-model="venue.alias" class="ainput" /></label>
          <label class="alabel">Address<input v-model="venue.address" class="ainput" /></label>
          <label class="alabel">Hall or room<input v-model="venue.hall" class="ainput" /></label>
          <label class="alabel">Google Maps search text<input v-model="venue.mapsQuery" class="ainput" /></label>
          <label class="alabel">Photo path<input v-model="venue.photo" class="ainput" placeholder="/images/church.webp" /></label>
        </div>
      </div>
    </details>

    <details class="panel">
      <summary><strong>Invitation wording and messages</strong></summary>
      <div class="grid2 mt-3">
        <label class="alabel">Opening line<input v-model="content.invitation.lead" class="ainput" /></label>
        <label class="alabel">Invitation line<input v-model="content.invitation.body" class="ainput" /></label>
        <label class="alabel">Bride’s parents (one per line)<textarea class="ainput" rows="2" :value="lines(content.invitation.brideParents)" @change="content.invitation.brideParents = toLines($event)" /></label>
        <label class="alabel">Groom’s parents (one per line)<textarea class="ainput" rows="2" :value="lines(content.invitation.groomParents)" @change="content.invitation.groomParents = toLines($event)" /></label>
        <label class="alabel">Verse or quote<textarea v-model="content.invitation.verse" class="ainput" rows="2" /></label>
        <label class="alabel">Verse source<input v-model="content.invitation.verseSource" class="ainput" /></label>
        <label class="alabel">Wedding-day message (countdown at zero)<textarea v-model="content.celebrationMessage" class="ainput" rows="2" /></label>
        <label class="alabel">Closing message<textarea v-model="content.closingMessage" class="ainput" rows="2" /></label>
        <label class="alabel">Coordinator name<input v-model="content.coordinator.name" class="ainput" /></label>
        <label class="alabel">Coordinator phone<input v-model="content.coordinator.phone" class="ainput" /></label>
      </div>
    </details>

    <details class="panel">
      <summary><strong>Timeline</strong> <span class="muted">{{ content.timeline.length }} events</span></summary>
      <ul class="rows mt-3">
        <li v-for="(event, i) in content.timeline" :key="event.id" class="panel" data-testid="timeline-editor">
          <div class="grid2">
            <label class="alabel">Time<input v-model="event.time" class="ainput" type="time" /></label>
            <label class="alabel">Event<input v-model="event.title" class="ainput" /></label>
            <label class="alabel">Description<input v-model="event.description" class="ainput" /></label>
            <label class="alabel">Icon<select v-model="event.icon" class="ainput"><option v-for="icon in ICONS" :key="icon">{{ icon }}</option></select></label>
          </div>
          <div class="actions justify-between">
            <span class="actions">
              <label class="check"><input v-model="event.visible" type="checkbox" /> Visible</label>
              <label class="check"><input v-model="event.confirmed" type="checkbox" /> Time confirmed</label>
            </span>
            <ListControls :list="content.timeline" :index="i" label="event" />
          </div>
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="content.timeline.push({ id: newId(), time: '12:00', title: 'New event', description: '', icon: 'party', order: content.timeline.length, visible: true, confirmed: false })">Add event</button>
    </details>

    <details class="panel">
      <summary><strong>Entourage</strong></summary>
      <p class="muted">One person per line. For pairs write <code>Name | Partner</code>. A role can be added after another <code>|</code>. Empty groups stay hidden.</p>
      <ul class="rows">
        <li v-for="(group, i) in content.entourage" :key="group.id" class="panel">
          <div class="grid2">
            <label class="alabel">Group title<input v-model="group.title" class="ainput" /></label>
            <label class="alabel">Layout<select v-model="group.layout" class="ainput"><option value="list">List</option><option value="pairs">Pairs</option></select></label>
          </div>
          <label class="alabel mt-2">Names<textarea class="ainput" rows="3" :aria-label="`Names for ${group.title}`" :value="formatMembers(group.members, group.layout)" @change="readMembers($event, group)" /></label>
          <div class="actions justify-between">
            <label class="check"><input v-model="group.visible" type="checkbox" /> Visible</label>
            <ListControls :list="content.entourage" :index="i" label="group" />
          </div>
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="content.entourage.push({ id: newId(), title: 'New group', layout: 'list', members: [], order: content.entourage.length, visible: true })">Add group</button>
    </details>

    <details class="panel">
      <summary><strong>Love story</strong></summary>
      <label class="alabel mt-3">Introduction<textarea v-model="content.storyIntro" class="ainput" rows="3" /></label>
      <ul class="rows mt-2">
        <li v-for="(item, i) in content.story" :key="item.id" class="panel">
          <div class="grid2">
            <label class="alabel">Title<input v-model="item.title" class="ainput" /></label>
            <label class="alabel">Date label<input v-model="item.dateLabel" class="ainput" /></label>
            <label class="alabel">Photo path<input v-model="item.photo" class="ainput" /></label>
          </div>
          <label class="alabel mt-2">Story<textarea v-model="item.body" class="ainput" rows="3" /></label>
          <div class="actions justify-between">
            <span class="actions">
              <label class="check"><input v-model="item.visible" type="checkbox" /> Visible</label>
              <label class="check"><input v-model="item.confirmed" type="checkbox" /> Ready to publish</label>
            </span>
            <ListControls :list="content.story" :index="i" label="milestone" />
          </div>
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="content.story.push({ id: newId(), title: 'New milestone', dateLabel: '', body: '', photo: '', visible: true, confirmed: false })">Add milestone</button>
    </details>

    <details class="panel">
      <summary><strong>Attire</strong></summary>
      <ul class="rows mt-3">
        <li v-for="(guide, i) in content.attire" :key="guide.id" class="panel">
          <label class="alabel">For<input v-model="guide.title" class="ainput" /></label>
          <div class="grid2 mt-2">
            <label class="alabel">Suggestions<textarea v-model="guide.suggestions" class="ainput" rows="2" /></label>
            <label class="alabel">Requirements or colours to avoid<textarea v-model="guide.requirement" class="ainput" rows="2" /></label>
          </div>
          <div class="actions justify-between">
            <label class="check"><input v-model="guide.visible" type="checkbox" /> Visible</label>
            <ListControls :list="content.attire" :index="i" label="attire card" />
          </div>
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="content.attire.push({ id: newId(), title: 'New group', suggestions: '', requirement: '', visible: true })">Add attire card</button>
    </details>

    <details class="panel">
      <summary><strong>Questions and answers</strong></summary>
      <p class="muted">Guests see a question only when it has an answer and is marked confirmed.</p>
      <ul class="rows">
        <li v-for="(item, i) in content.faqs" :key="item.id" class="panel" data-testid="faq-editor">
          <label class="alabel">Question<input v-model="item.question" class="ainput" /></label>
          <label class="alabel mt-2">Answer<textarea v-model="item.answer" class="ainput" rows="2" /></label>
          <div class="actions justify-between">
            <span class="actions">
              <label class="check"><input v-model="item.visible" type="checkbox" /> Visible</label>
              <label class="check"><input v-model="item.confirmed" type="checkbox" /> Confirmed</label>
            </span>
            <ListControls :list="content.faqs" :index="i" label="question" />
          </div>
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="content.faqs.push({ id: newId(), question: '', answer: '', visible: true, confirmed: false })">Add question</button>
    </details>

    <details class="panel">
      <summary><strong>Gift guide</strong></summary>
      <label class="check"><input v-model="site.gifts.enabled" type="checkbox" /> Show the gift guide, including any account details below, to everyone</label>
      <label class="alabel">Message<textarea v-model="site.gifts.message" class="ainput" rows="2" /></label>
      <h2>Accounts (GCash, bank)</h2>
      <ul class="rows">
        <li v-for="(account, i) in site.gifts.accounts" :key="i" class="panel">
          <div class="grid2">
            <label class="alabel">Label<input v-model="account.label" class="ainput" /></label>
            <label class="alabel">Account name<input v-model="account.accountName" class="ainput" /></label>
            <label class="alabel">Account number<input v-model="account.accountNumber" class="ainput" /></label>
          </div>
          <ListControls class="mt-2" :list="site.gifts.accounts" :index="i" label="account" />
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="site.gifts.accounts.push({ label: 'GCash', accountName: '', accountNumber: '' })">Add account</button>
      <h2>Registry links</h2>
      <ul class="rows">
        <li v-for="(link, i) in site.gifts.links" :key="i" class="panel">
          <div class="grid2">
            <label class="alabel">Label<input v-model="link.label" class="ainput" /></label>
            <label class="alabel">https:// link<input v-model="link.url" class="ainput" type="url" /></label>
          </div>
          <ListControls class="mt-2" :list="site.gifts.links" :index="i" label="link" />
        </li>
      </ul>
      <button type="button" class="abtn mt-2" @click="site.gifts.links.push({ label: '', url: '' })">Add link</button>
      <label class="alabel mt-3">QR image path<input v-model="site.gifts.qrImage" class="ainput" placeholder="/images/gcash-qr.png" /></label>
    </details>

    <details class="panel">
      <summary><strong>Section visibility</strong></summary>
      <div class="grid2 mt-2">
        <label v-for="[id, label] in SECTIONS" :key="id" class="check"><input v-model="content.sections[id]" type="checkbox" /> {{ label }}</label>
      </div>
      <label class="check"><input v-model="content.music.enabled" type="checkbox" /> Background music (when a track is installed)</label>
      <p class="muted">The guestbook also has to be opened on the Guestbook page. Empty sections hide themselves.</p>
    </details>

    <div class="panel actions fixed inset-x-0 bottom-0 z-10 justify-center rounded-none">
      <span class="muted" role="status">{{ notice || (dirty ? 'Unpublished changes' : 'No unpublished changes') }}</span>
      <button type="submit" class="abtn primary" :disabled="busy || !dirty">{{ busy ? 'Publishing…' : 'Publish changes' }}</button>
    </div>
  </form>
</template>

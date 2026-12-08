<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { describeError } from '../../composables/useGuests'
import { loadSite, loadWishes, moderateWish, publishSettings, type SiteModel, type WishEntry } from '../../services/admin'
import { formatManilaDate } from '../../utils/time'

const wishes = ref<WishEntry[]>([])
const site = ref<SiteModel>()
const filter = ref('all')
const failure = ref('')
const busy = ref(false)
const shown = computed(() => wishes.value.filter((w) => filter.value === 'all' || w.status === filter.value))

async function run(task: () => Promise<unknown>) {
  busy.value = true
  failure.value = ''
  try {
    await task()
  } catch (e) {
    failure.value = describeError(e)
  } finally {
    busy.value = false
  }
}
const reload = async () => { [wishes.value, site.value] = await Promise.all([loadWishes(), loadSite()]) }

const act = (entry: WishEntry, action: 'approved' | 'rejected' | 'hidden' | 'delete') => {
  if (action === 'delete' && !confirm(`Delete the wish from ${entry.name}? This cannot be undone.`)) return
  run(async () => {
    await moderateWish(entry, action)
    wishes.value = await loadWishes()
  })
}
const toggle = (enabled: boolean) => run(async () => {
  await publishSettings({ guestbookEnabled: enabled })
  site.value!.settings.guestbookEnabled = enabled
})

onMounted(() => run(reload))
</script>

<template>
  <h1>Guestbook</h1>
  <p v-if="failure" class="alert" role="alert">{{ failure }}</p>

  <div v-if="site" class="panel actions mb-3 justify-between">
    <label class="check">
      <input type="checkbox" :checked="site.settings.guestbookEnabled" :disabled="busy" @change="toggle(($event.target as HTMLInputElement).checked)" />
      Guestbook is open and approved wishes are shown
    </label>
    <label class="alabel">Show
      <select v-model="filter" class="ainput">
        <option value="all">All</option><option value="pending">Pending</option><option value="approved">Approved</option>
        <option value="rejected">Rejected</option><option value="hidden">Hidden</option>
      </select>
    </label>
  </div>

  <p v-if="!shown.length && !busy" class="muted">No wishes here.</p>
  <ul class="rows">
    <li v-for="wish in shown" :key="wish.token" class="panel">
      <div class="actions justify-between">
        <span><strong>{{ wish.name }}</strong> <span class="muted">{{ wish.createdAt && formatManilaDate(wish.createdAt, true) }}</span></span>
        <span class="badge" :class="{ ok: wish.status === 'approved', wait: wish.status === 'pending', no: wish.status === 'rejected' }">{{ wish.status }}</span>
      </div>
      <p class="my-2 whitespace-pre-line">{{ wish.message }}</p>
      <div class="actions">
        <button v-if="wish.status !== 'approved'" type="button" class="abtn primary" :disabled="busy" @click="act(wish, 'approved')">Approve</button>
        <button v-if="wish.status === 'approved'" type="button" class="abtn" :disabled="busy" @click="act(wish, 'hidden')">Hide</button>
        <button v-if="wish.status === 'pending'" type="button" class="abtn" :disabled="busy" @click="act(wish, 'rejected')">Reject</button>
        <button type="button" class="abtn danger" :disabled="busy" @click="act(wish, 'delete')">Delete</button>
      </div>
    </li>
  </ul>
</template>

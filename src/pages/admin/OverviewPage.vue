<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { describeError, useGuests } from '../../composables/useGuests'
import { exportBackup, loadWishes } from '../../services/admin'
import { downloadFile } from '../../utils/download'
import { computeStats } from '../../utils/stats'
import { formatManilaDate } from '../../utils/time'

const { guests, loading, error, refresh } = useGuests()
const pendingWishes = ref(0)
const failure = ref('')

const stats = computed(() => computeStats(guests.value))
const cards = computed(() => [
  { label: 'Invitations', value: stats.value.invitations, note: 'households or individuals' },
  { label: 'Invited seats', value: stats.value.seats, note: 'people allocated' },
  { label: 'Attending', value: stats.value.attending, note: 'people confirmed' },
  { label: 'Not attending', value: stats.value.declinedSeats, note: 'seats declined or unused' },
  { label: 'Awaiting reply', value: stats.value.pendingSeats, note: 'people, unconfirmed' },
  { label: 'Pending RSVPs', value: stats.value.pendingInvitations, note: 'invitations' },
  { label: 'Response rate', value: `${stats.value.responseRate}%`, note: 'of invitations' },
  { label: 'Wishes to review', value: pendingWishes.value, note: 'guestbook' },
])
const recent = computed(() =>
  guests.value
    .filter((g) => g.rsvp)
    .sort((a, b) => (b.rsvp!.updatedAt?.getTime() ?? 0) - (a.rsvp!.updatedAt?.getTime() ?? 0))
    .slice(0, 8),
)

async function backup() {
  failure.value = ''
  try {
    downloadFile(`wedding-backup-${new Date().toISOString().slice(0, 10)}.json`, await exportBackup(), 'application/json')
  } catch (e) {
    failure.value = describeError(e)
  }
}

onMounted(async () => {
  refresh()
  pendingWishes.value = (await loadWishes().catch(() => [])).filter((w) => w.status === 'pending').length
})
</script>

<template>
  <div class="actions mb-3 justify-between">
    <h1 style="margin: 0">Overview</h1>
    <div class="actions">
      <button type="button" class="abtn" :disabled="loading" @click="refresh">Refresh</button>
      <button type="button" class="abtn" @click="backup">Download backup</button>
    </div>
  </div>
  <p v-if="error || failure" class="alert" role="alert">{{ error || failure }}</p>

  <dl class="grid grid-cols-2 gap-2 md:grid-cols-4">
    <div v-for="card in cards" :key="card.label" class="panel" :data-testid="`stat-${card.label.toLowerCase().replace(/ /g, '-')}`">
      <dt class="muted">{{ card.label }}</dt>
      <dd class="m-0 text-2xl font-bold">{{ card.value }}</dd>
      <dd class="muted m-0">{{ card.note }}</dd>
    </div>
  </dl>

  <h2>Recent replies</h2>
  <p v-if="!recent.length" class="muted">No replies yet.</p>
  <ul class="rows">
    <li v-for="guest in recent" :key="guest.token" class="panel actions justify-between">
      <span><strong>{{ guest.displayName }}</strong> <span class="muted">{{ guest.rsvp!.updatedAt && formatManilaDate(guest.rsvp!.updatedAt, true) }}</span></span>
      <span class="badge" :class="guest.rsvp!.attending ? 'ok' : 'no'">{{ guest.rsvp!.attending ? `Attending (${guest.rsvp!.count})` : 'Declined' }}</span>
    </li>
  </ul>
</template>

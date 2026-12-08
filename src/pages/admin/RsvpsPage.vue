<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminDialog from '../../components/admin/AdminDialog.vue'
import { describeError, useGuests } from '../../composables/useGuests'
import { clearRsvp, loadSite, publishSettings, saveRsvp, type SiteModel } from '../../services/admin'
import type { GuestRecord, RsvpInput } from '../../types/records'
import { fromManilaInput, toManilaInput } from '../../utils/adminForms'
import { downloadCsv } from '../../utils/download'
import { attendanceCsv, cateringCsv, rsvpStatus } from '../../utils/reports'
import { normaliseRsvp, validateRsvp } from '../../utils/rsvp'
import { computeStats } from '../../utils/stats'

const { guests, error, refresh } = useGuests()
const site = ref<SiteModel>()
const deadline = ref('')
const filter = ref('')
const busy = ref(false)
const failure = ref('')
const notice = ref('')
const editing = ref<{ guest: GuestRecord; form: RsvpInput; names: string } | null>(null)
const formError = ref('')

const stats = computed(() => computeStats(guests.value))
const shown = computed(() =>
  guests.value
    .filter((g) => g.active && (!filter.value || rsvpStatus(g) === filter.value))
    .sort((a, b) => a.displayName.localeCompare(b.displayName)))

async function run(task: () => Promise<unknown>, done = '') {
  busy.value = true
  failure.value = ''
  notice.value = ''
  try {
    await task()
    notice.value = done
    return true
  } catch (e) {
    failure.value = describeError(e)
    return false
  } finally {
    busy.value = false
  }
}

const saveSettings = () => run(async () => {
  const { rsvpEnabled, allowRsvpEdits } = site.value!.settings
  await publishSettings({ rsvpEnabled, allowRsvpEdits, rsvpDeadline: fromManilaInput(deadline.value) })
}, 'RSVP settings published.')

function edit(guest: GuestRecord) {
  formError.value = ''
  const reply = guest.rsvp
  editing.value = {
    guest,
    names: reply?.attendeeNames.join('\n') ?? '',
    form: {
      attending: reply?.attending ?? true, count: reply?.count || guest.seats, attendeeNames: [],
      dietary: reply?.dietary ?? '', contact: reply?.contact ?? '', message: reply?.message ?? '',
    },
  }
}

async function save() {
  const { guest, form, names } = editing.value!
  const input = { ...form, attendeeNames: names.split('\n') }
  const problems = Object.values(validateRsvp(input, guest.seats))
  if (problems.length) return (formError.value = problems.join(' '))
  const ok = await run(async () => {
    await saveRsvp(guest.token, normaliseRsvp(input), guest.rsvp)
    await refresh()
  }, 'Reply updated.')
  if (ok) editing.value = null
  else formError.value = failure.value
}

function reset(guest: GuestRecord) {
  if (!confirm(`Remove the reply from ${guest.displayName} and mark them pending?`)) return
  run(async () => {
    await clearRsvp(guest.token)
    await refresh()
  }, 'Reply removed.')
}

onMounted(() => {
  refresh()
  run(async () => {
    site.value = await loadSite()
    deadline.value = toManilaInput(site.value.settings.rsvpDeadline)
  })
})
</script>

<template>
  <div class="actions mb-3 justify-between">
    <h1 style="margin: 0">RSVPs</h1>
    <div class="actions">
      <button type="button" class="abtn" @click="downloadCsv('attendance-report.csv', attendanceCsv(guests))">Export attendance</button>
      <button type="button" class="abtn" @click="downloadCsv('catering-headcount.csv', cateringCsv(guests))">Export catering headcount</button>
    </div>
  </div>

  <form v-if="site" class="panel mb-3" @submit.prevent="saveSettings">
    <div class="grid2 items-end">
      <label class="alabel">Reply deadline (Philippine time)<input v-model="deadline" class="ainput" type="datetime-local" /></label>
      <label class="check"><input v-model="site.settings.rsvpEnabled" type="checkbox" /> RSVP is open</label>
      <label class="check"><input v-model="site.settings.allowRsvpEdits" type="checkbox" /> Guests may change their reply</label>
      <button type="submit" class="abtn primary" :disabled="busy">Save RSVP settings</button>
    </div>
    <p class="muted mb-0">Leave the deadline empty for none. If you set one, also answer the RSVP deadline question under Content.</p>
  </form>

  <p v-if="error || failure" class="alert" role="alert">{{ error || failure }}</p>
  <p v-if="notice" class="notice mb-2" role="status">{{ notice }}</p>

  <div class="actions mb-2 justify-between">
    <p class="m-0"><strong>{{ stats.attending }}</strong> people attending · {{ stats.acceptedInvitations }} accepted, {{ stats.declinedInvitations }} declined, {{ stats.pendingInvitations }} pending invitations</p>
    <label class="alabel">Show
      <select v-model="filter" class="ainput"><option value="">All</option><option value="Attending">Accepted</option><option>Declined</option><option>Pending</option></select>
    </label>
  </div>

  <ul class="rows">
    <li v-for="guest in shown" :key="guest.token" class="panel" data-testid="rsvp-row">
      <div class="actions justify-between">
        <span>
          <strong>{{ guest.displayName }}</strong>
          <span class="badge ml-2" :class="{ ok: guest.rsvp?.attending, no: guest.rsvp && !guest.rsvp.attending, wait: !guest.rsvp }">
            {{ guest.rsvp?.attending ? `Attending ${guest.rsvp.count} of ${guest.seats}` : rsvpStatus(guest) }}
          </span>
        </span>
        <span class="actions">
          <button type="button" class="abtn" @click="edit(guest)">{{ guest.rsvp ? 'Edit reply' : 'Record reply' }}</button>
          <button v-if="guest.rsvp" type="button" class="abtn danger" :disabled="busy" @click="reset(guest)">Reset</button>
        </span>
      </div>
      <div v-if="guest.rsvp" class="muted whitespace-pre-line">
        <div v-if="guest.rsvp.attendeeNames.length">Names: {{ guest.rsvp.attendeeNames.join(', ') }}</div>
        <div v-if="guest.rsvp.dietary">Dietary: {{ guest.rsvp.dietary }}</div>
        <div v-if="guest.rsvp.contact">Contact: {{ guest.rsvp.contact }}</div>
        <div v-if="guest.rsvp.message">Message: {{ guest.rsvp.message }}</div>
      </div>
    </li>
  </ul>

  <AdminDialog v-if="editing" :title="`Reply for ${editing.guest.displayName}`" @close="editing = null">
    <form class="space-y-3" @submit.prevent="save">
      <label class="check"><input v-model="editing.form.attending" type="checkbox" /> Attending</label>
      <template v-if="editing.form.attending">
        <label class="alabel">Number attending (up to {{ editing.guest.seats }})<input v-model.number="editing.form.count" class="ainput" type="number" min="1" :max="editing.guest.seats" /></label>
        <label class="alabel">Names, one per line<textarea v-model="editing.names" class="ainput" rows="3" /></label>
        <label class="alabel">Dietary notes<textarea v-model="editing.form.dietary" class="ainput" rows="2" maxlength="500" /></label>
      </template>
      <label class="alabel">Contact<input v-model="editing.form.contact" class="ainput" maxlength="100" /></label>
      <label class="alabel">Message<textarea v-model="editing.form.message" class="ainput" rows="2" maxlength="500" /></label>
      <p v-if="formError" class="alert" role="alert">{{ formError }}</p>
      <button type="submit" class="abtn primary" :disabled="busy">Save reply</button>
    </form>
  </AdminDialog>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import AdminDialog from '../../components/admin/AdminDialog.vue'
import { describeError, useGuests } from '../../composables/useGuests'
import { createGuests, removeGuest, updateGuest } from '../../services/admin'
import { GUEST_CATEGORIES, INVITATION_TYPES, MAX_SEATS, type GuestRecord } from '../../types/records'
import { downloadCsv } from '../../utils/download'
import { IMPORT_COLUMNS, nameKey, parseGuestImport, type GuestDraft, type ImportResult } from '../../utils/guestImport'
import { guestListCsv, inviteLink, rsvpStatus } from '../../utils/reports'

const { guests, loading, error, refresh } = useGuests()
const filters = reactive({ search: '', category: '', status: '', sort: 'name' })
const busy = ref(false)
const failure = ref('')
const notice = ref('')
const editing = ref<{ token: string | null; draft: GuestDraft } | null>(null)
const formError = ref('')
const viewing = ref<GuestRecord | null>(null)
const preview = ref<ImportResult | null>(null)

const shown = computed(() => {
  const needle = filters.search.trim().toLowerCase()
  return guests.value
    .filter((g) =>
      (!needle || [g.displayName, g.email, g.phone, g.notes].some((v) => v.toLowerCase().includes(needle))) &&
      (!filters.category || g.category === filters.category) &&
      (!filters.status || rsvpStatus(g) === filters.status))
    .sort((a, b) =>
      filters.sort === 'seats' ? b.seats - a.seats
        : filters.sort === 'category' ? a.category.localeCompare(b.category) || a.displayName.localeCompare(b.displayName)
          : filters.sort === 'status' ? rsvpStatus(a).localeCompare(rsvpStatus(b))
            : a.displayName.localeCompare(b.displayName))
})
const duplicateName = computed(() => {
  const current = editing.value
  return !!current && guests.value.some((g) => g.token !== current.token && nameKey(g.displayName) === nameKey(current.draft.displayName))
})
const overAllocated = computed(() => {
  const current = editing.value
  const reply = guests.value.find((g) => g.token === current?.token)?.rsvp
  return !!current && !!reply && reply.count > current.draft.seats
})

const blank = (): GuestDraft => ({
  displayName: '', seats: 1, type: 'individual', message: '', active: true, category: 'Other guests', email: '', phone: '', notes: '',
})

function edit(guest?: GuestRecord) {
  formError.value = ''
  if (!guest) return (editing.value = { token: null, draft: blank() })
  const { token, rsvp: _rsvp, ...draft } = guest
  editing.value = { token, draft: { ...draft } }
}

async function run(task: () => Promise<unknown>, done: string) {
  busy.value = true
  failure.value = ''
  notice.value = ''
  try {
    await task()
    await refresh()
    notice.value = done
    return true
  } catch (e) {
    failure.value = describeError(e)
    return false
  } finally {
    busy.value = false
  }
}

async function save() {
  const { token, draft } = editing.value!
  draft.displayName = draft.displayName.trim()
  if (!draft.displayName) return (formError.value = 'Enter a name.')
  if (!Number.isInteger(draft.seats) || draft.seats < 1 || draft.seats > MAX_SEATS) return (formError.value = `Seats must be 1 to ${MAX_SEATS}.`)
  const ok = await run(() => (token ? updateGuest(token, draft) : createGuests([draft])), token ? 'Invitation saved.' : 'Invitation created.')
  if (ok) editing.value = null
  else formError.value = failure.value
}

const toggleActive = (guest: GuestRecord) => {
  const { token, rsvp: _rsvp, ...draft } = guest
  run(() => updateGuest(token, { ...draft, active: !guest.active }), guest.active ? 'Link deactivated.' : 'Link reactivated.')
}

function remove(guest: GuestRecord) {
  if (!confirm(`Delete ${guest.displayName}? Their link, reply and guestbook wish are removed permanently.`)) return
  run(() => removeGuest(guest.token), 'Invitation deleted.')
}

async function copyLink(guest: GuestRecord) {
  const link = inviteLink(location.origin, guest.token)
  try {
    await navigator.clipboard.writeText(link)
    notice.value = `Link for ${guest.displayName} copied.`
  } catch {
    window.prompt('Copy this link:', link)
  }
}

async function chooseFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (file.size > 500_000) return (failure.value = 'That file is too large. Keep it under 500 KB.')
  preview.value = parseGuestImport(await file.text(), guests.value.map((g) => g.displayName))
}

async function confirmImport() {
  const rows = preview.value!.rows
  if (await run(() => createGuests(rows), `${rows.length} invitations imported.`)) preview.value = null
}

const exportCsv = () => downloadCsv('guest-list.csv', guestListCsv(shown.value, location.origin))
const template = () => downloadCsv('guest-import-template.csv', IMPORT_COLUMNS.join(','))

onMounted(refresh)
</script>

<template>
  <div class="actions mb-3 justify-between">
    <h1 style="margin: 0">Guests</h1>
    <div class="actions">
      <button type="button" class="abtn primary" @click="edit()">New invitation</button>
      <label class="abtn">Import CSV<input type="file" accept=".csv,text/csv" class="sr-only" @change="chooseFile" /></label>
      <button type="button" class="abtn" @click="template">CSV template</button>
      <button type="button" class="abtn" :disabled="!shown.length" @click="exportCsv">Export CSV</button>
    </div>
  </div>

  <div class="panel grid2 mb-3">
    <label class="alabel">Search<input v-model="filters.search" class="ainput" type="search" placeholder="Name, email, phone, notes" /></label>
    <label class="alabel">Category
      <select v-model="filters.category" class="ainput"><option value="">All</option><option v-for="c in GUEST_CATEGORIES" :key="c">{{ c }}</option></select>
    </label>
    <label class="alabel">Status
      <select v-model="filters.status" class="ainput"><option value="">All</option><option>Pending</option><option>Attending</option><option>Declined</option><option>Inactive</option></select>
    </label>
    <label class="alabel">Sort by
      <select v-model="filters.sort" class="ainput"><option value="name">Name</option><option value="category">Category</option><option value="status">Status</option><option value="seats">Seats</option></select>
    </label>
  </div>

  <p v-if="error || failure" class="alert" role="alert">{{ error || failure }}</p>
  <p v-if="notice" class="notice mb-2" role="status">{{ notice }}</p>
  <p class="muted">{{ loading ? 'Loading…' : `${shown.length} of ${guests.length} invitations` }}</p>

  <ul class="rows">
    <li v-for="guest in shown" :key="guest.token" class="panel actions justify-between" data-testid="guest-row">
      <div class="min-w-0">
        <strong>{{ guest.displayName }}</strong>
        <span class="badge ml-2" :class="{ ok: rsvpStatus(guest) === 'Attending', no: rsvpStatus(guest) === 'Declined', wait: rsvpStatus(guest) === 'Pending' }">{{ rsvpStatus(guest) }}</span>
        <div class="muted">{{ guest.category }} · {{ guest.type }} · {{ guest.seats }} {{ guest.seats === 1 ? 'seat' : 'seats' }}</div>
      </div>
      <div class="actions">
        <button type="button" class="abtn" @click="copyLink(guest)">Copy link</button>
        <button type="button" class="abtn" @click="viewing = guest">View</button>
        <button type="button" class="abtn" @click="edit(guest)">Edit</button>
        <button type="button" class="abtn" :disabled="busy" @click="toggleActive(guest)">{{ guest.active ? 'Deactivate' : 'Activate' }}</button>
        <button type="button" class="abtn danger" :disabled="busy" @click="remove(guest)">Delete</button>
      </div>
    </li>
  </ul>

  <AdminDialog v-if="editing" :title="editing.token ? 'Edit invitation' : 'New invitation'" @close="editing = null">
    <form class="space-y-3" @submit.prevent="save">
      <label class="alabel">Guest or household name<input v-model="editing.draft.displayName" class="ainput" maxlength="100" /></label>
      <p v-if="duplicateName" class="muted">Another invitation already uses this name.</p>
      <div class="grid2">
        <label class="alabel">Seats (1 to {{ MAX_SEATS }})<input v-model.number="editing.draft.seats" class="ainput" type="number" min="1" :max="MAX_SEATS" /></label>
        <label class="alabel">Type<select v-model="editing.draft.type" class="ainput"><option v-for="t in INVITATION_TYPES" :key="t">{{ t }}</option></select></label>
        <label class="alabel">Category<select v-model="editing.draft.category" class="ainput"><option v-for="c in GUEST_CATEGORIES" :key="c">{{ c }}</option></select></label>
      </div>
      <p v-if="overAllocated" class="alert">Their current reply has more people than this. Correct it on the RSVPs page too.</p>
      <label class="alabel">Personal message shown to this guest<textarea v-model="editing.draft.message" class="ainput" rows="2" maxlength="500" /></label>
      <div class="grid2">
        <label class="alabel">Email (private)<input v-model="editing.draft.email" class="ainput" type="email" maxlength="120" /></label>
        <label class="alabel">Phone (private)<input v-model="editing.draft.phone" class="ainput" maxlength="40" /></label>
      </div>
      <label class="alabel">Notes (private)<textarea v-model="editing.draft.notes" class="ainput" rows="2" maxlength="500" /></label>
      <label class="check"><input v-model="editing.draft.active" type="checkbox" /> Invitation link is active</label>
      <p v-if="formError" class="alert" role="alert">{{ formError }}</p>
      <button type="submit" class="abtn primary" :disabled="busy">Save invitation</button>
    </form>
  </AdminDialog>

  <AdminDialog v-if="viewing" :title="viewing.displayName" @close="viewing = null">
    <dl class="space-y-2">
      <div v-for="[label, value] in [
        ['Status', rsvpStatus(viewing)], ['Seats', viewing.seats], ['Category', viewing.category], ['Email', viewing.email], ['Phone', viewing.phone],
        ['Notes', viewing.notes], ['Personal message', viewing.message], ['Attending', viewing.rsvp?.count], ['Names', viewing.rsvp?.attendeeNames.join(', ')],
        ['Dietary', viewing.rsvp?.dietary], ['Contact given', viewing.rsvp?.contact], ['Message to couple', viewing.rsvp?.message],
        ['Invitation link', inviteLink('', viewing.token)],
      ]" :key="String(label)">
        <dt class="muted">{{ label }}</dt>
        <dd class="m-0 break-all whitespace-pre-line">{{ value || value === 0 ? value : '—' }}</dd>
      </div>
    </dl>
  </AdminDialog>

  <AdminDialog v-if="preview" title="Check before importing" @close="preview = null">
    <p><strong>{{ preview.rows.length }}</strong> ready to import, <strong>{{ preview.duplicates.length }}</strong> duplicates skipped, <strong>{{ preview.errors.length }}</strong> rows with problems.</p>
    <p v-if="preview.duplicates.length" class="muted">Skipped: {{ preview.duplicates.join(', ') }}</p>
    <ul v-if="preview.errors.length" class="alert"><li v-for="e in preview.errors" :key="e.line">Row {{ e.line }}: {{ e.message }}</li></ul>
    <button type="button" class="abtn primary mt-3" :disabled="busy || !preview.rows.length" @click="confirmImport">Import {{ preview.rows.length }}</button>
  </AdminDialog>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useSite } from '../../composables/useSite'
import { isConfigured } from '../../services/env'
import type { RsvpInput } from '../../types/records'
import { LIMITS, normaliseRsvp, rsvpClosedReason, validateRsvp, type RsvpErrors } from '../../utils/rsvp'
import { formatManilaDate } from '../../utils/time'
import SectionHeading from '../ui/SectionHeading.vue'

const { state, setRsvp, retryInvitation } = useSite()

const form = reactive({ attending: null as boolean | null, count: 1, attendeeNames: [] as string[], dietary: '', contact: '', message: '' })
const errors = ref<RsvpErrors>({})
const failure = ref('')
const sending = ref(false)
const editing = ref(false)
const justSent = ref(false)
const result = ref<HTMLElement>()

const seats = computed(() => state.invitation?.seats ?? 1)
const closed = computed(() => rsvpClosedReason(state.settings, !!state.rsvp, Date.now()))
const deadline = computed(() => (state.settings.rsvpDeadline ? formatManilaDate(new Date(state.settings.rsvpDeadline), true) : ''))

// Start from the saved response, or from the full allocation.
watch(
  () => [state.invitation, state.rsvp] as const,
  ([invitation, rsvp]) => {
    if (!invitation || editing.value) return
    Object.assign(form, rsvp
      ? { attending: rsvp.attending, count: rsvp.count || 1, attendeeNames: [...rsvp.attendeeNames], dietary: rsvp.dietary, contact: rsvp.contact, message: rsvp.message }
      : { count: invitation.seats })
  },
  { immediate: true },
)

async function submit() {
  if (sending.value || !state.token) return
  failure.value = ''
  if (form.attending === null) {
    errors.value = { attending: 'Please choose whether you can attend.' }
    return
  }
  const input: RsvpInput = {
    ...form,
    attending: form.attending,
    attendeeNames: Array.from({ length: form.count }, (_, i) => form.attendeeNames[i] ?? ''),
  }
  errors.value = validateRsvp(input, seats.value)
  if (Object.keys(errors.value).length) return

  sending.value = true
  try {
    const { submitRsvp } = await import('../../services/public')
    setRsvp(await submitRsvp(state.token, normaliseRsvp(input), !!state.rsvp))
    editing.value = false
    justSent.value = true
    await nextTick()
    result.value?.focus()
  } catch (error) {
    failure.value = (error as { code?: string }).code === 'permission-denied'
      ? 'Your reply could not be accepted. RSVP may have closed or your invitation changed. Please refresh, or message the couple.'
      : 'We could not send your reply. Check your connection and try again.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section id="rsvp" class="section pina" aria-labelledby="rsvp-title">
    <div class="wrap max-w-xl">
      <SectionHeading id="rsvp-title" eyebrow="RSVP" title="Will You Join Us?">
        <p v-if="deadline">Please respond by {{ deadline }}.</p>
      </SectionHeading>

      <div class="card framed px-5 py-8 text-center xs:px-8">
        <p v-if="!isConfigured">Online RSVP will open soon. Please check back through your personal invitation link.</p>
        <p v-else-if="state.status === 'loading'" role="status">Finding your invitation…</p>
        <div v-else-if="state.status === 'error'">
          <p role="alert">We could not load your invitation. Please check your connection.</p>
          <button type="button" class="btn mt-4" @click="retryInvitation">Try again</button>
        </div>
        <p v-else-if="state.status === 'invalid'">
          This invitation link is not valid or is no longer active. Please check the link you were sent, or message the couple.
        </p>
        <p v-else-if="state.status === 'none'">
          To reply, please open the personal invitation link that Donna and Rain sent you.
        </p>

        <!-- Saved response -->
        <div v-else-if="state.rsvp && !editing" ref="result" tabindex="-1" data-testid="rsvp-summary">
          <p class="script text-4xl">{{ justSent ? 'Thank you!' : 'Your reply' }}</p>
          <p class="mt-3 text-lg" role="status">
            <template v-if="state.rsvp.attending">
              We have <strong>{{ state.rsvp.count }}</strong> {{ state.rsvp.count === 1 ? 'seat' : 'seats' }} confirmed. We can’t wait to celebrate with you.
            </template>
            <template v-else>You have let us know you can’t make it. You will be missed.</template>
          </p>
          <ul v-if="state.rsvp.attendeeNames.length" class="mt-3 font-display text-xl">
            <li v-for="name in state.rsvp.attendeeNames" :key="name">{{ name }}</li>
          </ul>
          <p v-if="state.rsvp.updatedAt" class="hint mt-3">Last updated {{ formatManilaDate(state.rsvp.updatedAt, true) }}</p>
          <button v-if="!closed" type="button" class="btn mt-5" @click="editing = true">Change my reply</button>
          <p v-else class="hint mt-4">Need to change it? Please message the couple.</p>
        </div>

        <p v-else-if="closed">
          {{ closed === 'deadline' ? 'The RSVP deadline has passed.' : 'RSVP is closed at the moment.' }} Please message the couple.
        </p>

        <form v-else-if="state.invitation" class="space-y-5" novalidate @submit.prevent="submit">
          <p class="font-display text-2xl">{{ state.invitation.displayName }}</p>
          <fieldset :aria-describedby="errors.attending ? 'attending-error' : undefined">
            <legend class="sr-only">Will you attend?</legend>
            <div class="grid gap-3 xs:grid-cols-2">
              <label class="choice">
                <input v-model="form.attending" type="radio" name="attending" :value="true" />
                <span>Joyfully accept</span>
              </label>
              <label class="choice">
                <input v-model="form.attending" type="radio" name="attending" :value="false" />
                <span>Regretfully decline</span>
              </label>
            </div>
            <p v-if="errors.attending" id="attending-error" class="error-text" role="alert">{{ errors.attending }}</p>
          </fieldset>

          <template v-if="form.attending">
            <label class="field">
              <span>Number attending (up to {{ seats }})</span>
              <select v-model.number="form.count" class="input" :aria-invalid="!!errors.count">
                <option v-for="n in seats" :key="n" :value="n">{{ n }}</option>
              </select>
              <span v-if="errors.count" class="error-text" role="alert">{{ errors.count }}</span>
            </label>
            <fieldset class="space-y-2 text-left">
              <legend class="mb-1 text-sm font-semibold">Names of those attending (optional)</legend>
              <input v-for="n in Math.min(form.count, seats)" :key="n" v-model="form.attendeeNames[n - 1]" class="input" :maxlength="LIMITS.name" :aria-label="`Guest ${n} name`" :placeholder="`Guest ${n}`" autocomplete="off" />
              <p v-if="errors.attendeeNames" class="error-text" role="alert">{{ errors.attendeeNames }}</p>
            </fieldset>
            <label class="field">
              <span>Dietary restrictions or food allergies (optional)</span>
              <textarea v-model="form.dietary" class="input" rows="2" :maxlength="LIMITS.dietary" />
            </label>
          </template>

          <label class="field">
            <span>Contact number or email (optional)</span>
            <input v-model="form.contact" class="input" :maxlength="LIMITS.contact" />
            <span class="hint">Seen only by the couple and their coordinators.</span>
          </label>
          <label class="field">
            <span>Message to the couple (optional)</span>
            <textarea v-model="form.message" class="input" rows="3" :maxlength="LIMITS.message" />
          </label>

          <p v-if="failure" class="error-text" role="alert">{{ failure }}</p>
          <div class="flex flex-wrap justify-center gap-3">
            <button type="submit" class="btn btn-solid" :disabled="sending">{{ sending ? 'Sending…' : 'Send reply' }}</button>
            <button v-if="editing" type="button" class="btn" :disabled="sending" @click="editing = false">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.choice { display: flex; align-items: center; justify-content: center; gap: .6rem; min-height: 3.25rem; padding: .5rem; border: 1px solid #a38b6c; cursor: pointer; font-family: var(--font-display); font-size: 1.15rem; font-weight: 600; }
.choice:has(input:checked) { background: var(--color-cream); border-color: var(--color-choco); box-shadow: inset 0 0 0 1px var(--color-choco); }
.choice input { width: 1.1rem; height: 1.1rem; accent-color: var(--color-choco); }
</style>

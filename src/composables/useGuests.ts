import { ref } from 'vue'
import { loadGuests } from '../services/admin'
import type { GuestRecord } from '../types/records'

const guests = ref<GuestRecord[]>([])
const loading = ref(false)
const error = ref('')

export const describeError = (e: unknown) =>
  (e as { code?: string }).code === 'permission-denied'
    ? 'Permission denied. Check that this account is listed under administrators.'
    : 'Something went wrong. Check your connection and try again.'

async function refresh() {
  loading.value = true
  error.value = ''
  try {
    guests.value = await loadGuests()
  } catch (e) {
    error.value = describeError(e)
  } finally {
    loading.value = false
  }
}

export const useGuests = () => ({ guests, loading, error, refresh })

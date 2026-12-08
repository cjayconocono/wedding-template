<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { isConfigured } from '../../services/env'
import type { Session } from '../../services/admin'
import '../../assets/admin.css'

const session = shallowRef<Session | { state: 'loading' }>({ state: 'loading' })
const email = ref('')
const password = ref('')
const failure = ref('')
const busy = ref(false)
let stop: (() => void) | undefined

document.title = 'Admin | ItsDonnaBeRain'
if (isConfigured) {
  import('../../services/admin').then(({ watchSession }) => (stop = watchSession((s) => (session.value = s))))
}
onBeforeUnmount(() => stop?.())

async function submit() {
  failure.value = ''
  busy.value = true
  try {
    const { signIn } = await import('../../services/admin')
    await signIn(email.value.trim(), password.value)
    password.value = ''
  } catch (error) {
    const code = (error as { code?: string }).code
    failure.value = code === 'auth/too-many-requests'
      ? 'Too many attempts. Wait a few minutes and try again.'
      : code === 'auth/network-request-failed'
        ? 'No connection. Check your internet and try again.'
        : 'Email or password is incorrect.'
  } finally {
    busy.value = false
  }
}

const signOut = async () => (await import('../../services/admin')).logout()
</script>

<template>
  <div class="admin">
    <main v-if="!isConfigured" class="mx-auto max-w-md p-6">
      <h1>Admin is not connected yet</h1>
      <p>Add the Firebase settings described in <code>docs/FIREBASE_DEPLOYMENT.md</code>, then rebuild.</p>
    </main>

    <p v-else-if="session.state === 'loading'" class="p-6" role="status">Checking your sign-in…</p>

    <main v-else-if="session.state === 'signed-out'" class="mx-auto max-w-sm p-6">
      <h1>Wedding admin sign in</h1>
      <form class="panel space-y-3" @submit.prevent="submit">
        <label class="alabel">Email<input v-model="email" class="ainput" type="email" autocomplete="username" required /></label>
        <label class="alabel">Password<input v-model="password" class="ainput" type="password" autocomplete="current-password" required /></label>
        <p v-if="failure" class="alert" role="alert">{{ failure }}</p>
        <button type="submit" class="abtn primary w-full" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
      </form>
      <p class="muted mt-3">Accounts are created by the couple in the Firebase console. There is no public sign-up.</p>
    </main>

    <main v-else-if="session.state === 'unauthorised'" class="mx-auto max-w-md p-6">
      <h1>Not authorised</h1>
      <p>{{ session.email }} is signed in but is not an administrator of this wedding.</p>
      <button type="button" class="abtn mt-4" @click="signOut">Sign out</button>
    </main>

    <template v-else>
      <header class="border-b border-[#e0d7c9] bg-white">
        <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2">
          <strong>ItsDonnaBeRain admin</strong>
          <div class="actions">
            <span class="muted hidden sm:inline">{{ session.email }}</span>
            <button type="button" class="abtn" @click="signOut">Sign out</button>
          </div>
        </div>
        <nav class="mx-auto flex max-w-5xl flex-wrap gap-1 px-4 pb-2" aria-label="Admin pages">
          <RouterLink v-for="[to, label] in [['/admin', 'Overview'], ['/admin/guests', 'Guests'], ['/admin/rsvps', 'RSVPs'], ['/admin/content', 'Content'], ['/admin/guestbook', 'Guestbook']]" :key="to" :to="to" class="abtn" exact-active-class="primary">
            {{ label }}
          </RouterLink>
        </nav>
      </header>
      <main class="mx-auto max-w-5xl px-4 py-5">
        <RouterView />
      </main>
    </template>
  </div>
</template>

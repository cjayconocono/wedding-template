import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { expect, test as base, type Page } from '@playwright/test'
import { doc, getDoc, setDoc, type DocumentData } from 'firebase/firestore'

export const PROJECT = 'demo-itsdonnaberain'
export const TOKEN = 'E2eInvitationToken0001'
export const ADMIN = { email: 'admin@example.test', password: 'local-testing-only' }

let env: RulesTestEnvironment | undefined
const environment = async () =>
  (env ??= await initializeTestEnvironment({ projectId: PROJECT, firestore: { host: '127.0.0.1', port: 8085 } }))

export async function reset() {
  await (await environment()).clearFirestore()
  await fetch(`http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })
}

export async function seed(path: string, data: DocumentData) {
  await (await environment()).withSecurityRulesDisabled(async (ctx) => { await setDoc(doc(ctx.firestore(), path), data) })
}

export async function read(path: string): Promise<DocumentData | undefined> {
  let data: DocumentData | undefined
  await (await environment()).withSecurityRulesDisabled(async (ctx) => { data = (await getDoc(doc(ctx.firestore(), path))).data() })
  return data
}

export async function seedInvitation(token = TOKEN, over: DocumentData = {}) {
  await seed(`invitations/${token}`, { displayName: 'Test Household', seats: 3, type: 'family', message: 'So happy to have you.', active: true, ...over })
}

export async function createUser(email: string, password: string, admin: boolean) {
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, returnSecureToken: true }),
  })
  const { localId } = (await response.json()) as { localId: string }
  if (admin) await seed(`administrators/${localId}`, {})
}

export const settings = (over: DocumentData = {}) => ({
  content: {}, rsvpEnabled: true, rsvpDeadline: null, allowRsvpEdits: true, guestbookEnabled: false, giftsEnabled: false, ...over,
})

export async function openInvitation(page: Page, query = '') {
  await page.goto(`/${query}`)
  await page.getByRole('button', { name: 'Open Invitation' }).click()
  await expect(page.getByRole('dialog', { name: /Donna/ })).toBeHidden({ timeout: 10_000 }) // the opening takes ~4.5 s
}

/** Every test fails on a script error or a Content-Security-Policy violation. */
export const INTRO_KEY = 'dr-intro-seen'

export const test = base.extend<{ problems: string[]; intro: boolean }>({
  // The 3-second welcome intro is skipped (as for a returning visitor) unless a spec turns it on.
  intro: [false, { option: true }],
  page: async ({ page, intro }, use) => {
    if (!intro) await page.addInitScript((key) => sessionStorage.setItem(key, '1'), INTRO_KEY)
    await use(page)
  },
  problems: [
    async ({ page }, use) => {
      const problems: string[] = []
      page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`))
      page.on('console', (m) => {
        if (/Content.Security.Policy/i.test(m.text())) problems.push(m.text())
      })
      await use(problems)
      expect(problems).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

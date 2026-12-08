// Local development only. With `npm run emulators` running, creates a test
// administrator and one sample invitation. Never touches a real project.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc } from 'firebase/firestore'

const email = 'admin@example.test'
const password = 'local-testing-only'
const token = 'SampleInvitationToken1'

const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password, returnSecureToken: true }),
})
const { localId, error } = await response.json()
if (error) console.log(`Admin account: ${error.message}`)

const env = await initializeTestEnvironment({ projectId: 'demo-itsdonnaberain', firestore: { host: '127.0.0.1', port: 8085 } })
await env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore()
  if (localId) await setDoc(doc(db, 'administrators', localId), {})
  await setDoc(doc(db, 'invitations', token), { displayName: 'Sample Household', seats: 3, type: 'family', message: '', active: true })
  await setDoc(doc(db, 'guests', token), { category: 'Other guests', email: '', phone: '', notes: 'Local sample' })
})
await env.cleanup()
console.log(`Admin:  http://localhost:5183/admin  (${email} / ${password})`)
console.log(`Invite: http://localhost:5183/?invite=${token}`)

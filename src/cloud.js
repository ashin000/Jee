import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  getAuth,
  onIdTokenChanged,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  reload,
} from 'firebase/auth'
export const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
})
export const auth = getAuth(app)
export const emulate =
  import.meta.env.DEV &&
  import.meta.env.VITE_USE_EMULATORS === 'true' &&
  app.options.projectId === 'demo-jeegen'
if (emulate) connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
export const observe = (listener) =>
  onIdTokenChanged(auth, (user) =>
    listener(
      user && {
        uid: user.uid,
        email: user.email,
        verified: user.emailVerified,
        token: () => user.getIdToken(),
      },
    ),
  )
export const google = () => signInWithPopup(auth, new GoogleAuthProvider())
export const login = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const reset = (email) => sendPasswordResetEmail(auth, email)
export const logout = () => signOut(auth)
export const resend = () => sendEmailVerification(auth.currentUser)
export async function register(email, password) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  await sendEmailVerification(user)
}
export async function refresh() {
  const user = auth.currentUser
  await reload(user)
  await user.getIdToken(true)
  if (!user.emailVerified) throw new Error('Unverified')
}

import { useEffect, useRef, useState } from 'react'
import { initial, loadSession, storageKey } from './session.js'
import { applyRecords } from './records.js'

export function Root({ App }) {
  const [account, setAccount] = useState({ loading: __CLOUD_ENABLED__ })
  useEffect(() => {
    if (!__CLOUD_ENABLED__) return
    let disposed = false,
      stop
    import('./cloud.js')
      .then((cloud) => {
        if (disposed) return
        let version = 0
        stop = cloud.observe(async (user) => {
          const current = ++version
          if (!user?.verified) {
            setAccount({ cloud, user })
            return
          }
          try {
            const sync = await import('./sync.js')
            if (!disposed && version === current) setAccount({ cloud, user, sync })
          } catch {
            if (!disposed && version === current) setAccount({ cloud, user, unavailable: true })
          }
        })
      })
      .catch(() => {
        if (!disposed) setAccount({ unavailable: true })
      })
    return () => {
      disposed = true
      stop?.()
    }
  }, [])
  if (account.loading) return <div className="connecting">Opening JEEgen…</div>
  const uid = account.sync ? account.user.uid : null
  return <App key={uid || 'guest'} account={account} uid={uid} />
}

// Guests keep V1 local storage. For students, only send explicit user actions
// to Firestore. Listener updates must never trigger a second write.
export function useStudyData({ sync, unavailable }, uid) {
  const key = uid ? storageKey + ':' + uid : storageKey
  const [status, setStatus] = useState(unavailable ? 'Sync unavailable' : 'Connecting…')
  const [data, render] = useState(() => loadSession(key))
  const state = useRef(data)
  function setData(action) {
    const before = state.current
    const next = typeof action === 'function' ? action(before) : action
    state.current = next
    render(next)
    if (uid) sync.save(uid, before, next).catch(() => setStatus('Sync failed'))
  }
  useEffect(() => {
    if (uid)
      return sync.listen(
        uid,
        (changes) => {
          state.current = applyRecords(state.current, changes)
          render(state.current)
        },
        setStatus,
      )
  }, [uid, sync])
  const [storageError, setStorageError] = useState(false)
  useEffect(() => {
    try {
      const local = uid
        ? { ...initial, active: data.active, filters: data.filters, mock: data.mock }
        : data
      localStorage.setItem(key, JSON.stringify(local))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
    document.documentElement.dataset.theme = data.settings.dark ? 'dark' : 'light'
  }, [data, key, uid])
  return { data, setData, storageError, status }
}

export function Account({ account, status }) {
  const { cloud, user } = account
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [create, setCreate] = useState(false)
  const [note, setNote] = useState('')
  const [working, setWorking] = useState(false)
  async function run(action, message = '') {
    setWorking(true)
    setNote('')
    try {
      await action()
      setNote(message)
    } catch (error) {
      setNote(
        {
          'auth/invalid-credential': 'Check your email and password.',
          'auth/email-already-in-use': 'This email already has an account. Sign in instead.',
          'auth/weak-password': 'Choose a stronger password.',
          'auth/popup-closed-by-user': 'Sign-in cancelled.',
          'auth/too-many-requests': 'Too many tries. Please wait before retrying.',
        }[error.code] ||
          'Could not complete this action. Check your connection and account verification.',
      )
    } finally {
      setWorking(false)
    }
  }
  if (!cloud)
    return (
      <p className="helptext">
        {account.unavailable ? 'Cloud login is unavailable. ' : ''}Guest practice stays in this browser.
        Clearing site data removes guest progress.
      </p>
    )
  return (
    <section className="account">
      <h3>Study account</h3>
      {user ? (
        <>
          <p>
            {user.email} · {user.verified ? status : 'Verification needed'}
          </p>
          {account.unavailable && (
            <p className="helptext">
              Sync could not load. Guest practice is available. Reload when connected to reopen your
              account.
            </p>
          )}
          {!user.verified && (
            <>
              <p className="helptext">
                Open the verification link in your email. Until you verify, practice stays in the guest
                profile.
              </p>
              <button
                disabled={working}
                className="text-btn"
                onClick={() => run(cloud.resend, 'Check your email for the verification link.')}
              >
                Resend link
              </button>{' '}
              <button disabled={working} className="text-btn" onClick={() => run(cloud.refresh)}>
                I verified my email
              </button>
            </>
          )}
          <button className="text-btn" disabled={working} onClick={() => run(cloud.logout)}>
            Sign out
          </button>
        </>
      ) : (
        <form
          className="settings"
          onSubmit={(e) => {
            e.preventDefault()
            run(() => (create ? cloud.register : cloud.login)(email.trim(), password))
          }}
        >
          <p className="helptext">
            Sign in to sync chats, bookmarks, settings and results. Guest history stays separate. This
            browser caches account data, so use a trusted device.
          </p>
          <button
            type="button"
            disabled={working}
            className="text-btn"
            onClick={() => run(cloud.google)}
          >
            Continue with Google
          </button>
          <label>
            Email
            <input
              required
              autoComplete="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength={6}
              autoComplete={create ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <div className="dialog-actions">
            <button type="button" className="text-btn" onClick={() => setCreate(!create)}>
              {create ? 'Use existing account' : 'New account'}
            </button>
            <button disabled={working} className="primary">
              {create ? 'Create account' : 'Sign in'}
            </button>
          </div>
          {!create && (
            <button
              type="button"
              className="text-btn"
              disabled={working || !email}
              onClick={() =>
                run(
                  () => cloud.reset(email.trim()),
                  'If this email is registered, look for a password reset link.',
                )
              }
            >
              Reset password
            </button>
          )}
        </form>
      )}
      {note && <p role="status">{note}</p>}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import {
  X,
  ChevronRight,
  Search,
  BookOpen,
  Bookmark,
  ArrowUpRight,
  MessageSquare,
  Target,
  Flame,
  Trash2,
  FolderSearch,
} from 'lucide-react'
import { subjectsFor, topicsFor } from '../engine/index.js'
import { Solution } from './Practice.jsx'

import { MockSetup, Revision } from './Study.jsx'
import { Account } from '../account.jsx'

const titles = {
  mock: 'Mock test',
  plan: 'Revision plan',
  account: 'Sign in & sync',
  tutor: 'AI tutor',
  topics: 'Topic library',
  progress: 'My progress',
  search: 'Search chats',
  bookmarks: 'Bookmarks',
  settings: 'Profile & settings',
  delete: 'Delete chat?',
  help: 'How to use JEEgen',
}

export default function Dialogs({
  modal,
  close,
  data,
  summary,
  practice,
  selectChat,
  updateProfile,
  removeChat,
  save,
  retry,
  ask,
  startMock,
  askPlan,
  account,
  status,
  open,
}) {
  const { exam } = data.filters
  const subjects = subjectsFor(exam)
  const topics = topicsFor(exam)
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState(modal.subject || 'All subjects')
  const [name, setName] = useState(data.settings.name)
  const [goal, setGoal] = useState(data.settings.goal)
  const match = (t) => t.toLowerCase().includes(query.toLowerCase().trim())
  const matches = data.chats.filter(
    (c) =>
      match(c.title) ||
      c.turns.some((t) => match(t.prompt) || t.questions?.some((q) => match(q.text) || match(q.topic))),
  )
  const list = topics.filter(
    (t) =>
      (filter === 'All subjects' || filter === t.subject) &&
      (match(t.name) || match(t.subject) || (t.strand && match(t.strand)) || t.aliases.some(match)),
  )
  const bookmarks = data.bookmarks.filter(
    (b) => match(b.q.topic) || match(b.q.text) || match(b.q.subject),
  )
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    el.querySelector('input')?.focus()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      aria-labelledby="dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="dialog-heading">
          <h2 id="dialog-title">{titles[modal.type]}</h2>
          <button className="icon" onClick={close} aria-label="Close dialog">
            <X size={19} />
          </button>
        </div>
        {['search', 'topics', 'bookmarks'].includes(modal.type) && (
          <div className="search">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                {
                  search: 'Search titles or questions',
                  topics: 'Find a topic',
                  bookmarks: 'Search saved questions',
                }[modal.type]
              }
              aria-label="Search"
            />
          </div>
        )}
        {modal.type === 'topics' && (
          <>
            <div className="tabs">
              {['All subjects', ...subjects].map((s) => (
                <button key={s} aria-pressed={s === filter} onClick={() => setFilter(s)}>
                  {s === 'All subjects' ? 'All' : s}
                </button>
              ))}
            </div>
            <p className="helptext">
              {exam} · Choose a topic for {data.filters.count} practice questions.
            </p>
          </>
        )}
        <div className="dialog-body">
          {modal.type === 'plan' && <Revision data={data} drill={practice} askPlan={askPlan} />}
          {modal.type === 'mock' && <MockSetup config={data.filters} start={startMock} />}
          {modal.type === 'account' && <Account account={account} status={status} />}
          {modal.type === 'tutor' && (
            <div className="guide">
              <p>
                {__STANDALONE__
                  ? 'This offline edition includes practice, hints, mocks and revision. AI conversations need the connected app.'
                  : 'The AI tutor has not been connected on this device.'}
              </p>
              <h3>For the project owner</h3>
              <p>
                In the project folder, run <code>npm run setup</code> to enter your Groq key privately.
                Start <code>npm run dev</code> and reopen the app. Hosted setup is in the project
                README.
              </p>
              <p>
                Keep API keys out of chat. The tutor can explain answers in English, Tamil or Tanglish.
              </p>
              <button className="primary" onClick={() => open('topics')}>
                Practice offline
              </button>
            </div>
          )}
          {modal.type === 'topics' && (
            <>
              {subjects.map((s) => {
                const items = list.filter((t) => t.subject === s)
                if (!items.length) return null
                return (
                  <div className={'chapter ' + s} key={s}>
                    <h3>{s}</h3>
                    {items.map((t) => (
                      <button key={t.name} className="list-row" onClick={() => practice(t)}>
                        <span>{t.name}</span>
                        {t.strand && <small>{t.strand}</small>}
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                )
              })}
              {!list.length && (
                <Empty icon={FolderSearch} text="No matching topics. Try another subject or keyword." />
              )}
            </>
          )}
          {modal.type === 'search' && (
            <>
              {matches.map((c) => (
                <button key={c.id} className="list-row" onClick={() => selectChat(c.id)}>
                  <MessageSquare size={17} />
                  <span>{c.title}</span>
                  <small>
                    {new Date(c.updated).toLocaleDateString(undefined, {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </small>
                  <ChevronRight size={16} />
                </button>
              ))}
              {!matches.length && (
                <Empty
                  icon={MessageSquare}
                  text={
                    data.chats.length
                      ? 'No matching chats.'
                      : 'Start a chat to see your questions here.'
                  }
                />
              )}
            </>
          )}
          {modal.type === 'bookmarks' && (
            <>
              {bookmarks.map((b) => (
                <div key={b.q.id} className="saved-card">
                  <div className="saved-head">
                    <strong>{b.q.topic}</strong>
                    <button
                      className="icon saved"
                      aria-label="Remove bookmark"
                      onClick={() => save(b.q, b.config)}
                    >
                      <Bookmark size={17} fill="currentColor" />
                    </button>
                  </div>
                  <p>{b.q.text}</p>
                  <details>
                    <summary>View solution</summary>
                    <Solution q={b.q} />
                    <b>Answer · {b.q.answer}</b>
                  </details>
                  <button className="text-btn" onClick={() => retry(b, [b.q], b.q.topic)}>
                    Practice again
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              ))}
              {!bookmarks.length && (
                <Empty
                  icon={Bookmark}
                  text={
                    query
                      ? 'No matching bookmarks.'
                      : 'Bookmark a question during practice to revisit it here.'
                  }
                />
              )}
            </>
          )}
          {modal.type === 'progress' && (
            <>
              <div className="today">
                <div>
                  <Target size={20} />
                  <strong>Daily goal</strong>
                  <span>
                    {summary.today} / {data.settings.goal}
                  </span>
                </div>
                <progress value={summary.today} max={data.settings.goal} />
                <div>
                  <Flame size={16} />
                  {summary.streak} day streak
                  <button className="text-btn" onClick={() => open('settings')}>
                    Edit goal
                  </button>
                </div>
              </div>
              <div className="stat-grid">
                {[
                  ['Attempted', summary.total],
                  ['Correct', summary.correct],
                  ['Accuracy', summary.total ? summary.accuracy + '%' : '—'],
                ].map(([l, v]) => (
                  <div key={l}>
                    <b>{v}</b>
                    {l}
                  </div>
                ))}
              </div>
              <h3>{exam} accuracy by subject</h3>
              {summary.subjects.map((s) => (
                <div className={'subject-progress ' + s.name} key={s.name}>
                  <div>
                    <strong>{s.name}</strong>
                    <span>
                      {s.correct} / {s.total} correct
                    </span>
                  </div>
                  <progress value={s.correct} max={s.total || 1} />
                </div>
              ))}
              <p className="helptext">
                Only submitted answers count towards your goal and accuracy. Revealing a solution skips
                that question.
              </p>
              <button className="text-btn" onClick={() => open('plan')}>
                Open revision plan <ArrowUpRight size={14} />
              </button>
            </>
          )}
          {modal.type === 'settings' && (
            <form
              className="settings"
              onSubmit={(e) => {
                e.preventDefault()
                updateProfile({ name: name.trim() || 'Student', goal: Number(goal) })
              }}
            >
              <label>
                Display name
                <input required maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Daily question goal
                <input
                  min="1"
                  max="150"
                  type="number"
                  required
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </label>
              <p className="helptext">
                {account.sync
                  ? 'Signed in · ' + status + '. Your settings apply on your other devices too.'
                  : 'Guest history stays in this browser. Clearing site data removes it.'}
              </p>
              <div className="dialog-actions">
                <button type="button" className="text-btn" onClick={close}>
                  Cancel
                </button>
                <button className="primary" type="submit">
                  Save changes
                </button>
              </div>
            </form>
          )}
          {modal.type === 'delete' && (
            <>
              <p>
                This removes “{modal.chat.title}” from{' '}
                {account.sync ? 'your study account' : 'this browser'}. Your bookmarks and practice
                statistics will stay.
              </p>
              <div className="dialog-actions">
                <button className="text-btn" onClick={close}>
                  Cancel
                </button>
                <button className="primary danger" onClick={() => removeChat(modal.chat.id)}>
                  <Trash2 size={15} />
                  Delete chat
                </button>
              </div>
            </>
          )}
          {modal.type === 'help' && (
            <div className="guide">
              <p>
                Choose your exam, difficulty, format and set size. Enter a topic or leave the prompt
                empty to practice with the filters.
              </p>
              {[
                '3 hard MCQs on current electricity',
                '5 NEET MCQs on genetics',
                'JEE Advanced calculus',
              ].map((t) => (
                <button key={t} className="list-row" onClick={() => ask(t)}>
                  {t}
                  <ArrowUpRight size={16} />
                </button>
              ))}
              <h3>Keep the conversation going</h3>
              <p>
                Try “hint”, “explain question 2”, “next”, “make it harder” or “more like this”. You can
                also send A–D or type a numerical answer.
              </p>
              <h3>How it works</h3>
              <p>
                The offline library covers {topics.length} topics in {exam}. Choose NEET UG for Biology
                or JEE for Mathematics. The exercises are original practice material. Round numerical
                results to two decimals.
              </p>
              <button className="primary" onClick={() => open('topics')}>
                <BookOpen size={16} />
                Browse topics
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  )
}
function Empty({ icon: Icon, text }) {
  return (
    <div className="empty">
      <Icon size={28} />
      <p>{text}</p>
    </div>
  )
}

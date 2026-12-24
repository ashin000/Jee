import mark from '../assets/mark.svg?inline'
import tutor from '../assets/tutor.svg?inline'
import Physics from '../assets/physics.svg?inline'
import Chemistry from '../assets/chemistry.svg?inline'
import Biology from '../assets/biology.svg?inline'
import Mathematics from '../assets/mathematics.svg?inline'
import { useState, useRef, useEffect } from 'react'
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Check,
  RefreshCw,
  Layers3,
  ChartNoAxesColumnIncreasing,
  ListChecks,
  Copy,
  X,
  Menu,
  Moon,
  Sun,
  PanelLeft,
  Search,
  BookOpen,
  Bookmark,
  ChartColumn,
  MessageSquare,
  Settings,
  Trash2,
  Trophy,
  Sparkles,
  ChevronRight,
  CircleHelp,
  Plus,
  Timer,
  CalendarDays,
  Square,
  UserRound,
} from 'lucide-react'
import { levels, subjectsFor, topics, exams } from '../engine/index.js'
import { dayKey } from '../session.js'

export function MenuSelect({
  label,
  value,
  options,
  icon: Icon,
  onSelect,
  display,
  className = '',
  description,
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false)
    }
    const key = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        ref.current?.querySelector('button').focus()
      }
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('focusin', close)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('focusin', close)
      window.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <div className={`select ${className}`} ref={ref}>
      <button
        type="button"
        aria-label={label + ', ' + (display || value)}
        aria-expanded={open}
        className="select-btn"
        onClick={() => setOpen(!open)}
      >
        {Icon && <Icon size={16} />}
        <span>{display || value}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="pop">
          <div className="pop-title">{label}</div>
          <div className="pop-options">
            {options.map((option, i) => (
              <button
                type="button"
                key={option}
                className={value === option ? 'chosen' : ''}
                aria-pressed={value === option}
                onClick={() => {
                  onSelect(option)
                  setOpen(false)
                }}
              >
                <span>
                  {option}
                  {description && <small>{description[i]}</small>}
                </span>
                {option === value && <Check size={15} />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export function Sidebar({
  data,
  open,
  close,
  newChat,
  selectChat,
  removeChat,
  daily,
  signedIn,
  status,
}) {
  const { name } = data.settings
  const challenge = data.chats.find(
    (c) => c.daily === dayKey() && c.turns[0].config.exam === data.filters.exam,
  )?.turns[0]
  const done = challenge?.questions.filter((q) => q.result).length || 0
  return (
    <aside className="sidebar" aria-label="Study navigation">
      <div className="brandrow">
        <button className="brand" onClick={newChat}>
          <img alt="" src={mark} />
          JEE<span>gen</span>
        </button>
        <button className="icon" title="Close sidebar" aria-label="Close sidebar" onClick={close}>
          <PanelLeft size={19} />
        </button>
      </div>
      <button className="new-chat" onClick={newChat}>
        <Plus size={20} strokeWidth={2.2} /> New chat
      </button>
      <nav>
        {[
          [Search, 'Search chats', 'search'],
          [BookOpen, 'Topic library', 'topics'],
          [Timer, 'Mock test', 'mock'],
          [CalendarDays, 'Revision plan', 'plan'],
          [Bookmark, 'Bookmarks', 'bookmarks'],
          [ChartColumn, 'My progress', 'progress'],
        ].map(([Icon, text, key]) => (
          <button key={key} onClick={() => open(key)} title={text}>
            <Icon size={18} />
            {text}
            {key === 'bookmarks' && data.bookmarks.length > 0 && (
              <span className="counter">{data.bookmarks.length}</span>
            )}
            {key === 'search' && <kbd>Ctrl K</kbd>}
          </button>
        ))}
      </nav>
      <div className="history">
        <h2>Recent chats</h2>
        {data.chats.length ? (
          <div className="chats">
            {data.chats.map((c) => (
              <div key={c.id} className={`chatlink ${c.id === data.active ? 'current' : ''}`}>
                <button title={c.title} onClick={() => selectChat(c.id)}>
                  <MessageSquare size={15} />
                  <span>{c.title}</span>
                </button>
                <button
                  className="icon"
                  aria-label={'Delete ' + c.title}
                  title="Delete chat"
                  onClick={() => removeChat(c)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p>Your chats will appear here.</p>
        )}
      </div>
      <div className="side-bottom">
        <button className="daily" onClick={daily}>
          <span className="trophy">
            <Trophy size={22} strokeWidth={2} fill="#ffcf54" />
          </span>
          <span>
            <strong>Daily challenge</strong>
            <small>
              {done === 3
                ? 'Completed today'
                : challenge
                  ? `${done} of 3 complete`
                  : '3 questions · 3 subjects'}
            </small>
          </span>
          <ChevronRight size={16} />
        </button>
        {__CLOUD_ENABLED__ && (
          <button className="sync-link" onClick={() => open('account')}>
            <UserRound size={15} />
            {signedIn ? 'Account · ' + status : 'Sign in to sync'}
          </button>
        )}
        <button className="profile" onClick={() => open('settings')} aria-label="Profile and settings">
          <span className="avatar">{name[0].toUpperCase()}</span>
          <span>
            <strong>{name}</strong>
            <small>{data.filters.exam} aspirant</small>
          </span>
          <Settings size={18} />
        </button>
      </div>
    </aside>
  )
}

export function Header({ toggle, collapsed, settings, changeTheme, summary, open, config, change }) {
  const percent = 100 * Math.min(1, summary.today / settings.goal)
  return (
    <header className="topbar">
      <button
        className={`icon menu-toggle ${collapsed ? 'expanded' : ''}`}
        onClick={toggle}
        aria-label="Open sidebar"
      >
        <Menu size={21} />
      </button>
      <div className="exam-tabs" role="group" aria-label="Practice mode">
        {exams.map((exam) => (
          <button
            key={exam}
            aria-label={exam}
            aria-pressed={config.exam === exam}
            onClick={() => change({ exam })}
          >
            {exam === 'JEE Advanced' ? (
              <>
                <span>JEE </span>Advanced
              </>
            ) : (
              exam
            )}
          </button>
        ))}
      </div>
      <div className="top-actions">
        <button
          className="goal"
          aria-label={`Daily goal, ${summary.today} of ${settings.goal}. See progress`}
          onClick={() => open('progress')}
        >
          <span className="ring" style={{ '--fill': percent + '%' }}>
            <span>{percent === 100 && <Check size={12} strokeWidth={3} />}</span>
          </span>
          <span>Daily goal</span>
          <strong>
            {summary.today}/{settings.goal}
          </strong>
        </button>
        <span className="separator" />
        <button
          aria-label={settings.dark ? 'Light mode' : 'Dark mode'}
          title={settings.dark ? 'Light mode' : 'Dark mode'}
          className="icon"
          onClick={changeTheme}
        >
          {settings.dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>
        <button aria-label="Help" title="Help" className="icon" onClick={() => open('help')}>
          <CircleHelp size={19} />
        </button>
      </div>
    </header>
  )
}

export function Composer({
  inputRef,
  config,
  change,
  text,
  setText,
  send,
  active,
  busy,
  model,
  toggleModel,
  language,
  languageChange,
  stop,
}) {
  useEffect(() => {
    const input = inputRef.current
    if (input) {
      const fit = () => {
        input.style.height = 'auto'
        input.style.height = Math.min(input.scrollHeight, 128) + 'px'
      }
      fit()
      window.addEventListener('resize', fit)
      return () => window.removeEventListener('resize', fit)
    }
  }, [text, active])
  const submit = () => {
    if (!busy) send(text)
  }
  return (
    <form
      className={'composer ' + (model ? 'with-model' : '')}
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className={'tutor-toggle ' + (model ? 'enabled' : '')}>
        <button type="button" className="topic-chip" aria-pressed={model} onClick={toggleModel}>
          <Sparkles size={14} />
          AI tutor{model ? ' on' : ''}
        </button>
        {model && (
          <>
            <select
              aria-label="Tutor language"
              disabled={busy}
              value={language}
              onChange={(e) => languageChange(e.target.value)}
            >
              {['English', 'Tamil', 'Tanglish'].map((l) => (
                <option key={l}>{l}</option>
              ))}
            </select>
            <small>Shares your prompt, exercise and recent chat with AI. Check its answers.</small>
          </>
        )}
      </div>
      {config.topics.length > 0 && (
        <button
          className="topic-chip"
          onClick={() => change({ topics: [] })}
          type="button"
          title="Clear topic"
        >
          <span>
            {config.topics.length > 2 ? config.topics.length + ' topics' : config.topics.join(' + ')}
          </span>
          <X size={13} />
        </button>
      )}
      <textarea
        ref={inputRef}
        value={text}
        disabled={busy}
        maxLength={600}
        aria-label={config.exam === 'NEET UG' ? 'Ask for NEET questions' : 'Ask for JEE questions'}
        placeholder={
          busy
            ? 'Waiting for your model…'
            : model
              ? 'Ask the AI tutor for a set or explanation…'
              : active
                ? 'Ask for a hint, solution or more…'
                : config.exam === 'NEET UG'
                  ? 'Try “5 MCQs on photosynthesis”'
                  : 'Try “5 MCQs on rotational motion”'
        }
        rows={1}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault()
            submit()
          }
        }}
      />
      <div className="controls">
        <div className="filters">
          <MenuSelect
            label="Subject"
            icon={Layers3}
            value={config.subject}
            options={['All subjects', ...subjectsFor(config.exam)]}
            onSelect={(subject) => change({ subject, topics: [] })}
          />
          <MenuSelect
            label="Difficulty"
            icon={ChartNoAxesColumnIncreasing}
            value={config.difficulty}
            options={levels}
            onSelect={(difficulty) => change({ difficulty })}
          />
          {config.exam === 'NEET UG' ? (
            <span className="fixed-format" title="NEET practice uses single-answer MCQs">
              <ListChecks size={16} />
              MCQ
            </span>
          ) : (
            <MenuSelect
              label="Question type"
              icon={ListChecks}
              value={config.type}
              options={['MCQ', 'Numerical', 'Mixed']}
              onSelect={(type) => change({ type })}
            />
          )}
          <MenuSelect
            label="Questions per set"
            icon={Copy}
            className="count"
            value={config.count}
            display={config.count + ' Q' + (config.count === 1 ? '' : 's')}
            options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
            onSelect={(count) => change({ count })}
          />
        </div>
        {busy ? (
          <button type="button" className="send" aria-label="Stop AI response" onClick={stop}>
            <Square size={15} fill="currentColor" />
          </button>
        ) : (
          <button
            type="submit"
            className="send"
            aria-label="Generate questions"
            title="Generate questions"
            disabled={busy}
          >
            <ArrowUp size={23} strokeWidth={2.4} />
          </button>
        )}
      </div>
    </form>
  )
}

const art = { Physics, Chemistry, Mathematics, Biology }
export function Welcome({ children, practice, exam }) {
  const starters = [
    'Rotational Motion',
    'Chemical Bonding',
    exam === 'NEET UG' ? 'Photosynthesis' : 'Definite Integrals',
  ]
  const [picks, setPicks] = useState(() => starters.map((name) => topics.find((t) => t.name === name)))
  const shuffle = () =>
    setPicks(
      picks.map((p) => {
        const others = topics.filter((t) => t.subject === p.subject && t !== p)
        return others[Math.floor(Math.random() * others.length)]
      }),
    )
  return (
    <div className="welcome">
      <div className="home-inner">
        <img className="tutor" alt="" src={tutor} />
        <h1>
          What do you want to <span>practice?</span>
        </h1>
        <p className="tagline">Generate {exam} questions with hints and step-by-step solutions.</p>
        {children}
        <section className="quick" aria-labelledby="quick-title">
          <div className="section-title">
            <h2 id="quick-title">Quick practice</h2>
            <button onClick={shuffle}>
              <RefreshCw size={14} />
              Shuffle
            </button>
          </div>
          <div className="quick-grid">
            {picks.map((t) => (
              <button key={t.name} onClick={() => practice(t)} className={'quick-card ' + t.subject}>
                <img src={art[t.subject]} alt="" />
                <span className="subject-label">{t.subject}</span>
                <strong>{t.name}</strong>
                <ArrowUpRight size={18} strokeWidth={2.2} />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

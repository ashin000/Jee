import mark from './assets/mark.svg?inline'
import { useState, useEffect, useRef, useMemo, useLayoutEffect } from 'react'
import { flushSync } from 'react-dom'
import { BookOpen, ChevronDown, CircleAlert } from 'lucide-react'
import { Header, Sidebar, Composer, Welcome } from './components/Home.jsx'
import { Question, Sheet, letters } from './components/Practice.jsx'
import Dialogs from './components/Dialogs.jsx'
import { defaults, interpret, uid, topics } from './engine/index.js'
import {
  loadSession,
  addTurn,
  changeTurn,
  dayKey,
  getSummary,
  latestSet,
  redo,
  startSet,
  storageKey,
  submit,
  toggleSaved,
} from './session.js'

const messages = {
  unknown:
    'I couldn’t match that request to a practice topic. Pick a chapter below, or try “5 hard MCQs on probability”.',
  help: 'I can generate JEE practice sets, check answers and walk you through solutions. Try a topic below or choose one from the library.',
  count: 'Choose between 1 and 10 questions per set. You can ask for more in the same chat.',
  original:
    'I generate original practice problems. I don’t have an archive of official past papers. Choose a topic to practice a similar skill.',
}

export default function App() {
  const [data, setData] = useState(loadSession)
  const [text, setText] = useState('')
  const [model, setModel] = useState(false)
  const [busy, setBusy] = useState(false)
  const request = useRef(null)
  function cancelRequest() {
    request.current?.abort()
    request.current = null
    setBusy(false)
  }
  const [modal, setModal] = useState(null)
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [toast, setToast] = useState('')
  const [sheet, setSheet] = useState(null)
  const [storageError, setStorageError] = useState(false)
  const [day, setDay] = useState(() => dayKey())
  const [expanded, setExpanded] = useState(null)
  const timer = useRef()
  const input = useRef(null)
  const feed = useRef(null)
  const active = data.chats.find((c) => c.id === data.active)
  const last = latestSet(active)
  const config = data.filters
  const stats = useMemo(() => getSummary(data.attempts), [data.attempts, day])
  const notify = (message) => {
    clearTimeout(timer.current)
    setToast(message)
    timer.current = setTimeout(() => setToast(''), 3000)
  }
  const open = (type, extra = {}) => {
    setDrawer(false)
    setModal({ type, ...extra })
  }
  const close = () => {
    setModal(null)
    setDrawer(false)
  }
  const change = (patch) => setData((prev) => ({ ...prev, filters: { ...prev.filters, ...patch } }))
  function updateProfile(patch) {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
    close()
  }
  function selectChat(id) {
    cancelRequest()
    setModel(false)
    const found = data.chats.find((c) => c.id === id)
    setData({
      ...data,
      active: id,
      filters: latestSet(found)?.config || { ...defaults, exam: config.exam },
    })
    setText('')
    setExpanded(null)
    close()
  }
  const newChat = () => {
    selectChat(null)
    if (window.innerWidth > 720) setTimeout(() => input.current?.focus(), 20)
  }
  const toggle = () =>
    window.matchMedia('(max-width: 900px)').matches ? setDrawer((v) => !v) : setCollapsed((v) => !v)
  function removeChat(id) {
    cancelRequest()
    const isActive = id === data.active
    setData({
      ...data,
      chats: data.chats.filter((c) => c.id !== id),
      active: isActive ? null : data.active,
      filters: isActive ? { ...defaults, exam: config.exam } : config,
    })
    close()
    notify('Chat deleted')
  }
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data))
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
    document.documentElement.dataset.theme = data.settings.dark ? 'dark' : 'light'
  }, [data])
  useEffect(() => {
    const tick = setInterval(() => setDay(dayKey()), 30000)
    return () => {
      clearInterval(tick)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    function shortcuts(e) {
      if (e.key === 'Escape' && drawer) setDrawer(false)
      if (modal) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('search')
      }
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [modal, drawer])
  useLayoutEffect(() => {
    const box = feed.current
    if (box) {
      const last = box.querySelector('.turn:last-child')
      box.scrollTop = last ? last.offsetTop - box.offsetTop - 6 : 0
    }
  }, [active?.id, active?.turns.length])
  function jump(id, target) {
    requestAnimationFrame(() => {
      const el = document.getElementById('turn-' + id)
      const node = target ? el?.querySelector(target) : el
      const box = feed.current
      if (!node || !box) return
      if (
        node.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom ||
        node.getBoundingClientRect().top < box.getBoundingClientRect().top
      )
        node.scrollIntoView({ block: target ? 'nearest' : 'start', behavior: 'instant' })
    })
  }
  function update(turn, patch) {
    setData((prev) => changeTurn(prev, turn.id, patch))
    jump(turn.id, patch.solution || patch.hint ? '.q-actions' : null)
  }
  function answer(turn, value, reveal = false) {
    if (turn.questions[turn.index].result) return
    setData((prev) =>
      changeTurn(submit(prev, turn, value, reveal), turn.id, { solution: reveal, summary: false }),
    )
    jump(turn.id, '.q-actions')
  }
  function save(q, prefs) {
    const already = data.bookmarks.some((b) => b.q.id === q.id)
    setData((prev) => toggleSaved(prev, q, prefs))
    notify(already ? 'Bookmark removed' : 'Question bookmarked')
  }
  function begin(prefs, prompt = '', options = {}) {
    cancelRequest()
    try {
      setData(startSet(data, prefs, prompt, options))
      setText('')
      setExpanded(null)
      close()
    } catch (err) {
      notify(err.message)
    }
  }
  function practice(t) {
    begin({ ...config, subject: t.subject, topics: [t.name] })
  }
  function daily() {
    const existing = data.chats.find((c) => c.daily === day)
    if (existing) {
      selectChat(existing.id)
      return
    }
    begin({ ...defaults, count: 3, type: 'Mixed' }, 'Start today’s daily challenge.', {
      daily: day,
      title: 'Daily challenge',
      fresh: true,
    })
  }
  function retry(turn, questions, title) {
    cancelRequest()
    setData(redo(data, turn, questions, title))
    setExpanded(null)
    setText('')
    close()
  }
  function printSet(turn) {
    flushSync(() => setSheet(turn))
    window.print()
    setSheet(null)
  }
  async function askTutor(prompt, preferences) {
    if (busy) return
    close()
    const controller = new AbortController()
    request.current = controller
    const q = last?.questions[last.index]
    const context = q
      ? JSON.stringify({
          exercise: q.text,
          choices: q.options,
          answer: q.answer,
          steps: q.steps,
          previousReply: active.turns.at(-1)?.message?.slice(0, 800),
        }).slice(0, 4800)
      : active?.turns.at(-1)?.message?.slice(0, 1200)
    const prefs = preferences || interpret(prompt, config, false).config || config
    setBusy(true)
    try {
      const r = await fetch('/api/jee-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, prefs, context }),
        signal: controller.signal,
      })
      if (!r.ok) throw new Error()
      const reply = await r.json()
      if (controller.signal.aborted) return
      const modelTurn = { id: uid(), prompt, model: true }
      const turn = reply.questions
        ? {
            ...modelTurn,
            questions: reply.questions,
            index: 0,
            config: prefs,
            title: reply.questions[0].topic,
          }
        : { ...modelTurn, message: reply.message }
      setData((prev) => addTurn({ ...prev, filters: prefs }, turn))
      setText('')
      setExpanded(null)
    } catch {
      if (!controller.signal.aborted)
        notify('No valid model reply. Retry or switch off AI tutor to practice locally.')
    } finally {
      if (request.current === controller) {
        request.current = null
        setBusy(false)
      }
    }
  }
  function more(turn) {
    if (turn.model && __TUTOR_ENABLED__) {
      setModel(true)
      askTutor('Generate a new set on ' + turn.title + '.', turn.config)
    } else begin(turn.config, 'Give me another set like this.')
  }
  function send(raw) {
    const {
      action,
      config: prefs,
      answer: value,
      number,
      subject,
    } = interpret(raw, config, Boolean(last))
    if (
      __TUTOR_ENABLED__ &&
      model &&
      !['answer', 'next', 'previous', 'go', 'topics', 'count', 'original'].includes(action)
    ) {
      askTutor(
        raw.trim() || 'Generate practice questions on ' + (config.topics.join(', ') || config.subject),
      )
      return
    }
    if (!action) {
      begin(prefs, raw)
      return
    }
    setText('')
    close()
    if (action === 'topics') {
      open('topics')
      return
    }
    if (messages[action]) {
      setData(addTurn(data, { id: uid(), prompt: raw, message: messages[action], subject }))
      return
    }
    if (!last) return
    if (active.turns.at(-1) !== last) setExpanded(last.id)
    const index = number ? number - 1 : last.index
    if (index >= last.questions.length) {
      notify('This set has ' + last.questions.length + ' questions.')
      return
    }
    const q = last.questions[index]
    if (action === 'answer') {
      if (q.result) {
        notify('Already checked. Move to the next question.')
        return
      }
      const pos = letters.indexOf(value.toUpperCase())
      const numeric = pos < 0 ? value : q.options[pos]
      if (q.type === 'MCQ' && !q.options.some((o) => String(o) === String(numeric))) {
        notify('Choose an option from A to D.')
        return
      }
      if (q.type === 'Numerical' && pos >= 0) {
        notify('Enter a numerical answer.')
        return
      }
      answer(last, String(numeric))
      return
    }
    if (action === 'hint') {
      if (q.result) update(last, { summary: false, solution: true })
      else update(last, { summary: false, hint: true })
    } else if (action === 'solution') {
      if (q.result) update(last, { index, summary: false, solution: true })
      else answer({ ...last, index }, null, true)
    } else {
      const target = action === 'go' ? index : action === 'next' ? index + 1 : index - 1
      if (target < 0 || target >= last.questions.length) {
        notify(
          target < 0
            ? 'You’re on the first question.'
            : 'Last question. Ask for more to start another set.',
        )
        return
      }
      update(last, { index: target, hint: false, solution: false, summary: false })
    }
  }
  const composer = (
    <Composer
      busy={busy}
      model={model}
      toggleModel={() => {
        cancelRequest()
        setModel(!model)
      }}
      inputRef={input}
      config={config}
      change={change}
      text={text}
      setText={setText}
      send={send}
      active={Boolean(active)}
    />
  )
  return (
    <>
      <div className={`app ${collapsed ? 'collapsed' : ''} ${drawer ? 'drawer' : ''}`}>
        {drawer && <button className="scrim" aria-label="Dismiss navigation" onClick={close} />}
        <Sidebar
          data={data}
          open={open}
          close={toggle}
          newChat={newChat}
          selectChat={selectChat}
          removeChat={(chat) => open('delete', { chat })}
          daily={daily}
        />
        <main>
          <Header
            toggle={toggle}
            collapsed={collapsed}
            settings={data.settings}
            summary={stats}
            changeTheme={() => updateProfile({ dark: !data.settings.dark })}
            open={open}
            config={config}
            change={change}
          />
          {storageError && (
            <div role="alert" className="warning">
              <CircleAlert size={15} />
              Browser storage is full or unavailable. Changes may not persist after refresh.
            </div>
          )}
          {!active ? (
            <Welcome practice={practice}>{composer}</Welcome>
          ) : (
            <>
              <div className="feed" ref={feed}>
                <div className="thread">
                  {active.turns.map((turn, i) => {
                    const prior = i !== active.turns.length - 1
                    const compact = prior && turn.questions && expanded !== turn.id
                    return (
                      <article className="turn" id={'turn-' + turn.id} key={turn.id}>
                        <div className="prompt">{turn.prompt}</div>
                        <div className="assistant">
                          <img src={mark} alt="" />
                          <strong>JEEgen</strong>
                          {turn.model && <small>AI tutor · Verify the response</small>}
                        </div>
                        {compact ? (
                          <button
                            className="compact"
                            onClick={() => {
                              setExpanded(turn.id)
                              jump(turn.id)
                            }}
                          >
                            {turn.title} · {turn.questions.filter((q) => q.result).length}/
                            {turn.questions.length} complete
                            <ChevronDown size={17} />
                          </button>
                        ) : turn.questions ? (
                          <Question
                            turn={turn}
                            saved={data.bookmarks.some((b) => b.q.id === turn.questions[turn.index].id)}
                            save={save}
                            update={update}
                            answer={answer}
                            notify={notify}
                            printSet={printSet}
                            more={more}
                            retry={retry}
                          />
                        ) : (
                          <div className="reply">
                            <p>{turn.message}</p>
                            {!turn.model && (
                              <div className="suggestions">
                                <button onClick={() => open('topics', { subject: turn.subject })}>
                                  <BookOpen size={15} />
                                  Topic library
                                </button>
                                {['Kinematics', 'Chemical Kinetics', 'Probability'].map((name) => (
                                  <button
                                    key={name}
                                    onClick={() => practice(topics.find((t) => t.name === name))}
                                  >
                                    {name}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    )
                  })}
                </div>
              </div>
              <div className="dock">{composer}</div>
            </>
          )}
        </main>
        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
        {modal && (
          <Dialogs
            key={modal.type}
            modal={modal}
            close={close}
            data={data}
            summary={stats}
            practice={practice}
            selectChat={selectChat}
            updateProfile={updateProfile}
            removeChat={removeChat}
            save={save}
            retry={retry}
            open={open}
            ask={send}
          />
        )}
      </div>
      {sheet && <Sheet turn={sheet} />}
    </>
  )
}

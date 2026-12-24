import mark from './assets/mark.svg?inline'
import { useState, useEffect, useRef, useMemo, useLayoutEffect } from 'react'
import { flushSync } from 'react-dom'
import { BookOpen, ChevronDown, CircleAlert } from 'lucide-react'
import { Header, Sidebar, Composer, Welcome } from './components/Home.jsx'
import { Question, Sheet, letters } from './components/Practice.jsx'
import Dialogs from './components/Dialogs.jsx'
import { defaults, interpret, uid, topics } from './engine/index.js'
import {
  addTurn,
  changeTurn,
  dayKey,
  getSummary,
  latestSet,
  redo,
  startSet,
  submit,
  toggleSaved,
} from './session.js'

import { useStudyData } from './account.jsx'
import { makeMock, finishMock } from './study.js'
import { MockTest } from './components/Study.jsx'

const messages = {
  incompatible:
    'Biology is available in NEET UG, and Mathematics in JEE. Choose one exam for this set.',
  mcqOnly: 'NEET UG uses single-answer MCQs. Try “5 Physics MCQs” for numerical practice with choices.',
  unknown:
    'I couldn’t match that request to a practice topic. Pick a chapter below, or try “5 hard MCQs on probability”.',
  help: 'I can generate JEE and NEET practice sets, check answers and walk you through solutions. Try a topic below or choose one from the library.',
  count: 'Choose between 1 and 10 questions per set. You can ask for more in the same chat.',
  original:
    'I generate original practice problems. I don’t have an archive of official past papers. Choose a topic to practice a similar skill.',
}

export default function App({ account, uid: accountId }) {
  const { data, setData, status, storageError } = useStudyData(account, accountId)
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

  const [day, setDay] = useState(() => dayKey())
  const [expanded, setExpanded] = useState(null)
  const timer = useRef()
  const input = useRef(null)
  const feed = useRef(null)
  const active = data.chats.find((c) => c.id === data.active)
  const last = latestSet(active)
  const config = data.filters
  const stats = useMemo(() => getSummary(data.attempts, config.exam), [data.attempts, config.exam, day])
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
  function change(patch) {
    if (patch.exam) {
      if (patch.exam === config.exam) return
      cancelRequest()
      setExpanded(null)
      setText('')
      setData((prev) => ({
        ...prev,
        active: null,
        filters: { ...defaults, exam: patch.exam, difficulty: config.difficulty, count: config.count },
      }))
    } else setData((prev) => ({ ...prev, filters: { ...prev.filters, ...patch } }))
  }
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
      filters: found?.turns.at(-1)?.config ||
        latestSet(found)?.config || { ...defaults, exam: found?.exam || config.exam },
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
    const tick = setInterval(() => setDay(dayKey()), 30000)
    return () => {
      request.current?.abort()
      clearInterval(tick)
      clearTimeout(timer.current)
    }
  }, [])
  useEffect(() => {
    function shortcuts(e) {
      if (e.key === 'Escape' && drawer) setDrawer(false)
      if (modal || data.mock) return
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
  }, [modal, drawer, Boolean(data.mock)])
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
  function practice(t, difficulty) {
    begin(
      {
        ...config,
        subject: t.subject,
        topics: [t.name],
        ...(difficulty ? { difficulty, count: 5 } : {}),
      },
      '',
      { fresh: !!difficulty },
    )
  }
  function daily() {
    const existing = data.chats.find((c) => c.daily === day && c.turns[0].config.exam === config.exam)
    if (existing) {
      selectChat(existing.id)
      setData((prev) => ({ ...prev, filters: existing.turns[0].config }))
      setExpanded(existing.turns[0].id)
      requestAnimationFrame(() =>
        document.getElementById('turn-' + existing.turns[0].id)?.scrollIntoView({ block: 'start' }),
      )
      return
    }
    begin(
      { ...defaults, exam: config.exam, count: 3, type: config.exam === 'NEET UG' ? 'MCQ' : 'Mixed' },
      'Start today’s daily challenge.',
      {
        daily: day,
        title: 'Daily challenge',
        fresh: true,
      },
    )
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
  function canAsk() {
    if (!__TUTOR_ENABLED__) {
      open('tutor')
      return false
    }
    if (__HOSTED_TUTOR__ && !accountId) {
      open('account')
      return false
    }
    return true
  }
  async function askTutor(prompt, preferences, fresh = false) {
    if (busy || !canAsk()) return
    close()
    const controller = new AbortController()
    request.current = controller
    const prefs = preferences || interpret(prompt, config, false).config || config
    const q = last?.questions[last.index]
    const context =
      fresh || prefs.exam !== config.exam
        ? ''
        : JSON.stringify({
            recent: active?.turns
              .slice(-4)
              .map((t) => ({
                request: t.prompt.slice(0, 200),
                reply: t.message?.slice(0, 350) || t.title,
              })),
            exercise: q && {
              text: q.text,
              choices: q.options,
              answer: q.answer,
              steps: q.steps,
              studentChoice: q.response,
            },
          }).slice(0, 4800)
    setBusy(true)
    let statusCode
    const timeout = setTimeout(() => controller.abort('timeout'), 50000)
    try {
      const headers = { 'Content-Type': 'application/json' }
      if (__HOSTED_TUTOR__) headers.Authorization = 'Bearer ' + (await account.user.token())
      const r = await fetch('/api/jee-tutor', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt,
          prefs: { ...prefs, topics: undefined, language: data.settings.language },
          context,
        }),
        signal: controller.signal,
      })
      statusCode = r.status
      if (!r.ok) throw new Error()
      const reply = await r.json()
      if (!reply.questions?.length && !reply.message) throw new Error()
      if (controller.signal.aborted) return
      const modelTurn = { id: uid(), prompt, model: true, config: prefs }
      const turn = reply.questions
        ? { ...modelTurn, questions: reply.questions, index: 0, title: reply.questions[0].topic }
        : { ...modelTurn, message: reply.message }
      setData((prev) => addTurn({ ...prev, filters: prefs }, turn, fresh))
      setText('')
      setExpanded(null)
    } catch {
      if (
        request.current !== controller ||
        (controller.signal.aborted && controller.signal.reason !== 'timeout')
      )
        return
      const reason =
        statusCode === 429
          ? 'AI usage limit reached.'
          : statusCode === 401
            ? 'Sign in again to use AI.'
            : 'AI tutor unavailable.'
      setModel(false)
      const local = interpret(prompt, config, Boolean(last))
      if (!fresh && (local.config || ['solution', 'hint'].includes(local.action))) {
        if (local.config) begin(local.config, prompt)
        else send(prompt, true)
        notify(reason + ' Using offline practice.')
      } else {
        if (fresh) open('plan')
        notify(reason + (fresh ? ' Your local plan is ready.' : ' Try again or use the topic library.'))
      }
    } finally {
      clearTimeout(timeout)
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
  function send(raw, offline = false) {
    const {
      action,
      config: prefs,
      answer: value,
      number,
      subject,
    } = interpret(raw, config, Boolean(last))
    if (
      !offline &&
      __TUTOR_ENABLED__ &&
      model &&
      ![
        'answer',
        'next',
        'previous',
        'go',
        'topics',
        'count',
        'original',
        'incompatible',
        'mcqOnly',
      ].includes(action)
    ) {
      askTutor(
        raw.trim() || 'Generate practice questions on ' + (config.topics.join(', ') || config.subject),
        prefs,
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
      setData(
        addTurn(data, {
          id: uid(),
          prompt: raw,
          message:
            action === 'unknown' && config.exam === 'NEET UG'
              ? 'Choose a chapter below, or try “5 hard MCQs on genetics”.'
              : messages[action],
          subject,
        }),
      )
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
  function startMock(size, minutes, difficulty) {
    cancelRequest()
    const mock = makeMock(config.exam, size, minutes, difficulty)
    setData((prev) => ({ ...prev, mock }))
    setModel(false)
    setText('')
    close()
  }
  if (data.mock)
    return (
      <MockTest
        mock={data.mock}
        finish={() => setData(finishMock)}
        update={(patch) =>
          setData((prev) =>
            !prev.mock
              ? prev
              : Date.now() >= prev.mock.deadline
                ? finishMock(prev)
                : { ...prev, mock: { ...prev.mock, ...patch } },
          )
        }
      />
    )
  const composer = (
    <Composer
      busy={busy}
      model={model}
      language={data.settings.language}
      languageChange={(language) => updateProfile({ language })}
      stop={cancelRequest}
      toggleModel={() => {
        if (!model && !canAsk()) return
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
          signedIn={!!accountId}
          status={status}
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
            <Welcome key={config.exam} exam={config.exam} practice={practice}>
              {composer}
            </Welcome>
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
                                {[
                                  'Kinematics',
                                  'Chemical Kinetics',
                                  config.exam === 'NEET UG' ? 'Genetics' : 'Probability',
                                ].map((name) => (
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
            startMock={startMock}
            askPlan={(prompt) => {
              if (canAsk() && !busy) {
                setModel(true)
                askTutor(prompt, { ...defaults, exam: config.exam }, true)
              }
            }}
            account={account}
            status={status}
          />
        )}
      </div>
      {sheet && <Sheet turn={sheet} />}
    </>
  )
}

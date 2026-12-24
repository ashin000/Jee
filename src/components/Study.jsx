import { useEffect, useState } from 'react'
import {
  AlarmClock,
  ArrowUpRight,
  Check,
  Flag,
  Sparkles,
  Timer,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { levels } from '../engine/index.js'
import { revisionPlan, planPrompt } from '../study.js'
import { letters } from './Practice.jsx'

export function MockSetup({ config, start }) {
  const [size, setSize] = useState(12)
  const [minutes, setMinutes] = useState(20)
  const [level, setLevel] = useState(config.difficulty)
  const neet = config.exam === 'NEET UG'
  const portion = size / (neet ? 4 : 3)
  return (
    <div className="guide mock-setup">
      <p>{config.exam} · Timed MCQs</p>
      <h3>Questions</h3>
      <div className="tabs">
        {[12, 24, 36].map((n) => (
          <button key={n} aria-pressed={size === n} onClick={() => setSize(n)}>
            {n}
          </button>
        ))}
      </div>
      <p className="helptext">
        {portion} Physics · {portion} Chemistry ·{' '}
        {neet ? portion * 2 + ' Biology' : portion + ' Mathematics'}
      </p>
      <h3>Time limit</h3>
      <div className="tabs">
        {[10, 20, 30, 45, 60].map((n) => (
          <button key={n} aria-pressed={minutes === n} onClick={() => setMinutes(n)}>
            {n} min
          </button>
        ))}
      </div>
      <h3>Difficulty</h3>
      <div className="tabs">
        {levels.map((l) => (
          <button key={l} aria-pressed={level === l} onClick={() => setLevel(l)}>
            {l}
          </button>
        ))}
      </div>
      <div className="marking">
        <b>+4 correct</b>
        <b>−1 incorrect</b>
        <b>0 skipped</b>
      </div>
      <p className="helptext">
        The timer keeps running if you leave. Answers are submitted when time runs out. Review solutions
        after submission.
      </p>
      <div className="dialog-actions">
        <button className="primary" onClick={() => start(size, minutes, level)}>
          <Timer size={16} />
          Start test
        </button>
      </div>
    </div>
  )
}

export function MockTest({ mock, update, finish }) {
  const { index, questions, config, deadline, answers, flags } = mock
  const q = questions[index]
  const [now, setNow] = useState(Date.now)
  const [confirm, setConfirm] = useState(false)
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  useEffect(() => {
    if (!left) finish()
  }, [left, finish])
  const answered = Object.values(answers).filter((v) => v != null).length
  const flagged = Object.values(flags).filter(Boolean).length
  const choose = (value) => update({ answers: { ...answers, [index]: value } })
  return (
    <main className="mock">
      <div className="mock-bar">
        <strong>
          {config.exam} <span>· Mock test</span>
        </strong>
        <span className={left < 60 ? 'clock urgent' : 'clock'} role="timer">
          <AlarmClock size={18} />
          {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
        </span>
        <button className="primary" onClick={() => setConfirm(true)}>
          Finish test
        </button>
      </div>
      <div className="mock-page">
        {confirm ? (
          <section className="practice confirm">
            <h2>Submit your test?</h2>
            <p>
              {answered} answered · {questions.length - answered} skipped · {flagged} flagged
            </p>
            <p>All selected answers count, including flagged questions. Submitting ends the test.</p>
            <div className="q-actions">
              <button className="text-btn" onClick={() => setConfirm(false)}>
                Continue test
              </button>
              <button className="primary" onClick={finish}>
                <Check size={16} />
                Submit test
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className="practice">
              <div className="set-head">
                <strong>
                  Question {index + 1} of {questions.length}
                </strong>
                <button
                  className="text-btn"
                  aria-pressed={!!flags[index]}
                  onClick={() => update({ flags: { ...flags, [index]: !flags[index] } })}
                >
                  <Flag size={16} fill={flags[index] ? 'currentColor' : 'none'} />
                  {flags[index] ? 'Unflag' : 'Flag'}
                </button>
              </div>
              <div className="question">
                <div className="q-info">
                  <span className={'pill ' + q.subject}>{q.subject}</span>
                  {q.topic}
                </div>
                <h3>{q.text}</h3>
                <div className={'answers ' + (q.subject === 'Biology' ? 'stack' : '')}>
                  {q.options.map((o, i) => (
                    <button
                      key={o}
                      aria-pressed={answers[index] === o}
                      className={'option ' + (answers[index] === o ? 'chosen' : '')}
                      onClick={() => choose(o)}
                    >
                      <span>{letters[i]}</span>
                      <div>{o}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div className="q-actions">
                <button
                  className="text-btn"
                  disabled={!index}
                  onClick={() => update({ index: index - 1 })}
                >
                  <ChevronLeft size={16} />
                  Back
                </button>
                <button
                  className="text-btn"
                  disabled={answers[index] == null}
                  onClick={() => choose(null)}
                >
                  Clear
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    index === questions.length - 1 ? setConfirm(true) : update({ index: index + 1 })
                  }
                >
                  {index === questions.length - 1 ? 'Finish' : 'Next'}
                  <ChevronRight size={16} />
                </button>
              </div>
            </section>
            <section className="palette">
              <p>
                {answered} answered · {questions.length - answered} left · {flagged} flagged
              </p>
              <div className="numbers">
                {questions.map((item, i) => (
                  <button
                    key={item.id}
                    className={`${index === i ? 'active' : ''} ${answers[i] != null ? 'filled' : ''} ${flags[i] ? 'flagged' : ''}`}
                    onClick={() => update({ index: i })}
                    aria-label={`Question ${i + 1}${answers[i] != null ? ', answered' : ''}${flags[i] ? ', flagged' : ''}`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  )
}

export function Revision({ data, drill, askPlan }) {
  const plan = revisionPlan(data)
  return (
    <div className="guide">
      <p>
        {data.filters.exam} · A week of five-question drills. Topics with more mistakes come first.
        Difficulty uses your last ten answers per topic.
      </p>
      <div className="plan">
        {plan.map(({ topic, difficulty, correct, total }, i) => (
          <button key={topic.name} className="list-row" onClick={() => drill(topic, difficulty)}>
            <b>Day {i + 1}</b>
            <span>
              {topic.name}
              <small>
                {topic.subject} · {difficulty} ·{' '}
                {total ? correct + '/' + total + ' correct' : 'Untried'}
              </small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
      <p className="helptext">
        The AI option shares only the topics and scores above with the tutor in a new chat.
      </p>
      <button className="primary" onClick={() => askPlan(planPrompt(plan))}>
        <Sparkles size={16} />
        Ask AI for a study plan
      </button>
    </div>
  )
}

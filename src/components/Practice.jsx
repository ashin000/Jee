import { useState } from 'react'
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  XCircle,
  BookOpen,
  Lightbulb,
  Printer,
  Eye,
  ArrowRight,
  RotateCcw,
} from 'lucide-react'
import { parseNumber } from '../engine/core.js'

export const letters = 'ABCD'
const icons = { correct: CheckCircle2, wrong: XCircle, revealed: Eye }
export function Question({ turn, saved, save, update, answer, notify, printSet, more, retry }) {
  const { index, questions, config } = turn
  const q = questions[index]
  const [pending, setPending] = useState({})
  const selected = pending[q.id] ?? ''
  const choose = (value) => setPending({ ...pending, [q.id]: value })
  const answered = Boolean(q.result)
  const handIn = () => {
    if (selected === '' || (q.type === 'Numerical' && parseNumber(selected) === null)) {
      notify(q.type === 'MCQ' ? 'Select an option first.' : 'Enter a number or fraction such as 3/4.')
      return
    }
    answer(turn, selected)
  }
  const completed = questions.filter((a) => a.result).length
  const completedAll = completed === questions.length
  const go = (i) => update(turn, { index: i, summary: false, hint: false, solution: false })
  const advance = () => {
    if (completedAll && (index === questions.length - 1 || !turn.review))
      update(turn, { summary: true })
    else if (index < questions.length - 1) go(index + 1)
    else go(questions.findIndex((a) => !a.result))
  }
  const ScoreIcon = icons[q.result]
  return (
    <section className="practice" aria-label={turn.title}>
      <div className="set-head">
        <div>
          <strong>{turn.title}</strong>
          <span>
            {turn.model ? 'AI practice · ' : ''}
            {config.exam} · {config.difficulty} · {questions.length} question
            {questions.length === 1 ? '' : 's'}
          </span>
        </div>
        <button
          type="button"
          className="icon"
          onClick={() => printSet(turn)}
          aria-label="Print or save practice set as PDF"
          title="Print / Save as PDF"
        >
          <Printer size={17} />
        </button>
      </div>
      {turn.summary && completedAll ? (
        <Summary
          turn={turn}
          go={(i) =>
            update(turn, { index: i, summary: false, review: true, solution: true, hint: false })
          }
          retry={retry}
          more={more}
        />
      ) : (
        <>
          <div className="number-row">
            <div className="numbers">
              {questions.map((a, i) => (
                <button
                  key={a.id}
                  className={`${a.result || ''} ${i === index ? 'active' : ''}`}
                  aria-label={`Question ${i + 1}${a.result ? ', ' + a.result : ''}`}
                  aria-current={i === index ? 'step' : undefined}
                  onClick={() => go(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              className={`icon save ${saved ? 'saved' : ''}`}
              title={saved ? 'Remove bookmark' : 'Bookmark question'}
              aria-label={saved ? 'Remove bookmark' : 'Bookmark question'}
              aria-pressed={saved}
              onClick={() => save(q, config)}
            >
              <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="question" key={q.id}>
            <div className="q-info">
              <span className={'pill ' + q.subject}>{q.subject}</span>
              {q.topic}
              <span>·</span>
              {q.type}
            </div>
            <h3>{q.text}</h3>
            {q.type === 'MCQ' ? (
              <div
                className={
                  'answers ' +
                  (q.subject === 'Biology' || q.options.some((o) => String(o).length > 38)
                    ? 'stack'
                    : '')
                }
                aria-label="Answer choices"
              >
                {q.options.map((value, i) => {
                  const marked = answered
                    ? String(q.response) === String(value) && q.response !== null
                    : selected === String(value)
                  const state = answered
                    ? value === q.answer
                      ? 'correct'
                      : marked
                        ? 'wrong'
                        : ''
                    : marked
                      ? 'chosen'
                      : ''
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => choose(String(value))}
                      disabled={answered}
                      aria-pressed={marked}
                      className={'option ' + state}
                    >
                      <span>{letters[i]}</span>
                      <div>{value}</div>
                      {state === 'correct' ? (
                        <Check size={17} />
                      ) : state === 'wrong' ? (
                        <XCircle size={16} />
                      ) : null}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="numeric">
                <input
                  aria-label="Numerical answer"
                  placeholder="Enter your answer"
                  autoComplete="off"
                  type="text"
                  maxLength={40}
                  value={answered ? (q.response ?? '') : selected}
                  disabled={answered}
                  onChange={(e) => choose(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handIn()
                  }}
                />
                <small>Enter a number or fraction. Round to two decimal places when needed.</small>
              </div>
            )}
            {turn.hint && !answered && (
              <div className="hint">
                <Lightbulb size={18} />
                {q.hint}
              </div>
            )}
            {answered && (
              <div className={`feedback ${q.result}`} role="status">
                <ScoreIcon size={18} />
                <strong>
                  {
                    {
                      correct: 'Correct!',
                      wrong: 'Incorrect',
                      revealed: turn.mock ? 'Skipped' : 'Answer revealed',
                    }[q.result]
                  }
                </strong>
                <span>
                  {q.result === 'correct' ? '' : `Answer: `}
                  {q.type === 'MCQ' ? letters[q.options.indexOf(q.answer)] + ' · ' : ''}
                  {q.answer}
                </span>
              </div>
            )}
            {answered && turn.solution && <Solution q={q} />}
          </div>
          <div className="q-actions">
            {!answered ? (
              <>
                <button
                  className="text-btn"
                  aria-expanded={!!turn.hint}
                  onClick={() => update(turn, { hint: !turn.hint })}
                >
                  <Lightbulb size={16} />
                  {turn.hint ? 'Hide hint' : 'Hint'}
                </button>
                <button
                  className="text-btn"
                  title="Reveal answer and skip this question"
                  onClick={() => answer(turn, null, true)}
                >
                  <BookOpen size={16} />
                  Show solution
                </button>
                <button className="primary" onClick={handIn}>
                  Check answer
                  <Check size={16} />
                </button>
              </>
            ) : (
              <>
                <button
                  className="text-btn"
                  aria-expanded={!!turn.solution}
                  onClick={() => update(turn, { solution: !turn.solution })}
                >
                  <BookOpen size={16} />
                  {turn.solution ? 'Hide solution' : 'View solution'}
                </button>
                <button className="primary" onClick={advance}>
                  {completedAll && (index === questions.length - 1 || !turn.review)
                    ? 'View results'
                    : 'Next question'}
                  <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>
          <div className="q-footer">
            <button className="text-btn" disabled={!index} onClick={() => go(index - 1)}>
              <ChevronLeft size={15} />
              Previous
            </button>
            <span>
              {completed} of {questions.length} complete
            </span>
            {completedAll ? (
              <button className="text-btn" onClick={() => update(turn, { summary: true })}>
                Results
                <ChevronRight size={15} />
              </button>
            ) : (
              <button className="text-btn" onClick={advance}>
                {index === questions.length - 1 ? 'Pending' : 'Next'}
                <ChevronRight size={15} />
              </button>
            )}
          </div>
        </>
      )}
    </section>
  )
}
export function Solution({ q }) {
  return (
    <div className="solution">
      <strong>Step-by-step solution</strong>
      <ol>
        {q.steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  )
}
function Summary({ turn, go, retry, more }) {
  const questions = turn.questions,
    correct = questions.filter((q) => q.result === 'correct').length,
    missed = questions.filter((q) => q.result !== 'correct'),
    revealed = questions.filter((q) => q.result === 'revealed').length
  return (
    <div className="summary">
      <div className="sum-heading">
        <div className="score">
          {turn.mock ? turn.mock.score + '/' + questions.length * 4 : correct + '/' + questions.length}
        </div>
        <div>
          <h3>
            {turn.mock
              ? 'Mock test score'
              : correct === questions.length
                ? 'Perfect score!'
                : 'Practice complete'}
          </h3>
          <p>
            {correct} correct · {missed.length - revealed} incorrect · {revealed}{' '}
            {turn.mock ? 'skipped' : 'revealed'}
          </p>
        </div>
      </div>
      {turn.mock && (
        <div className="breakdown">
          {[...new Set(questions.map((q) => q.subject))].map((s) => {
            const subset = questions.filter((q) => q.subject === s)
            return (
              <span key={s} className={'pill ' + s}>
                {s} · {subset.filter((q) => q.result === 'correct').length}/{subset.length} correct
              </span>
            )
          })}
        </div>
      )}
      {questions.map((q, i) => {
        const Icon = icons[q.result]
        return (
          <button className="review-row" key={q.id} onClick={() => go(i)}>
            <Icon className={q.result} size={18} />
            <span>
              {i + 1}. {q.topic}
            </span>
            <ChevronRight size={15} />
          </button>
        )
      })}
      <div className="q-actions">
        {!!missed.length && (
          <button className="text-btn" onClick={() => retry(turn, missed, 'Review missed questions')}>
            <RotateCcw size={16} />
            Retry missed
          </button>
        )}
        <button className="primary" onClick={() => more(turn)}>
          More practice
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  )
}
export function Sheet({ turn }) {
  return (
    <div className="print">
      <h1>JEEgen · {turn.title}</h1>
      <p>
        {turn.config.exam} practice · {turn.config.difficulty} · {turn.questions.length} questions
      </p>
      <p>Round non-integer results to two decimal places.</p>
      {turn.questions.map((q, i) => (
        <section key={q.id}>
          <h3>
            {i + 1}. {q.topic}
          </h3>
          <p>{q.text}</p>
          <p>
            {q.type === 'MCQ'
              ? q.options.map((v, j) => (
                  <span key={j}>
                    {letters[j]}) {v}　　
                  </span>
                ))
              : 'Answer ______________________'}
          </p>
        </section>
      ))}
      <h2>Solutions</h2>
      {turn.questions.map((q, i) => (
        <section key={q.id}>
          <h3>
            {i + 1}. {q.type === 'MCQ' ? letters[q.options.indexOf(q.answer)] + ' · ' : ''}
            {q.answer}
          </h3>
          <Solution q={q} />
        </section>
      ))}
    </div>
  )
}

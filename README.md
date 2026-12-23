<p align="center"><img src="src/assets/tutor.svg" alt="JEEgen study companion" width="220"></p>

# JEEgen

A chat-style JEE question generator built with **React and Vite**. Create a practice set, ask for a hint, check your work and retry the questions you missed. The built-in generator runs in the browser without an account, a network connection or an API key.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm. From a terminal, run

```sh
git clone https://github.com/ashin000/Jee.git
cd Jee
npm ci
npm run dev
```

Open the local link Vite prints. To run on a competition laptop with no internet access, first run `npm run offline` on a connected machine, then copy **`release/JEEgen.html`** to the laptop. Open the file in a modern browser. Its styles, fonts, icons, illustrations and generator are embedded.

## Try a one-minute demo

1. Type `Generate 3 MCQs on projectile motion` and press Enter.
2. Send `hint`. Select an option, click **Check answer** and open the worked solution.
3. Bookmark the question. Send `make it harder` to generate a harder set on the same topic.
4. Open **My progress** to see the accuracy breakdown. Open **Daily challenge** for one question from each subject.
5. Click the printer icon on a set to print a worksheet with the answer key starting on a separate page. Choose **Save as PDF** in the print dialog to keep a copy.

## Practice features

- 45 topics across Physics, Chemistry and Mathematics, with a searchable topic library.
- JEE Main and JEE Advanced practice levels, three difficulty settings, and 1–10 questions per set. Choose single-answer MCQ, numerical entry or alternating formats.
- Select options or send answers such as `B`, `3/4` or `1.25`. Use `next`, `previous`, `explain question 2` or `more like this` during a set.
- Hint and solution controls, retry for missed problems, daily goals, streaks and subject accuracy. Revealing an answer before submission excludes it from accuracy and goal counts.
- Searchable history, bookmarks, dark mode and compact mobile navigation. Press `Ctrl+K` or `⌘K` to search chats and `/` to focus the composer.

## How generation works

The built-in mode parses topic names, synonyms, difficulty, count, format and follow-up commands. Each topic has parameterised problems. A shared calculation produces the expected value and the steps. The generator checks for duplicate question text within a set and shuffles distinct MCQ choices. The daily challenge derives its seed from the local calendar date.

These are original practice exercises. The two exam settings adjust problem complexity. They do not reproduce official papers, exact marking schemes or every syllabus topic. Some problems share a method and differ in their numbers. Numerical responses are checked to two decimal places. Daily goals and progress are stored in local browser storage. A different browser, device or local file location may have a separate history.

## Optional AI tutor

The core demo is self-contained. For free-form explanations and additional model-generated exercises, a local Vite development server can connect to a model that accepts the OpenAI-compatible chat completions request format.

1. Copy `.env.example` to `.env.local` in the project root.
2. Set `JEE_MODEL_URL` to the full chat completions endpoint for your model, `JEE_MODEL` to its model identifier, and `JEE_API_KEY` only if your endpoint requires a bearer token.
3. Restart `npm run dev`, open the loopback URL and turn on **AI tutor** in the composer. Switch it off to return to built-in generation.

The model must support structured JSON responses. The server checks the number and structure of questions, allowed subjects, choices, answers and solution steps. Verify model-generated content before using it for evaluation. Provider costs, latency and availability depend on the endpoint you configure.

Keep the key in the ignored local environment file. The optional integration is restricted to local development and is disabled in static and offline builds. With the toggle on, your prompt, preferences and relevant current exercise or previous reply are sent to your configured model. Standard practice, bookmarks and daily challenges work locally.

## Build and verify

| Command | Result |
| --- | --- |
| `npm test` | Generator, arithmetic spot checks, parser, grading, progress, model validation and a mock provider test |
| `npm run build` | Static site in `dist/` with relative asset URLs |
| `npm run preview` | Local preview of the production build |
| `npm run offline` | Production build plus a standalone HTML file |
| `npm run test:browser` | Browser flow tests after `npm run offline`, using installed Chrome or a Chromium binary specified by `CHROME_PATH` |

The generator tests exercise 81,000 instances across all topics, modes and difficulty levels. They check structural consistency and answer handling. Independent spot checks cover selected calculations. No automated test certifies the accuracy of every generated exercise.

## Code map

| Location | Purpose |
| --- | --- |
| `src/engine/` | Topic templates, randomisation, answer checking and prompt interpretation |
| `src/session.js` | Chats, daily challenge, scoring, bookmarks and retry state |
| `src/components/` | Composer, sidebar, practice view, printable worksheet and dialogs |
| `scripts/offline.js` | Packs the built app into a portable file |
| `scripts/tutor.js` | Optional local model integration |
| `tests/` | Node tests and Playwright browser checks |

The interface uses Lucide icons and self-hosted Inter and Manrope fonts. Original SVG artwork is in `src/assets/`.

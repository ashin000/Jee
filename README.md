<p align="center"><img src="src/assets/tutor.svg" alt="JEEgen study companion" width="220"></p>

# JEEgen 2.0 · JEE and NEET practice

A React + Vite study app with chat-style question generation, hints, worked solutions, timed mini mocks and a personal revision plan. Core practice runs in the browser. AI tutoring and Firebase accounts are optional.

| Mode | Subjects | Practice formats |
| --- | --- | --- |
| JEE Main | Physics, Chemistry, Mathematics | MCQ, numerical or alternating |
| JEE Advanced | Physics, Chemistry, Mathematics | Same formats with more involved problems |
| NEET UG | Physics, Chemistry, Biology | Single-answer MCQs |

## Run locally

Use Node.js 22.12+ or 24 and npm. For a fresh checkout, run

```sh
git clone https://github.com/ashin000/Jee.git
cd Jee
npm ci
npm run dev
```

For an existing checkout, run `git pull --ff-only` and `npm ci` in the project directory first. Open the local URL printed by Vite.

**Competition backup** — Run `npm run offline` and copy `release/JEEgen.html` to the demo laptop. Open it in a modern browser. It embeds fonts, SVGs, styles, the question bank, mocks and revision tools. It excludes AI, Firebase and keys even if configured on the build machine. Keep the file at the same location to retain local history where the browser permits it.

## Connect the AI tutor locally

The default provider is [Groq](https://console.groq.com/keys), using `openai/gpt-oss-120b`. If you already have a Groq key, run

```sh
npm run setup
npm run dev
```

1. Enter the private key at the hidden terminal prompt. The script replaces local model settings, keeps unrelated settings and writes an ignored `.env.local` file. Restart Vite if it was already running.
2. Open the loopback URL, turn on **AI tutor**, select English, Tamil or Tanglish and try `Give me 2 NEET MCQs on genetics`. Follow up with `Why is option B incorrect?`
3. Use **Stop** to cancel. If the provider times out, hits a quota or returns malformed data, a recognised practice prompt falls back to local generation. For a free-form question, retry once the service is available.

For a different OpenAI-compatible provider, set `JEE_MODEL_URL` to the full HTTPS chat completions endpoint, `JEE_MODEL` to its model ID and `JEE_API_KEY` to its secret in `.env.local`. Use a model that can return JSON. Loopback model servers may use HTTP. The local tutor accepts requests from the same loopback origin only.

**Keep keys private.** Never place a provider key in the chat, a `VITE_` variable, frontend source, screenshots or a commit. The server selects the provider and checks response structure, subject, question count, choices and worked steps. AI answers can still be wrong. The tutor sends the prompt, preferences, up to four recent exchanges and relevant exercise details to the provider. The AI study-plan button opens a new chat with topic-level results. Avoid personal details. Review provider terms, age requirements, limits and costs before offering AI to students.

## Try the demo

1. Ask for `3 MCQs on projectile motion`. Send `hint`, choose an answer, check it and view the solution. Try `make it harder`, `explain question 2` or `more like this`.
2. Select **NEET UG** and open **Biology**. Try `5 easy botany questions`, `hard MCQs on human physiology`, `photosynthesis` or `zoology`. Asking for Biology from JEE switches exams. Mathematics switches back to JEE.
3. Open **Mock test**. Pick 12, 24 or 36 MCQs, a time limit and a difficulty. JEE splits questions equally across the three subjects. NEET splits them equally across Physics, Chemistry, Botany and Zoology. Flag a question, change an answer, then submit for a score and worked review. These practice tests use +4 correct, −1 incorrect and 0 skipped. The deadline survives a refresh on the same device. An expired test is submitted when reopened.
4. Open **My progress** for exam-specific goals, streaks and accuracy. **Revision plan** prioritises mistakes, balances subjects and adjusts five-question drills from the ten most recent graded answers per chapter. Skips and revealed answers do not count towards accuracy.
5. Bookmark difficult questions, retry mistakes, or use the printer icon to save a worksheet and answer key as PDF. Search chats with Ctrl+K or Command+K. Press / to focus the composer.

The local bank has 61 topics across the two tracks. Physics, Chemistry and Mathematics use parameterised problems. Biology uses 160 fact-and-explanation entries across 16 chapters with recall, pair and three-way matching questions. Chapter coverage is selective. Practice content is original and the mock format is simplified. This project does not claim full syllabus coverage, official papers, exact exam simulation or proctored assessment. Answer keys are available in the local app.

## Optional Firebase accounts

1. Create a Firebase project, register a web app and enable Google and Email/Password in Authentication. Authorise the domains you use, including localhost for development.
2. Create a Firestore database. Review and publish [firestore.rules](firestore.rules) to a dedicated project. With the Firebase CLI you can use `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID`. Merge rules first if this database already serves another app.
3. Copy the four `VITE_FIREBASE_*` fields from [.env.example](.env.example) into `.env.local` and fill in the public web configuration. Restart Vite. Use **Sign in to sync**. Email users must verify their address and click **I verified my email**. Password reset is available on the sign-in form.

Guest history stays separate in local storage. A verified account gets Firestore records under `users/{uid}/records` for chats, bookmarks, settings and graded attempts. Distinct records sync independently. Concurrent edits of the same chat use the last saved version. Navigation and unfinished mocks stay on the device. The browser caches account data for offline access. Use a trusted device and clear site data on a shared computer after syncing and signing out. Long chats may hit a document size limit. Start a new chat if this happens. Monitor Firestore usage and the sidebar sync status.

## Host with Cloudflare Pages

- Connect this repo and choose `main`, build command `npm run build`, output directory `dist` and Node 24. A static host without Functions can still serve local practice.
- For accounts, set the four public Firebase variables in the build environment and add your site domain to Firebase Authentication.
- To enable hosted AI, add `JEE_API_KEY` as an encrypted **runtime secret** for the Pages Function. Set `JEE_FIREBASE_PROJECT_ID` to the same Firebase project ID on the server. Set `VITE_HOSTED_TUTOR=true` at build time and redeploy. Configure preview environments separately if needed.
- [The Pages Function](functions/api/jee-tutor.js) handles `/api/jee-tutor`. It checks same-origin JSON requests, sizes, verified email and signed Firebase ID tokens before calling the model. It rejects missing configuration. Add a rate limit for this route and provider usage caps before public access. If a `TUTOR_LIMITER` Workers rate-limit binding is supplied, the handler also checks the user ID.
- `npm run preview` serves static output. Use the local dev server for the loopback tutor. Test a hosted build end to end with the actual domain, auth settings and secrets before a live event.

## Verification

| Command | Coverage |
| --- | --- |
| `npm test` | 81,000 PCM and 14,400 Biology question instances, parser, grading, mocks, revision, record merging, model validation and signed token checks |
| `npm run build` | Production app in `dist/` |
| `npm run offline` | Isolated standalone HTML build |
| `npm run test:browser` | Run after both builds. Chrome checks mobile and desktop flows, daily practice, NEET, test expiry, scoring, retry, print and the offline file |
| `npm run test:ai` | Local simulated provider, language selection, context, study plan, quota fallback and cancellation |
| `firebase emulators:exec --only auth,firestore --project demo-jeegen "npm run test:firebase"` | Firestore owner rules, email verification, two browser sessions, live sync and sign-out isolation |

Browser checks use installed Chrome or the Chromium binary named by `CHROME_PATH`. Emulator checks also need the Firebase CLI and a compatible Java runtime. Use a clean local environment for tests. The high-volume checks cover question structure and answer checking. Selected results are checked independently. Live provider accuracy, quota, production login and deployment require separate validation.

The interface uses Lucide, self-hosted Inter and Manrope, and original SVG artwork in [src/assets](src/assets).

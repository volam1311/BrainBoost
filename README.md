# 🧠 BrainBoost

**Your brain, not the bot's.** A free, no-login website with practical tasks that make you think before you get any help.

## The Think-First Loop
1. **Read the brief**: a small, real-world job.
2. **Think first**: write your own plan (50+ characters) before the workspace unlocks.
3. **Work**: a timer runs; 3 levels of hints (nudge, direction, near-solution), each worth −15 points. Large pastes trigger a gentle nudge.
4. **Reflect**: compare your work with a model answer, then write what you would do differently.

## Tracks (41 tasks)
| Track | Tasks |
|---|---|
| 🛠️ Build an App | **JavaScript:** Tip Calculator, Distance Converter, Word Counter, Password Strength, To-Do with Filters, Contact Search, Pomodoro Timer, Tic-Tac-Toe Brain · **React:** Limited Counter, Shopping Cart, Sign-Up Form · **Python:** Grade Report, Bank Account Class |
| 🐞 Debug & Logic | Broken Shopping Cart, Birthday Bug, Off-by-One Pagination, Disappearing Discount, Rating Bugs (Python), Trace the Mystery Function, Fermi Estimates, Predict the Output |
| 🔍 Critical Thinking | Audit an AI Answer, Ad Fallacies, Judge the Sources, Misleading Stats, Who Is Missing from the Data?, Choose a Vendor, Reasoning Traps |
| 📐 System Design | Canteen Pre-Order, Lost & Found, Library Room Booking, Habit Tracker, Expense Splitter, Ride-Share MVP, Concert Ticketing |
| 🤖 Machine Learning | Clean & Scale Data, k-NN from Scratch, Evaluate a Classifier, Spot the ML Mistakes, Linear Regression with Gradient Descent, Design a Spam Filter |

## Run it
```bash
npm install
npm run dev       # http://localhost:5173
npm test          # unit tests + every JS/React/Python solution checked against its tests
npm run build     # static site in dist/
```

## How it works
- React, Vite and TypeScript. No backend. Nothing is tracked; only code drafts are kept in `localStorage`.
- **JavaScript** runs in a sandboxed `<iframe sandbox="allow-scripts">`. Loops are instrumented so an infinite loop throws an error instead of freezing the tab (`src/lib/sandbox.ts`).
- **React** tasks: JSX is compiled in the browser with Sucrase, and a bundled React runtime is inlined into the sandbox (`src/lib/react.ts`).
- **Python** tasks run on Pyodide (Python 3.14 in WebAssembly) in a Web Worker. It is self-hosted from `public/pyodide/`, so there is no CDN. Runs over 10s are stopped by restarting the worker (`src/lib/python.ts`).
- `npm run runtimes` (run automatically before `dev`, `build` and `test`) generates the React runtime and copies Pyodide.
- Tasks are plain typed data in `src/content/`. To add a task, add an object to the right track file. `npm test` checks that every JavaScript, React and Python solution passes its tests (Python runs in real Pyodide) and that every starter fails.

## Deploy
`npm run build`, then upload `dist/`. It works on any static host (Netlify drop, Vercel, GitHub Pages) because it uses hash routing and relative asset paths.

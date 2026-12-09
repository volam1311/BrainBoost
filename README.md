# 🧠 BrainBoost

**Your brain, not the bot's.** A free, no-login website with practical tasks that make you think before you get any help.

## The Think-First Loop
1. **Read the brief**: a small, real-world job.
2. **Think first**: write your own plan (50+ characters) before the workspace unlocks.
3. **Work**: a timer runs; 3 levels of hints (nudge, direction, near-solution), each worth −15 points. Large pastes trigger a gentle nudge.
4. **Reflect**: compare your work with a model answer, then write what you would do differently.

## Tracks (16 tasks)
| Track | Tasks |
|---|---|
| 🛠️ Build an App | Tip Calculator, Distance Converter, To-Do with Filters, Pomodoro Timer |
| 🐞 Debug & Logic | Broken Shopping Cart, Off-by-One Pagination, Trace the Mystery Function, Fermi Estimates |
| 🔍 Critical Thinking | Audit an AI Answer, Ad Fallacies, Misleading Stats, Choose a Vendor |
| 📐 System Design | Canteen Pre-Order, Library Room Booking, Habit Tracker, Ride-Share MVP |

## Run it
```bash
npm install
npm run dev       # http://localhost:5173
npm test          # unit tests + every code-task solution checked against its tests
npm run build     # static site in dist/
```

## How it works
- React, Vite and TypeScript. No backend. Progress is stored in `localStorage` and can be exported or imported as JSON.
- User code runs in a sandboxed `<iframe sandbox="allow-scripts">`. Loops are instrumented so an infinite loop throws an error instead of freezing the tab (`src/lib/sandbox.ts`).
- Tasks are plain typed data in `src/content/`. To add a task, add an object to the right track file. `npm test` checks that code-task solutions pass and starters fail.

## Deploy
`npm run build`, then upload `dist/`. It works on any static host (Netlify drop, Vercel, GitHub Pages) because it uses hash routing and relative asset paths.

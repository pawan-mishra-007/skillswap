# SkillSwap — Peer Skill Exchange & Time-Credit Platform

**"Teach One Hour. Learn One Hour."**

SkillSwap is a peer-to-peer student learning marketplace built with React, TypeScript, Vite, Tailwind CSS, Zustand, and browser `localStorage` persistence. Students exchange knowledge using time credits instead of money, backed by an immutable credit ledger and atomic booking/cancellation/completion rules.

## Configuration (Roll Number)

Update the single constant in [`src/config/submission.ts`](src/config/submission.ts):

```ts
export const STUDENT_ROLL_NUMBER = '2601040035';
```

## Implemented Modules

1. **Landing Page** — Displays product branding, tagline, roll number, credit system overview, and member quick-start cards.
2. **Dashboard** — Dynamic metrics (available credits, upcoming/completed sessions, skills offered, average mentor rating), quick actions, recent/upcoming sessions, and personalized skill recommendations.
3. **Skill Marketplace** — 16 pre-seeded skill offers across 10 categories, search by skill title or mentor name, category/level filters, cost/rating sorting, `FULLY BOOKED` enforcement, self-booking guard, slot selection, and booking confirmation dialog.
4. **Credit Wallet** — Ledger-derived balance (`Starting Credits (10) + Sum of Signed Transactions`), recent transactions, and filterable complete ledger (`BOOKING`, `REFUND`, `EARNING`).
5. **My Sessions** — Tabbed session history (`All`, `Upcoming`, `Completed`, `Cancelled`), time-based cancellation refund calculation (`>= 2h` = 100%, `< 2h` = 50% rounded down) with slot release, and one-time 1–5 star mentor rating.
6. **Mentor Desk** — Validated skill offer creation, extra slot addition, sorted incoming bookings, and start-time-gated session completion that credits the mentor exactly once.

## Running Locally

```bash
npm install
npm run dev
```

## Testing & Verification

```bash
npm test      # Vitest unit & UI integration tests
npm run lint  # oxlint static analysis
npm run build # TypeScript typecheck + Vite production bundle
```

## Deploying to Vercel

1. Push this repository to GitHub (or deploy directly with Vercel CLI):
   ```bash
   npx vercel login
   npx vercel --prod
   ```
2. `vercel.json` is already configured with SPA fallback rewrites (`/(.*) -> /index.html`).
3. No backend environment variables or authentication keys are required; all data persists client-side in `localStorage` under `skillswap_app_state_v1`.

# Power Systems Lab

An interactive lab for learning how power flows, fails and drifts in different systems:
North Korea (single apex), China and Vietnam (party-states), Russia (a federation run as a power vertical), Iran (a theocratic hybrid), Myanmar (a military junta in a civil war), Japan (one-party dominance in a free system), India (parliamentary federation at scale), the United States
(separated powers), Canada (Westminster federation), Switzerland (a collegial executive and direct democracy), the European Union (pooled sovereignty with two voting rulebooks), the African Union (a consensus union that suspends coup governments), the Arab League (a club whose majority decisions bind only those who vote for them), the UN
Charter system (sovereign states around a veto-holding core) Rojava (confederated communes), the Zapatistas (rotating indigenous self-government) and the Kurds across four states (a nation with no centre).

The Overview starts with a quest map of eight **learning paths** in four chapters (the basics of power, democracy under strain, hidden and spread-out power, between states): questions such as "Is democracy slow, and is that bad?" that walk you through five experiments across the pages. You guess first, run each experiment, see why, and finish with takeaways and a question to keep (copyable as text). Tests check every answer against the models.

The page has nine sections in a top menu, each with its own link (`#overview`, `#power`, `#systems`, `#compare`, `#scorecard`, `#drift`, `#feedback`, `#lessons`, `#method`):

- **Kinds of power** (Power): five ways of sorting power, each kind with a live example in the lab: how it travels (command, mandate, check, informal), where it comes from (Mann), its three faces (Dahl, Bachrach & Baratz, Lukes), why people obey (Weber), and hard and soft power (Nye). A ten-question quiz, then the kinds of systems.

- **Strike a node** (Systems): capture or knock out any node and watch the damage cascade. Lower
  "checks actually used" to see what the same wiring does when people stop using their checks.
- **Side by side**: measured damage for each system, plus 1–5 judgment calls.
- **Drift over time**: a toy model of 40 actors where power begets power, checks erode, and
  participation drains.
- **Feedback and delay**: a small game about how feedback loops delay decisions. Pick a crisis
  (drought, epidemic, bank run) and a system, guess the outcome, then watch reports climb
  through reporting layers, get softened on the way, and wait at approval points. The centre
  acts late, overshoots, and keeps going after the problem has gone. Three challenges per
  crisis show the trade-off between speed, steadiness and stopping in time.

Live at https://alex-quiterio.github.io/power-systems-lab/, deployed by GitHub Actions on every push to `main`.

## Layout

```
src/domain/          network model, cascade engine, the eighteen systems, grouped, drift and feedback models, learning paths (no dependencies)
src/application/     use cases: evaluate a strike, rank weak points, compare, drift and feedback sessions
src/infrastructure/  browser storage
src/apps/web/        index.html, views, styles split by concern
src/apps/cli/        weak-point ranking in the terminal
scripts/build.ts     bundles the web app into one HTML file in dist/
```

ESLint enforces the dependency direction: domain ← application ← infrastructure / apps.

## Scripts

| Script | What it does |
| --- | --- |
| `bun run web:dev` | Dev server with hot reload |
| `bun run web:build` | Writes `dist/site/index.html` (the GitHub Pages site) and `dist/power-systems-lab.html` (a claude.ai artifact) |
| `bun run cli:weak -- us --mode capture --norm 0.4 --informal` | Ranks weak points in the terminal |
| `bun run check` | Typecheck, lint, tests |

## Adding a system

Add a file in `src/domain/systems/` that exports a `PowerSystem`, register it in
`src/domain/systems/index.ts`, and add its row to `judgments.ts`, `DRIFT_PRESETS` and `FEEDBACK_PRESETS`.

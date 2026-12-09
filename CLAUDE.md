# PayReckon

UK take-home pay calculators: PAYE salary, Inside IR35 (umbrella) and Outside
IR35 (limited company). Next.js, React and TypeScript; the tax engine is plain
TypeScript in `lib/calculations`, with rates in `lib/constants`.

## Commands

```bash
npm ci --ignore-scripts        # install (never run dependency install scripts)
npm run check:install-scripts  # fails if a dependency gains an install script
npm run dev                    # http://localhost:3000
npm run lint
npm test                       # vitest
npm run palette                # theme contrast and colour-vision checks
npm run build
npm audit --audit-level=high
```

CI runs all of these. The required status checks are the jobs `verify` and
`secrets` in `.github/workflows/ci.yml`. Never rename or remove them.

## Calculation rules

- Exact arithmetic only. No estimates or approximations where the rules give an
  exact answer.
- Never edit a past year's rate file. A new year gets its own
  `lib/constants/tax-rates-YYYY-YY.ts`, registered in `lib/constants/index.ts`.
  Past years must stay exactly reproducible.
- Put a primary source URL (gov.uk, gov.scot, legislation.gov.uk or an HMRC
  manual) beside every rate and every rule.
- Every calculation change needs tests with figures worked out by hand, not read
  back from the code, including boundary tests either side of each threshold.
  A defect fix starts with a regression test that fails before the fix.
- Scottish taxpayers use Scottish bands for salary but UK bands for dividends.

## Content rules

- Do not weaken the disclaimer that the figures are estimates and not
  financial, tax or legal advice.
- Record user-visible changes in `CHANGELOG.md` and bump the version in
  `package.json` and `package-lock.json`.

## Workflow

- Work on a feature branch and open a pull request. Never push to `main`.
- PRs are merged with a merge commit, not squashed.
- Check a change on its Vercel Preview deployment before it reaches Production.
- Keep operational, security and configuration detail out of this public
  repository, its issues and its pull requests.

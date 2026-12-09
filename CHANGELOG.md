# Changelog

All notable changes to this project are documented in this file.
This project follows [Semantic Versioning](https://semver.org/).

## [3.3.2] - 2026-12-09

No change to any figure.

### Changed
- **The privacy notice and cookie policy now mention Cloudflare's traffic
  figures.** Cloudflare works out overall figures, such as requests per page
  and the countries and browsers they come from, from its own request logs.
  The privacy notice now says so and gives the reason they are used. The
  cookie policy now says the site runs no analytics *scripts*, and that these
  figures need nothing stored on your device.

## [3.3.1] - 2026-12-09

No change to any figure.

### Changed
- **The privacy notice now states how long feedback is kept**: until the
  problem or suggestion it raises has been dealt with, and in any case no more
  than 12 months. UK data protection law asks for a stated period where one can
  be given.

## [3.3.0] - 2026-12-09

No change to any figure.

### Added
- **Privacy notice, cookie policy, terms of use and accessibility statement**,
  at /privacy, /cookies, /terms and /accessibility. Each describes what the
  site actually does: the calculators send nothing anywhere, the feedback form
  collects no contact details, and the only cookie involved is a security
  cookie Cloudflare may set. PayReckon is free and takes no payments, so the
  terms say there is no refund policy.
- **Company details in the footer of every page**: who runs PayReckon, where
  it is registered, its company number, registered office and an email
  address, as UK company and e-commerce law require. Links to the four new
  pages sit beside them.
- **A page-not-found page** in the site's own style. The built-in one painted a
  white page behind the header, which pulled the header text below AA
  contrast.

### Changed
- **The feedback form says how a message is handled** before it is sent, asks
  for nothing that identifies the sender, and links to the privacy notice.
  There is no consent tick box, because the form does not rely on consent.
- **Feedback errors are announced.** Sending a message that is too short now
  moves focus to the message field, which a screen reader reads out with its
  error. Every field's hint is now read out with the field too.
- **Wording tightened where it claimed more than it could show.** Page
  descriptions now say the calculators use published HMRC rates, rather than
  "HMRC methodology", which could read as HMRC approval. The home page's
  "Exact, not estimated" is now "Solved, not approximated", so it no longer
  contradicts the disclaimer that the figures are estimates. The feedback page
  now says where each rate's source is cited: beside it in the published
  source code.
- **Dark Reader and automatic dark modes leave the site alone.** PayReckon is
  already dark. Darkening it again dropped the logo's bars to 1.43:1 against
  their tile.

## [3.2.1] - 2026-12-09

No change to any figure.

### Changed
- **Framework and dependency updates.** Next.js 16.5.1 and React 19.3.1, plus
  minor and patch updates to Tailwind CSS, Vite, sharp and the type packages.
  Major upgrades (ESLint 10, TypeScript 7) will be assessed separately.
- **One fewer dependency install script.** `unrs-resolver` 1.13.0 no longer has
  a postinstall, so it is removed from the install-script allowlist. If it
  gains one again, `npm run check:install-scripts` will fail and flag it for
  review.

## [3.2.0] - 2026-12-09

### Removed
- **The Brand assets page.** The /brand page, its link in the footer, and the
  downloadable logo files and brand kit zip are no longer on the site.
  `npm run brand` now only regenerates the app icons and the social sharing
  card, which are unchanged.

## [3.1.3] - 2026-12-09

Directors who pay into a relief-at-source pension now get the full benefit on
their dividends. Figures change only for the limited company calculator, or
other dividends, with the pension method set to relief at source.

### Fixed
- **Relief-at-source pensions now widen the dividend tax bands as well.** A
  relief-at-source contribution raises your basic rate and higher rate limits
  by the gross contribution (Finance Act 2004 s192(4)), and dividends within
  the basic rate limit are taxed at the dividend ordinary rate (Income Tax Act
  2007 s13). The calculators already applied this to salary but not to
  dividends. For a director on £115,000 revenue in 2026/27 paying 10% of a
  £12,570 salary, dividend tax was £314.25 too high. The same applies to
  Scottish taxpayers, whose dividends use the UK limits.

## [3.1.2] - 2026-12-09

Corrects total capital and total tax in the umbrella calculator when an
employer pension contribution is entered. Take-home pay does not change, and
results with the default 0% employer pension are unaffected.

### Fixed
- **Umbrella employer pension now counts as your capital, not as tax.** The
  calculator counted the employer pension contribution as tax and left it out
  of total capital. On a £100,000 assignment with a 3% employer pension in
  2026/27, total tax was £2,524.30 too high and total capital £2,524.30 too
  low. The PAYE calculator already treated employer pension this way. The
  contribution still appears under employment costs in the breakdown, and the
  chart now shows it as pension.

## [3.1.1] - 2026-12-09

Corrects take-home pay for relief-at-source pensions in all three calculators.
Figures change only when the pension method is relief at source.

### Fixed
- **Relief-at-source pensions no longer understate take-home pay.** The
  calculators deducted the full gross contribution from take-home, but under
  relief at source you pay it less 20% basic-rate tax relief, which your
  provider claims from HMRC. On a £30,000 salary with a 5% contribution,
  take-home was £300 too low. Total capital still counts the full gross
  contribution, and the results now explain the relief.
- **Adjusted net income now takes off the grossed-up relief-at-source
  contribution,** so the personal allowance taper above £100,000 is measured
  correctly, for income tax and for dividends.

### Added
- Dedicated tests for the pension calculation, with every expected figure
  worked out by hand.

## [3.1.0] - 2026-12-09

The feedback form now sends through the site's own server route, the homepage
is restructured, and the repository has been through a security hardening
pass. No figures change in any calculator.

### Changed
- **Feedback goes through the site's own `/api/feedback` route and Resend,**
  replacing the direct browser-to-Web3Forms post. The form reports success only
  once a message has actually been accepted for sending, and reports a real
  failure otherwise rather than an optimistic "sent". The sending key is
  server-only; nothing publishable ships in the bundle any more. The route
  accepts same-origin JSON only, keeps the hidden honeypot field, and is
  rate-limited per server instance. Every other page still prerenders.
- Feedback is delivered to a dedicated PayReckon mailbox.
- The homepage's content sections are editorial rows rather than a grid of
  cards. The hero's illustrative figures are computed by the real tax engine,
  not typed in, and show the deductions that actually apply to the example.
- Next.js upgraded to 16.4.6, with the test toolchain (vitest 5, vite,
  jsdom) brought up to date.

### Added
- Security headers on every route: a Content-Security-Policy, HSTS,
  `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and
  `Permissions-Policy`. The framework is no longer advertised.
- `/.well-known/security.txt` (RFC 9116), pointing at `SECURITY.md`.
- `SECURITY.md` and `LICENSE.md`.
- Continuous integration: lint, tests, the palette checks, a production
  build, a high-severity dependency audit and a secret scan on every pull
  request.
- `npm run check:install-scripts`, which fails if a dependency gains an
  install script that has not been reviewed. Installs in CI and on Vercel run
  with `--ignore-scripts`.

### Fixed
- A horizontal scroll at 320px viewport width.
- Dependency advisories cleared as they were published; none was in
  code that ships to the browser.

## [3.0.0] - 2026-08-04

Re-themed again, away from the cream and gold. Visitor feedback was that the
gold did not sit well, and it read too close to another site sharing the same
palette, so the site now has its own identity: a charcoal base with a clear
blue accent.

### Changed
- **Charcoal, deliberately mid-dark.** `#22262c` rather than the near-black of
  the original dark theme, so it is easy on the eye over a long session without
  anything on it having to strain for contrast. Panels step up from the page,
  inputs recess below it.
- **Blue accent** (`#7fb2ff`) replacing the gold, at 7:1 on the page.
- Reverted the styling borrowed from the reference site: headlines return to
  Geist rather than Space Grotesk, eyebrows to plain text rather than tracked
  monospace, and primary buttons to a filled accent with dark ink rather than a
  black pill.
- The chart's categorical palette was re-picked for the charcoal surface by
  searching a candidate pool rather than by eye. Take-home is now green,
  matching the colour its headline figure is already set in.
- All logo, icon, favicon and social assets regenerated in the new palette.

### Added
- `npm run palette`, which checks the whole theme rather than trusting it:
  text against every surface it renders on at WCAG AA, anything conveying
  state at 3:1, and chart fills held apart under protanopia, deuteranopia and
  tritanopia. Exits non-zero on failure. Earlier code claimed a validated
  palette and referenced a script that did not exist; now it does.

### Fixed
- Two accessibility failures inherited from the cream theme, caught by that
  script rather than by eye: `faint` sat at 4.24:1 on the raised surface, and
  `border-strong` — which marks an input's boundary on hover — at 2.97:1.

## [2.2.0] - 2026-08-03

### Added
- A feedback page at `/feedback`: a form for reporting a figure that looks
  wrong, flagging a bug, or suggesting a feature, categorised by type. Posts to
  Web3Forms, so the site stays fully static with no server or database, and the
  route still prerenders. Linked from the header, the footer and the sitemap.
- `TextareaField`, matching the existing field components, with a character
  counter and wired-up `aria-invalid` / `aria-describedby`.
- `.env.example` documenting `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY`, the one piece
  of configuration the site needs. Without it the form still renders and
  validates but reports that it is not configured, rather than silently
  discarding the message.

## [2.1.1] - 2026-08-03

### Fixed
- The gold accent failed WCAG AA as text: at 2.3:1 on cream it was being used
  for eyebrows, links, the "Reckon" wordmark and field hints. The accent token
  is now the deep gold (4.6:1), with the brand gold kept as a separate
  `--pr-accent-bright` token reserved for the logo tile and other large shapes.
  `--pr-faint` was likewise darkened from 2.7:1 to 4.7:1.

### Added
- A brand kit zip of every logo file, built by `npm run brand` and offered as a
  single "Download everything" button on /brand.

### Changed
- The bundled `public/brand/README.md` still documented the old teal palette;
  it now documents the gold system and the rule separating the two golds.

## [2.1.0] - 2026-08-03

Re-themed to match the Invision Solutions brand system: a warm cream base with
a gold accent, replacing the original dark teal theme.

### Changed
- Design tokens rebuilt around a cream/white surface stack, near-black ink and
  a gold accent (`#c9a227`, deep gold `#8a6d1a` for light-background contrast)
  in place of the dark teal palette.
- Headline typography now uses Space Grotesk alongside Geist Sans for body
  and UI text; section eyebrows moved to a tracked monospace treatment.
- Primary buttons and the segmented control's selected state changed from a
  filled accent pill to a solid ink pill with cream text, matching the
  reference site's button convention; gold stays reserved for text accents,
  links and tags.
- The composition chart's eight-colour categorical palette was retuned for
  contrast on a white surface (it was previously validated only for the dark
  theme) and no longer overlaps the gold accent hue.
- Semantic positive/warning/danger colours darkened for legibility on a light
  background.
- All logo, icon, favicon, Open Graph and Twitter card assets regenerated
  from `scripts/generate-brand-assets.mjs` with the new palette.

## [2.0.0] - 2026-08-02

Renamed to **PayReckon** and rebuilt from a single-page IR35 dashboard into a
multi-page calculator site. This is a breaking rewrite of both the calculation
layer and the UI.

### Added
- **Three calculators**: Inside IR35 via an umbrella company, Outside IR35 via a
  limited company, and PAYE salary for permanent employment.
- **Three tax years** — 2024/25, 2025/26 and 2026/27 — each self-contained and
  verified against gov.uk/gov.scot with sources cited inline, selectable per
  calculation.
- **Scottish income tax** bands, alongside rest-of-UK.
- **Shared personal tax engine** used by all three calculators, covering income
  tax, National Insurance, dividend tax and student loans.
- Tax code parsing (numeric, K, BR/D0/D1/D2, NT, S/C prefixes), NI category
  letters A/B/C/H/J/M/V/Z, student loan plans 1/2/4/5 and postgraduate
  (chargeable together), three pension methods, Blind Person's and Marriage
  Allowance, benefits in kind, expenses, Employment Allowance, joint ownership
  and Business Asset Disposal Relief.
- Results as a collapsible breakdown, a composition chart, and a band-by-band
  tax table, viewable per year, month, week, day or hour.
- Guides on IR35, umbrella companies and limited companies.
- Site shell, PayReckon visual identity, sitemap and robots.

### Changed
- Calculations take a rates object rather than importing a single tax year, so
  changing year re-runs identical maths against a different rate set.
- Income tax uses a unified band model over taxable income, covering UK and
  Scottish bands and returning a per-band breakdown.
- Test suite grown from 40 to 138, including an exact round-trip on the umbrella
  solver and "no money unaccounted for" invariants per scenario per year.

### Removed
- The v1 single-page dashboard and its sole-trader scenario, which is outside
  the scope of the three arrangements this site compares.

### Fixed
- Employer's NI, the Apprenticeship Levy and employer pension in umbrella
  working are now solved algebraically against the assignment rate rather than
  approximated — the figures reconcile to the penny.
- Mobile horizontal overflow caused by grid children defaulting to
  `min-width: auto`.

## [1.0.0] - 2026-07-15

First public release — the v1 feature set is complete and deployed to Vercel.

### Added
- Keyboard navigation for the contract-type toggle (arrow keys, roving tabindex)
  following the ARIA radiogroup pattern.
- Footer with the tax-year scope (2026/27, England/Wales/NI) and "not financial
  advice" disclaimer.
- Full README: features, tax-rate sourcing, dev instructions, disclaimer.

### Changed
- Responsive pass confirmed across mobile and desktop.

## [0.4.0] - 2026-07-15

### Added
- HMRC tax-owed estimate for all three contract modes, verified against gov.uk
  2026/27 rates (cited in `lib/constants/tax-rates-2026-27.ts`):
  - Inside IR35 — income tax (PAYE) + Class 1 employee NI.
  - Outside IR35 (sole trader) — income tax + Class 4 NI.
  - Outside IR35 (own Ltd) — corporation tax (marginal relief) → dividends,
    plus income tax / NI on an adjustable director salary (default £12,570).
- Scenario orchestrators + dispatcher (`lib/calculations/scenarios/`) with
  8 scenario tests; 40 tests total.
- Results breakdown UI: itemised tax/NI, total exposure, estimated take-home,
  effective rate, and per-mode assumptions, labelled as a gross-exposure
  estimate before other expenses.
- Ltd-only director salary input.

### Note
- Dividend ordinary/upper rates rose 2 percentage points from 6 April 2026
  (Budget 2025), which narrows the Ltd route's advantage at typical day rates —
  the dashboard reflects this.

## [0.3.0] - 2026-07-15

### Added
- Contract-type toggle with three modes: Inside IR35, Outside IR35 (sole
  trader), and Outside IR35 (own Ltd company). Accessible radio group.
- Selected contract type is lifted into page state and surfaced in the results
  summary, ready to drive the per-mode tax estimate in the next milestone.

## [0.2.0] - 2026-07-15

### Added
- Day-rate to income calculator: day rate × working days/week × working weeks/year
  → gross annual revenue, updating live as inputs change.
- Pure `grossAnnualRevenue` calculation with unit tests (zero, fractional,
  negative, and non-finite input handling).
- Reusable `NumberField` and `Card` UI primitives; GBP formatting helper.

## [0.1.0] - 2026-07-15

### Added
- Project scaffold: Next.js (App Router) + TypeScript + Tailwind CSS.
- Vitest + React Testing Library for unit tests.
- Planned folder structure for calculator components and tax calculation logic.

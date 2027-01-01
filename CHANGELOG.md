# Changelog

All notable changes to meridianalgo.org are documented here.

---

## [v6.1.0] - 2027-01-01

### Changed
- Pages use the full width of the window. Calculators, repositories and newsletter issues
  sit in columns on wider screens
- The name is at the left edge of the header and the links are at the right
- Full footer, with links to popular calculators, pages, GitHub, LinkedIn and legal
- Shorter note under the savings sentence on the home page

---

## [v6.0.0] - 2027-01-01

Redesign. The ledger-paper look is gone. Plain white pages, plainer writing.

### Changed
- White background everywhere, black text, blue links, one typeface (Libre Franklin)
- Home page: the worksheet card is now a sentence with numbers you can edit, followed by
  links to all 37 calculators and the latest newsletter issue
- Copy rewritten on every page. Slogans, sets of three, numbered rows, uppercase labels
  and closing calls to action are out
- Calculators open from a link, e.g. `/tools#rent-vs-buy`, and their descriptions say
  what each one assumes
- Repositories are grouped by kind instead of filtered
- Newsletter topics are a dropdown; the PDF reader fills the window
- Footer is one paragraph. The 404 page has the normal header and footer
- New link-preview image

### Fixed
- Calculator inputs have real labels for screen readers, and collapsed calculators can no
  longer be tabbed into
- Newsletter covers on the home page were broken since v5.1.0; they're gone
- The income tax and capital gains calculators used 2023 and 2024 figures. They now use
  tax year 2026 and say so. The IRA and HSA defaults match the 2026 limits
- Canonical, link-preview, robots and sitemap addresses pointed at meridianalgo.com, which
  is down. They use meridianalgo.org, and the sitemap drops three pages that don't exist
- Links to TickerAtlas (was No-Ticker-Left-Behind) and LiteLayer, which both moved
- The site no longer claims the newsletter comes out every week

### Removed
- `lucide-react`

---

## [v5.1.0] - 2026-07-28

Newsletters moved out of this repo.

### Changed
- Issues now live in [MeridianAlgo/newsletters](https://github.com/MeridianAlgo/newsletters),
  which holds the PDFs plus a `manifest.json` describing each one. `/newsletters`
  fetches that manifest at page load, so publishing an issue is a push to that
  repo — no site rebuild, no redeploy
- PDFs render from jsDelivr (correct `application/pdf` content type) and download
  from raw.githubusercontent (forced attachment)
- Issue rows now show the series name alongside the date and category
- Filenames normalized to `<series>-week-NN.pdf`, dropping the `(1)` / `(2)`
  duplicate-download suffixes

### Fixed
- Week 9 was unopenable — the manifest pointed at `Smart Cents Weekly Newsletter
  Week 9.pdf` but the file on disk was `Smart Cents Weekly - Newsletter Week 9.pdf`.
  The new repo has a `validate.mjs` that fails CI on this class of mismatch
- A failed archive load now says so and links to the repo, instead of rendering
  as an empty archive

### Removed
- `public/newsletters/` — 19 PDFs and their thumbnails, ~all of the repo's weight
- `public/mountain.jpg` — unreferenced, 572 KB

---

## [v5.0.0] - 2026-07-27

Ground-up redesign. The dark/orange/glass-card treatment is gone; the site is now
a ledger sheet.

### Added
- `Ledger` component — an interactive compound-interest worksheet on the home page,
  running the same math as the Compound Interest tool
- Ledger-paper design tokens (`paper`, `sheet`, `band`, `rule`, `steel`, `ink`, `stamp`)
  and a shared class vocabulary in `index.css` (`.sheet`, `.lbl`, `.fig`, `.entry`,
  `.field`, `.btn-*`, `.display-*`)
- Section index with per-section counts on the calculators page, and anchors for
  all nine tool sections
- Eight calculators: Rent Affordability, Cost of a Habit, Refinance Break-Even,
  Expense Ratio Drag, Return After Inflation, Unit Price Compare, Finance It or
  Save Up, Freelance Hourly Rate — 37 in total

### Changed
- Typography: Archivo (headings) + Newsreader (body) + IBM Plex Mono (figures),
  replacing Google Sans Flex / JetBrains Mono. No uppercase headings, no gradient text
- Every page rewritten: full-viewport hero sections, glass cards, eyebrow pills and
  architectural line motifs replaced with ruled rows, banded tables and plain columns
- Copy rewritten across the site in plain language
- `CollapsibleTool` opens to its real content height instead of a `max-h` guess
- Contact and Partnerships now both point at meridianalgo@gmail.com
- Repository list rebuilt from the live GitHub org: 16 public repos, with
  Interlink, UniGroth and LiteLayer added
- Tab titles standardised on `MeridianAlgo | Page`
- Navigation and footer links dropped the mono uppercase label styling

### Fixed
- Removed dead links to AstryxChain and LuminaChain, which no longer exist on GitHub

### Removed
- `ScrollToTopButton`, `AnimatedSection`, `assets/styles/animations.css`
- Mountain hero image and its preload

---

## [v4.5.0] - 2026-06-21

### Added
- Financial Tools: Rule of 72, CAGR Calculator, Capital Gains Tax estimator
- CHANGELOG.md

### Changed
- Footer: `bg-neutral-950` background makes it visually distinct on every page
- Footer: full-opacity orange divider + architectural lines
- Footer: all text white; version bumped to v4.5.0
- About page "What Sets Us Apart" cards now sit above architectural lines

### Removed
- Unused AI/ML page and route
- Unused SEO component

---

## [v4.4.0] - 2026-06-21

### Changed
- Navbar: replaced "Learning" dropdown with flat inline links
- Global accent refresh: orange-300 → orange-400 across all pages and components

---

## [v4.3.0] - 2026-06-14

### Changed
- Nav cleanup and muted orange accent
- Docs update

---

## [v4.2.0] - 2026-06-10

### Changed
- UI polish, performance improvements, and general cleanup

---

## [v4.1.0] - 2026-06-07

### Added
- Font improvements
- Nav animation
- New financial calculators
- Open source page redesign

---

## [v4.0.0] - 2026-06-01

### Added
- Full v4 redesign: dark aesthetic, orange accent, architectural line motif
- Vite + React + TypeScript + Tailwind stack
- Cloudflare Pages deployment via Wrangler

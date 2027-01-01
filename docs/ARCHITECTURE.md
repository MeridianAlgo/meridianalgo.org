# Architecture

## Overview

meridianalgo.org is a static React SPA built with Vite and deployed as a CDN-hosted site. There is no backend — all dynamic behavior uses client-side state, the Formspree API for contact form submissions, and the [MeridianAlgo/newsletters](https://github.com/MeridianAlgo/newsletters) repo as the content store for the newsletter archive.

## Routing

Routes are defined in `src/App.tsx` using React Router v6 with `<BrowserRouter>`. All pages are lazy-loaded via `React.lazy` and wrapped in `<Suspense>` for code splitting.

| Route | Page | Notes |
|-------|------|-------|
| `/` | Home | Editable compound-interest sentence, list of every calculator, latest issue |
| `/about` | About | Who we are, in prose |
| `/tools` | ToolsPage | 37 calculators; `/tools#rent-vs-buy` opens that one |
| `/opensource` | OpenSource | Repositories, grouped by kind |
| `/newsletters` | Newsletters | PDF archive with search, filter, paginate |
| `/partnerships` | Partnerships | Who helps us and with what |
| `/contact` | Contact | Formspree-powered contact form |
| `*` | NotFound | 404 fallback |

## Layout

Every page is wrapped in `AppLayout`, which renders `<Navbar>` above and `<Footer>` below.
The navbar is a plain row of links that wraps on small screens, so there is no mobile menu.
The footer is one paragraph of links.

## Financial Calculators

Each calculator in `ToolsPage.tsx` is self-contained: local `useState` for inputs, `useMemo` for derived outputs. Each is wrapped in `<CollapsibleTool>`, a native `<details>` element that opens itself when the URL hash matches.

`src/tools.ts` lists every calculator by section, and the home page renders its links from that list. `CollapsibleTool` only accepts titles from it, so a typo fails `tsc`. When you add a calculator, add it in both places, in the same order.

## Newsletter Archive

Issues are **not** in this repo. They live in
[MeridianAlgo/newsletters](https://github.com/MeridianAlgo/newsletters), which
holds the PDFs and a `manifest.json` describing each one. Publishing an issue is
a push to that repo — this site does not need to be rebuilt or redeployed.

`src/newsletters.ts` fetches the manifest at runtime (for `/newsletters` and the home page) and builds two URLs per issue
from the `readBase` / `downloadBase` fields it carries:

| Purpose | Host | Why |
|---------|------|-----|
| Manifest | `raw.githubusercontent.com` | 5-minute cache, so new issues appear quickly |
| Read (`<iframe>`) | `cdn.jsdelivr.net` | Serves `application/pdf`, so the browser renders it inline |
| Download | `raw.githubusercontent.com` | Serves `application/octet-stream`, so the link downloads |

Both hosts send `Access-Control-Allow-Origin: *`. If the fetch fails the page
says so and links to the repo rather than showing an empty archive.

Adding a series or changing categories is a manifest edit — no code change here.

## Styling

Tailwind CSS, with the tokens in `tailwind.config.js`. The background is #fff everywhere,
including inputs, buttons and the PDF reader. Don't add tinted panels or bands.

Colors: `ink` (text), `quiet` (secondary text), `edge` (input and button borders), `link`,
and `cost` (money going out, and errors). Type is Libre Franklin throughout.

`src/index.css` holds the shared classes: `.page` (page column), `.row` (heading in the left
margin, content beside it), `.link`, `.btn`, `.field`, `.lbl`, `.fig` (tabular figures),
`.result` (a calculator's answer) and `.blank` (an input inside a sentence).

Things we took out on purpose because they made the site look generated: slogans as headings,
sets of three, 01/02/03 numbering, uppercase labels, cards, stat counters, and a call to
action at the bottom of every page. Headings say what the page is.

## Static Assets

- `public/meridianalgo.png` — favicon and navbar logo
- `public/Social.png` — Open Graph / Twitter card image
- `public/legal/` — Privacy Policy and Terms of Service PDFs
- `src/assets/images/` — partner logos (imported as ES modules)

Newsletter PDFs are not static assets of this site; see Newsletter Archive above.

# fcc-surveyform

freeCodeCamp **"Survey Form"** certification project — a styled HTML form
that collects survey feedback. Data is not collected anywhere; this is a
front-end demo. The document `<head>` carries a meta description, Open
Graph / Twitter cards and an SVG favicon (#19), and the form collapses to
full width below 700px on mobile viewports (#20).

## Usage

Open `index.html` in a browser.

## Form fields

- **Name** — required text
- **Email** — required email
- **Age** — optional number, constrained 0–99
- **Where did you hear about me?** — required select
- **Would you recommend this survey to a friend?** — radio group
  (fieldset/legend)
- **What would you like to see improved?** — checkbox group, "check all
  that apply" (fieldset/legend)
- **Comments** — textarea
- **Submit** button

## Keyboard & submission behaviour

- **Focus is always visible (#10)** — every input, textarea, select and
  the submit button paints an explicit `:focus-visible` outline, so
  keyboard and screen-reader users can always tell where they are in the
  13-step form. The outline colour and the submit button fill are pinned
  to WCAG 1.4.11 non-text contrast (≥3.0:1 on both the grey form panel
  and the dark page background, #14).
- **Submit gives feedback, no page reload (#8, #13, #16)** — a tiny
  `script.js` intercepts the demo form's `submit`, shows an honest
  `role="status"` confirmation line noting that nothing is kept or sent
  (#13), and resets the fields. The status clears automatically after 6 s
  or immediately as soon as you start a new entry (#16). The browser's
  native constraint validation is untouched (invalid submits are still
  blocked before any feedback is shown).

## Regenerating og-image.png

The committed `og-image.png` social preview card (`1200x630` PNG) has a
reproducible generator at `scripts/make-og-image.py` built with **Python 3**
and **Pillow** (#22).

To regenerate `og-image.png` in place:

```sh
python3 scripts/make-og-image.py
```

To preview the output on a `1200x630` canvas without touching the committed
file:

```sh
python3 scripts/make-og-image.py --out /tmp/og-preview.png
```

## Tests

A `node:test` suite validates the HTML, CSS, script behaviour and repo
metadata — responsive viewport meta, label associations, the
fieldset/legend grouping, the focus-visible outline (#10), the WCAG
1.4.11 non-text contrast ratios for the focus outline, the submit button
and the input border (#14), the submit interception + honest status
message (#8, #13), the status lifecycle (#16), the pinned Node version
(#17), share-card URLs pinned to `SITE_URL` in `site.config.js` plus
`og:image:width`/`og:image:height` matching `og-image.png`
(`tests/share-url.test.js`, #23), and that every `href`/`src` points at
a real file.

To change the deployed share origin, update `SITE_URL` in `site.config.js`
(the single source of truth for `og:url`, `og:image`, and `twitter:image`)
and keep `index.html` in sync — `tests/share-url.test.js` will fail if any
share-card tag drifts or hardcodes another origin.

Requires Node 20+ (CI and `.nvmrc` use 22); run `npm test`.

```sh
npm test
```

## Project structure

- `index.html` — form markup, meta description, Open Graph / Twitter
  cards and favicon links (#19)
- `site.config.js` — single `SITE_URL` constant (the one place to change
  the share origin) and derived Open Graph / Twitter image URLs (#23)
- `favicon.svg` — SVG site icon (#19)
- `og-image.png` — 1200×630 Open Graph / Twitter preview card (#19)
- `scripts/make-og-image.py` — deterministic Python 3 + Pillow generator
  for the 1200×630 `og-image.png` (#22)
- `styles.css` — dark-themed styling and mobile breakpoint below 700px (#20)
- `script.js` — submit interception + `role="status"` confirmation that
  clears when a new entry starts (#8, #16)
- `.nvmrc` — pinned Node 22 runtime version (#17)
- `tests/html.test.js` — HTML validation tests
- `tests/share-url.test.js` — pins `index.html` share-card URLs to
  `SITE_URL` in `site.config.js` and `og:image` dimensions to the
  `og-image.png` header (#23)
- `tests/css.test.js` — focus-visible outline (#10) + WCAG 1.4.11
  non-text contrast assertions (#14)
- `tests/submit.test.js` — submit interception + honest status copy
  assertions (#8, #13)
- `tests/behaviour.test.js` — vm-based behavioural tests for submit and
  status lifecycle (#16)
- `tests/repo.test.js` — Node version pin and documentation assertions
  (#17)
- `tests/line-endings.test.js` — line-ending hygiene: a normalizing
  `.gitattributes` and no CR bytes in tracked text files (#9)

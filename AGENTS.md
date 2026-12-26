# Agent guide for Lousix

Instructions for LLM agents and assistants that **write decks** with Lousix or **change the library**. `README.md` is the reference for people; this file is the contract to follow. If this file and the code disagree, the code wins: fix this file in the same pull request.

## Ground rules

- A deck is **one static HTML file**. No bundler, framework, package manager, server or runtime fetch of content.
- Do not copy `script.js` or `styles.css` code into a deck, and do not rewrite what they already do (navigation, notes, themes, print, zoom).
- Do not invent class names, attributes or shortcuts. Use the ones listed here or in `README.md`; if something is missing, say so.
- Never edit `styles.css` (it is generated).

## Terms

- **Theme**: a full-featured CSS style, interchangeable with `Shift+T` (`T` switches light and dark).
- **Slide template**: the organisation of the information on a single slide.

A theme is Lousix full-featured only when it is tested and worked on against every known slide template. The templates are listed in [`docs/SLIDE_TEMPLATES.md`](docs/SLIDE_TEMPLATES.md) and shown in [`templates.html`](templates.html).

Use these two words in code, docs and pull requests; do not call either one a "layout", "skin" or "style".

## Writing a deck

### Skeleton

Start from this file. It expects `styles.css`, `script.js` and `mathjax/` in `Lousix/` next to the deck; adjust the three paths otherwise.

```html
<!DOCTYPE html>
<html lang="en" data-theme="senac" data-theme-mode="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Deck title</title>
  <!-- Theme fonts; remove for a fully offline deck (system fonts are used) -->
  <link href="https://fonts.googleapis.com/css2?family=Fira+Code:wght@500;600;700&family=Geist:wght@400..700&family=Geist+Mono:wght@400..600&family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="Lousix/styles.css">
  <!-- MathJax: only if the deck has formulas -->
  <script>
    window.MathJax = {
      tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$']], processEscapes: true },
      options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'] }
    };
  </script>
  <script async src="Lousix/mathjax/tex-svg.js"></script>
</head>
<body>
  <div class="bg-mesh"></div>
  <div class="progress-container"><div class="progress-bar-fill"></div></div>
  <div class="presentation-container">
    <header class="top-bar">
      <div class="logo"><span class="logo-accent">Course</span> name</div>
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <button class="btn-ctrl" id="btn-font-down">A-</button>
        <button class="btn-ctrl" id="btn-font-up">A+</button>
        <button class="btn-ctrl" id="btn-aspect">Aspect (A)</button>
        <button class="btn-ctrl" id="btn-theme">Light / Dark (T)</button>
        <div class="badge-delivery">Short badge</div>
      </div>
    </header>
    <main class="slides-deck">

      <section class="slide title-slide active" id="slide-1">
        <span class="sprint-badge badge-lec title-kicker">Course or context</span>
        <h1>Deck title</h1>
        <p class="subtitle">What the audience will be able to do</p>
        <aside class="notes"><p><strong>Speaker notes</strong></p><p>…</p></aside>
      </section>

      <section class="slide" id="slide-2">
        <div class="slide-header">
          <span class="sprint-badge badge-demo">Section</span>
          <h2>One idea per slide</h2>
          <div class="subtitle">The takeaway in one sentence</div>
        </div>
        <div class="grid-2">
          <div class="card"><h3>First</h3><p>…</p></div>
          <div class="card accent-amber"><h3>Second</h3><p>…</p></div>
        </div>
      </section>

    </main>
    <footer class="bottom-bar">
      <div class="controls-left"><button class="btn-ctrl btn-circle" id="btn-prev">&lt;</button></div>
      <div class="controls-right">
        <button class="btn-ctrl btn-circle" id="btn-next">&gt;</button>
        <span class="slide-counter">01 / 02</span>
        <button class="btn-ctrl btn-circle" id="btn-help">?</button>
      </div>
    </footer>
  </div>
  <script src="Lousix/script.js"></script>
</body>
</html>
```

### Vocabulary

| Need | Markup |
| --- | --- |
| Slide | `<section class="slide">`; only the first also has `active` |
| Cover | `class="slide title-slide"` with `.title-kicker`, `h1`, `.subtitle`; optional `.card.title-meta-card` (see `docs/THEME_GUIDE.md`, section 6) |
| Header | `.slide-header` with `.sprint-badge` + `.badge-lec`, `.badge-demo` or `.badge-practice`, then `h2`, `.subtitle` |
| Columns | `.grid-2`, `.grid-3`, `.grid-4` |
| Centred body | `.slide-body` after `.slide-header` |
| Presenter | `.presenter-layout` > `.presenter-media` (`img.presenter-portrait`, optional `.presenter-qr-row` > `.presenter-qr-item` > `img.presenter-qr` + `.presenter-qr-label`) + `.card` |
| Framed image | `.figure-card` |
| Video | plain `<video controls>` with a `<source>`; the bottom-bar controls appear by themselves |
| Card | `.card`; add `.highlight`, `.accent-teal`, `.accent-amber`, `.accent-emerald`, `.accent-purple`, `.accent-red`, or `.callout-teal`, `-amber`, `-emerald`, `-red` |
| Callout | `.callout`; add `.callout-teal`, `.callout-amber`, `.callout-emerald` or `.callout-red` |
| Table | `<table class="matrix-table">` with `thead` and `tbody` |
| Code | `<div class="code-container"><div class="code-header"><span>file.py</span></div><pre class="code-block"><code class="language-python">…</code></pre></div>` |
| Figure | `<figure>` or `.figure-container`, holding an `img` or inline `svg`, with `<figcaption>` |
| Other zoom step | `data-zoomable` on any element |
| Speaker notes | `<aside class="notes">` inside the slide |

### Behaviour that affects authoring

- **Zoom steps:** `.card`, `.flow-step`, `.matrix-table`, `.teams-code-box`, `.uml-box`, `.figure-container`, `figure`, `video` and `[data-zoomable]` become sub-steps in document order. Only the outermost counts, so do not wrap a whole slide in one card.
- **Keyboard:** combinations with `Ctrl`, `Cmd` or `Alt` go to the browser, and keys typed in `input`, `textarea`, `select` or `contenteditable` are ignored.
- **Mouse:** right click advances; left click outside cards, code and controls goes **back**. Put interactive content inside `a` or `button`.
- **Pen:** `D` draws with the left button, over a slide or over the blackout (`.`). Each keeps its own drawing and `C` clears the one in view. With the pen on, the middle button erases the line under the cursor and the right button (or `K`) picks the next theme color, so right click does not advance. `S` saves a screenshot.
- **Overflow:** a slide that is too full scrolls; nothing shrinks it. Split the slide instead of reducing font sizes.
- **Video:** a `<video>` is a zoom step. There, Next plays, then pauses, then moves on; Previous rewinds, then goes back, so a two-button remote is enough. `V` also plays and pauses, `Z` goes fullscreen, and leaving the step or slide pauses it. `data-video-step="off"` keeps videos out of the steps. Keep it short enough to fit the slide; `<iframe>` players are not controlled.
- **Sizes:** slides are up to 1260px wide and 88% high, grid cards centre their content, and screens at least 900px tall get 8% larger text, and screens up to 800px tall get tighter padding, headings, tables and code. `<html data-layout="classic">` restores the previous 1150px, 85% and top-aligned cards.
- **Equal heights:** cards side by side in a grid stretch to the same height. Use `data-card-height="auto"` on the grid, slide or `<html>` to size them by content.
- **Code:** highlighting is bundled for `javascript`, `python`, `java`, `c`, `cpp`, `csharp`, `markup`/`html`. A block without a `language-*` class is highlighted as JavaScript, so use `language-none` for shell, YAML or plain text. Escape `<` and `&`.
- **Theme and mode:** `data-theme` is one of `senac`, `cyber`, `nord`, `dracula`, `academic`, `synthwave`, `cissaers`, `esudus`, `cesarius`; `data-theme-mode` is `light` or `dark`. A viewer's saved choice (stored only when they change it) wins over both, so **every slide must read well in light and dark**.
- **Top bar:** while the theme is `senac`, `cissaers`, `esudus` or `cesarius`, that theme's institution name **replaces your `.logo` text**. Under the other themes your text is kept; an empty logo or `Slide Library` becomes a **Lousix** link. The tag beside it is filled with a short form of the first slide's `h1`/`h2`, unless you add your own `<span class="version-tag">`.
- **Aspect ratio:** `data-aspect="16:9"`, `16:10` or `4:3` on `<html>`; omit it to follow the screen.
- **Font size:** `+` / `=` increases, `-` / `_` decreases, `0` resets (`80%`–`140%`, saved in `slide_font_scale`). Optional top-bar buttons `#btn-font-down`, `#btn-font-up`, `#btn-font-reset`.
- **Deep links:** `deck.html#3` opens slide 3. While presenting, `G` asks for a slide number and jumps there.
- **Analytics:** only when the owner asks. Use `data-matomo-url` and `data-matomo-site-id` (see `README.md`); never paste a tracker snippet as well, and never guess the server address or site ID.

### Colors, SVG and math

- Use theme variables, not fixed colors: `--text-main`, `--text-muted`, `--primary-teal`, `--secondary-amber`, `--secondary-emerald`, `--accent-purple`, `--danger-red`, `--bg-surface`, `--bg-card-border`.
- In inline SVG, text must use them too: `fill="var(--text-main)"`. A fixed pale fill such as `#e2e8f0` disappears in light mode.
- Give every `svg` a `viewBox`, and check labels do not overlap.
- Inside `\text{…}`, write plain words (`\text{step size}`), not `step\_size`. A literal dollar sign is `\$`.

### Content standards

- One idea per slide. Prefer a worked example with real numbers over a list of definitions.
- **Recompute every number** in examples, tables and charts, and check that formulas give the stated results.
- **Do not invent** citations, DOIs, quotes, outputs of tools or benchmark figures. Cite only sources you have checked, and add a references slide.
- Keep one language for slide text and set `<html lang>` to it.
- Speaker notes are visible to anyone who has the file (`N` and print view). Put no private data, credentials or internal addresses in a deck.

### Publishing

Ship the deck with its own copy of `styles.css`, `script.js` and, for formulas, `mathjax/tex-svg.js`, so later library changes cannot alter a published deck. Record the Lousix commit you copied.

## Changing the library

| File | Rule |
| --- | --- |
| `css/core.css` | Layout, shared components, print. Theme-independent: colors through variables |
| `css/themes/theme-*.css` | Colors and surfaces for light **and** dark (contract in `docs/THEME_GUIDE.md`) |
| `styles.css` | Generated by `scripts/build-css.sh`; commit it with the source change |
| `script.js` | The engine, inside one `DOMContentLoaded` handler, with Prism bundled at the end |
| `index.html` | Demo deck: show new features here when they are visible |
| `templates.html` | One slide per known slide template; themes are tested against it |

### Standards

- Plain HTML, CSS and JavaScript. No new dependency, build step or network request without the owner's approval; anything optional is **off by default**.
- Existing decks must keep working: do not rename or remove classes, attributes, shortcuts, element IDs or `localStorage` keys. If a default changes what existing decks look like, say so in the pull request and offer an attribute to restore it.
- The engine must not throw when an optional element is missing.
- A presenter remote has only Next, Previous and a blank button. Make new slide behaviour work with those first; add a key only when it is mnemonic and has no other way.
- Keep each change small and match the surrounding style. Comments explain why, not what.
- Update `README.md` and this file in the same pull request as any change to markup, attributes, shortcuts or behaviour.
- A new theme also needs `THEMES` and `THEME_LABELS` in `script.js`, and must pass every template in `templates.html` in light and dark ([how](docs/SLIDE_TEMPLATES.md#testing-a-theme)).
- A new slide template needs a slide in `templates.html`, a row in `docs/SLIDE_TEMPLATES.md` and a pass in every theme.

### Checks before a pull request

```bash
node --check script.js
scripts/build-css.sh --check
```

Then open the deck in a browser and check, saying in the pull request what you did **not** check:

- no console errors;
- light and dark mode, in more than one theme if CSS changed;
- keyboard navigation, zoom steps and presenter notes (`N`);
- print view (`P`), and a real PDF export if print CSS changed;
- no slide needs scrolling at 1366×768. In the browser console:

```js
[...document.querySelectorAll('.slide')]
  .map((s, i) => ({ slide: i + 1, over: s.scrollHeight - s.clientHeight }))
  .filter((r) => r.over > 1);
```

### Git

- Branch from `main`; never commit to `main` directly.
- Conventional Commit titles: `feat(theme): …`, `fix(print): …`, `docs: …`.
- Describe the user-visible effect in the pull request. Merge only when the owner asks.

## License

`GPL-3.0-only` (see `LICENSE`). Keep the copyright and SPDX headers. Only add third-party code whose license is compatible with GPLv3, and record it in `THIRD_PARTY_NOTICES.md`. The public mirror is https://github.com/fchicout/Lousix ; development and pull requests happen on Forgejo.

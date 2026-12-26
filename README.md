# Lousix

A zero-build HTML presentation engine. A deck is one plain HTML file: no bundler, no framework, no server. Open `index.html` in a browser and present.

> Lousix was previously called `html-slide-library`. The old repository URL redirects here.

## Features

- **9 themes, each with light and dark mode**, switched live with the keyboard: Senac, Cyber Navy, Nord, Dracula, Academic, Synthwave, CISSAERS, ESUDUS and CESARIUS. Layout and visuals are decoupled, so changing a theme never touches your slides.
- **Spotlight zoom.** Each card, table, figure or code block becomes a sub-step that zooms to focus as you advance.
- **Presentation tools:** laser pointer, freehand pen, presenter notes, blackout screen, figure and code fullscreen, magnifier, slide aspect ratio (free, 4:3, 16:10, 16:9).
- **Print and PDF:** one slide per page, with presenter notes, at the page size matching the chosen aspect ratio.
- **Offline-friendly:** Prism syntax highlighting is bundled in `script.js`, and MathJax is vendored in `mathjax/`. The demo page only loads its fonts from Google Fonts.
- **Analytics:** opt-in Matomo tracking with per-slide figures, set up by two attributes.
- **Deep links:** `index.html#3` opens slide 3.

## Quick start

```bash
git clone ssh://git@forgejo.fchicout.dev:2222/fchicout/Lousix.git
cd Lousix
xdg-open index.html     # or just open the file in your browser
```

`index.html` is a nine-slide demo of every feature. Copy it, replace the slides, and keep the `<link>` to `styles.css` and the `<script>` for `script.js`.

**Writing a deck with an LLM?** Point it to [`AGENTS.md`](AGENTS.md): a deck skeleton, the full markup vocabulary, content rules and the checks to run.

## Themes and slide templates

- **Theme**: a full-featured CSS style, interchangeable with `Shift+T` (`T` switches light and dark).
- **Slide template**: the organisation of the information on a single slide.

A theme is Lousix full-featured only when it is tested and worked on against every known slide template. The templates are listed in [`docs/SLIDE_TEMPLATES.md`](docs/SLIDE_TEMPLATES.md) and shown in [`templates.html`](templates.html).

## Writing slides

Each slide is a `<section class="slide">`; the first one also carries `active`.

```html
<section class="slide active" id="slide-1">
  <div class="slide-header">
    <span class="sprint-badge badge-lec">Lecture</span>
    <h2>Slide title</h2>
    <div class="subtitle">One-line subtitle</div>
  </div>

  <div class="grid-3">
    <div class="card"><h3>Step 1</h3><p>Each card is a zoom sub-step.</p></div>
    <div class="card accent-amber"><h3>Step 2</h3><p>…</p></div>
  </div>

  <aside class="notes">
    <p><strong>Speaker notes</strong></p>
    <p>Shown with <kbd>N</kbd> and printed under the slide.</p>
  </aside>
</section>
```

Elements that become zoom sub-steps: `.card`, `.flow-step`, `.matrix-table`, `.teams-code-box`, `.uml-box`, `.figure-container`, `figure` and anything with `[data-zoomable]`. Notes can also be given as a `data-notes` attribute on the slide.

## Layout components

| Markup | Result |
| --- | --- |
| `<div class="slide-body">` after `.slide-header` | Fills the rest of the slide and centres its content vertically |
| `.presenter-layout` holding `.presenter-media` and a `.card` | Photo column and text column, stacked below 960px. In `.presenter-media`: `img.presenter-portrait`, and optionally `.presenter-qr-row` > `.presenter-qr-item` > `img.presenter-qr` + `.presenter-qr-label` |
| `<div class="figure-card">` | A framed, centred image |
| `.card.callout-teal`, `-amber`, `-emerald`, `-red` | A card with a callout's colored edge |

## Video

A `<video>` on a slide is a zoom step of its own, and it needs no extra markup:

```html
<video controls preload="metadata" playsinline>
  <source src="figures/demo.mp4" type="video/mp4">
</video>
```

A presenter remote's two buttons are enough. At the video's step:

| State | Next (`→`, `PgDn`, right click, swipe) | Previous (`←`, `PgUp`) |
| --- | --- | --- |
| Not played yet | Play | Go back a step |
| Playing | Pause | Rewind to the start |
| Paused or finished | Move on | Rewind to the start |

`V` plays or pauses from a keyboard, at any step. While the slide is in view, the bottom bar also has restart, back and forward 5s, play/pause, time, speed and fullscreen (`Z`). In fullscreen, `Space` or `V` plays and pauses, the left and right arrows seek 5s, `PgDn`/`PgUp` behave as Next and Previous above and then leave fullscreen.

The video pauses when you leave its step or slide, blank the screen or open the print view. A click or swipe on it stays with the video. With several videos on a slide, the controls act on the one playing, else the one in the current step, else the last played or first. Embedded players (`<iframe>`, such as YouTube) are not controlled.

Seeking (±5s, arrows, the browser's own progress bar) needs a server that answers range requests, or a deck opened from disk. `python3 -m http.server` does not, so there the ±5s buttons are greyed out; play, pause and restart still work.

To keep videos out of the steps, so Next never plays them, add `data-video-step="off"` to `<html>`, a slide or the video's container.

## Size defaults

Slides are up to 1260px wide and 88% of the screen height, cards in a grid centre their content, and on screens at least 900px tall the text is 8% larger (that size is what the `+`/`-` steps count from). On screens up to 800px tall, slide padding, headings, table rows and code blocks are tighter so content fits. Decks written for the previous look (1150px, 85%, top-aligned cards, no enlargement) can restore it:

```html
<html data-layout="classic">
```

## Card height

Cards that sit side by side in `.grid-2`, `.grid-3` or `.grid-4` have **equal height** by default. Use `data-card-height` to change that:

| Value | Result |
| --- | --- |
| `equal` (default) | Each card stretches to the height of its row |
| `auto` | Each card is only as tall as its content, centred vertically in the row |

```html
<html data-card-height="auto">                      <!-- whole deck -->
<section class="slide" data-card-height="auto">     <!-- one slide -->
<div class="grid-2" data-card-height="auto">        <!-- one grid -->
```

The nearest value wins, so a grid can set `equal` inside an `auto` deck and the other way round. It applies only to cards that are direct children of a grid; code blocks, figures and other items in the row are not resized. A card next to a tall code block stretches to its height under `equal`, so set `auto` on that grid if you want it compact.

## Branding a slideset

The slideset sets its own title and brand in its `index.html`:

| What | Where |
| --- | --- |
| Browser tab title | `<title>` |
| Top-bar logo text | `<div class="logo">` in the `.top-bar` header |
| Top-bar badge | `<div class="badge-delivery">` |
| Default theme and mode | `data-theme` and `data-theme-mode` on `<html>` (a visitor's saved choice in `localStorage` wins) |
| Default aspect ratio | `data-aspect` on `<html>` (`4:3`, `16:10` or `16:9`; omit for free; a saved choice wins here too) |

Four themes carry an institution's name and **replace the top-bar logo text while active**: `senac` (Faculdade SENAC/PE), `cissaers` (CISSA/CESAR), `esudus` (ESUDA) and `cesarius` (CESAR). The other five (`cyber`, `nord`, `dracula`, `academic`, `synthwave`) keep your `.logo` text; if it is empty, `Lousix` or the old `Slide Library` placeholder, they show **Lousix** with a link to the library's repository. The tag beside the logo is filled with a short form of the first slide's `h1`/`h2` unless you provide your own `.version-tag`.

## Keyboard shortcuts

Press `?` in a deck for the full list. Keys pressed with `Ctrl`, `Cmd` or `Alt` are left to the browser (`Ctrl+C` copies, `Ctrl+P` prints), and typing in a form field never drives the deck.

| Key | Action |
| --- | --- |
| `→` `↓` `Space` `PgDn` / `←` `↑` `PgUp` | Next / previous step or slide |
| `G` | Go to a slide by number |
| `N` | Presenter notes |
| `L` / `D` / `C` | Laser / pen / clear pen. The pen also writes on the blackout, which keeps its own drawing; `C` clears the one in view |
| `K` | Next pen color, from the current theme |
| `S` | Save a screenshot (PNG). The browser asks once for permission to capture the tab |
| `T` / `Shift+T` | Toggle light-dark / cycle theme |
| `A` | Cycle aspect ratio |
| `+` / `-` / `0` | Increase / decrease / reset font size (80%–140%) |
| `P` | Print preview and PDF export |
| `.` | Blackout |
| `Z` | Zoom a figure, video or code block |
| `M` | Magnifier |
| `V` | Play or pause the slide's video (at its step, Next and Previous drive it too) |
| `F` / `F5` | Fullscreen |
| `Esc` | Close overlay, zoom, laser or pen |

## Drawing tablet

With the pen on (`D`), a pen with two barrel buttons works like this:

| Pen input | Action |
| --- | --- |
| Tip | Draw |
| Button reporting as **middle** click, held over a line (touching or hovering) | Erase that whole line |
| Button reporting as **right** click | Next color |

A mouse works the same way. Tablet keys never reach the browser as such: in your system's tablet settings, assign them the shortcuts above (for example `D`, `C`, `K`, `S`).

## Themes and CSS

```text
css/core.css          layout, 3D transforms, modals, canvas, print (theme-independent)
css/themes/*.css      one file per theme: colors, surfaces, gradients, syntax colors
styles.css            GENERATED bundle that index.html loads
scripts/build-css.sh  builds styles.css from css/
```

Edit `css/`, never `styles.css`. Rebuild with:

```bash
scripts/build-css.sh           # rewrite styles.css
scripts/build-css.sh --check   # exit 1 if styles.css is stale
```

To add a theme, see [`docs/THEME_GUIDE.md`](docs/THEME_GUIDE.md) (in Portuguese).

## Analytics (Matomo)

A deck can report to your own [Matomo](https://matomo.org) server. Nothing is loaded or sent unless the deck asks for it. Add the server address and the site ID to `<html>`:

```html
<html lang="en" data-matomo-url="https://matomo.example.com/" data-matomo-site-id="1">
```

Each visit records a page view, then one event for every slide the viewer stays on for a second or more: category `Slides`, action = the deck's `<title>`, name = slide number and heading (for example `08 Prevalence`).

| Optional attribute | Default | Effect |
| --- | --- | --- |
| `data-matomo-hosts="slides.example.com"` | every web host except `localhost` | Comma-separated host names to count, matched exactly |
| `data-matomo-cookies="true"` | no cookies | Lets Matomo set its first-party cookies |
| `data-matomo-slides="false"` | on | Records the page view only, no slide events |

Decks opened from disk (`file://`) are never counted. If the page already has its own Matomo snippet, Lousix leaves it alone and ignores these attributes. In Matomo, add the published address to the site's URLs. Check which privacy rules apply to your audience before turning cookies on.

## Preferences stored in the browser

A theme, mode, aspect ratio or font size is saved only when the viewer changes it, so a deck's own `data-*` defaults apply until then. Versions before this one also saved the defaults on first load; those saved values stay until changed or until the site data is cleared.

`localStorage` keys used: `slide_theme_name`, `slide_theme_mode`, `slide_aspect`, `slide_font_scale`, plus the legacy `senac-slide-theme` and `senac_theme`. They are kept for compatibility with existing decks.

## Contributing

Work happens through pull requests against `main`, with Conventional Commit titles (`fix(print): …`, `feat(theme): …`).

## License

Copyright (C) 2026 Fabio Chicout and Pedro H G Liberal.

Lousix is free software under the [GNU General Public License, version 3](LICENSE) (`GPL-3.0-only`). It comes with no warranty. If you distribute Lousix or a modified version, you must do so under the same license and make the source available.

Bundled third-party code keeps its own license: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

The license covers the software. It grants no right to use the names, logos or visual identity of SENAC, CISSA, CESAR, ESUDA or any other institution that a theme refers to.

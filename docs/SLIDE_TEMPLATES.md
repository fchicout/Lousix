# Themes and slide templates

Two words, used the same way everywhere in Lousix:

- **Theme**: a full-featured CSS style, interchangeable with `Shift+T`; `T` switches it between light and dark.
- **Slide template**: the organisation of the information on a single slide.

A theme is **Lousix full-featured** only when it has been tested and worked on against every slide template known to Lousix. The list below is that set, and [`templates.html`](../templates.html) has one slide of each.

## Known slide templates

| Template | What it is for | Markup |
| --- | --- | --- |
| `title` | Cover | `.slide.title-slide`, optional `.title-meta-card` |
| `cards-2`, `cards-3`, `cards-4` | Parallel ideas | `.grid-2`, `.grid-3`, `.grid-4` with `.card` |
| `cards-banner` | Cards and the conclusion they lead to | a grid followed by `.callout` |
| `callouts` | Coloured cards | `.card` with `highlight`, `accent-*` or `callout-*` |
| `table` | Comparison | `table.matrix-table` |
| `code` | One listing, full width | `.code-container` |
| `code-explained` | Listing beside its explanation | `.grid-2` with `.code-container` and `.card` |
| `code-compare` | Two listings side by side | `.grid-2` with two `.code-container` |
| `figure` | One large figure | `.slide-body` with `figure.figure-container` |
| `figure-text` | Figure beside its reading | `.grid-2` with a figure and a `.card` |
| `presenter` | Who is speaking | `.presenter-layout` |
| `video` | A video driven by Next and Previous | `.figure-card` with `video` |
| `steps` | A process of up to four steps | `.grid-4` with `.step-badge` |
| `uml` | Class diagram | `.uml-container` with `.uml-box` |

## Testing a theme

Open `templates.html` with the theme in **light and dark**, and for every slide check that:

1. text reaches a contrast of 4.5:1, including code comments, badges and table headers;
2. nothing scrolls at 1366×768, and nothing scrolls sideways at 390×844;
3. the browser console has no errors or warnings;
4. zoom steps, `Z`, presenter notes (`N`) and the print view (`P`) read well.

An accessibility checker such as axe or Lighthouse covers the first point. The one finding to expect is "page has no level-one heading" on slides other than the cover, because only one slide is shown at a time.

A new template is not known to Lousix until it has a slide in `templates.html`, a row above and a pass in every theme.

## Adversarial analysis of hand-written decks

Basis: 62 distinct decks built on Lousix (1,190 slides), December 2026. Exact copies were counted once; later versions of the same deck were not merged. Counts come from the markup and, for the intent rows, from words in slide titles, so treat them as estimates.

The test for promotion: does the arrangement recur in several decks, is it an arrangement and not just a subject, and do authors have to work around the library to build it?

### Known templates, confirmed by use

| Pattern | Slides | Decks |
| --- | --- | --- |
| Two cards side by side | 289 | 58 |
| Code with explanation | 124 | 38 |
| Three or four cards | 121 | 38 |
| Cards with a banner below | 87 | 18 |
| Figure with text | 70 | 19 |
| Full-width code | 63 | 14 |
| Large figure | 56 | 23 |
| Two listings compared | 51 | 17 |
| Table alone, or with a takeaway | 77 | about 20 |

All of them are built from classes the library already had, so naming them needed no new CSS.

### Candidates for promotion

| Candidate | Evidence | Verdict |
| --- | --- | --- |
| Section divider | 18 short slides in 5 decks; 3 decks wrote their own `.separator-*` CSS with fixed colours | **Promote next.** A real arrangement that decks keep rebuilding, and their versions do not follow the theme |
| Quiz with a revealed answer | 8 slides in 5 decks | **Not yet.** Needs a reveal step, so it is a behaviour decision before it is a template |
| Confusion matrix cells (`.cell-tp`, `.cell-fp`, …) | 3 decks | **Not as a template.** A table variant |

### Rejected

| Pattern | Slides / decks | Why not |
| --- | --- | --- |
| Agenda | 31 / 27 | Common, but drawn with cards or a table; it has no arrangement of its own |
| Exercise or practice | 64 / 36 | The meaning is carried by `.badge-practice`; layouts differ from slide to slide |
| Wrap-up and next class | 18 / 17 | Cards again |
| Objectives, references | 3 / 3, 1 / 1 | Too rare |
| Closing or thanks | 7 / 5 | Reuses `title` |
| Memory diagrams, extra badge colours | one course each | Deck-specific vocabulary |

### What templates will not fix

- Authors set `font-size` by hand about 2,900 times, 379 of them below `0.8rem`, too small to read from the back of a room. The type scale is what decks are fighting; a small set of text sizes would help more than any new template.
- At 1366×768, 76 slides in 20 decks still do not fit. That is content to split.
- Hand-picked inline colours often fail contrast in one of the two modes. Theme variables avoid it.

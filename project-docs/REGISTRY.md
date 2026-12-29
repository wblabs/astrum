# Astrum registry

Tracks entities introduced or changed after the demo catalog work. Older framework components stay documented in the demo catalog and `css/astrum.css`; this file does not repeat them.

## SP File

Styled replacement for `input type="file"`. Markup lives in the page. Behavior is in `js/astrum.js` and is active on every page that loads it; without `.sp-file` markup the listeners do nothing.

| Class | Role |
| --- | --- |
| `.sp-file` | Root. Default width `320px`; `.fw` makes it full width. |
| `.sp-file__input` | Native file input, stretched over `.sp-file__body`. |
| `.sp-file__body` | Visible control. `aria-hidden="true"`. |
| `.sp-file__button` | Text of the picker button. |
| `.sp-file__name` | Placeholder, then the selected names. JS stores the placeholder in `data-placeholder`. |
| `.sp-file__icon` | Optional icon inside a drop zone. |
| `.sp-file--drop` | Drop zone. The input covers only the zone; the list and error sit below it. |
| `.sp-file--filled` | Added while at least one file is selected. Hides the drop-zone hint. |
| `.sp-file--drag` | Added while a drag is over the zone. |
| `.sp-file--error` | Error state. Author-supplied, or added automatically while a drop-zone format error is visible. |
| `.sp-file__list` | Created by JS for a drop zone. |
| `.sp-file__item` | One selected file. |
| `.sp-file__item-name` | File name. |
| `.sp-file__remove` | Remove button. `data-index` is the position in `input.files`. |
| `.sp-file__error` | Format-error text. `aria-live="polite"`, referenced by `aria-describedby`. |

Attributes:

- `multiple` is opt-in. With it, a drop zone appends files. Without it, a new file replaces the previous one.
- `accept` is enforced by the drop zone and by the picker change on a drop zone. A plain `.sp-file` leaves filtering to the browser.
- `data-sp-file-error` on `.sp-file--drop` replaces the default prefix `Unsupported file type:`.
- `data-auto-error` is internal. It marks an error class added by JS so a reset can remove it without touching an author-supplied `.sp-file--error`.

Demo ids: `sf-file`, `sf-file-multiple`, `sf-file-error`, `sf-file-disabled`, `sf-file-drop`, `juice-artwork`.

Consumers: `css/astrum.css`, `js/astrum.js`, `demo/index.html`. No other page renders the component. `js/astrum.js` is also loaded by `index.html`, `demo/colors.html`, `demo/layout.html`, and `demo/sp5notify.html`.

## Space Juice examples

Demo-only forms in `demo/index.html` (`#forms-examples`) and `demo/css/hub.css`. They are not framework components.

| Hook | Role |
| --- | --- |
| `[data-juice-form]` | Example form. Submit shows `.hub-juice-status`; reset hides it and restores chips. |
| `.hub-juice-status` | Success note inside the form. `role="status"`. |
| `#juice-mixer` | Live base, fizz, and glow preview. Sets `--juice-glow`. |
| `#juice-order` | Cargo and delivery form. |
| `[data-price]` | Credit price on `juice-flavor` and `juice-speed`. |
| `[data-color]` | Glow color of the selected flavor. |
| `[data-juice-out]` | Summary output. Values: `flavor`, `qty`, `dest`, `speed`, `shipping`, `total`. |
| `[data-juice-art]` | Summary artwork. Receives `--juice-glow`. |
| `[data-juice-blend]`, `[data-juice-fizz]` | Mixer preview text. |
| `#juice-email-error` | Static email error, referenced by `aria-describedby`. |

Layout classes are prefixed `hub-juice-`. `.hub-form-split` is shared with these examples and remains in `demo/css/hub.css`.

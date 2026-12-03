# Bug Fix Notes

Issues found in the Stakflow portfolio page, with impact and proposed fix. Issues 1–15 are fixed.

## Application logic

### 1. Average APY isn't weighted by position value
- **Where:** `src/app.js` (`renderSummary`, line 16)
- **Issue:** The card says "Weighted by position value", but the code takes a plain mean of the APYs. With an empty position list, it divides by zero and shows `NaN%`.
- **Impact:** The card shows **4.58%** when the weighted value is **4.29%** (58,456 / 13,622). Small positions count as much as large ones.
- **Fix:** Compute `sum(amount * priceUsd * apy) / totalStaked`, and fall back to `0` when `totalStaked` is 0.

### 2. Search is case-sensitive
- **Where:** `src/app.js` (`renderPositions`, lines 25–28)
- **Issue:** `includes()` compares raw strings, so searching "eth" or "sol" matches nothing.
- **Impact:** The search box seems broken for most real input.
- **Fix:** Lowercase the query and the `asset`/`symbol` values before comparing.

### 3. "Unstake" stays active on positions that are already unstaking
- **Where:** `src/app.js` (row template line 40, click handler lines 62–70)
- **Issue:** Every row renders an enabled Unstake button, including the Polygon position that is already "Unstaking". Clicking it again sets the same status and shows another confirmation toast.
- **Impact:** The user gets misleading feedback, and the request is effectively duplicated.
- **Fix:** Render the button `disabled` when `status !== "Active"`, and return early in the handler for positions that are not Active.

### 4. Toast timer race
- **Where:** `src/app.js` (`showToast`, lines 56–60)
- **Issue:** Each call starts a new timeout without clearing the previous one.
- **Impact:** If two actions happen within 2.6 s, the first timeout hides the second toast early, sometimes almost at once.
- **Fix:** Store the timer id and call `clearTimeout` before starting a new one.

## Data handling

### 5. Activity dates can show the previous day
- **Where:** `src/app.js` (`renderActivity`, line 50)
- **Issue:** `new Date("2026-11-28")` is parsed as UTC midnight, and `toLocaleDateString()` then formats it in local time.
- **Impact:** Users west of UTC (all of the Americas) see Nov 27, Nov 24 and Nov 20 instead of the dates in the data.
- **Fix:** Format with `toLocaleDateString(undefined, { timeZone: "UTC" })`, or parse the date parts as a local date.

### 6. Unstaking doesn't update the activity feed
- **Where:** `src/app.js` (click handler)
- **Issue:** The seed data logs "Unstaking requested" as an activity entry, but new unstake requests change only the table row.
- **Impact:** The table and the Recent activity list disagree about what the user just did.
- **Fix:** On unstake, `unshift` an `unstake` entry (today's date, amount and symbol) into `activity` and call `renderActivity()`.

### 7. Unstake feedback doesn't identify the position
- **Where:** `src/app.js` (line 68)
- **Issue:** There are two Ethereum positions, and the toast only says "Unstaking requested for Ethereum."
- **Impact:** The user can't confirm which position was affected.
- **Fix:** Include the amount and symbol in the message, e.g. "Unstaking requested for 0.75 ETH (Ethereum)."

### 8. Unescaped data is inserted with `innerHTML` (low priority)
- **Where:** `src/app.js` (row and activity templates)
- **Issue:** Data fields are interpolated straight into HTML strings.
- **Impact:** This is harmless with the current static demo data. It becomes an XSS risk once the data comes from an API or from users.
- **Fix:** Escape interpolated values with a small `escapeHtml` helper, or build the nodes with `textContent`.

## User interactions and navigation

### 9. Menu toggle never updates `aria-expanded`
- **Where:** `src/app.js` (lines 75–77), `index.html` (line 12)
- **Issue:** The button toggles the nav's `open` class, but `aria-expanded` stays `"false"`. There is also no `aria-controls` and no `type="button"`.
- **Impact:** Screen readers always announce the menu as collapsed.
- **Fix:** Set `aria-expanded` from the return value of `classList.toggle("open")`, and add `aria-controls="main-nav"` and `type="button"`.

### 10. Nav state doesn't follow navigation
- **Where:** `src/app.js`, `index.html` (lines 13–17)
- **Issue:** "Overview" is always highlighted, and on mobile the menu stays open after a link is chosen.
- **Impact:** The current section isn't shown, and the open menu covers the content on small screens.
- **Fix:** On nav link click, move the `active` class and `aria-current` to the clicked link, and close the mobile menu.

## UI and accessibility

### 11. Unstake buttons have ambiguous accessible names
- **Where:** `src/app.js` (line 40)
- **Issue:** Every row's button is labelled just "Unstake".
- **Impact:** Screen reader users can't tell the buttons apart, especially the two Ethereum rows.
- **Fix:** Add `aria-label="Unstake ${amount} ${symbol} on ${network}"`.

### 12. Activity feed isn't a list
- **Where:** `index.html` (line 42), `src/app.js` (`renderActivity`)
- **Issue:** The activity feed is built from `div`s. The decorative arrow/plus icons and the status dot are read aloud.
- **Impact:** Assistive tech gets no list semantics or item count, and hears stray symbols.
- **Fix:** Use `<ul>`/`<li>` (with a list-style reset in CSS), and add `aria-hidden="true"` to the decorative icons and the dot.

### 13. Table headers have no scope
- **Where:** `index.html` (line 38)
- **Issue:** The `<th>` elements have no `scope`.
- **Impact:** This is minor, but header-to-cell association is less reliable in some screen readers.
- **Fix:** Add `scope="col"` to each `<th>`.

### 14. No disabled or focus styling
- **Where:** `styles.css`
- **Issue:** There is no style for a disabled `.text-button`, and no explicit `:focus-visible` style. The link-styled buttons and inputs have weak default focus rings on this light palette.
- **Impact:** Disabled actions look clickable, and keyboard users can lose track of focus.
- **Fix:** Add a greyed-out `.text-button:disabled { cursor: not-allowed; }` style, and a visible `:focus-visible` outline on buttons, links, inputs and selects.

### 15. Network dropdown has uneven padding
- **Where:** `styles.css` (`select, input` rule)
- **Issue:** The `select` keeps the browser's native styling. The native chevron sits tight against the right border, and the browser adds its own inner padding, so "All networks" is indented differently from the search input's placeholder next to it.
- **Impact:** The two filter controls look misaligned, and the dropdown looks cramped and unpolished.
- **Fix:** Give `select` `appearance: none`, draw the chevron as an inline SVG background positioned `right 12px center`, and add `padding-right: 32px` so the text never runs under it. Both controls then share the same 11px left padding.

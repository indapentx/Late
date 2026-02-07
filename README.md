# Break Return Time Web App

A bilingual (English/Turkish), mobile-first break calculator for airport teams.

Users enter break start time, choose a preset or custom duration, and instantly get return time in 24-hour format. The app also generates a WhatsApp-ready message and supports one-tap copy.

## Features

- Manual break start time input (`HH:MM`)
- Duration presets: `30`, `45`, `60`
- Custom duration fields: hours (`0-12`) and minutes (`0-59`)
- Deterministic mode switch: latest interaction decides preset vs custom mode
- Return time calculation with next-day indicator
- WhatsApp message generation:
  - EN: `On break, back at HH:MM.`
  - TR: `Moladayim, HH:MM'de donecegim.`
- Clipboard copy with fallback when Clipboard API is unavailable
- Language behavior:
  - Initial locale from `localStorage['late.locale']`
  - Fallback to browser locale (`tr*` => Turkish, otherwise English)
  - Manual EN/TR toggle with persistence

## Files

- `index.html` - page structure and required UI ids
- `styles.css` - mobile-first styling and responsive layout
- `app.js` - state model, calculations, rendering, and clipboard behavior

## Run Locally

Because this is a static app, you can open `index.html` directly in a browser.

Optional local server:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Calculation Contracts

`app.js` includes these pure functions:

- `parseTimeToMinutes(timeHHMM): number | null`
- `durationFromState(state): number`
- `computeReturnTime(startMinutes, durationMinutes): { returnHHMM, isNextDay }`
- `buildMessage(locale, returnHHMM): string`

## Manual Test Scenarios

- `16:53 + 45` => `17:38`
- `23:40 + 45` => `00:25` and next-day note
- `08:10 + 90` => `09:40`
- `00:00 + 30` => `00:30`
- Custom `0h 0m` in custom mode shows validation and disables copy
- Switching locale updates all labels and message template
- Copy button is disabled until inputs are valid

## GitHub Pages Deployment

1. Push this repository to GitHub.
2. In GitHub: `Settings` -> `Pages`.
3. Under `Build and deployment`:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/ (root)`
4. Save and wait for deployment.
5. Your URL will be similar to:
   - `https://<your-github-username>.github.io/Late/`

## Notes

- v1 is intentionally calculator-only (no team roster/order tracking).
- Time is based on each device's local timezone.

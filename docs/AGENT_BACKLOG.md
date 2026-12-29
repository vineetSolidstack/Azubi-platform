# Agent backlog

Ranked list of small tasks for the nightly agent, most valuable first. Each night the top unchecked item is done completely and ticked in the same pull request. New findings are added in ranked position.

Based on the audit of 2026-12-22 (commit `15c60ec`): installed, built, ran the production build and checked every route at phone width (375 px) in a headless browser.

## What is fine today

- Typecheck passes, all 260 tests pass, and the Vercel deployment of `main` is green.
- No page scrolls sideways at 375 px, no console errors, no failed requests on any route.
- Every form field and every icon button has an accessible name; `lang` follows the language switch.
- Animations stop when the device asks for reduced motion.

## Backlog

- [x] **1. Phone navigation: make Messen and Quiz reachable.** *(Done 2026-12-26: the seven entries now share the bar's width, checked from 320 px to 820 px in German and English.)* The bottom bar holds 7 entries of 68 px but a 375 px phone shows only 5; "Messen" and "Quiz" sit off-screen with no hint that the bar scrolls. Two of seven sections are effectively hidden on phones.
- [x] **2. Tell search engines to stay out until launch.** *(Done 2026-12-29: every page now carries `noindex, nofollow` as a tag and as an `X-Robots-Tag` header, behind one switch, `HIDE_FROM_SEARCH` in `src/lib/site.ts`. No blocking `robots.txt` was added on purpose: a crawler that may not fetch a page never sees its `noindex` and can still list the bare address.)* The legal pages say "this preview is not meant for the public", but the Vercel URL is public and there was no `noindex`. **At launch:** set `HIDE_FROM_SEARCH` to `false` (see item 2b).
- [ ] **2b. At launch: let search engines in.** Set `HIDE_FROM_SEARCH` to `false` in `src/lib/site.ts`, then add `robots.txt` and a sitemap for the public address. **Needs Vineet:** the launch date and the final domain. Do not do this before items 3 and 6 are merged. *(Added 2026-12-29.)*
- [ ] **3. Impressum and Datenschutz: real page structure with marked placeholders.** All five legal pages show the same one-line placeholder. Build the section structure (provider, contact, responsible person, VAT ID / hosting, storage in the browser, rights of the user) with clearly marked gaps. **Needs Vineet:** full name or company, postal address, email and phone, VAT ID if any, and who hosts the site. Text must be reviewed by him before launch.
- [ ] **4. Unknown addresses must answer "404", not "200".** `/sps/nope`, `/theorie/NOPE`, `/quiz/ZZZ` and `/rechtliches/quatsch` return status 200 (the last one with an empty heading "Seite nicht gefunden"), and the real 404 page is the unstyled Next.js default in English. Use `notFound()` and add a German/English not-found page with a link home.
- [ ] **5. Drawing trainer: lines are hard to hit with a finger.** On a phone the three drawing sheets are about 100 px wide; each line to tap is 34 px long with a 16 px touch area. Scale the sheets to the available width on small screens so the core exercise for Industriemechaniker works with a thumb.
- [ ] **6. Page titles, share preview and icon.** Every page has the title "Azubi-Trainer", there are no Open Graph tags, and `/favicon.ico` is a 404 (blank browser tab, blank home-screen icon). Give each route its own title, add Open Graph basics and an icon made from the existing bolt logo.
- [ ] **7. Automatic checks on every pull request.** The only check today is the Vercel deployment; nothing runs the tests or the typecheck before a merge. Add a GitHub Actions workflow (`npm ci`, typecheck, test, build). There is also no lint script; decide in that PR whether to add one (would be a new dev dependency).
- [ ] **8. Build must not depend on fetching the font from Google.** `next build` fails wherever `fonts.googleapis.com` is unreachable (it failed in the agent's sandbox; Vercel is fine). Self-host DM Sans with `next/font/local` so builds are repeatable. Needs the font files in the repo (open licence, OFL).
- [ ] **9. Tests for the three critical flows.** The engines are well tested, the screens not at all: solving PLC task 1 and seeing "bestanden", checking one exercise step, answering one quiz question, and progress surviving a reload. Add a small browser test for these (needs a test dependency; say so in the PR).
- [ ] **10. Home page is empty until JavaScript has run.** The server sends an empty `<main>` for `/` (the page returns nothing before hydration). Slow phones see a blank screen first and crawlers see no content. Render the welcome / trade choice on the server.
- [ ] **11. Measuring results: decision needed.** Nothing counts visits or which exercises are used, so there is no way to tell whether the site works for learners. **Needs Vineet:** choose a cookie-free option (for example Vercel Web Analytics on the existing Vercel account) or decide to stay without. The agent will not add a service on its own.
- [ ] **12. Small touch targets.** Footer links are 21 px high, "Beruf ändern", "Netzwerk löschen" and "Diese Ansicht löschen" 22 px, lesson table-of-contents links 25 px, DE/EN buttons 37 px. Raise them to about 44 px so they are easy to hit.
- [ ] **13. Text bug: "spielt 1 Testfälle durch".** The PLC trainer always uses the plural (also in English: "1 test cases"). Use singular for one test case.
- [ ] **13b. Quiz list breaks words on very narrow phones.** At 320 px in English the module title on `/quiz` wraps inside a word ("programm / ing") because the progress bar takes half the card. Let the title use the full width and put the bar below it on small screens. *(Found 2026-12-26.)*
- [ ] **14. Very small text.** 10 px labels on the caliper page and 11.5 px on the PLC task page are hard to read on a phone. Raise to at least 12 px, check the caliper scale stays readable.
- [ ] **15. Dark mode contrast check.** Not measured in this audit. Check text, muted text, badges and the pastel tiles against WCAG AA in both themes and fix what fails.
- [ ] **16. Names for four graphics.** One theory animation graphic per lesson and the three drawing sheets have no accessible name, so a screen reader announces nothing for them.
- [ ] **17. Progress lives only in this browser.** Clearing browser data or changing phone loses everything, and the learner is not told. Add a short note and an export/import of the progress as a file (no account needed).
- [ ] **18. Content gaps to be aware of.** Quiz questions exist only for M05 to M08; Übungen are missing for M05, M07 and M13. Content is the owner's batch work, listed here only so the gaps are visible. The agent does not write technical content unasked.
- [ ] **19. Hide the "X-Powered-By: Next.js" header.** One line in `next.config.ts` (`poweredByHeader: false`); small hygiene item.

## Notes for the agent

- This repository has no `AGENTS.md` / `CLAUDE.md`. The project uses Next.js 16; read the matching guide in `node_modules/next/dist/docs/` before writing code.
- Checks defined in `package.json`: `build`, `typecheck`, `test`. No lint, no end-to-end tests yet.
- Until item 8 is done, `npm run build` only works where `fonts.googleapis.com` is reachable.

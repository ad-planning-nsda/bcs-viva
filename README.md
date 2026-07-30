# Viva Board — BCS Foreign Affairs Viva Voce Practice

A small, static, offline-first web app for practising a BCS viva voce with **Foreign Affairs** as your subject choice, written for a Bangladeshi diplomat-in-training. No backend, no build step, no API keys — just HTML, CSS and vanilla JavaScript, so it's easy to host for free on GitHub Pages.

## What's inside

- **Mock Viva** — a rotating "board" of examiners (Chairman, a historian-minded member, a current-affairs member, an HR/ethics member) asks you questions one at a time in random order, with an optional preparation timer and a "read aloud" button. You reveal bullet-point **key ideas** (not scripted answers) afterward and self-rate your response.
- **Browse Topics** — ~100 questions across 14 topics: foundations & doctrine, bilateral relations (India, China, Pakistan, USA/West, Gulf), Myanmar & Rohingya, UN & multilateral diplomacy, regional organisations, economic diplomacy, maritime/Indo-Pacific, personality/motivation, situational judgement, and dated current-affairs items.
- **Today's Paper** — dated current-affairs questions tied to real 2025–26 developments, plus a form to log your own headlines as you read the news, which automatically join the mock-viva question pool.
- **Bookmarks & Weak List** — star anything worth revisiting, or let the app collect questions you rate "weak" during mock sessions.
- Everything is stored in **localStorage** in your own browser. Nothing is uploaded anywhere.

## Hosting it on GitHub Pages

1. Create a new GitHub repository (public works fine — e.g. `viva-board`).
2. Add these four files to the repo root: `index.html`, `style.css`, `data.js`, `app.js` (and this `README.md` if you like).
3. Commit and push to the `main` branch.
4. In the repo, go to **Settings → Pages**.
5. Under "Build and deployment", set **Source** to "Deploy from a branch", branch **main**, folder **/ (root)**. Save.
6. GitHub will publish the site at `https://<your-username>.github.io/<repo-name>/` within a minute or two.

No further configuration is needed — there's no build step, package.json, or server.

## Keeping the content current

The bundled question bank was compiled from public reporting available as of **30 July 2026** (Bangladesh's 2026 election and new government, the "Bangladesh First" policy, Rohingya repatriation status, LDC graduation timeline, and related bilateral developments). Foreign affairs moves fast, so:

- Use the **Today's Paper** tab inside the app to log new headlines as you read them — no code editing required for this.
- If you want to permanently expand the built-in bank, open `data.js` and add new objects to the `QUESTIONS` array, following the existing shape:

```js
{ cat: "currentaffairs", date: "2026-08-05", board: "member2",
  q: "Your question here?",
  points: ["Key point one", "Key point two", "Key point three"],
  source: "Where you read it" }
```

  Valid `cat` values are listed in the `CATEGORIES` array near the top of the file. Valid `board` values are `chairman`, `member1`, `member2`, `member3` (see the `BOARD` object for their personas).

- Always double-check facts, names, and figures against a primary source (MOFA press releases, Daily Star, BSS, etc. — linked in the app's **Resources** tab) before repeating them in the real viva.

## Local preview before deploying

Just open `index.html` directly in a browser, or run any static file server from this folder, e.g.:

```bash
python3 -m http.server 8000
```

then visit `http://localhost:8000`.

## Disclaimer

This is a self-study aid, not an official BCS/PSC resource, and it does not guarantee the accuracy of any specific fact at the time of your viva. Treat the "key points" as a structure for your own answer, not a script to memorise verbatim — a real board rewards understanding and current knowledge over recitation.

Good luck.

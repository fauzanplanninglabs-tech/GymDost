# Gym Dost: Shinobi Path

A free, offline-first ninja-RPG fitness tracker. No account, no server, no paid API.

## Features
- Cinematic intro and 7-step onboarding (progress saves automatically)
- Personalized weekly plan (age, experience, goals, gym/home equipment, days, duration, limitations); editable with safe swaps
- 8 original ninja characters and ranks; dream character; XP from consistency, learning and recovery
- Daily missions and a weekly tracker; rest days count and are never penalised
- Exercise library (51 exercises) with step-by-step guides, looping animated demos and front/back muscle maps
- Workout tracker: plan sessions, sets/reps/weight, timed sets, rest timer, pause, skip, finish, PRs, history
- Progress charts, achievements, profile & settings, backup export/import, reset
- Works fully offline after the first load (service worker + local fonts and art)

## Files
```
index.html  manifest.webmanifest  sw.js  icon-192.png  icon-512.png  icon-maskable-512.png
css/app.css
js/data.js  js/art.js  js/plan.js  js/app.js
fonts/teko-latin-500-normal.woff2  fonts/teko-latin-700-normal.woff2  fonts/TEKO-LICENSE.txt
```
All paths are relative, so it works from a GitHub Pages sub-folder such as `/GymDost/`.

## Updating
When you change any file, bump `VERSION` in `sw.js` so installed apps fetch the new files.

## Data
Everything is stored in the browser's localStorage under the key `gymdost-v1` (the same key as version 1, so old workouts, routines and body-weight entries carry over automatically).

All characters, artwork and symbols are original. Not affiliated with any anime or studio. Teko font: SIL Open Font License. General fitness guidance only, not medical advice.

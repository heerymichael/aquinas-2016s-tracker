# Aquinas U11 player development app

A phone app for grading players after each match and running six-week four-corner reviews.
All data stays on the phone it is used on. It is for the coaching group only.

## What to upload to GitHub Pages

Put these six files in the root of the repo:

- index.html (the whole app: screens, styles, code and crest)
- sw.js (lets the app open without signal)
- manifest.json (home screen name and icon)
- icon-180.png, icon-192.png, icon-512.png

Then turn on Pages (Settings > Pages > Deploy from branch > main), open the site in Safari
and use Share > Add to Home Screen.

## The src folder

You don't need to upload this. It holds the same app split into readable parts:

- app.js: all screens and logic (questions, anchors, corner descriptions and pop-up text are at the top)
- styles.css: the look
- logo.png: the club crest
- build.py: rebuilds index.html from these three files

To change something, edit app.js or styles.css, then run `python3 src/build.py` from this folder.
It writes a new index.html. You can also edit index.html directly if that's easier.

## After any change

Open sw.js and bump the version in `const CACHE = 'aquinas-u11-v6';` (for example to v7),
so phones fetch the new version instead of the stored copy.

## Backups

Settings (gear icon on the home screen) > Export backup. Do this every few weeks.
Import backup on another phone moves everything across, replacing what's there.

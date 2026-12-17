# How to publish the game

The game is a folder of files that any web host can serve: no server code and no database. Saved games stay in each player's browser. This guide puts it online so anyone can play it on a phone or laptop.

## What gets published

```
npm run build:public
```

This builds `dist-public/`: the game, its icons and its share picture (`public/share.png`), about 660 KB. It leaves out the developer pages (`/dev/`) and the smoke page, which `npm run build` keeps for the tests. The page's title and link preview (what shows when someone shares the address) come from the game's own `title` and `subtitle` in `content/ui.yaml`.

For another game, put `GAME=<id>` in front: `GAME=city-budget npm run build:public`.

## Step 1: put the code on GitHub (once, about 15 minutes)

Today the project exists only on this Mac. GitHub keeps a copy and lets a host publish every update by itself.

1. Make a free account at github.com, and a new **private** repository (for example `seat-at-the-table`), with no README.
2. From the project folder, connect it and upload everything:
   ```
   git remote add origin https://github.com/<your-name>/seat-at-the-table.git
   git push -u origin main
   ```
   GitHub asks you to sign in the first time.

The commit history includes the email address in each commit. A private repository keeps it private.

## Step 2: choose a host

| Host | Cost | How updates go live | Note |
|---|---|---|---|
| **Netlify** (recommended) | Free | By itself, after each `git push` | Works with a private repository. Settings are in `netlify.toml`. |
| GitHub Pages | Free for public repositories | By itself, after each `git push` | A private repository needs a paid GitHub plan. Settings are in `.github/workflows/pages.yml`. |
| Netlify by drag and drop | Free | You drag the new `dist-public/` folder each time | No GitHub needed. Good for a first test. |

### Netlify, connected to GitHub (recommended)

1. Make a free account at netlify.com, and sign in with GitHub.
2. Choose **Add new site**, then **Import an existing project**, then GitHub, then your repository.
3. Netlify reads `netlify.toml`: it builds with `npm run build:public` and publishes `dist-public`. Click **Deploy**.
4. After a minute or two you get an address like `https://random-name-123.netlify.app`. Under **Site configuration**, you can change the name (for example `seat2042.netlify.app`) or add your own domain.

From then on, every `git push` publishes the new version. To go back to an earlier version, open **Deploys**, pick one and choose **Publish deploy**.

### GitHub Pages

1. In the repository on GitHub: **Settings**, then **Pages**, then under **Source** choose **GitHub Actions**.
2. **Settings**, then **Secrets and variables**, then **Actions**, then **Variables**: add a variable named `PUBLISH_PAGES` with the value `yes`.
3. Push any change (or run the workflow under **Actions**). It runs the unit tests and the content and wording checks, builds the public game and publishes it at `https://<your-name>.github.io/seat-at-the-table/`.

### Netlify by drag and drop

1. Run `SITE_URL=https://<your-site>.netlify.app npm run build:public`. (Without `SITE_URL` the game works, but some sites show no picture in the link preview.)
2. On netlify.com, open **Sites** and drag the `dist-public` folder onto the page.

## AI Futures on GitHub Pages

AI Futures (`futures/`) is published by the same GitHub Pages workflow, at `https://<your-name>.github.io/seat-at-the-table/futures/`.

1. Do the GitHub Pages steps 1 and 2 above, but name the variable `PUBLISH_FUTURES` (value `yes`). Add `PUBLISH_PAGES` too only if the 2042 game should also be published there; without it, the site's root page sends visitors straight to AI Futures.
2. Push. The workflow runs the unit tests and the AI Futures content and specification checks, then builds `dist-futures/` (`npm run build:futures`: the game alone, about 660 KB, no developer pages) and publishes it.
3. GitHub Pages is free for public repositories; a private repository needs a paid GitHub plan. The address is not listed anywhere, but anyone who has it can play.

To try the public build on this Mac first: `npm run build:futures`, then `npx vite preview --outDir dist-futures` and open the `futures/` address it prints.

Testers' feedback: put the form's address in `games/ai-futures/content/ui.yaml` (`screens.feedback.url`) and the ending shows a "Give feedback" button. Each ending also shows a game code; `node scripts/futures-code.ts <code>` replays that game. The suggested form questions are in `games/ai-futures/design/feedback-form.md`.

## Step 3: check it

On the published address:

1. **Play a whole game on a phone** (an iPhone and an Android phone if you can) and on a laptop.
2. **Reload in the middle of a game:** the title screen offers to continue.
3. **Send the address to yourself** in a messaging app or email: the preview should show the title, the subtitle and the round-table picture. Some apps keep an old preview for a while.
4. **Add `?facilitator`** to the address: the facilitator view appears. Without it, players never see it.

## Updating

Change, check and commit as usual, then `git push`. With Netlify or GitHub Pages connected, the new version is live a few minutes later. When the game's words or numbers change, players with a saved game from the older version are told it was cleared, and start again.

## The share picture

`public/share.png` (1200 by 630) is drawn by `node scripts/make-share-image.ts`: the round table from the favicon, with one gold seat free. To use a different picture, replace the file with one of the same size.

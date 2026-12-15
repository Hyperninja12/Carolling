# Open My Christmas Gift 🎁

An interactive, mobile-responsive virtual Christmas Caroling experience built with React, Vite, Tailwind CSS, Framer Motion, and Lucide React.

## Features

- **Festive Landing Stage:** Twinkling Christmas fairy lights, falling snow, glowing bokeh orbs, and an interactive floating tambourine with a synthesized jingle sound.
- **3-Act Gift Experience:**
  1. Tap the tambourine (or CTA button) to trigger the celebration shake and golden light transition.
  2. Plays your featured caroling video cleanly (`src/assets/videos/Namamaskopo.mp4`), followed by a `"Mamasko ko po"` notification popup and a second golden transition.
  3. Reveals the festive **Merry Christmas!** party stage with animated Canvas fireworks, floating golden wishing lanterns, shooting stars, rotating dance GIFs, and time-synced karaoke lyrics for `src/assets/music/wishkosapasko.mp3`.

## Easy Customization

- **Text, Titles, Music & Lyrics:** Edit [`src/config/christmasConfig.js`](src/config/christmasConfig.js) to customize headlines, button labels, sender name, popup text, dance interval, and lyric timestamps.
- **Dance GIFs / WebPs:** Drop `.gif` or `.webp` files into `src/assets/images/` — they are automatically picked up and randomized by Vite.
- **Audio & Video:** Place audio files in `src/assets/music/` and MP4 videos in `src/assets/videos/`, then update the imports in `src/config/christmasConfig.js`.

## Local Development

```bash
npm install
npm run dev
```

> **Windows PowerShell note:** If PowerShell blocks `npm.ps1` due to script execution policy, use `npm.cmd install` and `npm.cmd run dev` (or run inside Command Prompt `cmd.exe`).

To create a production build locally:

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages (Free Public Link)

This repository includes an automatic GitHub Actions workflow at `.github/workflows/deploy.yml` and `base: './'` in `vite.config.js`.

1. **Publish to a Public GitHub repo:**
   - **Using GitHub Desktop:** **File → Add local repository** → choose this project folder → click **Publish repository** (uncheck *Keep this code private* so free GitHub Pages works).
   - **Using Git CLI:** Create an empty **Public** repository at <https://github.com/new>, then run:
     ```bash
     git remote add origin https://github.com/<your-username>/<repo-name>.git
     git push -u origin main
     ```
2. **Enable GitHub Pages:**
   - Open your repository on GitHub → **Settings → Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
3. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish — your live shareable link (`https://<your-username>.github.io/<repo-name>/`) will appear right in **Settings → Pages**.

## Deploy to Vercel (Alternative Free Hosting)

1. Push this repository to GitHub.
2. Visit <https://vercel.com/new> and import your repository.
3. Vercel automatically detects **Vite** (`npm run build`, output directory `dist`). Click **Deploy** to receive your live `https://<project>.vercel.app` link.

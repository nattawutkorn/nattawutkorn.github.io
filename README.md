# ใจใกล้กัน · Deep Talk

Couples deep-talk card game with two modes:

1. **คำถามทั่วไป (Normal)** — warm cream UI · `asset/deeptalk_couples_questions.json`
2. **คำถาม 18+** — original dark UI · Soft / Medium / Hard  
   (`asset/deep_sex_questions_*.json`)

On open, the app starts at **category select** (Normal vs 18+).

## Quick start (local)

```bash
npm start
```

Open **http://localhost:3000**

The UI loads decks as static JSON from `/asset/…`.

## Test

```bash
npm test
```

## Deploy to GitHub Pages (static)

This app is static-friendly: HTML/CSS/JS + JSON. No Node runtime on Pages.

### 1. Push to GitHub

```bash
git add .
git commit -m "Add normal Deep Talk mode + mode select"
git branch -M main
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

### 2. Enable Pages (Actions)

1. Repo **Settings → Pages**
2. **Build and deployment → Source**: **GitHub Actions**
3. Push to `main` (or run the **Deploy GitHub Pages** workflow manually)

The workflow (`.github/workflows/pages.yml`) builds a static folder from:

- `public/*` → site root  
- `asset/*.json` → `/asset/`

### 3. Open the site

- Project site: `https://YOUR_USER.github.io/YOUR_REPO/`
- User site (`YOUR_USER.github.io` repo): `https://YOUR_USER.github.io/`

Relative paths are used so both root and `/REPO/` base paths work.

## Stack

- Node.js ≥ 20 (ESM), zero dependencies — local dev / tests only
- Static UI in `public/`
- Deck JSON in `asset/`
- Optional API (local): `GET /api/sets`, `GET /api/deck/:soft|medium|hard|normal`
- Static decks: `GET /asset/*.json`

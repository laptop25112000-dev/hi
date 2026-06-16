# Maitreyee Greeting

Static HTML/CSS/JS greeting site ready for Vercel.

## Deploy on Vercel

### Option 1: Import from GitHub

1. Push this project to GitHub.
2. In Vercel, choose **Add New Project**.
3. Import the repository.
4. Set **Root Directory** to `maitreyee-greeting`.
5. Framework preset: **Other**.
6. Build command: leave empty, or use `npm run build`.
7. Output directory: leave empty.
8. Deploy.

### Option 2: Upload with Vercel CLI

From inside this folder:

```bash
npx vercel
```

For production:

```bash
npx vercel --prod
```

## WhatsApp Sharing

Share the final `https://...vercel.app` URL. It will open in WhatsApp's in-app browser because the project is a normal HTTPS static site.

Notes:
- The animation starts only after tapping **Open Greeting 💌**, which also allows the browser to start the soft generated sound.
- GSAP loads from a CDN, so the phone needs internet access.
- No local files or build tools are required.

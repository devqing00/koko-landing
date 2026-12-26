# koko — Landing Page

Interactive, borderless landing page for **koko** (Windows AI desktop overlay companion), featuring continuous scroll choreography, living volume-preserving optical eyes, and direct Windows download.

- **Desktop App & MCP Server Repository:** https://github.com/devqing00/koko
- **Included Windows Installer:** `public/koko-setup.exe` (served at `/koko-setup.exe`)

## Run Locally

```bash
npm install
npm run dev
```

## Build for Production (Vercel / Netlify / GitHub Pages)

```bash
npm run build
```

Output is written to `dist/`, including `/koko-setup.exe` ready for instant download from the hero and closing CTAs.

# 💌 VPromise — Valentine's Day Card Generator

Customizable Valentine's Day card generator built with React + Vite. Pick a talent, choose a background pattern, tweak colors, write a message, and download the card as a shareable image.

## Features

- **Talent selection** — Browse characters via avatar carousel with multiple pose options per talent
- **Background patterns** — Choose from tintable PNG patterns (bows, hearts, stripes, checks)
- **Color customization** — Pick background and accent colors with a popover color wheel
- **Personalized message** — "Para" / "De" fields and a free-text message area
- **Download as image** — Export the card as a PNG ready for social media sharing
- **Image preloading** — All assets load upfront with a progress indicator

## Getting Started

```bash
npm install
npm run dev
```

## Adding Content

**Backgrounds** — Drop `.png` files into `public/backgrounds/` and register them in the `BACKGROUND_IMAGES` array in `ValentineCard.jsx`.

**Talents** — Create a folder under `public/talents/<name>/` with an `avatar.png` and numbered pose images (`1.png`, `2.png`, …). Register the talent in the `TALENTS` array in `ValentineCard.jsx`.

## Tech Stack

- [React 18](https://react.dev) + [Vite](https://vitejs.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [react-colorful](https://github.com/omgovich/react-colorful) — color picker
- [html2canvas-pro](https://github.com/nicolo-ribaudo/html2canvas-pro) — DOM-to-image capture with oklch/oklab support

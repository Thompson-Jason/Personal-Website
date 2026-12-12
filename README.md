# [Personal Website](https://jasonthompson.org)

This is the source code for my personal website, built with Next.js (App Router), TypeScript, and Tailwind CSS. The site includes a portfolio, skills, contact form, and a Markdown-powered blog, with a focus on performance, accessibility, and modern best practices.

## Features

- **Next.js App Router**: Page routing, layouts, and static rendering.
- **TypeScript**: End-to-end type safety and strict configuration.
- **Tailwind CSS**: Custom semantic color system and responsive design.
- **Blog**: Markdown posts with frontmatter (via `gray-matter`).
- **Page Transitions**: Framer Motion “curtain” transition that delays navigation until the screen is fully covered.
- **Accessibility**: ARIA roles, focus styles, keyboard navigation, and semantic HTML.
- **SEO**: Per-page metadata, OpenGraph, robots.txt, and sitemap.xml.
- **Security**: Content Security Policy, security headers, and client-side rate limiting.
- **Error Handling**: React Error Boundary and user-friendly error messages.
- **Performance**: Optimized images, responsive sizes, and minimal bundle size.
- **Mobile Friendly**: Responsive layouts, touch targets, and mobile navigation.
- **Developer Experience**: Utilities for analytics, rate limiting, and reusable style constants.

## Getting Started

- Install dependencies: `npm install`
- Run locally: `npm run dev`
- Production build: `npm run build`
- Start production server: `npm run start`

## Project Structure

- `src/app/` — Next.js app directory (pages, layouts, API, etc.)
- `src/components/` — Reusable React components
- `src/constants/` — Design tokens and style constants
- `src/data/` — Portfolio and skills data
- `src/lib/` — Shared helpers (e.g., blog parsing)
- `src/util/` — Utilities (rate limiting, analytics)
- `content/blog/` — Markdown blog posts
- `public/` — Static assets (images, robots.txt, etc.)
- `tailwind.config.ts` — Tailwind CSS configuration
- `tsconfig.json` — TypeScript configuration

## Blog Content

Blog posts live in `content/blog/*.md` and are parsed with `gray-matter`.

Frontmatter fields used by the site:

- `title`
- `date`
- `description`
- `tags` (optional)

## Transitions (How Navigation Works)

The site uses a Framer Motion curtain transition to avoid flashing the next page before the transition is fully covering the screen:

- Clicking a navbar link triggers `startNavigate(...)` via a context hook.
- The curtain animates up (cover).
- Only once fully covered, the router navigates.
- Once the new route is active, the curtain animates down (reveal).

Key files:

- `src/components/transitionProvider.tsx`
- `src/components/transitionNavigation.tsx`

## Improvements & Highlights

- Comprehensive metadata and SEO for all pages
- Strict TypeScript and improved type safety
- ARIA and accessibility enhancements
- Modern color system and design tokens
- Error boundaries and loading wrappers
- Security headers and CSP
- Mobile-first responsive layouts
- Privacy-friendly analytics utility

## License

This project is licensed under the GNU GENERAL PUBLIC LICENSE.

## Presentations

Run these commands in the website project to start a new talk.

```sh
npm run presentation:new -- "Designing Reliable APIs"
npm run dev
```

Open [the gallery](http://localhost:3000/presentations), which isn't linked in the navbar yet, or go straight to [the new slides](http://localhost:3000/presentations/designing-reliable-apis). The starter creates a cover, a question with a click-to-reveal answer, and a closing slide. It refuses to overwrite an existing folder.

Each talk lives in `content/presentations/<slug>/`. The folder name becomes the URL. The gallery, static routes, and sitemap discover these folders automatically.

- Edit `metadata.json` to set the title, short toolbar label, description, and `theme`. Choose `classic`, `minimalist`, `keynote`, or `editorial`. The gallery, slides, and projector all use that choice. Set `"expandFollowUp": true` to show each slide’s optional follow-up already open in the notes. It is closed by default, and you can still open or close it on each slide.
- Edit `slides.tsx` to change the exported `slides` array. Each slide has a section, title, duration in minutes, and React content. Add optional `notes`, `prompt`, and `followUp` text. The timer adds up the slide durations.
- Use the [shared layouts](src/components/presentations/slides.tsx) for covers, rows, flows, tables, and code. For a custom slide, pass JSX as `content`. See the [system design lecture](content/presentations/system-design/slides.tsx) for examples.
- Set `revealContent: true` to reserve space for an answer until the next advance. To reveal items one at a time, set `revealSteps` to the number of items and show each from `step` in `useContext(Demo)`. For a button-driven demo, set `demoSteps` to the number of states and read `{ step, advance }` from `useContext(Demo)` inside the demo component. The player synchronizes this zero-based step between windows.

### Presenting

Use the arrows, Space, or a horizontal swipe to navigate. Press **G** for the overview, **N** for notes, and **F** for fullscreen. A link like `/presentations/designing-reliable-apis#2` opens slide 2. Click the talk label to return to the gallery.

For a projector, extend the desktop, press **P**, allow the pop-up, and move the audience window to the projector. Press **F** there. The laptop shows notes, the next slide, and the timer. Press **P** again on the laptop to end the session.

**Publishing makes the entire talk public, including notes.** The audience window hides notes, but visitors can open them on their own devices. Keep confidential material out of the deck.

Run `npm run test:presentations` with Chrome installed to check the controls and projector sync. The tests create a temporary talk from the starter and remove it afterwards. Run `npm run build` to include all talks in the site's static export.

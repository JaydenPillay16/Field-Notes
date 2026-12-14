# Fieldnotes

[Open the study desk](https://field-notes-teal.vercel.app/)

Fieldnotes is an independent study companion for the Claude Certified Developer – Foundations exam. Start as a guest to study on one device or sign in to sync progress across devices.

## Study flow

1. Set your exam date and choose a syllabus objective.
2. Read the lesson, then tap a flashcard to reveal its answer. Swipe right for known cards or left to review. Use Previous to revisit a card.
3. Try a practice round or timed mock. Review missed topics with the cheat sheet and resource library.

## Local development

Use Node.js 22.12+ and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The local study interface works without a database. Account access and cross-device sync require the backend.

## Verification and deployment

| Command | Purpose |
| --- | --- |
| `npm test` | Check curriculum, grading, progress validation and proxy behavior |
| `npm run build` | Type-check, build the production site in `dist/` and run the Neon migration when configured |
| `npm run preview` | Serve the production frontend locally |
| `npm run build:portable` | Generate the standalone study page in `dist-portable/` |

Production deploys from `main` on Vercel. Keep database credentials and authentication secrets in server environment variables. Check the database target before running a configured build.

## Opening animation

The inline SVG and CSS in `index.html` draw the Fieldnotes book and sprig, then slide the covers apart over gold page edges. The 1.32-second sequence runs on document load, so switching study tabs does not replay it. It needs no video, animation library or additional network request.

To check it, reload on desktop and mobile. Press a key or tap during the opening to dismiss it. With reduced motion enabled, the page should appear without the animation. The overlay is decorative and never captures pointer input.

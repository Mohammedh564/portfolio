# Mohammed Hussein

A one-page portfolio in React, TypeScript, Vite, Tailwind CSS, Motion and Lucide React. All fonts, fallback artwork and the CV are local. The examples use fixed inputs to explain each system and make no model API calls.

## Run locally

Use Node.js 22.12 or newer and pnpm. The release was built with Node 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

## Build for hosting

```sh
pnpm build
pnpm preview
```

Upload the **contents** of `dist/` to your static host. Keep the assets directory alongside index.html. The relative Vite base supports sites hosted in a subdirectory. The downloadable CV is included as supplied and contains contact information.

## Build a portable copy

```sh
pnpm build:offline
```

Open `offline/Mohammed-Hussein.html` directly in a browser. It includes the CV and fonts. Its links to GitHub, LinkedIn and the handbook still need internet access.

## Editing

- Change the introduction, contact details, skills and timeline in `src/bio.ts`. Keep profile metadata in `index.html` in sync.
- Change the project summaries, repository links, and sample walkthroughs in `src/stories.ts`.
- Replace `src/Mohammed-Hussein-CV.pdf` and rebuild to update the download.
- The theme variables and breakpoints live in `src/style.css`.
- `src/Fold.tsx` maps the three featured projects to three sculpture poses. Keep the frame and project lists in the same order. The renderer in `src/sculpture.ts` uses one WebGL draw call. The three WebP stills come from that renderer.

## Interaction checks

1. Change the theme, reload the page and check the preference persists when storage is available.
2. Drag the sculpture or use its previous and next controls. Follow the figure label to its project. On phones, confirm a vertical swipe can still scroll the page.
3. Switch inputs in each walkthrough. Advance, go back and replay. The HR example also links to the sample policy.
4. Try keyboard navigation, the small-screen menu and Escape. Check the skills and timeline disclosures.
5. Enable reduced motion. The project selector should use still frames and remain navigable.
6. Download the CV and check the email and repository links.

Third-party notices are in `public/THIRD-PARTY-NOTICES.txt`.

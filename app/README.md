# Site source

React + Vite, prerendered to static HTML for GitHub Pages.

- `npm ci` then `npm run deploy` builds and copies `index.html`, `404.html`, `projects/` and `assets/app/` to the repository root.
- Images, fonts, video and the CV live in the repository root (`assets/img`, `assets/fonts`, `assets/media`) and are not copied by the build.
- Content: `src/data.json` (projects, certificates) and `src/App.jsx` (page text).
- UI components in `src/rb/` are from React Bits (https://reactbits.dev) by David Haz, used under its MIT + Commons Clause licence (`src/rb/LICENSE-react-bits.md`), restyled in `src/rb-overrides.css`.

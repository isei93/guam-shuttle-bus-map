# GitHub Pages

The prebuilt map is in `docs/`. In repository Settings → Pages, select Deploy from a branch, choose `main` and `/docs`, then save.

To update the map, run `npm ci` and `npm run build`, then rebuild for Pages with `npx vite build --base=./ --outDir docs`. Commit the updated `docs/` directory to the publishing branch.

See README.md for data limitations and local development.

# GitHub Pages

The prebuilt map is in `docs/index.html`. GitHub Pages publishes the `main` branch's `/docs` folder.

After changing source or schedule data, run:

```bash
npm ci
npm test
npm run pages
```

Commit the updated `docs/index.html` along with the source changes. Pages will publish the updated file automatically. See README.md for data limitations.

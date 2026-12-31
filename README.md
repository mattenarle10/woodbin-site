# Woodbin website

This repo hosts the [product page](https://woodbin-site.vercel.app/) for [Woodbin](https://github.com/mattenarle10/woodbin), a Git worktree cleaner for macOS and Linux.

Open `index.html` in your browser. You can preview the site without installing dependencies. The demo, poster, icon, and fonts live in `assets/`.

## Update the page

1. Check the release links and install commands against the [CLI README](https://github.com/mattenarle10/woodbin#install).
2. Follow the [recording walkthrough](https://github.com/mattenarle10/woodbin/blob/main/docs/DEMO.md) if you replace the terminal capture. Check the chapter times in `index.html`. The website crops the border around the 16-second recording.
3. Run `node --check site.js`. Test the install dialog, video playback, and recovery links at phone and desktop widths.

## Checks and deployment

Vercel publishes `main` and creates a preview for each pull request. The build checks JavaScript syntax and copies the static files to `public/`. GitHub Actions runs Chrome tests in parallel. A failed browser test does not block a direct push to production.

To run the tests locally, use Node 24 and Google Chrome.

1. Run `npm ci --prefix tests --ignore-scripts`.
2. Start `python3 -m http.server 8080 --bind 127.0.0.1` at the repo root.
3. Run `npm test --prefix tests` in a second terminal.

## License

The site uses the MIT license. The unmodified icons come from [Phosphor Core 2.1.1](https://www.npmjs.com/package/@phosphor-icons/core/v/2.1.1). Their MIT license is in `assets/phosphor/`. The Inter Tight and JetBrains Mono font licenses are in `assets/`.

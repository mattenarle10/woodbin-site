# Woodbin website

[Live demo](https://woodbin-site.vercel.app/) · [CLI source](https://github.com/mattenarle10/woodbin) · [CI](https://github.com/mattenarle10/woodbin-site/actions/workflows/check.yml)

Open `index.html` in your browser. You can preview the site without installing dependencies. The demo, poster, icon, and fonts live in `assets/`.

## Update the page

1. Check the release links and install commands against the [CLI README](https://github.com/mattenarle10/woodbin#install).
2. Follow the [recording walkthrough](https://github.com/mattenarle10/woodbin/blob/main/docs/DEMO.md) if you replace the terminal capture. Remove the terminal border and check the chapter times in `index.html` before you publish the clip.
3. Run `node --check site.js`. Test the install dialog, video playback, and recovery links at phone and desktop widths.

## Checks and deployment

Vercel publishes `main` and creates a preview for each pull request. The build checks JavaScript syntax and copies the static files to `public/`. Review the Chrome tests in GitHub Actions before you merge. When you push directly to `main`, you skip that review.

To run the tests locally, use Node 24 and Google Chrome.

1. Run `npm ci --prefix tests --ignore-scripts`.
2. Run `npm test --prefix tests` to start a temporary server and check the website at three screen widths.

## License

The site uses the MIT license. The unmodified icons come from [Phosphor Core 2.1.1](https://www.npmjs.com/package/@phosphor-icons/core/v/2.1.1). Their MIT license is in `assets/phosphor/`. The Inter Tight and JetBrains Mono font licenses are in `assets/`.

# Woodbin website

[Live demo](https://woodbin-site.vercel.app/) · [Git example](https://woodbin-site.vercel.app/#ignored) · [Install](https://woodbin-site.vercel.app/#install) · [CLI source](https://github.com/mattenarle10/woodbin) · [CI](https://github.com/mattenarle10/woodbin-site/actions/workflows/check.yml)

Open `index.html` in your browser. You can preview the site without installing dependencies. The demo, poster, icon, and fonts live in `assets/`. The poster doubles as the link preview. If you replace it, update the image dimensions and alt text in `index.html`.

## Update the page

1. Check the release links and install commands against the [CLI README](https://github.com/mattenarle10/woodbin#install).
2. Follow the [recording walkthrough](https://github.com/mattenarle10/woodbin/blob/main/docs/DEMO.md) if you replace the terminal capture. Remove the terminal border and check the chapter times in `index.html` before you publish the clip.
3. Run the Chrome checks below. Open `#install` directly and press Escape. Refresh the page and check that the dialog stays closed.
4. Compare the three outputs at `#ignored` with the [disposable worktree example](https://github.com/mattenarle10/woodbin/blob/main/docs/DEMO.md#2-check-the-decisions). Status should be empty, Folders should show `!! cache/`, and Files should show `cache/note.txt`. The site displays recorded results. It never reads visitors’ files.

## Release links

You can publish a preview or a stable release without editing the site. Include all four archives and their checksums on [GitHub](https://github.com/mattenarle10/woodbin/releases). Visitors get the highest complete version from the 20 most recent releases. Vercel caches `/api/release` for 15 minutes. If GitHub is unavailable, visitors can use the static links in `index.html`.

We check the latest release, both live download links, and the Homebrew formula daily at 09:17 Manila time. For an earlier check, open [Site checks](https://github.com/mattenarle10/woodbin-site/actions/workflows/check.yml) and choose **Run workflow**.

## Checks and deployment

Vercel publishes `main` and creates a preview for each pull request. Run `sh build.sh` to check JavaScript syntax and copy the site to `public/`. Chrome tests that same directory. Review the Chrome tests in GitHub Actions before you merge. When you push directly to `main`, you skip that review.

To run the tests locally, use Node 24 and Google Chrome.

1. Run `npm ci --prefix tests --ignore-scripts`.
2. Run `npm test --prefix tests` to check the link preview and test the built site at three screen widths.

## License

The site uses the MIT license. The unmodified icons come from [Phosphor Core 2.1.1](https://www.npmjs.com/package/@phosphor-icons/core/v/2.1.1). Their MIT license is in `assets/phosphor/`. The Inter Tight and JetBrains Mono font licenses are in `assets/`.

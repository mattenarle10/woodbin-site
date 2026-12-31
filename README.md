# Woodbin website

This repo hosts the product page for [Woodbin](https://github.com/mattenarle10/woodbin), a Git worktree cleaner for macOS and Linux.

Open `index.html` in your browser. The page needs no build step. The demo, poster, icon, and fonts live in `assets/`.

## Update the page

1. Check the release links and install commands against the [CLI README](https://github.com/mattenarle10/woodbin#install).
2. Follow the [recording walkthrough](https://github.com/mattenarle10/woodbin/blob/main/docs/DEMO.md) if you replace the terminal capture. Check the chapter times in `index.html`. The website crops the border around the 16-second recording.
3. Run `node --check site.js`. Test the install dialog, video playback, and recovery links at phone and desktop widths.

The site uses the MIT license. The unmodified icons come from [Phosphor Core 2.1.1](https://www.npmjs.com/package/@phosphor-icons/core/v/2.1.1). Their MIT license is in `assets/phosphor/`. The Inter Tight and JetBrains Mono font licenses are in `assets/`.

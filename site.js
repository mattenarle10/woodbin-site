const find = (selector) => document.querySelector(selector);
const video = find("video");
const chapters = [...document.querySelectorAll("[data-time]")];

// Keep native controls off the terminal shortcuts until playback starts.
const play = find("#play");
video.controls = play.hidden = false;
function start() {
  video.controls = true;
  if (document.activeElement === play) video.focus();
  play.hidden = true;
  video.onclick = null;
  video.play().catch(() => video.focus());
}
play.onclick = video.onclick = start;
for (const chapter of chapters) {
  chapter.onclick = () => {
    video.currentTime = Number(chapter.dataset.time);
    start();
    if (video.getBoundingClientRect().top < 0) video.scrollIntoView({ block: "start" });
  };
}
video.ontimeupdate = () => {
  const active = chapters.findLast(button => Number(button.dataset.time) <= video.currentTime);
  if (!active || active.hasAttribute("aria-current")) return;
  find("[aria-current]").removeAttribute("aria-current");
  active.setAttribute("aria-current", "step");
};

// Reveal once, and leave the content visible when scripting is unavailable.
if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("arrive");
      reveal.unobserve(entry.target);
    }
  });
  document.querySelectorAll("section h2, dl, details").forEach(item => reveal.observe(item));
}

const example = find(".shell code");
const output = find(".shell samp");
const explanation = find("#explain");
const samples = [
  ["git status --short", "", "The checkout looks clean. The note is still on disk."],
  ["git status --porcelain --ignored=matching", "!! cache/", "The two exclamation marks mean Git ignores this folder."],
  [example.textContent, output.textContent, explanation.textContent],
];
const choices = [...document.querySelectorAll(".example button[aria-pressed]")];
choices.forEach((choice, index) => {
  choice.onclick = () => {
    resetCopy();
    for (const button of choices) button.setAttribute("aria-pressed", button === choice);
    const [line, result, note] = samples[index];
    example.replaceChildren(...line.split(" ").flatMap((word, i) => {
      const part = document.createElement("span");
      part.textContent = word;
      return i ? [" ", part] : [part];
    }));
    output.textContent = result;
    explanation.textContent = note;
  };
});

const commands = {
  Homebrew: [
    find(".quick code").textContent,
    "Run wb scan in a Git repository for a read-only report.",
  ],
  npx: [
    "npx github:mattenarle10/woodbin",
    "Use Rust 1.95 or newer. The first run builds Woodbin from source.",
  ],
  Cargo: [
    "cargo install --locked --git https://github.com/mattenarle10/woodbin.git woodbin",
    "Use Rust 1.95 or newer. After installation, try wb scan in a Git repository.",
  ],
  Skills: [
    "wb skills install",
    "Install Woodbin first with Homebrew or Cargo. This adds the skills for Codex and Claude Code.",
  ],
};

const dialog = find("dialog");
const command = find(".copy code");
const methods = [...find("#methods").children];

let resetTimer;
function resetCopy() {
  clearTimeout(resetTimer);
  for (const status of document.querySelectorAll('[role="status"]')) status.textContent = "";
  find(".copied")?.classList.remove("copied");
}
find("#open").onclick = () => dialog.showModal();
dialog.onclose = () => {
  resetCopy();
  if (location.hash === "#install") history.replaceState(null, "", location.pathname + location.search);
};
for (const method of methods) {
  method.onclick = () => {
    for (const button of methods) button.setAttribute("aria-pressed", button === method);
    const [text, note] = commands[method.textContent];
    command.textContent = text;
    find("#requirement").textContent = note;
    resetCopy();
  };
}
find('.example [aria-pressed="true"]').click();
methods[0].click();

function openInstallLink() {
  if (location.hash === "#install" && !dialog.open) dialog.showModal();
}
window.addEventListener("hashchange", openInstallLink);
openInstallLink();

async function copyCommand(event) {
  const button = event.currentTarget;
  const code = button.querySelector("code");
  const text = code.textContent;
  const status = button.closest("dialog") ? find("dialog [role=status]") : find("#feedback");
  resetCopy();
  try {
    await navigator.clipboard.writeText(text);
    if (code.textContent !== text || dialog.open !== dialog.contains(button)) return;
    button.classList.add("copied");
    status.textContent = "Copied!";
  } catch {
    window.getSelection().selectAllChildren(code);
    status.textContent = "Selected. Use your copy shortcut.";
  }
  resetTimer = setTimeout(resetCopy, 1800);
}
for (const button of document.querySelectorAll(".copy, .snippet")) button.onclick = copyCommand;

// Keep the static download links usable offline and during GitHub outages.
if (location.protocol !== "file:") {
  fetch("/api/release")
    .then(response => response.ok ? response.json() : null)
    .then(release => {
      if (!/^v\d+\.\d+\.\d+$/.test(release?.tag)) return;
      const link = find(".release a");
      link.href = find("dialog a").href = "https://github.com/mattenarle10/woodbin/releases/tag/" + release.tag;
      link.textContent = release.tag + (release.preview ? " preview" : "");
    })
    .catch(() => {});
}

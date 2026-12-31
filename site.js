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

const commands = {
  Homebrew: [
    "brew install mattenarle10/tap/woodbin",
    "After installation, run wb in a Git repository.",
  ],
  npx: [
    "npx github:mattenarle10/woodbin",
    "Use Rust 1.95 or newer. The first run builds Woodbin from source.",
  ],
  Cargo: [
    "cargo install --locked --git https://github.com/mattenarle10/woodbin.git woodbin",
    "Use Rust 1.95 or newer. After installation, run wb in a Git repository.",
  ],
  Skills: [
    "wb skills install",
    "Install Woodbin first with Homebrew or Cargo. This adds the skills for Codex and Claude Code.",
  ],
};

const dialog = find("dialog");
const command = find(".copy code");
const statusText = find('[role="status"]');
const methods = [...find("#methods").children];

let resetTimer;
function resetCopy() {
  clearTimeout(resetTimer);
  statusText.textContent = "";
  find(".copy").classList.remove("copied");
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
methods[0].click();

function openInstallLink() {
  if (location.hash === "#install" && !dialog.open) dialog.showModal();
}
window.addEventListener("hashchange", openInstallLink);
openInstallLink();

find(".copy").onclick = async () => {
  const text = command.textContent;
  resetCopy();
  try {
    await navigator.clipboard.writeText(text);
    if (command.textContent !== text || !dialog.open) return;
    find(".copy").classList.add("copied");
    resetTimer = setTimeout(resetCopy, 1800);
    statusText.textContent = "Copied!";
  } catch {
    window.getSelection().selectAllChildren(command);
    statusText.textContent = "Selected. Use your copy shortcut.";
  }
};

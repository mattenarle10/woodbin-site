// GitHub's /latest endpoint omits previews. Only link builds with all downloads.
const platforms = ["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-unknown-linux-gnu", "source"];

exports.published = releases => releases
  .filter(r => r.draft === false && r.published_at && /^v\d+\.\d+\.\d+$/.test(r.tag_name))
  .sort((a, b) => b.tag_name.localeCompare(a.tag_name, "en", { numeric: true }));

exports.complete = ({ tag_name: tag, assets }) => {
  const files = new Set(assets.filter(a => a.state === "uploaded" && a.size > 0).map(a => a.name));
  return platforms.every(platform => {
    const archive = `woodbin-${tag.slice(1)}-${platform}.tar.gz`;
    return files.has(archive) && files.has(archive + ".sha256");
  });
};

exports.releases = async () => {
  const response = await fetch("https://api.github.com/repos/mattenarle10/woodbin/releases?per_page=20", {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error("GitHub releases HTTP " + response.status);
  return response.json();
};

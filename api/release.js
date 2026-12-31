const { published, complete, releases } = require("../release.js");

module.exports = async (_request, response) => {
  try {
    const { tag_name: tag, prerelease: preview } = published(await releases()).find(complete);
    response.setHeader("Cache-Control", "public, max-age=60, s-maxage=900, stale-if-error=86400");
    response.status(200).json({ tag, preview });
  } catch {
    response.status(503).json({ error: "Release unavailable" });
  }
};

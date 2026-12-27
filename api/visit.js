const ALLOWED = new Set(["New visitor", "Visitor left"]);

function readJson(req) {
  return new Promise((resolve) => {
    if (req.body && typeof req.body === "object") return resolve(req.body);
    if (typeof req.body === "string") {
      try {
        return resolve(JSON.parse(req.body));
      } catch {
        return resolve({});
      }
    }
    const chunks = [];
    req.on("data", (chunk) => chunks.push(chunk));
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end();
  }
  const data = await readJson(req);
  const title = String(data.title || "");
  const message = String(data.message || "").slice(0, 1200);
  const tags = title === "Visitor left" ? "hourglass" : "globe_with_meridians";
  if (!ALLOWED.has(title) || !message) {
    res.statusCode = 400;
    return res.end();
  }
  try {
    await fetch("https://ntfy.sh/kiteview", {
      method: "POST",
      headers: {
        Title: title,
        Tags: tags,
        Click: "https://caicoskite.com/",
      },
      body: message,
    });
  } catch {}
  res.statusCode = 204;
  res.end();
};

import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, sep } from "node:path";
import { docsBase, homePath, origin } from "./site-location.mjs";

const build = "dist";
const artifact = ".pages";
const homepage = await readFile(new URL("../src/website.html", import.meta.url), "utf8");
const routes = JSON.parse(await readFile(new URL("../src/legacy-routes.json", import.meta.url), "utf8"));
const escapeHtml = value => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

await rm(artifact, { recursive: true, force: true });
await cp(build, join(artifact, "docs"), { recursive: true });
await writeFile(join(artifact, "index.html"), homepage.replace("__ARKNET_HOMEPAGE__", escapeHtml(new URL(homePath, origin).href)));

const entries = new Set((await readdir(build, { recursive: true })).map(entry => entry.split(sep).join("/")));
for (const name of ["404.html", "robots.txt", "sitemap-index.xml", "sitemap-0.xml", "llms.txt", "llms-full.txt", ".well-known"]) {
  if (entries.has(name)) await cp(join(build, name), join(artifact, name), { recursive: true });
}

// Keep older public article URLs available after GitHub removes the repository prefix.
for (const entry of entries) {
  if (!entry.endsWith("/index.html") || entry.startsWith("docs/")) continue;
  const path = "/" + entry.slice(0, -"index.html".length);
  const output = join(artifact, entry);
  await mkdir(dirname(output), { recursive: true });
  if (routes[path.slice(0, -1)]) {
    await cp(join(build, entry), output);
  } else {
    const target = docsBase + path;
    const lang = path.startsWith("/zh/") ? "zh-CN" : "en";
    const canonical = escapeHtml(new URL(target, origin).href);
    const href = escapeHtml(target);
    await writeFile(output, `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${href}"><link rel="canonical" href="${canonical}"><title>Moved · ArkNet</title></head><body><a href="${href}">${lang === "zh-CN" ? "打开文档" : "Open documentation"}</a><script>location.replace(${JSON.stringify(target)}+location.search+location.hash);</script></body></html>`);
  }
}

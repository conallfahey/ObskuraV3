import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const output = fileURLToPath(new URL("../dist/", import.meta.url));
const aliases = (await readFile(path.join(output, "_redirects"), "utf8"))
  .trim().split("\n").map(line => line.split(/\s+/));
const pages = (await readdir(output)).filter(file => file.endsWith(".html") && file !== "404.html");
const assetPath = /(["'`])((?:assets|fonts|img|favicon|js|outputs)\/[^"'`\r\n]+)\1/g;
const rootRelative = text => text.replace(assetPath, "$1/$2$1");
const pageRoutes = new Set(pages.filter(file => file !== "index.html").map(file => `/${file.slice(0, -5)}`));
const directoryRoute = route => route.replace(/^\/[^#?]+/, base => pageRoutes.has(base) ? `${base}/` : base);

async function write(relative, content) {
  const filename = path.join(output, relative);
  await mkdir(path.dirname(filename), { recursive: true });
  await writeFile(filename, content);
}

// Runtime URLs, including the Socials reel and randomized menu media, resolve from the current page.
async function normalizeScripts(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) await normalizeScripts(filename);
    else if (entry.name.endsWith(".js")) {
      const original = await readFile(filename, "utf8");
      const updated = rootRelative(original);
      if (updated !== original) await writeFile(filename, updated);
    }
  }
}

await normalizeScripts(output);
for (const file of pages) {
  const html = rootRelative(await readFile(path.join(output, file), "utf8"))
    .replace(/href="(\/[^"\s]*)"/g, (_, route) => `href="${directoryRoute(route)}"`);
  const target = file === "index.html" ? file : `${file.slice(0, -5)}/index.html`;
  await write(target, html);
  if (target !== file) {
    if (html.includes('<meta name="robots" content="noindex">')) {
      await rm(path.join(output, file));
    } else {
      aliases.push([`/${file}`, `/${file.slice(0, -5)}`]);
    }
  }
}

for (const [from, to] of new Map(aliases.map(([from, to]) => [from, to]))) {
  const target = directoryRoute(to);
  const file = from.endsWith(".html") ? from.slice(1) : `${from.slice(1)}/index.html`;
  await write(file, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}"><title>Obskura Studios</title><a href="${target}">Continue to Obskura Studios</a></html>\n`);
}

await write(".nojekyll", "");
await rm(path.join(output, "_redirects"));
await rm(path.join(output, "_headers"));
console.log(`Packaged ${pages.length} v5 pages and legacy redirects for obskurastudios.com.`);

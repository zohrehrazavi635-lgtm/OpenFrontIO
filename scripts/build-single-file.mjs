import fs from "node:fs";
import path from "node:path";
import { once } from "node:events";
import { lookup } from "mrmime";

const root = path.resolve("static");
const htmlPath = path.join(root, "index.html");
if (!fs.existsSync(htmlPath)) throw new Error("static/index.html was not generated");

const html = fs.readFileSync(htmlPath, "utf8");
const headMarker = "<head>";
if (!html.includes(headMarker)) throw new Error("Could not find <head> in generated HTML");

const output = path.resolve("openfront-single.html");
const out = fs.createWriteStream(output);
async function write(value) {
  if (!out.write(value)) await once(out, "drain");
}

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Vite has already inlined the generated JS and CSS bundle from this folder.
      if (entry.name !== "assets") walk(file);
      continue;
    }
    if (file !== htmlPath) files.push(file);
  }
}
walk(root);

const bootstrapStart = `<script>
(() => {
  const assets = Object.freeze({
`;
const bootstrapEnd = `
  });
  const resolve = (input) => {
    try {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url;
      if (!raw) return input;
      const u = new URL(raw, location.href);
      return assets[u.pathname] || assets[u.pathname.replace(/\\/$/, "")] || input;
    } catch { return input; }
  };
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => originalFetch(resolve(input), init);
  const NativeXHR = window.XMLHttpRequest;
  window.XMLHttpRequest = class extends NativeXHR {
    open(method, url, ...rest) { return super.open(method, resolve(url), ...rest); }
  };
  const imageSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  if (imageSrc?.set) Object.defineProperty(HTMLImageElement.prototype, "src", {
    ...imageSrc, set(value) { imageSrc.set.call(this, resolve(value)); }
  });
  const NativeWorker = window.Worker;
  window.Worker = class extends NativeWorker {
    constructor(url, options) { super(resolve(url), options); }
  };
  const NativeSharedWorker = window.SharedWorker;
  if (NativeSharedWorker) window.SharedWorker = class extends NativeSharedWorker {
    constructor(url, options) { super(resolve(url), options); }
  };
  window.__OPENFRONT_SINGLE_FILE__ = true;
})();
</script>`;

const headIndex = html.indexOf(headMarker) + headMarker.length;
await write(html.slice(0, headIndex));
await write("\\n" + bootstrapStart);

let count = 0;
for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  const mime = lookup(file) || "application/octet-stream";
  const base64 = fs.readFileSync(file).toString("base64");
  if (count > 0) await write(",\\n");
  await write(JSON.stringify("/" + rel) + ":" + JSON.stringify("data:" + mime + ";base64," + base64));
  count++;
}
await write(bootstrapEnd);
await write(html.slice(headIndex));
await new Promise((resolve, reject) => {
  out.end(resolve);
  out.on("error", reject);
});

const size = fs.statSync(output).size;
console.log(`Created ${output} (${(size / 1024 / 1024).toFixed(1)} MiB, ${count} embedded public files)`);

import fs from "node:fs";
import path from "node:path";
import { lookup } from "mrmime";

const root = path.resolve("static");
const htmlPath = path.join(root, "index.html");
if (!fs.existsSync(htmlPath)) throw new Error("static/index.html was not generated");

const assets = {};
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "assets") walk(file);
      continue;
    }
    if (file === htmlPath) continue;
    const rel = path.relative(root, file).split(path.sep).join("/");
    const mime = lookup(file) || "application/octet-stream";
    assets["/" + rel] = "data:" + mime + ";base64," + fs.readFileSync(file).toString("base64");
  }
}
walk(root);

const bootstrap = `<script>
(() => {
  const assets = Object.freeze(${JSON.stringify(assets)});
  const resolve = (input) => {
    try {
      const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input?.url;
      if (!raw) return input;
      const u = new URL(raw, location.href);
      return assets[u.pathname] || assets[u.pathname.replace(/\\/$/, "")] || input;
    } catch { return input; }
  };
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const local = resolve(input);
    return originalFetch(local, init);
  };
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
let html = fs.readFileSync(htmlPath, "utf8");
html = html.replace("<head>", "<head>\\n" + bootstrap);
const output = path.resolve("openfront-single.html");
fs.writeFileSync(output, html);
console.log(`Created ${output} (${(fs.statSync(output).size / 1024 / 1024).toFixed(1)} MiB, ${Object.keys(assets).length} embedded public files)`);

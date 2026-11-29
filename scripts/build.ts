/**
 * Build the web app into self-contained HTML:
 * - dist/power-systems-lab.html: no <html>/<head>/<body> wrapper, for publishing as a claude.ai artifact.
 * - dist/site/index.html: a complete document for GitHub Pages or any static host.
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const web = join(root, "src/apps/web");
const html = await Bun.file(join(web, "index.html")).text();

const block = (name: string) => {
  const m = html.match(new RegExp(`<!-- build:${name} -->([\\s\\S]*?)<!-- /build:${name} -->`));
  if (!m) throw new Error(`index.html is missing the build:${name} block`);
  return m[1]!.trim();
};

const styles = [...block("styles").matchAll(/href="\.\/([^"]+)"/g)].map((m) => m[1]!);
const css = (await Promise.all(styles.map((p) => Bun.file(join(web, p)).text()))).join("\n");

const bundle = await Bun.build({ entrypoints: [join(web, "main.ts")], target: "browser", format: "esm", minify: true });
if (!bundle.success) {
  for (const log of bundle.logs) console.error(log);
  process.exit(1);
}
const js = (await bundle.outputs[0]!.text()).replaceAll("</script", "<\\/script");

const out = `${block("head")}\n<style>\n${css}</style>\n${block("body")}\n<script type="module">\n${js}</script>\n`;
await mkdir(join(root, "dist/site"), { recursive: true });
const target = join(root, "dist/power-systems-lab.html");
await Bun.write(target, out);
console.log(`Built ${target} (${(out.length / 1024).toFixed(1)} KB)`);

const reset = ":root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font-size:14px}img{max-width:100%}[hidden]{display:none!important}";
const site = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="An interactive lab for comparing how power flows, fails and drifts in 17 political systems.">
${block("head")}
<style>${reset}</style>
<style>
${css}</style>
</head>
<body>
${block("body")}
<script type="module">
${js}</script>
</body>
</html>
`;
const siteTarget = join(root, "dist/site/index.html");
await Bun.write(siteTarget, site);
console.log(`Built ${siteTarget} (${(site.length / 1024).toFixed(1)} KB)`);

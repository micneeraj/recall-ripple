// Usage: node scripts/fetch-page.mjs <wayback-timestamp> <fda-slug> <outPrefix>
// Downloads the raw archived FDA page and writes <outPrefix>.html and <outPrefix>.txt (main text only).
import fs from 'node:fs';
const [ts, slug, out] = process.argv.slice(2);
const orig = `https://www.fda.gov/medical-devices/medical-device-recalls-and-early-alerts/${slug}`;
const url = `https://web.archive.org/web/${ts}id_/${orig}`;
const res = await fetch(url);
if (!res.ok) { console.error('HTTP', res.status, url); process.exit(1); }
const html = await res.text();
fs.writeFileSync(out + '.html', html);
// Keep only the article body: from the page <h1> to the "Content current as of" line.
let body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
const s = body.search(/<h1[\s>]/); if (s > 0) body = body.slice(s);
body = body.replace(/<\/(p|li|h[1-6]|tr|div|ul|table|section)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
body = body.replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&rsquo;/g,"'").replace(/&lsquo;/g,"'").replace(/&ldquo;|&rdquo;/g,'"').replace(/&ndash;|&mdash;/g,'-').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
body = body.split('\n').map(l => l.replace(/\s+/g,' ').trim()).filter(Boolean).join('\n');
const e = body.search(/Content current as of/i); if (e > 0) body = body.slice(0, e + 40);
fs.writeFileSync(out + '.txt', body);
console.log(out, body.length, 'chars');

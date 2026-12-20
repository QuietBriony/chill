import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function text(path) {
  return readFileSync(join(root, path), "utf8");
}

function exists(path) {
  return existsSync(join(root, path));
}

const manifest = JSON.parse(text("manifest.webmanifest"));
for (const [page, suffix] of [["index.html", "&amp;page=radio"], ["session.html", ""]]) {
  const link = `https://music-stack.pages.dev/lyric-lab.html?listen=water&amp;tool=chill${suffix}#listen-notes`;
  assert.ok(text(page).includes(`href="${link}" target="_blank" rel="noopener noreferrer"`), `Missing listening bookmark in ${page}`);
}
assert.equal(manifest.id, "./");
assert.equal(manifest.start_url, "./session.html");
assert.equal(manifest.scope, "./");
assert.equal(manifest.display, "standalone");
assert.ok(manifest.display_override.includes("standalone"));
for (const icon of manifest.icons) {
  assert.ok(exists(icon.src), `missing icon: ${icon.src}`);
}

const indexHtml = text("index.html");
const sessionHtml = text("session.html");
for (const html of [indexHtml, sessionHtml]) {
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);
  assert.match(html, /navigator\.serviceWorker\.register\("\.\/sw\.js"\)/);
  assert.match(html, /style\.css\?v=pwa-\d+/);
}
assert.match(indexHtml, /engine\.js\?v=pwa-\d+/);
assert.match(sessionHtml, /engine\.js\?v=pwa-\d+/);
assert.match(sessionHtml, /session\.js\?v=pwa-\d+/);

const sw = text("sw.js");
assert.match(sw, /const CACHE_PREFIX = "chill-pwa"/);
// Per BL-011 / openclaw precedent: pattern-only, no hardcoded number.
assert.match(sw, /const VERSION = `\$\{CACHE_PREFIX\}-v\d+`/);
assert.match(sw, /"style\.css\?v=pwa-\d+"/);
assert.match(sw, /"engine\.js\?v=pwa-\d+"/);
assert.match(sw, /"session\.js\?v=pwa-\d+"/);

const precacheBlock = sw.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
assert.ok(precacheBlock, "missing PRECACHE_URLS");
for (const [, url] of precacheBlock[1].matchAll(/"([^"]+)"/g)) {
  if (url === "./") continue;
  assert.ok(exists(url.split("?")[0]), `missing precache target: ${url}`);
}

const engine = text("engine.js");
const session = text("session.js");
for (const source of [engine, session]) {
  assert.match(source, /pagehide/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /freeze/);
}
assert.match(engine, /releaseToneVoices/);
assert.match(engine, /Tone\.Transport\.stop/);
assert.match(session, /quietSessionForPageLifecycle/);

const version = sw.match(/\$\{CACHE_PREFIX\}-v(\d+)/)[1];
const tone = sw.match(/const TONE_URL = "([^"]+)"/)[1];
for (const html of [indexHtml,sessionHtml]) {
  assert.ok(html.includes(`crossorigin="anonymous" src="${tone}"`));
  for (const [,url] of html.matchAll(/(?:href|src)="\.\/([^"]+\?v=pwa-\d+)"/g)) {
    assert.ok(url.endsWith("pwa-"+version) && precacheBlock[1].includes('"'+url+'"'));
  }
}

// Simulate an in-place update. A missing shell must keep the previous
// worker active. A saved copy of Tone should survive a CDN outage.
const scope = "https://quietbriony.github.io/chill/";
const stores = new Map(), hooks = {};
let missing = "", installed = false;
const key = request => new URL(request.url || request, scope).href;
const caches = {
  keys: async () => [...stores.keys()],
  delete: async name => stores.delete(name),
  async open(name) {
    if (!stores.has(name)) stores.set(name, new Map());
    const rows = stores.get(name);
    return {
      async add(request) {
        if (missing && key(request).includes(missing)) throw Error("missing "+missing);
        rows.set(key(request),new Response(key(request)));
      },
      async put(request,response) { rows.set(key(request),response); },
      async match(request,options) {
        const url = key(request);
        return rows.get(url) || (options?.ignoreSearch && [...rows].find(([k]) => k.split("?")[0] === url.split("?")[0])?.[1]);
      }
    };
  }
};
vm.runInNewContext(sw,{
  self:{registration:{scope},location:new URL(scope),clients:{claim(){}},skipWaiting(){installed=true;},
    addEventListener(name,fn){hooks[name]=fn;}},
  caches,Request,Response,URL,AbortController,console,setTimeout,clearTimeout,
  fetch:async () => { throw Error("offline"); }
});
function run(type,url=scope,mode="cors") {
  let result;
  const request = {url:key(url),method:"GET",mode,headers:new Headers()};
  hooks[type]({request,waitUntil(job){result=job;},respondWith(job){result=job;}});
  return result;
}
await (await caches.open("chill-pwa-v0-runtime")).put(tone,new Response("pinned"));
await caches.open("another-app");
missing="engine.js";
await assert.rejects(run("install"),/missing engine/);
assert.equal(installed,false);
missing=tone;
await run("install");
await run("activate");
assert.ok(installed && stores.has("another-app") && !stores.has("chill-pwa-v0-runtime"));
assert.equal(await (await run("fetch",tone)).text(),"pinned");
assert.equal(await (await run("fetch","session.html?from=music","navigate")).text(),scope+"session.html");
assert.ok((await run("fetch","engine.js?v=pwa-"+version)).ok);
await assert.rejects(run("fetch","engine.js?v=pwa-0"),/offline/);
assert.equal(run("fetch",tone+"?other"),undefined);
assert.equal(run("fetch","/drum-floor/src/session-adapter.js"),undefined);
console.log("Chill PWA static contract, update and offline shell passed");

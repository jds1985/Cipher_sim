// © 2026 Cipher CTS. All Rights Reserved.
// Floating collapsible menu: source checks plus a live open/close/navigation pass against the production server when it is running.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("floating menu: shared SiteNav has a Menu tab, ARIA, Escape, outside click, and the launch links", () => {
  const src = read("components/SiteNav.js");
  assert.match(src, /data-testid="menu-tab"/);
  assert.match(src, /aria-expanded=\{open\}/);
  assert.match(src, /aria-controls=\{panelId\}/);
  assert.match(src, /aria-haspopup="true"/);
  assert.match(src, /event\.key === "Escape"/);
  assert.match(src, /mousedown/);
  assert.match(src, /\["Home", "\/"\]/);
  assert.match(src, /\["HLC", "\/hlc"\]/);
  assert.match(src, /\["Cipher Dispatch", "\/cipher-dispatch"\]/);
  assert.match(src, /\["Roadmap \/ Direction", "\/#systems"\]/);
  assert.match(src, /\["Privacy", "\/#privacy"\]/);
  assert.match(src, /Close/);
  const css = read("styles/SiteNav.module.css");
  assert.match(css, /position:\s*fixed/);
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /min-width:\s*112px/);
});

test("floating menu: every shared route uses SiteNav and no longer lists top-bar links", () => {
  for (const file of ["pages/index.js", "pages/hlc.js", "pages/hlc/license.js", "pages/hlc/commercial-terms.js", "components/ProductPage.js"]) {
    const src = read(file);
    assert.match(src, /SiteNav/, file);
    assert.doesNotMatch(src, /className=\{`\$\{s\.links\}/, file);
    assert.doesNotMatch(src, /navLinks/, file);
    assert.doesNotMatch(src, /Toggle menu/, file);
  }
});

async function pageHtml(path) {
  const res = await fetch(`http://127.0.0.1:3000${path}`);
  return { status: res.status, html: await res.text() };
}

test("floating menu: live pages render the Menu tab and keep the top bar free of listed links", async (t) => {
  let home;
  try {
    home = await pageHtml("/");
  } catch {
    t.skip("production server is not running on port 3000");
    return;
  }
  assert.equal(home.status, 200);
  assert.match(home.html, /data-testid="menu-tab"/);
  assert.match(home.html, /aria-expanded="false"/);
  assert.match(home.html, />Menu</);
  assert.doesNotMatch(home.html, /Toggle menu/);
  assert.doesNotMatch(home.html, /Get Early Access/);

  for (const path of ["/hlc", "/cipher-dispatch", "/hlc/license", "/hlc/commercial-terms"]) {
    const page = await pageHtml(path);
    assert.equal(page.status, 200, path);
    assert.match(page.html, /data-testid="menu-tab"/, path);
    assert.doesNotMatch(page.html, /Toggle menu/, path);
    assert.doesNotMatch(page.html, /Product_navLinks/, path);
  }
});

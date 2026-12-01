import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir,access} from "node:fs/promises";
import vm from "node:vm";
const html=await readFile("index.html","utf8");
const css=await readFile("styles.css","utf8");
const app=await readFile("app.js","utf8");
const theme=await readFile("theme.js","utf8");
const config=await readFile("config.js","utf8");
const headers=await readFile("_headers","utf8");
const ctx={window:{}};
vm.runInNewContext(config,ctx);
const cfg=ctx.window.EBOOK_CONFIG;
test("Skrypty mają poprawną składnię",()=>{for(const s of [app,theme,config])new vm.Script(s);});
test("Dwa statyczne linki zakupu i cena zgodne z konfiguracją",()=>{
  const links=[...html.matchAll(/<a\b[^>]*\bdata-buy-btn[^>]*>/g)].map(m=>m[0]);
  assert.equal(links.length,2);
  assert.equal(new URL(cfg.checkoutUrl).protocol,"https:");
  assert.equal(new URL(cfg.checkoutUrl).hostname,"www.naffy.io");
  for(const link of links)assert.ok(link.includes('href="'+cfg.checkoutUrl+'"'));
  for(const attr of ["data-price-inline","data-price-main"])assert.ok(html.includes(attr+">"+cfg.priceText+"<"));
});
test("Identyfikatory są unikalne, kotwice istnieją",()=>{
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(m[1]),m[1]);
});
test("Cztery podglądy i siedem natywnych FAQ",()=>{
  assert.equal([...html.matchAll(/<a class="preview-card/g)].length,4);
  assert.equal([...html.matchAll(/<details class="faq-item"/g)].length,7);
  assert.equal([...html.matchAll(/<summary class="faq-btn"/g)].length,7);
  assert.ok(html.includes('<dialog class="modal-backdrop" id="lightboxModal"'));
});
test("Grafiki i skrypty istnieją",async()=>{
  for(const m of html.matchAll(/(?:src|href|data-preview-src)="((?:assets\/img\/[^"]+|(?:theme|config|app)\.js))"/g))await access(m[1]);
});
test("Brak osadzonych skryptów i stylów; CSP obecne",()=>{
  assert.doesNotMatch(html,/<script\s*>|style="/);
  assert.match(headers,/Content-Security-Policy:/);
  assert.match(headers,/Permissions-Policy:/);
});
test("Treść reveal widoczna domyślnie",()=>assert.match(css,/\.reveal\s*\{\s*opacity:\s*1/));
test("Brak plików płatnego produktu w katalogu grafik",async()=>{
  assert.ok((await readdir("assets/img")).every(name=>name.endsWith(".jpg")));
});

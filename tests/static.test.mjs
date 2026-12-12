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

test("Darmowy PDF i artykuły mają prawidłowe odnośniki",async()=>{
  const {PDFDocument,PDFName,PDFArray,PDFDict,PDFString}=await import("pdf-lib");
  const bytes=await readFile("assets/downloads/checklista-ats.pdf");
  assert.match(bytes.subarray(0,8).toString(),/^%PDF-1\.[47]$/);
  const pdf=await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(),2);
  const annots=pdf.getPages()[1].node.lookup(PDFName.of("Annots"),PDFArray);
  assert.equal(annots.size(),1);
  const action=annots.lookup(0,PDFDict).lookup(PDFName.of("A"),PDFDict);
  assert.equal(action.lookup(PDFName.of("URI"),PDFString).decodeText(),"https://skutecznecv.davmax.pl/");
  assert.match(html,/data-checklist-download href="\/assets\/downloads\/checklista-ats\.pdf" download=/);
  for (const slug of ["cv-przyjazne-ats","dopasowanie-cv"]) {
    const article=await readFile("poradnik/"+slug+"/index.html","utf8");
    assert.equal([...article.matchAll(/<h1>/g)].length,1);
    assert.ok(article.includes('href="https://skutecznecv.davmax.pl/poradnik/'+slug+'/"'));
    assert.ok(article.includes('href="/assets/downloads/checklista-ats.pdf"'));
    assert.ok(html.includes('href="/poradnik/'+slug+'/"'));
    assert.doesNotMatch(article,/<script\s*>|style="/);
  }
});
test("Mapa strony obejmuje wyłącznie adresy publiczne",async()=>{
  const sitemap=await readFile("sitemap.xml","utf8");
  assert.equal([...sitemap.matchAll(/<loc>/g)].length,3);
  assert.doesNotMatch(sitemap,/netlify\.app/);
  assert.ok((await readFile("robots.txt","utf8")).includes("https://skutecznecv.davmax.pl/sitemap.xml"));
});


test("Źródła redakcyjne są polskojęzyczne i wyłącznie w sekcji źródeł",async()=>{
  const allowed=new Set(["https://pomoc.erecruiter.pl/pl/articles/2728147-boolean-search-jak-wyszukac-kandydata","https://porady.pracuj.pl/rozwoj/czy-ai-zamiesza-w-cv-sprawdz-fakty-i-mity","https://www.praca.pl/poradniki/zmiana-pracy/systemy-ats-jak-moga-pomoc-w-rekrutacji-pracownikow_pr-7671.html","https://porady.pracuj.pl/rozwoj/jak-napisac-cv-zeby-spodobalo-sie-sztucznej-inteligencji","https://porady.pracuj.pl/pierwsza-praca/5-elementow-ktore-musisz-sprawdzic-przed-wyslaniem-cv"]);
  for(const slug of ["cv-przyjazne-ats","dopasowanie-cv"]){
    const article=await readFile("poradnik/"+slug+"/index.html","utf8");
    const body=article.match(/<article class="article-copy">([\s\S]*?)<\/article>/)[1];
    const section=body.match(/<section class="article-sources"[^>]*>[\s\S]*?<\/section>/)[0];
    const links=[...section.matchAll(/href="(https?:\/\/[^"]+)"/g)].map(m=>m[1]);
    assert.ok(links.length>=2);
    for(const url of links)assert.ok(allowed.has(url),url);
    assert.doesNotMatch(body.replace(section,""),/href="https?:\/\//);
    assert.doesNotMatch(body,/greenhouse/i);
  }
  const generator=await readFile("scripts/generate-checklist.mjs","utf8");
  assert.doesNotMatch(generator,/greenhouse/i);
  assert.ok(generator.includes("Źródła: eRecruiter i Pracuj.pl. Odnośniki w sekcji źródeł poradnika."));
  const {execFileSync}=await import("node:child_process");
  execFileSync(process.execPath,["scripts/generate-checklist.mjs","--check"]);
});

test("Analityka: osobny skrypt, dobrowolna zgoda i CSP",async()=>{
 const code=await readFile("analytics.js","utf8");
 new vm.Script(code);
 assert.match(code,/read\(\)!=="allow"/);
 assert.match(code,/ad_storage:"denied"/);
 assert.match(code,/allow_google_signals:false/);
 assert.equal(cfg.analyticsMeasurementId,"G-97DPZ2VWJG");
 for(const path of ["index.html","poradnik/cv-przyjazne-ats/index.html","poradnik/dopasowanie-cv/index.html"]){
  const h=await readFile(path,"utf8");
  assert.ok(h.includes('data-analytics-choice="allow"')&&h.includes('data-analytics-choice="deny"')&&h.includes('src="/analytics.js" defer'));
  assert.doesNotMatch(h,/googletagmanager\.com\/gtag\/js/);
 }
 assert.match(headers,/script-src 'self' https:\/\/www\.googletagmanager\.com;/);
 assert.doesNotMatch(headers,/unsafe-inline|unsafe-eval|doubleclick/);
});

test("Pasek cookies w osobnym wierszu po treści na każdej stronie",async()=>{
 for(const path of ["index.html","poradnik/cv-przyjazne-ats/index.html","poradnik/dopasowanie-cv/index.html"]){
  const h=await readFile(path,"utf8");
  assert.match(h,/<div id="siteContent" tabindex="-1">/);
  assert.match(h,/<\/footer>\s*<\/div>\s*<section class="analytics-consent" id="analyticsConsent"[^>]*hidden>/);
  assert.match(h,/Pliki cookies i prywatność/);
  assert.match(h,/data-analytics-choice="deny" aria-label="Odrzuć cookies analityczne">Odrzuć</);
  assert.match(h,/data-analytics-choice="allow" aria-label="Akceptuj cookies analityczne">Akceptuj</);
  assert.match(h,/<h2 class="sr-only" id="analyticsTitle">Pliki cookies i prywatność/);
  assert.match(h,/aria-describedby="analyticsMessage"/);
  assert.match(h,/Za Twoją zgodą używamy cookies analitycznych Google Analytics do pomiaru ruchu/);
  assert.match(h,/Odmowa nie ogranicza dostępu do materiałów ani zakupu/);
 }
 assert.match(css,/grid-template-rows:minmax\(0,1fr\) auto/);
 assert.match(css,/consent-docked #siteContent\{[^}]*overflow:auto/);
 const panel=css.slice(css.indexOf("/* v1.3.3:"));
 const panelRule=panel.match(/\.analytics-consent\{[^}]*\}/)?.[0];
 assert.ok(panelRule);
 assert.doesNotMatch(panelRule,/position:\s*(fixed|absolute)/);
 assert.match(panel,/body\.consent-docked\{[^}]*position:fixed;inset:0/);
});

test("Blokada przewijania obejmuje html i body, a fokus nie przewija dokumentu",()=>{
 assert.match(css,/html\.consent-docked\{[^}]*overflow:(hidden|clip)/);
 assert.match(css,/body\.consent-docked\{[^}]*overflow:clip/);
});

test("Metadane społecznościowe, favicon i nagłówki stopki",async()=>{
 await access("favicon.svg");
 for(const path of ["index.html","poradnik/cv-przyjazne-ats/index.html","poradnik/dopasowanie-cv/index.html"]){
  const h=await readFile(path,"utf8");
  for(const key of ["og:title","og:description","og:image","og:url"])assert.match(h,new RegExp('property="'+key+'" content="[^"]+"'));
  assert.match(h,/href="\/favicon.svg"/);
  assert.doesNotMatch(h.match(/<footer[\s\S]*?<\/footer>/)[0],/<h4\b/);
 }
});

test("Przy pierwszej wizycie fonty mają lokalne adresy",async()=>{
  for (const path of ["index.html","poradnik/cv-przyjazne-ats/index.html","poradnik/dopasowanie-cv/index.html"]) {
    const source=await readFile(path,"utf8");
    assert.doesNotMatch(source,/fonts\.(googleapis|gstatic)\.com/);
    assert.match(source,/assets\/fonts\/latin\.woff2/);
  }
  assert.match(css,/assets\/fonts\/latin-ext\.woff2/);
});

test("Przykłady, zawartość i autor są dostępne w HTML bez skryptów",()=>{
  assert.equal([...html.matchAll(/class="example"/g)].length,3);
  assert.equal([...html.matchAll(/<dt>/g)].length,5);
  assert.match(html,/id="autor"/);
  assert.match(html,/id="prywatnosc"/);
  assert.match(html,/Działalność nierejestrowana/);
  assert.doesNotMatch(html,/gwarancji etatu|test 7 sekund|80 pozostałych/);
});

test("Publiczne źródła mają inicjały i nie zawierają portretu",async()=>{
  assert.match(html,/<span class="portrait initials" aria-hidden="true">DŚ<\/span>/);
  assert.doesNotMatch(html,/assets\/img\/autor\./);
  assert.ok(!(await readdir("assets/img")).some(name=>name.startsWith("autor.")));
});

test("Galeria rozróżnia oryginalną stronę i przykłady treści",()=>{
  const gallery=html.match(/<dl class="templates">([\s\S]+?)<\/dl>/)[1];
  assert.equal(gallery.match(/class="sheet-preview"/g).length,1);
  assert.equal(gallery.match(/Przykład treści · dane ilustracyjne/g).length,4);
  assert.match(gallery,/href="assets\/img\/demo-szablon.jpg"/);
});

test("Przykładowy plan ma pięć kolejnych etapów od 0 do 90 min",()=>{
  const plan=html.match(/<ol class="plan"[\s\S]*?<\/ol>/)[0];
  const ranges=[...plan.matchAll(/class="plan-time">(\d+)–(\d+) min</g)].map(m=>[+m[1],+m[2]]);
  assert.deepEqual(ranges,[[0,15],[15,45],[45,65],[65,80],[80,90]]);
  assert.match(html,/Przykładowy podział czasu/);
});

test("Szybki zakup pobiera cenę i adres z tych samych ustawień co główna oferta",()=>{
  const links=[...html.matchAll(/<a\b[^>]*\bdata-quick-buy[^>]*>/g)];
  assert.equal(links.length,2);
  for(const [link] of links) assert.doesNotMatch(link,/href=/);
  assert.equal(html.split('data-quick-price>'+cfg.priceText+'<').length-1,2);
});

import {test,expect} from "@playwright/test";
async function mock(page){
 const urls=[];
 await page.context().route(/https:\/\/(?:[^/]+\.)?(?:googletagmanager\.com|google-analytics\.com|analytics\.google\.com)\//,async r=>{urls.push(r.request().url());await r.fulfill({status:200,contentType:"application/javascript",body:"/* test stub */"});});
 return urls;
}
const entries=page=>page.evaluate(()=>Array.from(window.dataLayer||[],e=>Array.from(e)));
test("brak tagu przed zgodą i po odmowie",async({page})=>{
 const urls=await mock(page);await page.goto("/");
 await expect(page.locator("#analyticsConsent")).toBeVisible();
 expect(urls).toEqual([]);expect(await entries(page)).toEqual([]);
 await page.locator('[data-analytics-choice="deny"]').click();await page.reload();
 await expect(page.locator("#analyticsConsent")).toBeHidden();
 expect(urls).toEqual([]);expect(await entries(page)).toEqual([]);
 await expect(page.locator("[data-buy-btn]").first()).toHaveAttribute("href",/https:\/\/www\.naffy\.io\//);
});
test("akceptacja i zdarzenia z testowym ID",async({page})=>{
 const urls=await mock(page);
 await page.goto("/?utm_source=facebook&utm_medium=organic_social&utm_campaign=checklista_ats&email=example%40example.com");
 await page.locator('[data-analytics-choice="allow"]').click();
 await expect.poll(()=>urls.some(x=>x.includes("G-TEST000000"))).toBeTruthy();
 const data=await entries(page);expect(data.filter(e=>e[0]==="event"&&e[1]==="page_view")).toHaveLength(1);
 const cfg=data.find(e=>e[0]==="config");expect(cfg[1]).toBe("G-TEST000000");expect(cfg[2].page_location).toContain("utm_source=facebook");expect(cfg[2].page_location).not.toContain("email");
 await page.evaluate(()=>{for(const selector of ["[data-checklist-download]","[data-buy-btn]"]){const a=document.querySelector(selector);a.addEventListener("click",e=>e.preventDefault(),{once:true});a.click();}});
 const names=(await entries(page)).filter(e=>e[0]==="event").map(e=>e[1]);expect(names).toContain("checklist_download");expect(names).toContain("buy_click");expect(names).not.toContain("purchase");
 await page.goto("/poradnik/cv-przyjazne-ats/");await expect.poll(async()=> (await entries(page)).some(e=>e[1]==="article_view")).toBeTruthy();
 expect(urls.every(x=>!x.includes("G-97DPZ2VWJG"))).toBeTruthy();
});
test("wycofanie zgody blokuje ponowne ładowanie tagu",async({page})=>{
 const urls=await mock(page);await page.goto("/");await page.locator('[data-analytics-choice="allow"]').click();await expect.poll(()=>urls.length).toBeGreaterThan(0);
 await page.evaluate(()=>{document.cookie="scv_ga=test; Path=/";document.cookie="other_cookie=keep; Path=/";});
 await page.locator("[data-analytics-settings]").click();
 await Promise.all([page.waitForNavigation(),page.locator('[data-analytics-choice="deny"]').click()]);
 await expect(page.locator("#analyticsConsent")).toBeHidden();
 expect(await page.evaluate(()=>document.cookie)).not.toContain("scv_ga=");expect(await page.evaluate(()=>document.cookie)).toContain("other_cookie=keep");
 expect(await entries(page)).toEqual([]);const count=urls.length;await page.reload();expect(urls.length).toBe(count);
});

test("pasek cookies nie przykrywa zakupu ani PDF, różne rozmiary",async({page},info)=>{
 await page.emulateMedia({reducedMotion:"reduce",colorScheme:"light"});
 const urls=await mock(page);
 for(const [width,height] of [[320,568],[390,844],[844,390],[1440,900]]){
  await page.setViewportSize({width,height});await page.goto("/");
  const panel=page.locator("#analyticsConsent"),content=page.locator("#siteContent");
  await expect(panel).toBeVisible();
  await expect(panel.getByRole("heading",{name:"Pliki cookies i prywatność"})).toBeVisible();
  const p=await panel.boundingBox(),c=await content.boundingBox();
  expect(p.y).toBeGreaterThanOrEqual(c.y+c.height-1);
  expect(p.y+p.height).toBeLessThanOrEqual(height+1);
  expect(p.height).toBeLessThanOrEqual(height*.45+1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const deny=panel.locator('[data-analytics-choice="deny"]'),allow=panel.locator('[data-analytics-choice="allow"]');
  expect(await deny.evaluate(e=>getComputedStyle(e).backgroundColor)).toBe(await allow.evaluate(e=>getComputedStyle(e).backgroundColor));
  expect(await deny.evaluate(e=>getComputedStyle(e).fontWeight)).toBe(await allow.evaluate(e=>getComputedStyle(e).fontWeight));
  for(const link of await page.locator("[data-buy-btn],[data-checklist-download]").all()){
   await link.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}));
   await link.click({trial:true});
   const box=await link.boundingBox();
   expect(box.y+box.height).toBeLessThanOrEqual(p.y+1);
  }
  expect(urls).toEqual([]);expect(await entries(page)).toEqual([]);
  await info.attach("pasek-"+width,{body:await page.screenshot(),contentType:"image/png"});
 }
});
test("pasek w obu motywach, rozwinięcie szczegółów i ustawienia",async({page},info)=>{
 await page.emulateMedia({reducedMotion:"reduce",colorScheme:"light"});
 await page.setViewportSize({width:390,height:844});await page.goto("/");
 const panel=page.locator("#analyticsConsent"),details=panel.locator("details");
 for(const theme of ["light","dark"]){
  await page.locator("#menuToggle").click();
  await page.locator('[data-theme-choice="'+theme+'"]').click();
  await page.keyboard.press("Escape");
  await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
  await details.locator("summary").click();await expect(details).toHaveAttribute("open","");
  const p=await panel.boundingBox(),c=await page.locator("#siteContent").boundingBox();
  expect(c.y+c.height).toBeLessThanOrEqual(p.y+1);
  await info.attach("szczegoly-"+theme,{body:await page.screenshot(),contentType:"image/png"});
  await details.locator("summary").click();await expect(details).not.toHaveAttribute("open","");
 }
 await panel.locator('[data-analytics-choice="deny"]').click();
 await expect(panel).toBeHidden();await expect(page.locator("body")).not.toHaveClass(/consent-docked/);
 await page.locator("[data-analytics-settings]").click();
 await expect(panel).toBeVisible();await expect(panel.locator('[data-analytics-choice="deny"]')).toBeFocused();
 await panel.locator('[data-analytics-choice="deny"]').click();
 await expect(page.locator("[data-analytics-settings]")).toBeFocused();
 await expect(panel).toBeHidden();
 await page.goto("/poradnik/dopasowanie-cv/");
 await expect(panel).toBeHidden();await expect(page.locator("body")).not.toHaveClass(/consent-docked/);
});
test("pomiar scroll 90 po zamknięciu paska i bez dublowania",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await mock(page);await page.goto("/");
 await page.locator('[data-analytics-choice="allow"]').click();
 await expect(page.locator("#analyticsConsent")).toBeHidden();
 await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"}));
 await expect.poll(async()=> (await entries(page)).filter(e=>e[0]==="event"&&e[1]==="scroll_90").length).toBe(1);
 await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
 await page.evaluate(()=>window.scrollTo({top:document.documentElement.scrollHeight,behavior:"instant"}));
 expect((await entries(page)).filter(e=>e[0]==="event"&&e[1]==="scroll_90")).toHaveLength(1);
});

test("ultrakompaktowy pasek: wysokość, dostępność i pełne informacje",async({page},info)=>{
 await page.emulateMedia({reducedMotion:"reduce",colorScheme:"light"});
 const urls=await mock(page);
 for(const [width,height,max] of [[320,568,128],[390,844,112],[1440,900,64]]){
  await page.setViewportSize({width,height});await page.goto("/");
  const panel=page.locator("#analyticsConsent"),title=panel.getByRole("heading",{name:"Pliki cookies i prywatność"});
  await expect(title).toHaveClass("sr-only");
  await expect(panel).toHaveAccessibleName("Pliki cookies i prywatność");
  await expect(panel).toHaveAccessibleDescription(/cookies analitycznych Google Analytics do pomiaru ruchu/);
  const box=await panel.boundingBox();expect(box.height).toBeLessThanOrEqual(max);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  const deny=panel.getByRole("button",{name:"Odrzuć cookies analityczne"}),allow=panel.getByRole("button",{name:"Akceptuj cookies analityczne"});
  for(const button of [deny,allow]){const b=await button.boundingBox();expect(b.height).toBeGreaterThanOrEqual(44);expect(b.width).toBeGreaterThanOrEqual(44);expect(b.y+b.height).toBeLessThanOrEqual(height+1);}
  await expect(deny).toHaveText("Odrzuć");await expect(allow).toHaveText("Akceptuj");
  await info.attach("ultrakompaktowy-"+width,{body:await page.screenshot(),contentType:"image/png"});
  const summary=panel.locator("summary");await summary.focus();await page.keyboard.press("Enter");
  await expect(panel.locator("details")).toHaveAttribute("open","");
  await expect(panel.locator("details p")).toContainText("Odmowa nie ogranicza dostępu do materiałów ani zakupu.");
  await expect(panel.locator("details p")).toContainText("Ustawienia możesz zmienić w stopce strony.");
  await summary.focus();await page.keyboard.press("Enter");
  await expect(panel.locator("details")).not.toHaveAttribute("open","");
  expect(urls).toEqual([]);expect(await entries(page)).toEqual([]);
 }
});

async function dockInViewport(page){
 await expect.poll(()=>page.evaluate(()=>{
  const p=document.querySelector("#analyticsConsent").getBoundingClientRect(),h=document.querySelector("#siteHeader").getBoundingClientRect(),c=document.querySelector("#siteContent").getBoundingClientRect();
  return {scrollY:Math.round(Math.abs(window.scrollY)),htmlScroll:Math.round(Math.abs(document.documentElement.scrollTop)),bodyScroll:Math.round(Math.abs(document.body.scrollTop)),bodyTop:Math.round(Math.abs(document.body.getBoundingClientRect().top)),headerTop:Math.round(Math.abs(h.top)),panelAbove:Math.max(0,Math.ceil(-p.top)),bottomGap:Math.round(Math.abs(p.bottom-innerHeight)),contentGap:Math.round(Math.abs(c.bottom-p.top))};
 })).toEqual({scrollY:0,htmlScroll:0,bodyScroll:0,bodyTop:0,headerTop:0,panelAbove:0,bottomGap:0,contentGap:0});
 await expect(page.locator("#analyticsConsent")).toBeInViewport();
 await expect(page.locator("#siteHeader")).toBeInViewport();
}
test("regresja: otwarcie ustawień po przewinięciu do stopki",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await mock(page);
 for(const [width,height] of [[1440,900],[390,844]]){
  await page.setViewportSize({width,height});
  for(const decision of ["deny","allow"]){
   await page.goto("/");await page.evaluate(()=>localStorage.removeItem("skutecznecv.analytics.v1"));await page.reload();
   await page.locator('[data-analytics-choice="'+decision+'"]').click();
   await page.locator("[data-analytics-settings]").scrollIntoViewIfNeeded();
   await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeGreaterThan(500);
   await page.locator("[data-analytics-settings]").click();
   await dockInViewport(page);
   await expect(page.locator('[data-analytics-choice="deny"]')).toBeFocused();
   await page.locator('[data-analytics-choice="allow"]').click();
   await expect(page.locator("#analyticsConsent")).toBeHidden();
   await expect(page.locator("html")).not.toHaveClass(/consent-docked/);
  }
 }
});
test("regresja: kotwice nie przesuwają okna ani nagłówka przy otwartym pasku",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});const urls=await mock(page);
 for(const [width,height] of [[1440,900],[390,844]]){
  await page.setViewportSize({width,height});await page.goto("/");await dockInViewport(page);
  for(const anchor of ["#problem","#faq","#poradnik"]){
   if(width<721)await page.locator("#menuToggle").click();
   await page.locator('#navLinks a[href="'+anchor+'"]').click();
   await expect(page).toHaveURL(new RegExp(anchor+"$"));
   await dockInViewport(page);
   await expect(page.locator(anchor)).toBeInViewport();
  }
  await page.locator('.nav-actions a[href="#oferta"]').click();
  await dockInViewport(page);
  await expect(page.locator("#oferta")).toBeInViewport();
  await page.goto("/#checklista");await dockInViewport(page);
  await expect(page.locator("#checklista")).toBeInViewport();
  await page.reload();await dockInViewport(page);
  await expect(page.locator("#checklista")).toBeInViewport();
  expect(urls).toEqual([]);
 }
});

test("regresja: bezpośrednia kotwica w nowym dokumencie i po przywróceniu historii",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});const urls=await mock(page);
 for(const [width,height] of [[1440,900],[390,844]]){
  await page.setViewportSize({width,height});
  await page.goto("/?utm_source=facebook&utm_medium=organic_social&utm_campaign=checklista_ats#checklista");
  await dockInViewport(page);
  await expect(page.locator("#checklista")).toBeInViewport();
  await page.evaluate(()=>{document.body.scrollTop=85;document.documentElement.scrollTop=85;});
  await dockInViewport(page);
  await page.goto("/poradnik/cv-przyjazne-ats/");
  await dockInViewport(page);
  await page.goBack();
  await dockInViewport(page);
  await expect(page.locator("#checklista")).toBeInViewport();
  expect(urls).toEqual([]);expect(await entries(page)).toEqual([]);
 }
});

test("dodatkowe przyciski korzystają z konfiguracji i mierzą wyłącznie kliknięcia po zgodzie",async({page})=>{
  await mock(page);
  await page.setViewportSize({width:390,height:844});
  await page.route("**/config.js",async route=>{
    const response=await route.fetch();
    const body=await response.text();
    await route.fulfill({response,body:body+'\nObject.assign(window.EBOOK_CONFIG, {priceText:"39 zł",checkoutUrl:"https://www.naffy.io/test/koszyk"});'});
  });
  await page.goto("/");
  const buttons=page.locator("[data-quick-buy]");
  await expect(buttons).toHaveCount(2);
  for(const button of await buttons.all()) {
    await expect(button).toHaveAttribute("href","https://www.naffy.io/test/koszyk");
    await expect(button).toContainText("39 zł");
  }
  const trial=()=>buttons.evaluateAll(links=>links.forEach(link=>{
    link.addEventListener("click",event=>event.preventDefault(),{once:true});
    link.click();
  }));
  await trial();
  expect(await entries(page)).toEqual([]);
  await page.locator('[data-analytics-choice="allow"]').click();
  await trial();
  const events=(await entries(page)).filter(e=>e[0]==="event").map(e=>e[1]);
  expect(events.filter(name=>name==="buy_click")).toHaveLength(2);
  expect(events).not.toContain("purchase");
});

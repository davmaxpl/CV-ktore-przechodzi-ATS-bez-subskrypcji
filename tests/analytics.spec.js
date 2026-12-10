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
  await page.locator('[data-theme-choice="'+theme+'"]').click();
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

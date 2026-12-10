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

import {test,expect} from "@playwright/test";
import {readFile} from "node:fs/promises";
import AxeBuilder from "@axe-core/playwright";
test("darmowa checklista jest prawdziwym PDF i pobiera się",async({page,request})=>{
  await page.goto("/");
  const response=await request.get("/assets/downloads/checklista-ats.pdf");
  expect(response.ok()).toBeTruthy();
  expect(response.headers()["content-type"]).toContain("application/pdf");
  expect((await response.body()).subarray(0,8).toString()).toMatch(/^%PDF-1\.[47]$/);
  const link=page.locator("[data-checklist-download]").first();
  const [download]=await Promise.all([page.waitForEvent("download"),link.click()]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  expect((await readFile(await download.path())).subarray(0,8).toString()).toMatch(/^%PDF-1\.[47]$/);
});
test("artykuły, SEO i powrót do oferty bez JavaScript",async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},reducedMotion:"reduce"});
  try {
    const page=await ctx.newPage();
    await page.goto("http://127.0.0.1:4173/");
    for(const slug of ["cv-przyjazne-ats","dopasowanie-cv"]){
      const path="/poradnik/"+slug+"/";
      const link=page.locator('a[href="'+path+'"]').first();
      await link.click();
      await expect(page.getByRole("heading",{level:1})).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://skutecznecv.davmax.pl"+path);
      await expect(page.locator("[data-checklist-download]")).toHaveAttribute("href","/assets/downloads/checklista-ats.pdf");
      await page.getByRole("link",{name:"Zobacz płatny poradnik"}).click();
      await expect(page).toHaveURL(/#oferta$/);
    }
  } finally {await ctx.close();}
});
test("nowe artykuły: oba motywy, kontrast i szerokość",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce",colorScheme:"light"});
  await page.setViewportSize({width:390,height:844});
  for(const slug of ["cv-przyjazne-ats","dopasowanie-cv"]){
    await page.goto("/poradnik/"+slug+"/");
    for(const theme of ["light","dark"]){
      await page.locator("#menuToggle").click();
      await page.locator('[data-theme-choice="'+theme+'"]').click();
      await page.keyboard.press("Escape");
      await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
      const results=await new AxeBuilder({page}).analyze();
      expect(results.violations.filter(v=>["serious","critical"].includes(v.impact)||v.id==="heading-order")).toEqual([]);
    }
  }
});

test("favicon i obraz Open Graph są dostępne w wyniku budowania",async({page,request})=>{
 for(const path of ["/","/poradnik/cv-przyjazne-ats/","/poradnik/dopasowanie-cv/"]){
  await page.goto(path);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content","https://skutecznecv.davmax.pl/assets/social-preview.jpg");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href","/favicon.svg");
 }
 for(const [path,type] of [["/favicon.svg","image/svg+xml"],["/favicon.ico","image/x-icon"],["/assets/social-preview.jpg","image/jpeg"]]){
  const r=await request.get(path);expect(r.ok()).toBeTruthy();expect(r.headers()["content-type"]).toContain(type);
 }
});

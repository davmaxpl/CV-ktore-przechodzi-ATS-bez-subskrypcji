import {test,expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("treść i zakup bez JS",async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const page=await ctx.newPage();
  await page.goto("http://127.0.0.1:4173/");
  await expect(page.getByRole("heading",{level:1})).toBeVisible();
  await expect(page.locator(".hero-copy")).toHaveCSS("opacity","1");
  await expect(page.locator("#navLinks")).toBeVisible();
  await expect(page.locator("[data-buy-btn]").first()).toHaveAttribute("href",/^https:\/\/www\.naffy\.io\//);
  await expect(page.locator("#analyticsConsent")).toBeHidden();
  const faq=page.locator("#faq details.faq-item");
  await expect(faq).toHaveCount(7);
  await faq.first().locator("summary").click();
  await expect(faq.first()).toHaveAttribute("open","");
  await ctx.close();
});
test("zakup: dwa poprawne linki, bez transakcji",async({page})=>{
  await page.goto("/");
  const links=page.locator("[data-buy-btn]");
  await expect(links).toHaveCount(2);
  const first=await links.first().getAttribute("href");
  expect(first).toMatch(/^https:\/\/www\.naffy\.io\/davmaxdesign\//);
  await expect(links.last()).toHaveAttribute("href",first);
  await expect(page.locator("[data-price-main]")).toHaveText("49 zł");
});
test("menu, Escape i FAQ",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  const menu=page.locator("#menuToggle");
  await menu.click();
  await expect(menu).toHaveAttribute("aria-expanded","true");
  await page.keyboard.press("Escape");
  await expect(menu).toHaveAttribute("aria-expanded","false");
  await expect(menu).toBeFocused();
  const faq=page.locator("#faq details.faq-item");
  await expect(faq).toHaveCount(7);
  const privacy=page.locator("#analyticsConsent details");
  await expect(privacy).toBeVisible();
  await privacy.locator("summary").click();
  await expect(privacy).toHaveAttribute("open","");
  await faq.nth(0).locator("summary").click();
  await expect(faq.nth(0)).toHaveAttribute("open","");
  await faq.nth(1).locator("summary").click();
  await expect(faq.nth(0)).not.toHaveAttribute("open","");
  await expect(faq.nth(1)).toHaveAttribute("open","");
  await expect(privacy).toHaveAttribute("open","");
});
test("cztery podglądy, zamknięcie i powrót fokusu",async({page})=>{
  await page.goto("/");
  const links=page.locator("[data-preview-src]");
  for(let i=0;i<4;i++){
    const link=links.nth(i);
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page.locator("#lightboxModal")).toBeVisible();
    await expect(page.locator("#lightboxImg")).toHaveAttribute("src",await link.getAttribute("href"));
    await expect.poll(()=>page.locator("#lightboxImg").evaluate(img=>img.complete&&img.naturalWidth>0)).toBeTruthy();
    await page.keyboard.press("Escape");
    await expect(page.locator("#lightboxModal")).not.toBeVisible();
    await expect(link).toBeFocused();
  }
});
test("motywy, klawiatura, zapis i Auto",async({page})=>{
  await page.emulateMedia({colorScheme:"light"});
  await page.goto("/");
  const auto=page.locator('[data-theme-choice="auto"]');
  await auto.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-theme","light");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await auto.click();
  await page.emulateMedia({colorScheme:"dark"});
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
});
test("zablokowany localStorage nie psuje motywu",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(window,"localStorage",{get(){throw new Error("blocked");}}));
  await page.goto("/");
  await page.locator('[data-theme-choice="dark"]').click();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.emulateMedia({colorScheme:"light"});
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
});
test("responsywność i grafiki",async({page})=>{
  for(const width of [320,390,768,1024,1440,1920]){
    await page.setViewportSize({width,height:900});
    await page.goto("/");
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    const images=page.locator("main img[src]");
    for(const img of await images.all()){
      await img.scrollIntoViewIfNeeded();
      await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth>0)).toBeTruthy();
    }
  }
});
test("CSP i brak błędów aplikacji",async({page})=>{
  const errors=[];
  page.on("pageerror",e=>errors.push(String(e)));
  await page.addInitScript(()=>{window.cspErrors=[];document.addEventListener("securitypolicyviolation",e=>window.cspErrors.push(e.violatedDirective));});
  const response=await page.goto("/");
  expect(response.headers()["content-security-policy"]).toContain("script-src 'self'");
  await page.locator('[data-theme-choice="dark"]').click();
  expect(await page.evaluate(()=>window.cspErrors)).toEqual([]);
  expect(errors).toEqual([]);
});
test("a11y i zrzuty do przeglądu",async({page},info)=>{
  await page.emulateMedia({reducedMotion:"reduce",colorScheme:"light"});
  await page.goto("/");
  await page.evaluate(()=>document.fonts.ready);
  for(const theme of ["light","dark"]){
    await page.locator('[data-theme-choice="'+theme+'"]').click();
    const results=await new AxeBuilder({page}).analyze();
    await info.attach("axe-"+theme,{body:JSON.stringify(results.violations,null,2),contentType:"application/json"});
    await info.attach("widok-"+theme,{body:await page.screenshot({fullPage:true,animations:"disabled"}),contentType:"image/png"});
    expect.soft(results.violations.filter(v=>["critical","serious"].includes(v.impact)||v.id==="heading-order")).toEqual([]);
  }
});

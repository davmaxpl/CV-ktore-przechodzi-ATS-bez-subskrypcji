import {test, expect} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({viewport:{width:390,height:844}, reducedMotion:"reduce", hasTouch:true});
const goTo = async (page, selector) => {
  await page.locator(selector).evaluate(el=>el.scrollIntoView({block:"start",behavior:"instant"}));
};

test("pasek zakupu znika przy cookies, menu, podglądzie, ofercie i stopce", async ({page})=>{
  await page.goto("/");
  const bar = page.locator("#mobileBuy");
  await goTo(page,"#w-srodku");
  await expect(bar).toBeHidden();
  await page.locator('[data-analytics-choice="deny"]').tap();
  await expect(bar).toBeVisible();
  await expect(bar.locator("a")).toHaveAttribute("href",await page.locator(".checkout a").getAttribute("href"));
  await expect(bar.locator("a")).toHaveAccessibleName(/Kup pakiet za 49 zł/);
  await page.locator("#menuToggle").tap();
  await expect(bar).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(bar).toBeVisible();
  await goTo(page,"#podglad");
  await page.locator("[data-preview-src]").first().tap();
  await expect(bar).toBeHidden();
  await expect(page.locator("dialog [data-quick-buy]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bar).toBeVisible();
  await goTo(page,"#oferta");
  await expect(bar).toBeHidden();
  await goTo(page,"#faq .faq-item:nth-child(2)");
  await expect(bar).toBeVisible();
  await goTo(page,".site-footer");
  await expect(bar).toBeHidden();
  await page.locator("[data-analytics-settings]").tap();
  await goTo(page,"#w-srodku");
  await expect(page.locator("#analyticsConsent")).toBeVisible();
  await expect(bar).toBeHidden();
  await page.locator('[data-analytics-choice="deny"]').tap();
  await expect(bar).toBeVisible();
  await goTo(page,".hero");
  await expect(bar).toBeHidden();
  await page.setViewportSize({width:1024,height:740});
  await goTo(page,"#w-srodku");
  await expect(bar).toBeHidden();
});

test("jeden przełącznik motywu zachowuje ustawienie po zmianie szerokości",async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.goto("/");
  const menu=page.locator("#menuToggle");
  await expect(page.locator(".theme-switcher")).toBeHidden();
  await menu.press("Enter");
  await expect(page.locator("#navLinks a").first()).toBeFocused();
  await page.locator('#navLinks [data-theme-choice="dark"]').tap();
  await expect(page.locator("html")).toHaveAttribute("data-theme","dark");
  await page.locator(".hero-action p").tap();
  await expect(menu).toHaveAttribute("aria-expanded","false");
  await page.setViewportSize({width:1024,height:768});
  await expect(page.locator(".nav-actions .theme-switcher")).toBeVisible();
  await expect(page.locator("[data-theme-choice=dark]")).toHaveAttribute("aria-checked","true");
  await page.setViewportSize({width:390,height:844});
  await menu.tap();
  await expect(page.locator(".theme-switcher")).toHaveCount(1);
  await expect(page.locator("#navLinks .theme-switcher")).toBeVisible();
});

test("wspólny czytnik ma pięć różnych widoków, pętlę i reset powiększenia",async({page})=>{
  await page.goto("/");
  const cover=page.locator(".book-stack .cover");
  const pages=await page.locator(".book-stack .cover, [data-preview-src]").evaluateAll(links=>links.map(a=>a.getAttribute("href")));
  expect(new Set(pages).size).toBe(5);
  await cover.tap();
  const next=page.locator("[data-page-step='1']");
  const previous=page.locator("[data-page-step='-1']");
  for (let i=0;i<5;i++) {
    await expect(page.locator("#pageCount")).toHaveText((i+1)+" z 5");
    await expect(page.locator("#lightboxImg")).toHaveAttribute("src",pages[i]);
    await expect(page.locator("#open-page")).toHaveAttribute("href",pages[i]);
    await next.tap();
  }
  await expect(page.locator("#pageCount")).toHaveText("1 z 5");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#pageCount")).toHaveText("5 z 5");
  await page.keyboard.press("ArrowRight");
  await page.locator("#zoom").tap();
  await previous.tap();
  await expect(page.locator("#zoom")).toHaveAttribute("aria-pressed","false");
  await expect(page.locator("#pageCount")).toHaveText("5 z 5");
  await page.keyboard.press("Escape");
  await expect(cover).toBeFocused();
});

test("gest poziomy zmienia stronę, pionowy i ruch w powiększeniu jej nie zmieniają", async ({page})=>{
  await page.goto("/");
  await page.locator(".book-stack .cover").tap();
  const swipe = (dx,dy)=>page.locator(".viewer-scroll").evaluate((el,[dx,dy])=>{
    const start=new Event("touchstart"), end=new Event("touchend");
    start.touches=[{clientX:160,clientY:280}];
    end.touches=[];
    end.changedTouches=[{clientX:160+dx,clientY:280+dy}];
    el.dispatchEvent(start);
    el.dispatchEvent(end);
  },[dx,dy]);
  const count=page.locator("#pageCount");
  await swipe(-120,10);
  await expect(count).toHaveText("2 z 5");
  await swipe(-60,125);
  await expect(count).toHaveText("2 z 5");
  await swipe(110,0);
  await expect(count).toHaveText("1 z 5");
  await page.locator("#zoom").tap();
  await swipe(-140,0);
  await expect(count).toHaveText("1 z 5");
});

test("czytnik mieści się na małych ekranach i w poziomie",async({page})=>{
  await page.goto("/");
  await page.locator("[data-front=cv]").tap();
  await page.locator(".cv-sheet").tap();
  await expect(page.locator("dialog")).toBeVisible();
  for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1280,720]]) {
    await page.setViewportSize({width,height});
    await expect(page.locator("#lightboxImg")).toBeVisible();
    for(const locator of ["#zoom","[data-close-modal]","[data-page-step='1']","dialog [data-quick-buy]"]) {
      await expect(page.locator(locator)).toBeInViewport({ratio:0.99});
    }
    expect(await page.locator("dialog").evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  }
  const audit=await new AxeBuilder({page}).analyze();
  expect(audit.violations.filter(v=>["serious","critical"].includes(v.impact))).toEqual([]);
});

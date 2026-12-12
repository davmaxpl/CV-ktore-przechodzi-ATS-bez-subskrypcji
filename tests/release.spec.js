import {test, expect} from "@playwright/test";

test("cena i przycisk zakupu mieszczą się nad paskiem cookies przy pierwszej wizycie", async ({page}) => {
  for (const [width, height] of [[320,568], [390,844], [768,1024], [1280,720]]) {
    await page.setViewportSize({width, height});
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const buy = page.locator(".hero [data-buy-btn]");
    await expect(buy).toHaveAccessibleName(/Kup pakiet za 49 zł/);
    const button = await buy.boundingBox();
    const cookie = await page.locator("#analyticsConsent").boundingBox();
    const header = await page.locator("#siteHeader").boundingBox();
    expect(button.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(button.y + button.height).toBeLessThanOrEqual(cookie.y);
    expect(await page.locator("#siteContent").evaluate(e => e.scrollWidth <= e.clientWidth)).toBe(true);
    expect(await page.locator("#siteContent").evaluate(e => e.scrollTop)).toBe(0);
  }
});

test("przykłady przełączają się w obie strony i spis na telefonie jest po kolei", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  const current = page.locator(".example:visible");
  await expect(current).toHaveCount(1);
  await expect(current).toContainText("350 faktur");
  await page.getByRole("button", {name:"Poprzedni przykład"}).click();
  await expect(current).toContainText("18 nowych osób");
  await page.getByRole("button", {name:"Następny przykład"}).press("Enter");
  await expect(current).toContainText("350 faktur");
  await page.locator(".contents summary").click();
  await expect(page.locator(".toc-columns strong")).toHaveText(["Start","1","2","3","4","5","6","7","8","9"]);
  const positions = await page.locator(".toc-columns li").evaluateAll(items => items.map(e=>e.getBoundingClientRect().top));
  expect(positions.every((p,i) => i===0 || p>positions[i-1])).toBe(true);
  await expect(page.locator(".templates dt")).toHaveCount(5);
});

test("powiększenie, przewijanie i reset następnej strony", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:390,height:844});
  await page.goto("/");
  const gallery = page.locator("[data-preview-src]");
  await gallery.nth(2).click();
  const zoom = page.locator("#zoom");
  await expect(page.locator("#open-page")).toHaveAttribute("href",await gallery.nth(2).getAttribute("href"));
  await zoom.click();
  const region = page.locator(".viewer-scroll");
  await expect.poll(()=>region.evaluate(e => e.scrollWidth > 2 * e.clientWidth)).toBe(true);
  await region.evaluate(e=>e.scrollTo(160,150));
  await expect.poll(()=>region.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(gallery.nth(2)).toBeFocused();
  await gallery.nth(3).click();
  await expect(zoom).toHaveAttribute("aria-pressed","false");
  await expect.poll(()=>region.evaluate(e=>e.scrollLeft)).toBe(0);
});

test("puste dane są ukryte, a po wpisaniu publicznych danych działa link telefoniczny", async ({page}) => {
  await page.goto("/");
  await expect(page.locator("[data-seller-address]")).toBeHidden();
  await expect(page.locator("[data-seller-phone]")).toBeHidden();
  await page.route("**/config.js",async route=>{
    const response=await route.fetch();
    const body=await response.text();
    await route.fulfill({response,body:body+'\nObject.assign(window.EBOOK_CONFIG, {sellerAddress:"Adres testowy",contactPhone:"+48 000 000 000"});'});
  });
  for (const url of ["/","/poradnik/cv-przyjazne-ats/","/poradnik/dopasowanie-cv/"]) {
    await page.goto(url);
    await expect(page.locator("[data-seller-address]")).toHaveText("Adres testowy");
    await expect(page.locator("[data-seller-phone]")).toHaveAttribute("href","tel:+48000000000");
    await expect(page.locator("[data-seller-phone]")).toBeVisible();
    await expect(page.locator("#prywatnosc")).toContainText("Google Analytics 4");
  }
});

test("okładka i wzór CV zmieniają kolejność, a każdy otwiera własny podgląd", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  for (const width of [320,1280]) {
    await page.setViewportSize({width,height:800});
    await page.goto("/");
    for (const [front,link] of [["cv",".cv-sheet"],["cover",".cover"]]) {
      const button = page.locator('[data-front="'+front+'"]');
      await button.click();
      await expect(button).toHaveAttribute("aria-pressed","true");
      await expect(page.locator('.book-switch [aria-pressed="true"]')).toHaveCount(1);
      const documentLink = page.locator(".book-stack "+link);
      await documentLink.click();
      await expect(page.locator("#lightboxImg")).toHaveAttribute("src",await documentLink.getAttribute("href"));
      await page.keyboard.press("Escape");
      await expect(documentLink).toBeFocused();
    }
  }
  await page.locator(".nav-sample").click();
  await expect(page.locator("#lightboxImg")).toHaveAttribute("src", /demo-szablon/);
});

test("galeria szablonów działa po kliknięciu i z klawiatury", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  for (const width of [320,390,768,1280]) {
    await page.setViewportSize({width,height:760});
    await page.goto("/");
    const buttons = page.locator(".templates button");
    await expect(buttons).toHaveCount(5);
    await page.locator(".sheet-preview").click();
    await expect(page.locator("#lightboxImg")).toHaveAttribute("src",/demo-szablon/);
    await page.keyboard.press("Escape");
    for (let i=1;i<5;i++) {
      const button = buttons.nth(i);
      await button.click();
      await expect(button).toBeInViewport();
      await expect(button).toHaveAttribute("aria-expanded","true");
      const panel = page.locator(".templates dd:visible");
      await expect(panel).toHaveCount(1);
      await expect(panel).toHaveAttribute("id",await button.getAttribute("aria-controls"));
      await expect(panel).toContainText("Przykład treści");
      await expect(panel).toBeInViewport();
      expect(await page.locator("#siteContent").evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
    }
    await buttons.last().press("ArrowDown");
    await expect(buttons.first()).toBeFocused();
    await expect(page.locator(".sheet-preview")).toBeVisible();
  }
});

test("bez JavaScript pozostają widoczne opisy i odnośniki do dokumentów", async ({browser}) => {
  const page = await browser.newPage({javaScriptEnabled:false, viewport:{width:320,height:640}});
  await page.goto("http://127.0.0.1:4173/");
  await expect(page.locator(".book-switch")).toBeHidden();
  await expect(page.locator(".book-stack a")).toHaveCount(2);
  await expect(page.locator(".templates dd:visible")).toHaveCount(5);
  await expect(page.locator(".sheet-preview")).toHaveAttribute("href", /demo-szablon/);
  await expect(page.locator(".example:visible")).toHaveCount(3);
  await page.close();
});

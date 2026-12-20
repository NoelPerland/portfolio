import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
const { name } = JSON.parse(await readFile(new URL("../package.json", import.meta.url)));
const portfolio = name === "portfolio";
const socket = createServer();
await new Promise(resolve => socket.listen(0, "127.0.0.1", resolve));
const port = socket.address().port;
await new Promise(resolve => socket.close(resolve));
const base = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "-p", String(port), "-H", "127.0.0.1"], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", ENABLE_SIGNUP: "false", SUPABASE_URL: "", SUPABASE_PUBLISHABLE_KEY: "", GROQ_API_KEY: "" } });
let log = "";
server.stdout.on("data", chunk => { log += chunk; });
server.stderr.on("data", chunk => { log += chunk; });
let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 120; attempt++) {
    if (server.exitCode !== null) throw new Error(`Server exited: ${log}`);
    try { const response = await fetch(base); ready = response.ok; } catch {}
    if (ready) break;
    await delay(250);
  }
  assert(ready, `Server not ready. Run npm run build first. ${log}`);
  const foreign = await fetch(base + "/api/records", { method: "POST", headers: { Origin: "https://foreign.invalid", "Content-Type": "application/json" }, body: "{}" });
  assert.equal(foreign.status, 403, "Foreign-origin mutations must be rejected before backend access");
  if (!portfolio) {
    const guest = await fetch(base + "/api/auth");
    assert.deepEqual(await guest.json(), { email: null, signupEnabled: false });
    assert(guest.headers.get("cache-control")?.includes("no-store"));
    const signup = await fetch(base + "/api/auth", { method: "POST", headers: { Origin: base, "Content-Type": "application/json" }, body: JSON.stringify({ action: "signup", email: "fixture@example.com", password: "fixture-only-password" }) });
    assert.equal(signup.status, 403, "Disabled registration must reject before backend access");
    const logout = await fetch(base + "/api/auth", { method: "DELETE", headers: { Origin: base, "Content-Type": "application/json" }, body: "{}" });
    assert.deepEqual(await logout.json(), { signedOut: true });
  }
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" });
  if (portfolio) {
    const home = await browser.newPage();
    const homeErrors = [];
    home.on("pageerror", error => homeErrors.push(error.message));
    const externalFonts = [];
    home.on("request", request => { if (/fonts\.googleapis|fonts\.gstatic/.test(request.url())) externalFonts.push(request.url()); });
    for (const [width, height] of [[1366,768],[1920,1080],[390,844],[360,640],[844,390]]) {
      await home.setViewportSize({width,height});
      await home.goto(base);
      assert.deepEqual(await home.locator('.work h3').allTextContents(), ['Nordlink','ABYSS — Signal Lost','Bloomdrift','Anime Compass','GamePulse','Minute to Action','Reply Desk','GameHub','Calorie Tracker']);
      await home.getByRole('button',{name:'Next project'}).waitFor();
      assert.equal(await home.locator('.work:visible:not([inert])').count(),1);
      if (width <= 1000) {
        const picker = home.locator('.project-picker');
        await picker.selectOption({label:'Bloomdrift'});
        await home.locator('.work:not([hidden]):not([inert]) h3').filter({hasText:'Bloomdrift'}).waitFor();
        await picker.selectOption({label:'Nordlink'});
        await home.locator('.work:visible:not([inert]) h3').filter({hasText:'Nordlink'}).waitFor();
      }
      const abyss = home.locator('.work').nth(1);
      assert.equal(await abyss.locator('.project-live').getAttribute('href'), 'https://abyss-signal-lost.vercel.app');
      assert.equal(await abyss.locator('.project-links a').last().getAttribute('href'), '/work/abyss-signal-lost');
      assert.equal(await home.locator('.project-discipline').count(), 0);
      const arrows = await home.locator('.carousel-controls').boundingBox();
      const gallery = await home.locator('.works').boundingBox();
      const dots = await home.locator(width <= 1000 ? '.project-picker' : '.slide-indicators').boundingBox();
      assert(arrows.y + arrows.height <= gallery.y && dots.y >= gallery.y + gallery.height, 'Project chooser below gallery');
      assert.equal(await home.locator('.work').nth(4).getByRole('link',{name:'Live site',includeHidden:true}).getAttribute('href'),'https://gamepulse-noel.vercel.app/');
      assert.equal(await home.locator('.work').last().getByRole('link',{name:'Build notes',includeHidden:true}).getAttribute('href'),'/work/calorie-tracker');
      assert.equal(await home.locator('.experience-row').last().locator('span').innerText(),'2022–2026');
      assert.equal(await home.locator('.skill-row:visible').count(),4);
      assert.equal(await home.locator('.skill-number,[data-slide],[data-skill]').count(),0);
      await home.locator('.theme-toggle').click();
      await home.reload();
      assert.equal(await home.locator('html').getAttribute('data-theme'), 'dark', 'Saved theme survives reload');
      for (const theme of ['dark','light']) {
        if (theme === 'light') await home.locator('.theme-toggle').click();
        const tags = home.locator('.skill-tools > li');
        assert.equal(await tags.count(), 22);
        assert(await tags.evaluateAll(items => items.every(item => {
          const style = getComputedStyle(item);
          return style.listStyleType === 'none' && style.textShadow === 'none'
            && style.display === 'inline' && style.backgroundColor === 'rgba(0, 0, 0, 0)'
            && item.getBoundingClientRect().right <= innerWidth && !/[·•]/.test(item.textContent);
        })), 'Skills wrap as plain text inside the viewport');
        await home.mouse.move(0, 0);
        assert.equal(await home.locator('.theme-toggle').getAttribute('aria-label'), `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
        assert(await home.locator(theme === 'dark' ? '.sun-icon' : '.moon-icon').isVisible(), 'Icon describes the destination theme');
        const surfaces = await home.evaluate(() => {
          const luminance = color => {
            const rgb = color.match(/[\d.]+/g).slice(0,3).map(Number).map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
            return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
          };
          return ['.site-nav','.hero','.portfolio-about','.skills-section','footer'].map(selector => {
            const style = getComputedStyle(document.querySelector('.original-portfolio ' + selector));
            const bg = luminance(style.backgroundColor), fg = luminance(style.color);
            return {selector, bg, contrast:(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05)};
          });
        });
        for (const surface of surfaces) {
          assert(surface.contrast >= 4.5, `${theme} ${surface.selector} text contrast`);
          if (theme === 'dark') assert(surface.bg < .08, `${surface.selector} stays dark instead of inverting to white`);
        }
        assert(await home.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No horizontal page overflow');
        const next = home.getByRole('button',{name:'Next project'});
        const slideSize = await home.locator('.work:visible:not([inert])').evaluate(el => [el.offsetWidth,el.offsetHeight,el.querySelector('.project-stage').offsetTop]);
        for (const title of ['Nordlink','ABYSS — Signal Lost','Bloomdrift','Anime Compass','GamePulse','Minute to Action','Reply Desk','GameHub','Calorie Tracker']) {
          const project = home.locator('.work:visible:not([inert])');
          assert.equal(await project.locator('h3').textContent(), title);
          assert.deepEqual(await project.evaluate(el => [el.offsetWidth,el.offsetHeight,el.querySelector('.project-stage').offsetTop]),slideSize,title + ' shares slide dimensions');
          assert.equal(await home.locator('.slide-indicators [aria-current]').getAttribute('aria-label'), 'Show ' + title);
          const links = await project.locator('.project-links a').evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
          assert.equal(links.length, ['Anime Compass', 'ABYSS — Signal Lost'].includes(title) ? 2 : 3);
          assert(links.every(top => Math.abs(top - links[0]) < 1), title + ' links share one row');
          await project.locator('img').scrollIntoViewIfNeeded();
          await project.locator('img').evaluate(image => image.decode());
          assert(await project.evaluate(el => el.querySelector('.project-info').getBoundingClientRect().bottom <= el.querySelector('img').getBoundingClientRect().top + 1), 'Project text stays above the image');
          assert(await home.evaluate(() => document.documentElement.scrollWidth <= innerWidth), title + ' fits');
          await next.click();
        }
        assert.equal(await home.locator('.work:visible:not([inert]) h3').textContent(),'Nordlink');
        const previous = home.getByRole('button',{name:'Previous project'});
        await previous.press('Enter');
        assert.equal(await home.locator('.work:visible:not([inert]) h3').textContent(),'Calorie Tracker');
        assert.equal(await home.locator('#project-status').textContent(),'Calorie Tracker');
        await next.press('Enter');

      }
    }
    await home.goto(base);
    await home.keyboard.press('Tab');
    assert.equal(await home.locator(':focus').innerText(),'Skip to content');
    await home.keyboard.press('Enter');
    assert.equal(await home.locator(':focus').getAttribute('id'),'main-content');
    assert.equal(await home.getByRole('link',{name:'Download CV'}).count(),0);
    const launch = home.getByRole('button',{name:'Launch into space'});
    await home.locator('#work').scrollIntoViewIfNeeded();
    await launch.evaluate(button => button.addEventListener('click', () => { button.dataset.launchScroll = String(scrollY); }, {capture:true,once:true}));
    const beforeSlide = await home.locator('.slide-indicators [aria-current]').getAttribute('aria-label');
    await launch.press('Enter');
    assert(await home.locator('#orbit-scene').isVisible());
    await home.locator('#orbit-scene').waitFor({state:'hidden',timeout:4000});
    assert.equal(await home.locator('.in-orbit').count(),0);
    assert.equal(await home.evaluate(() => scrollY),Number(await launch.getAttribute('data-launch-scroll')));
    assert.equal(await home.locator('.slide-indicators [aria-current]').getAttribute('aria-label'),beforeSlide);
    assert(await launch.evaluate(el=>el === document.activeElement));
    for(const path of ['/work/calorie-tracker','/work/gamepulse','/work/studio-booking','/work/minute-to-action','/work/game-hub','/work/reply-desk']) {
      const response=await home.goto(base+path);assert.equal(response.status(),200);
      await home.getByRole('heading',{name:'Engineering decisions'}).waitFor();
      await home.getByRole('link',{name:'All work',exact:false}).click();
      await home.locator('.works').waitFor();
    }
    const noJs=await browser.newContext({javaScriptEnabled:false});
    const fallback=await noJs.newPage();await fallback.goto(base);
    assert.equal(await fallback.locator('.work:visible:not([inert])').count(),9,'Every project is readable without JavaScript');
    assert.equal(await fallback.locator('.skill-row:visible').count(),4);
    await noJs.close();
    const blocked=await browser.newContext();await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('Storage disabled')};Storage.prototype.setItem=()=>{throw new Error('Storage disabled')};});
    const storagePage=await blocked.newPage();await storagePage.goto(base);await storagePage.locator('.theme-toggle').click();assert.equal(await storagePage.locator('html').getAttribute('data-theme'),'dark');await blocked.close();
    const early=await browser.newContext();await early.addInitScript(()=>localStorage.setItem('portfolio2-theme','dark'));
    const earlyPage=await early.newPage();await earlyPage.route('**/*.js*',route=>route.abort());await earlyPage.goto(base);assert.equal(await earlyPage.locator('html').getAttribute('data-theme'),'dark','Saved theme applies before React loads');await early.close();
    const system=await browser.newContext({colorScheme:'dark'});
    const systemPage=await system.newPage();await systemPage.goto(base);
    assert.equal(await systemPage.locator('html').getAttribute('data-theme'),'dark','Fresh visits follow system preference');
    assert.equal(await systemPage.evaluate(()=>localStorage.getItem('portfolio2-theme')),null,'System default is not saved as an explicit choice');
    await systemPage.emulateMedia({colorScheme:'light'});
    await systemPage.waitForFunction(()=>document.documentElement.dataset.theme==='light');
    await systemPage.locator('.theme-toggle').click();
    await systemPage.emulateMedia({colorScheme:'dark'});
    await systemPage.emulateMedia({colorScheme:'light'});
    assert.equal(await systemPage.locator('html').getAttribute('data-theme'),'dark','Explicit choice overrides later system changes');
    await systemPage.goto(base+'/work/gamepulse');
    assert.equal(await systemPage.locator('html').getAttribute('data-theme'),'dark','Theme survives navigation to build notes');
    await system.close();
    const carousel = await browser.newPage({viewport:{width:1366,height:768}});
    await carousel.clock.install();
    await carousel.goto(base);
    await carousel.locator('#work').scrollIntoViewIfNeeded();
    await carousel.getByRole('button',{name:'Pause slideshow'}).waitFor();
    await carousel.clock.runFor(7200);
    assert.equal(await carousel.locator('.work:visible:not([inert]) h3').textContent(),'ABYSS — Signal Lost','Idle carousel advances');
    await carousel.getByRole('button',{name:'Pause slideshow'}).click();
    await carousel.mouse.move(2, 2);
    await carousel.clock.fastForward(8000);
    assert.equal(await carousel.locator('.work:visible:not([inert]) h3').textContent(),'ABYSS — Signal Lost','Pause stops autoplay');
    await carousel.getByRole('button',{name:'Play slideshow'}).click();
    await carousel.mouse.move(2, 2);
    await carousel.clock.runFor(7200);
    assert.equal(await carousel.locator('.work:visible:not([inert]) h3').textContent(),'Bloomdrift','Play resumes autoplay');
    await carousel.getByRole('button',{name:'Show Calorie Tracker'}).click();
    assert.equal(await carousel.locator('.work:visible:not([inert]) h3').textContent(),'Calorie Tracker','Dots select a slide');
    await carousel.getByRole('button',{name:'Show Calorie Tracker'}).press('ArrowRight');
    assert.equal(await carousel.locator('.slide-indicators :focus').getAttribute('aria-label'),'Show Nordlink');
    const notes = await carousel.locator('.project-links a[href^="/work/"]').evaluateAll(links => links.map(a => a.href));
    assert.equal(new Set(notes).size,9);
    for (const url of notes) {
      const response = await fetch(url);
      assert(response.ok && (await response.text()).includes('Try it yourself'), url);
    }
    await carousel.close();

    const monitor = await browser.newPage({viewport:{width:360,height:640}});
    await monitor.goto(base+'/nordlink');
    if (await monitor.locator('.dashboard').count()) {
      await monitor.locator('.lablink').click();
      await monitor.waitForURL('**/nordlink/lab');
    }
    await monitor.getByRole('button',{name:/Visby/}).click();
    assert.equal(await monitor.locator('.nl-details h2').innerText(),'Visby');
    await monitor.getByRole('button',{name:/Uppsala/}).click();
    await monitor.getByRole('button',{name:/Packet loss/}).click();
    await monitor.getByRole('button',{name:'Acknowledge'}).click();
    assert.match(await monitor.locator('.nl-stats').innerText(),/Acknowledged/);
    await monitor.getByRole('slider').press('End');
    assert.match(await monitor.getByRole('status').last().innerText(),/Recovered/);
    await monitor.getByRole('slider').press('Home');
    assert(await monitor.getByRole('button',{name:'Acknowledge'}).isVisible());
    assert(await monitor.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await monitor.close();
    const touchPage = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    await touchPage.goto(base);
    await touchPage.getByRole('button',{name:'Next project'}).waitFor();
    const touch = await touchPage.context().newCDPSession(touchPage);
    const preview = touchPage.locator('.work:visible:not([inert]) img');
    await preview.scrollIntoViewIfNeeded();
    const bounds = await preview.boundingBox();
    const y = Math.round(bounds.y + bounds.height / 2);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:280,y}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:170,y}]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await touchPage.locator('.work:visible:not([inert])').getByRole('heading',{name:'ABYSS — Signal Lost'}).waitFor();
    await touchPage.close();

    await home.emulateMedia({reducedMotion:'reduce'});await home.goto(base);
    await home.getByRole('button',{name:'Next project'}).waitFor();
    assert.equal(await home.getByRole('button',{name:'Pause slideshow'}).count(),0,'Reduced motion disables automatic playback');
    await home.getByRole('button',{name:'Launch into space'}).click();
    assert.equal(await home.locator('#orbit-status').textContent(),'Back on Earth.');
    assert.equal(await home.locator('#orbit-scene').isVisible(),false);
    assert.equal(await home.locator('html').evaluate(el=>getComputedStyle(el).scrollBehavior),'auto');
    assert.deepEqual(homeErrors,[]);assert.deepEqual(externalFonts,[],'Fonts are served from the portfolio');
    await home.close();
    console.log('PASS: five viewport sizes, both themes, all projects and skills, autoplay, pause, touch swipe, slide dots, single-row links, space animation, keyboard navigation, build notes, disabled storage, theme before hydration, reduced motion, and no-JavaScript content.');
  }
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException("Test: storage full", "QuotaExceededError"); }; });
  await page.route("**/api/records**", route => route.fulfill({ status: route.request().method() === "GET" ? 200 : 503, contentType: "application/json", body: route.request().method() === "GET" ? "[]" : JSON.stringify({ error: "Provider unavailable" }) }));
  await page.route("**/api/auth", route => route.fulfill({ contentType: "application/json", body: JSON.stringify({ email: null, signupEnabled: false }) }));
  const warns = () => page.evaluate(() => { const event = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(event); return event.defaultPrevented; });
  for (const path of portfolio ? ["/projects/support-desk", "/projects/meeting-notes"] : ["/workspace"]) {
    await page.goto(base + path);
    if (!portfolio) await page.locator(".compose-button").click();
    const input = page.locator(portfolio ? "#source" : ".compose-sheet textarea");
    const draft = "Draft text must survive a failed provider request and unavailable storage.";
    await input.fill(draft);
    await page.waitForTimeout(100);
    assert(await warns(), "Nonempty draft must warn before leaving");
    const generate = page.locator(portfolio ? ".generate" : ".compose-sheet button[type=submit]");
    await generate.click();
    await page.locator(".message.error").filter({ hasText: "Provider unavailable" }).waitFor();
    assert.equal(await input.inputValue(), draft);
    assert(await generate.isEnabled(), "Failed provider must allow retry");
    if (portfolio) {
      const dialog = page.waitForEvent("dialog");
      const click = page.locator(".primary.full").click();
      await (await dialog).dismiss();
      await click;
      assert.equal(await input.inputValue(), draft, "Canceled discard must preserve draft");
    }
    await input.fill("");
    await page.waitForTimeout(100);
    assert.equal(await warns(), false, "Empty draft must not warn");
  }
  assert.deepEqual(errors, [], "Browser runtime errors");
  console.log("PASS: blocked-storage draft guard, provider failure retains input/retry, empty draft cleanup" + (portfolio ? ", canceled discard in both tools." : "."));
  console.log("Mocked APIs only: no live AI, database, account, or isolation verification claimed.");
} finally {
  await browser?.close();
  server.kill();
}

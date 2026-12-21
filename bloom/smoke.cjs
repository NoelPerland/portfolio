const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { pathToFileURL } = require("node:url")
const { chromium } = require("playwright-core")

const file = join(__dirname, "../public/bloomdrift.html")
const url = process.argv[2] || pathToFileURL(file).href
const errors = []

async function boot(browser, width, height, touch = false) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch })
  page.on("pageerror", (e) => errors.push(e.stack || e.message))
  page.setDefaultTimeout(6000)
  const response = await page.goto(url, { timeout: 30000 })
  if (url.startsWith("http")) {
    assert.equal(response.status(), 200)
    assert.ok((await response.body()).equals(readFileSync(file)), "Server is serving a different game build")
  }
  await page.evaluate(() => Promise.all([sprite.decode(), cover.decode(), garden.decode(), seas.decode(), document.fonts.ready]))
  await page.locator("#begin").waitFor()
  if (process.env.CAPTURE)
    await page.screenshot({ path: join(process.env.CAPTURE, "home-" + width + ".png") })
  return page
}

// Read the nearest pearl for steering. All progress comes from player inputs.
async function gather(page, needed) {
  await page.mouse.move(683, 384)
  await page.mouse.down()
  try {
    for (let i = 0; i < 80; i++) {
      const aim = await page.evaluate(() => {
        const p = target()
        return { count: g.pearls, angle: p && Math.atan2(p.y - g.y, p.x - g.x) }
      })
      if (aim.count >= needed) return
      await page.mouse.move(683 + 220 * Math.cos(aim.angle), 384 + 220 * Math.sin(aim.angle))
      await page.waitForTimeout(140)
    }
    assert.fail("Could not collect " + needed + " pearls")
  } finally {
    await page.mouse.up()
  }
}

async function desktop(browser) {
  const page = await boot(browser, 1366, 768)
  await page.click("#chart")
  await page.getByRole("button",{name:"Aurora shelf"}).click()
  assert.match(await page.locator(".location").innerText(),/prisms/)
  await page.keyboard.press("Escape")
  await page.click("#begin")
  await page.keyboard.press("Escape")
  await page.getByRole("button", { name: "Resume", exact: true }).click()
  for (const [amount, name] of [
    [6, "Filter"],
    [8, "Loom"],
  ]) {
    await gather(page, amount)
    await page.keyboard.press("r")
    await page
      .locator("dialog .pick")
      .filter({ hasText: new RegExp("^" + name) })
      .click()
  }
  await page.waitForFunction(() => g.shoal)
  // Follow the moving school rather than waiting for passive gene production.
  await page.mouse.down()
  try {
    for (let i = 0; i < 100; i++) {
      const aim = await page.evaluate(
        () =>
          g.shoal && {
            x: W / 2 + (g.shoal.x - cam.x) * zoom,
            y: H / 2 + (g.shoal.y - cam.y) * zoom,
          },
      )
      if (!aim) break
      await page.mouse.move(Math.max(100, Math.min(1260, aim.x)), Math.max(100, Math.min(650, aim.y)))
      await page.waitForTimeout(100)
    }
  } finally {
    await page.mouse.up()
  }
  assert.equal(await page.evaluate(() => g.genes - g.crafted), 2, "First shoal gives two bonus genes")
  assert(await page.evaluate(() => g.genes < cost()), "A single shoal cannot skip the opening")
  await page.waitForFunction(() => g.vent)
  await page.mouse.move(683, 384)
  await page.mouse.down()
  try {
    for (let i = 0; i < 150; i++) {
      const aim = await page.evaluate(() => {
        if (profile.stars) return null
        const p = target()
        return p && { angle: Math.atan2(p.y - g.y, p.x - g.x), pulse: !!g.vent && dist(g, p) < 120 }
      })
      if (!aim) break
      if (aim.pulse) await page.keyboard.press("Space")
      await page.mouse.move(683 + 210 * Math.cos(aim.angle), 384 + 210 * Math.sin(aim.angle))
      await page.waitForTimeout(70)
    }
  } finally { await page.mouse.up() }
  assert.equal(await page.evaluate(() => starRank()), 1, "The first star trail hatches Nova")
  await page.waitForFunction(() => g.genes >= cost() && target() === null, null, { timeout: 40000 })
  await page.keyboard.press("e")
  await page.locator("dialog .pick").filter({ hasText: "Nettle" }).click()
  await page.getByText("Go straight to trial").click()
  await page.waitForFunction(() => document.querySelector("#goal").textContent.includes("rings"))
  await page.reload({ timeout: 30000 })
  await page.getByRole("button", { name: "Continue dive" }).click()
  assert.equal(await page.evaluate(() => starRank()), 1, "Nova survives reload")
  assert.deepEqual(await page.evaluate(() => [g.traits, g.nodes.map((n) => n.kind), g.nodes[1].source]), [
    [0],
    [0, 1],
    0,
  ])
  await page.click("#pause")
  await page.getByRole("button", { name: "Main menu" }).click()
  await page.click("#classic")
  const classic = page.frameLocator("iframe")
  await classic.locator("#play").click()
  await classic.locator("#hud").waitFor()
  await page.click("#classicBack")
  await page.getByRole("button", { name: "Continue dive" }).waitFor()
  console.log("PASS desktop movement, pause, shoal catch, star trail, Nova, automatic production, mutation, save and Classic")
}

async function mobile(browser) {
  const page = await boot(browser, 390, 844, true)
  await page.tap("#begin")
  const cdp = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints })
  const steer = { id: 1, x: 320, y: 380 }
  await touch("touchStart", steer)
  await page.waitForFunction(() => g.x > 825)
  const pulse = await page.locator("#pulse").boundingBox()
  await touch("touchStart", steer, { id: 2, x: pulse.x + 20, y: pulse.y + 20 })
  await page.waitForFunction(() => g.cd > 0 && drag !== null)
  await touch("touchEnd")
  for (const [width, height] of [
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    const fits = await page.locator("#hud button,#stats,#mission").evaluateAll((els) =>
      els.every((el) => {
        const b = el.getBoundingClientRect()
        return (
          b.width > 0 &&
          b.height > 0 &&
          b.left >= 0 &&
          b.top >= 0 &&
          b.right <= innerWidth + 1 &&
          b.bottom <= innerHeight + 1
        )
      }),
    )
    assert.ok(fits, "HUD overflows at " + width)
    if (process.env.CAPTURE)
      await page.screenshot({ path: join(process.env.CAPTURE, "swim-" + width + ".png") })
  }
  console.log("PASS mobile steering, simultaneous Pulse and rotation")
}

// Use a disposable context for migration and interrupted-trail fixtures.
async function savedDive(browser) {
  const page = await boot(browser, 360, 640, true)
  const resume = async () => {
    await page.reload()
    await page.getByRole("button", { name: "Continue dive" }).click()
  }
  await page.click("#begin")
  await page.evaluate(() => {
    g.nodes = [0, 1].map(kind => ({kind, level: 1, stock: 0, wait: 2, source: kind ? 0 : null}))
    g.genes = cost()
    g.ventTime = 16
    g.trail = { angle: 0, step: 2, time: 14 }
    save()
  })
  await resume()
  assert.deepEqual(await page.evaluate(() => [g.trail?.step, cost(), !!target()]), [2, 14, true])
  await page.evaluate(() => { g.trail.step = -1; save() })
  await resume()
  assert.equal(await page.evaluate(() => g.trail), null)
  await page.evaluate(() => { delete g.sunbell; g.genes = 4; save() })
  await resume()
  assert.deepEqual(await page.evaluate(() => [g.genes, cost()]), [4, 4])
  await page.evaluate(() => { localStorage.setItem(storageKey, "{}"); save() })
  assert.deepEqual(await page.evaluate(() => [canSave, localStorage.getItem(storageKey)]), [false, "{}"])
  await page.close()
  console.log("PASS trail resume, malformed trail, legacy prices and stale write protection")
}

async function horizons(browser) {
  const page = await boot(browser, 360, 640, true)
  const tap = name => page.getByRole("button", { name }).tap()
  await page.tap("#begin")
  await page.evaluate(() => {
    g.traits = [0]
    summon()
    g.boss.hp = 0
    guardian(0)
  })
  assert.deepEqual(await page.evaluate(() => [g.stage, balance()]), [1, 5])
  await tap(/Tide Vault/)
  await tap(/Heart coral/)
  await tap(/Heart coral/)
  assert.deepEqual(await page.evaluate(() => [balance(), hpMax(), panel.scrollWidth <= panel.clientWidth]), [2,124,true])
  await page.reload()
  await tap(/Tide Vault/)
  assert.deepEqual(await page.evaluate(() => [balance(),profile.ranks[0]]), [2,2])
  await tap("Reassign")
  await tap("Refund all")
  assert.equal(await page.evaluate(() => balance()),5)
  await tap("Milestones")
  await tap("Back")
  await page.tap("#begin")
  for (const stage of [3,4,5]) {
    await page.evaluate(stage => {
      g.stage = stage
      g.traits = Array.from({length: stage+1}, (_,i) => i*3)
      startStage()
      g.trial = 2
      g.shield = 60
      save()
    },stage)
    await page.reload()
    await tap("Continue dive")
    assert.deepEqual(await page.evaluate(() => [g.stage,g.trial,!!target()]),[stage,2,true])
    await page.evaluate(() => {
      g.trial = horizonTotal[g.stage-3]
      summon()
      hit(g.boss,g.boss.max)
      save()
    })
    await page.reload()
    await tap("Continue dive")
    assert.deepEqual(await page.evaluate(() => [g.boss?.ward?.kind,balance()]),[["clamps","spark","eclipse"][stage-3],5])
  }
  await page.close()
  console.log("PASS opal rewards, ranks, refunds and six late trial / shield restores")
}

async function expeditions(browser) {
  const page = await boot(browser,360,640,true)
  const tap = name => page.getByRole("button",{name}).tap()
  const resume = async () => {
    await page.reload({timeout:30000})
    await tap("Continue dive")
  }
  const capture = async name => {
    if (process.env.CAPTURE) await page.screenshot({path:join(process.env.CAPTURE,name+".png")})
  }
  await page.tap("#begin")
  await page.evaluate(() => { g.genes = cost() })
  await page.tap("#evolve")
  await tap(/Nettle/)
  await resume()
  await capture("routes")
  await tap(/Ray nursery/)
  await page.evaluate(() => { g.detour.mask = 3; g.detour.round = 2; save() })
  await resume()
  assert.deepEqual(await page.evaluate(() => [g.detour.mask,g.detour.round,loot.length]),[3,2,0])
  await capture("nursery")
  await page.tap("#pause")
  await tap("Leave side trip")
  await tap("Keep exploring")
  await page.evaluate(() => {
    g.detour.mask = 15
    g.detour.round = 4
    Object.assign(g,detourTarget())
  })
  await page.getByText("Choose a relic").waitFor()
  const offer = await page.locator("dialog .pick").allTextContents()
  await resume()
  assert.deepEqual(await page.locator("dialog .pick").allTextContents(),offer)
  await capture("draft")
  await page.locator("dialog .pick").first().tap()
  await resume()
  assert.deepEqual(await page.evaluate(() => [g.trips,g.relics.length,profile.relics.length,explored(),g.route]),[1,1,1,1,null])
  await page.tap("#pause")
  await tap("Field journal")
  await capture("book")
  await tap(/Relics ·/)
  await page.locator("dialog .pick").first().tap()
  await tap("Back")
  await tap("Companions")
  await capture("crew")
  await page.evaluate(() => {
    profile.routes.fill(7)
    profile.buddy = 2
    save()
  })
  await resume()
  await capture("crown")
  assert.equal(await page.evaluate(() => profile.buddy),2)
  await page.evaluate(() => {
    pause()
    const file = JSON.parse(localStorage.getItem(storageKey))
    file.saved.route = "away"
    file.saved.detour = {kind:-1}
    localStorage.setItem(storageKey,JSON.stringify(file))
  })
  await resume()
  assert.equal(await page.evaluate(() => g.detour),null)
  await page.evaluate(() => run(false))
  assert.ok(await page.evaluate(() => g.relics.length === 1 && g.relics[0] === profile.starter))
  await page.close()
  console.log("PASS route restore, partial rescue, deterministic draft, journal starter and companion")
}

async function currentTest(browser) {
  const page = await boot(browser,390,844,true)
  await page.tap("#begin")
  await page.evaluate(() => {
    soft = true
    loot = []
    for (const x of [870, 980, 1090]) drop(point(x,550))
  })
  await page.keyboard.down("d")
  await page.waitForFunction(() => glide.links === 3 && g.vx > 248)
  await page.keyboard.up("d")
  await page.tap("#pause")
  const left = await page.evaluate(() => glide.left)
  assert.ok(left > 0)
  assert.deepEqual(await page.evaluate(() => [glide.left,glide.wake.length]),[left,0])
  await page.getByRole("button",{name:"Resume",exact:true}).tap()
  await page.waitForFunction(() => !glide.links)
  await page.close()
  console.log("PASS glide trigger, movement speed, pause, reduced motion and expiry")
}

async function main() {
  const browser = await chromium.launch(
    process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" },
  )
  try {
    await currentTest(browser)
    await expeditions(browser)
    await desktop(browser)
    await mobile(browser)
    await savedDive(browser)
    await horizons(browser)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
main().catch((e) => {
  console.error(e)
  process.exitCode = 1
})

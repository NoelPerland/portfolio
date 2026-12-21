const { chromium } = require("playwright-core")
const { pathToFileURL } = require("url")
const { join } = require("path")
;(async () => {
  const b = await chromium.launch({ channel: "chrome", headless: true })
  try {
    for (const scenario of process.argv.slice(2).length
      ? process.argv.slice(2)
      : ["000", "111", "222", "020grow"]) {
      const build = scenario.match(/^[012]{6}|^[012]{3}/)?.[0]
      if (!build) throw Error("Pick three or six mutations, each 0–2")
      const picks = build.length === 3 ? build.repeat(2) : build
      const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
      const errors = []
      p.on("pageerror", (err) => errors.push(err.message))
      await p.addInitScript(
        (seedInput) => {
          let seed = seedInput
          Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
          window.requestAnimationFrame = (fn) => (window.nextFrame = fn)
        },
        873416 + parseInt(scenario),
      )
      await p.goto(pathToFileURL(join(__dirname, "../public/bloomdrift.html")).href)
      await p.evaluate(() => {
        window.simms = 50
        window.seen = new Set()
        window.vents = 0
        nextFrame(simms)
      })
      if (scenario.includes("fast"))
        await p.evaluate(() => {
          for (const n of ["drawImage", "fillRect", "fill", "stroke", "fillText"]) c[n] = () => {}
        })
      await p.locator("#begin").click()
      for (let tide = 0; tide <= (scenario.includes("cycle") ? 3 : scenario.includes("repeat") ? 1 : 0); tide++) {
        await p.evaluate(() => {
          seen.clear()
          window.vents = 0
          window.rescues = 0
          window.shoals = 0
          window.shields = []
        })
        const records = []
        const check = require("node:assert/strict")
        for (let i = 0; i < 600; i++) {
          const data = await p.evaluate(({scenario,picks}) => {
            const record = (event) => ({
              event,
              time: g.total.toFixed(1),
              hp: Math.ceil(g.hp),
              stage: g.stage,
              trial: g.trial,
              pearls: g.pearls,
              genes: g.genes,
              locations: explored(),
              discovered: profile.relics.length,
              trips: g.trips || 0,
              relics: g.relics,
              trails: g.trails || 0,
              rank: starRank(),
              traits: g.traits,
              opals: profile.opals,
              craft: g.crafted,
              kills: g.kills,
              win: profile.wins,
              deaths: g.deaths,
              shields,
              rescues,
              shoals,
              vents,
              nodes: g.nodes.map((n) => n.kind + "x" + n.level),
            })
            const key = (key, down = true) =>
              window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { key }))
            function buy(name) {
              key("r")
              const item = [...document.querySelectorAll(".pick")].find(
                (el) => el.textContent.startsWith(name) && !el.disabled,
              )
              if (!item) throw Error("Missing shop item " + name + " " + panel.innerText)
              item.click()
            }
            for (let step = 0; step < 40; step++) {
              if (mode === "menu") {
                const result = record($("heading").textContent)
                if (profile.wins > g.tide) return result
                if (g.route === "chart") {
                  if (!scenario.includes("explore")) panel.querySelector(".row button").click()
                  else panel.querySelectorAll(".sideTrip")[scenario.includes("alt") ? 1 : 0].click()
                } else if (g.route === "draft") {
                  const picks = panel.querySelectorAll(".pick")
                  const fresh = [...picks].find(el => el.querySelector("b").textContent === "New")
                  const selection = scenario.includes("collect") && fresh ? fresh : picks[g.stage % picks.length]
                  selection.click()
                } else panel.querySelector("button").click()
                return result
              }
              if (g.detour) {
                const aim = target()
                for (const [k,v] of [["a",g.x-aim.x],["d",aim.x-g.x],["w",g.y-aim.y],["s",aim.y-g.y]]) key(k,v>12)
                if (g.cd <= 0 && detourReady()) $("pulse").click()
                for (let f=0; f<3 && mode==="play"; f++) nextFrame((simms += 50))
                continue
              }
              if (g.nodes.length === 0 && g.pearls >= 6) {
                buy("Filter")
                return record("filter")
              }
              if (g.nodes.length === 1 && g.pearls >= 8) {
                buy("Loom")
                return record("loom")
              }
              if (scenario.includes("spend") && g.nodes.length >= 2) {
                if (!evolved() && g.stage > 0 && !g.autoTrade && g.genes < cost()) {
                  key("r")
                  Array.from(panel.querySelectorAll("button"))
                    .find((el) => el.textContent.startsWith("Auto-trade"))
                    .click()
                  if (!g.autoTrade || panel.open) throw Error("Auto-trade failed")
                  return record("trade")
                }
                if (g.boss && !g.boss.ward && !g.surge && g.genes >= 12 && dist(g, g.boss) < 320) {
                  key("e")
                  Array.from(panel.querySelectorAll("button"))
                    .find((el) => el.textContent.startsWith("Rapid fire"))
                    .click()
                  if (!g.surge) throw Error("Rapid fire failed")
                  return record("surge")
                }
              }
              if (!scenario.includes("base")) {
                if (g.nodes.length === 2 && g.pearls >= 6) {
                  buy("Filter")
                  return record("filter")
                }
                if (g.nodes.length === 3 && g.pearls >= 8) {
                  buy("Loom")
                  return record("loom")
                }
                if (g.nodes.length === 4 && g.pearls >= 14) {
                  buy("Nursery")
                  return record("nursery")
                }
              }
              if (scenario.includes("grow") && g.nodes.length >= 4) {
                const idx = g.nodes.findIndex((n) => n.kind <= 1 && n.level < 4 && g.pearls >= n.level * 10)
                if (idx >= 0) {
                  key("r")
                  panel.querySelectorAll("#chain button")[idx].click()
                  const upgrade = [...panel.querySelectorAll(".pick")].find(
                    (el) => el.textContent.startsWith("Grow to level") && !el.disabled,
                  )
                  if (!upgrade) throw Error(panel.innerText)
                  upgrade.click()
                  Array.from(panel.querySelectorAll("button"))
                    .find((el) => el.textContent === "Back to sea")
                    .click()
                  return record("upgrade")
                }
              }
              if (!evolved() && g.genes >= cost()) {
                key("e")
                panel.querySelectorAll(".pick")[+picks[g.stage]].click()
                return record("mutation")
              }
              let aim = target() || loot.reduce((a, b) => (a && dist(a, g) < dist(b, g) ? a : b), null)
              if (!aim) aim = hub
              let dx = aim.x - g.x,
                dy = aim.y - g.y
              if (g.boss && !g.boss.ward) {
                let a = atan2(dy, dx)
                dx -= 141 * cos(a) + 60 * sin(a)
                dy -= 141 * sin(a) - 60 * cos(a)
              }
              for (const [k, v] of [
                ["a", -dx],
                ["d", dx],
                ["s", dy],
                ["w", -dy],
              ])
                key(k, v > 16)
              const ward = g.boss?.ward
              const shoal = g.shoal
              const snared = g.ray?.snared
              const cue = ward?.kind || (snared ? "snare" : g.trail ? "trail" : shoal ? "shoal" : null)
              if (cue && !seen.has(cue)) {
                seen.add(cue)
                return record(cue)
              }
              if (
                g.cd <= 0 &&
                (horizonCanPulse() || (ward?.kind === "counter"
                  ? canParry(g.boss)
                  : snared
                    ? dist(g, g.ray) < 150
                    : (g.vent && dist(g.vent, g) < 145) ||
                      (g.stage === 1 && evolved() && !g.boss && dist(aim, g) < 142) ||
                      enemies.some((e) => dist(e, g) < 89) ||
                      shots.some((e) => dist(e, g) < 90) ||
                      (g.boss && dist(g.boss, g) < 166)))
              ) {
                const vent = g.vent
                $("pulse").click()
                if (vent && !g.vent) vents++
              }
              const lastBoss = !!g.boss
              if (snared && !g.ray.snared) rescues++
              for (let f = 0; f < 3 && mode === "play"; f++) nextFrame((simms += 50))
              if (ward && !g.boss?.ward && g.boss?.split) shields.push(ward.kind)
              if (shoal && shoal.held >= 2 && !g.shoal) shoals++
              if (!lastBoss && g.boss) return record("boss")
            }
            return record("swim")
          }, {scenario,picks})
          if (data.event !== "swim" || data.win > tide) console.log(scenario, JSON.stringify(data))
          if (
            ["boss", "clamps", "spark", "eclipse", "seal", "shoal", "trail", "snare", "beam", "counter"].includes(data.event) &&
            process.env.CAPTURE
          )
            await p.screenshot({
              path: join(process.env.CAPTURE, data.event + data.stage + ".png"),
            })
          records.push(data)
          if (data.win > tide) break
        }
        console.log("FINAL", scenario, records.at(-1), "min health", Math.min(...records.map((d) => d.hp)))
        check.deepEqual(errors, [])
        check.equal(records.at(-1).win, tide + 1)
        check.deepEqual(
          records.at(-1).traits,
          Array.from(picks, (digit, i) => i * 3 + Number(digit)),
        )
        check.deepEqual(
          [...new Set(records.filter((d) => d.event === "boss").map((d) => d.stage))],
          [0, 1, 2, 3, 4, 5],
        )
        check.deepEqual([...new Set(records.at(-1).shields)], ["seal", "counter", "beam", "clamps", "spark", "eclipse"])
        check.equal(records.at(-1).rescues, 2)
        const trips = scenario.includes("explore") ? 6 : 0
        check.equal(records.at(-1).trips, trips)
        if (trips && !scenario.includes("alt"))
          check.equal(records.at(-1).locations, Math.min(18, trips * (tide + 1)))
        if (scenario.includes("collect"))
          check.equal(records.at(-1).discovered, Math.min(12, trips * (tide + 1)))
        check.equal(new Set(records.at(-1).relics).size, trips)
        const before = records.at(-1).nodes
        await p.getByText("Higher tide", { exact: true }).click()
        await p.locator("dialog .pick").first().click()
        const inherited = await p.evaluate(() => [
          g.tide,
          g.lineage,
          g.nodes.map((n) => n.kind + "x" + n.level),
        ])
        check.deepEqual(inherited, [tide + 1, 1, before])
      }
      await p.close()
    }
  } finally {
    await b.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})

const panel = $("panel")
let dismiss = null,
  focusBefore = null
function button(label, fn, style = "", disabled = false) {
  let el = document.createElement("button")
  el.className = style
  el.innerHTML = label
  el.disabled = disabled
  el.onclick = fn
  return el
}
function menu(title, desc, close, choices = [], buttons = []) {
  keys.clear()
  drag = null
  mode = "menu"
  dismiss = close
  if (!panel.open) focusBefore = document.activeElement
  panel.innerHTML = '<h2 id="heading" tabindex="-1">' + title + "</h2><p>" + desc + "</p>"
  panel.classList.toggle("reef", ["Living reef","Tide Vault","Milestones","Field journal","Relic collection","Companions"].includes(title))
  panel.append(...choices)
  const row = document.createElement("div")
  row.className = "row"
  row.append(...buttons)
  panel.append(row)
  if (!panel.open) panel.showModal()
  panel.scrollTop = 0
  const first = panel.querySelector("button:not(:disabled)")
  if (title === "Tide Vault") buttons[0].focus({preventScroll:true})
  else if (first) first.focus({ preventScroll: true })
}
function shut() {
  panel.close()
  dismiss = null
  if (focusBefore?.isConnected) focusBefore.focus({ preventScroll: true })
}
panel.oncancel = (e) => {
  e.preventDefault()
  dismiss?.()
}
function display(game) {
  $("home").hidden = $("extra").hidden = game
  $("hud").hidden = $("pause").hidden = !game
}
function home() {
  if (active) save()
  active = false
  shut()
  mode = "home"
  display(false)
  setSea(0)
  $("beginLabel").textContent = saved ? "Continue dive" : "Begin dive"
  $("vaultLabel").textContent = "Tide Vault" + (balance() ? " · " + balance() : "")
  $("journey").innerHTML = chartLine(saved?.stage ?? (profile.fullBest ? 6 : 0))
  $("destination").textContent = saved ? (saved.stage+1) + " / 6 · " + zones[saved.stage][0] : profile.fullBest ? "Six seas cleared · Higher Tide unlocked" : "Sunlit gardens"
  $("toast").hidden = true
}
function resumePlay() {
  shut()
  document.activeElement?.blur()
  mode = "play"
  display(true)
  keys.clear()
  drag = null
  updateHUD()
  save()
}
function soundIcon() {
  $("audio").setAttribute("aria-label", muted ? "Enable audio" : "Mute audio")
  $("audio").innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="' +
    (muted ? "M16 10L21 15M21 10L16 15" : "M16 8Q20 12 16 16M19 5Q25 12 19 19") +
    '"/></svg>'
}
$("audio").onclick = () => {
  muted = !muted
  if (!muted) {
    soundOn()
    tone(392, 0.5)
  } else if (master) master.gain.value = 0
  soundIcon()
  save()
}
function guide(back) {
  menu(
    "How to play",
    "<strong>Swim.</strong> Hold and drag toward a destination, or use WASD or arrows. Gather gold pearls. Link three pickups while swimming to ride a faster current. Stingers fire automatically at nearby enemies.<br><br><strong>Grow.</strong> Open Reef to plant a filter, then a loom. Filters make plankton. Swim with the moving shoal for bonus genes. Pulse at a turquoise vent for double production. Collect the five stars in order for pearls and bonus genes. Your first trail hatches Nova, a companion who fires alongside you. Each loom takes two plankton from its linked filter to weave a gene. Upgrade or relink to speed up production.<br><br><strong>Adapt.</strong> Spend genes in Evolve. After each mutation, take a side trip to earn a relic or go straight to the trial. Use Field journal to equip a starter relic for your next dive. Follow the gold compass. Pulse clears enemy shots and shields you briefly. Defeat six guardians. Spend opals in the Tide Vault for permanent upgrades. You can refund them anytime.<br><br>R opens Reef, E opens Evolve, Space pulses, Esc pauses. Progress saves on this device when storage is available.",
    back,
    [],
    [button("Got it", back, "primary")],
  )
}
function pause() {
  if (!active) return
  save()
  menu(
    "Dive paused",
    zones[g.stage][0] +
      " / " +
      time(g.total) + (g.tide ? "<br>" + currents[current()] : "") +
      "<br>" +
      (canSave ? "Progress saved on this device." : "Storage unavailable. Keep this page open."),
    resumePlay,
    [],
    [
      button("Resume", resumePlay, "primary"),
      ...(g.detour ? [button("Leave side trip", leaveTrip)] : []),
      button("How to play", () => guide(pause)),
      button("Motion: " + (soft ? "reduced" : "full"), () => {
        soft = !soft
        pause()
      }),
      vaultButton(pause),
      button("Dive chart", () => chart(pause)),
      button("Field journal", () => journal(pause)),
      button("Main menu", home),
    ],
  )
}
const time = (s) => floor(s / 60) + ":" + String(floor(s % 60)).padStart(2, "0")
function hatch(tide, back) {
  if (!profile.wins) {
    run(false, tide)
    return
  }
  const options = [
    ["Weaver", "Filters and looms run 20% faster."],
    ["Warden", "Pulse shields you for 1.15 seconds."],
    ["Seeker", "Wider pearl attraction and stronger stingers."],
  ]
  menu(
    "Choose a lineage",
    "The reef remembers your last dive. Inherit one adaptation for " +
      (tide
        ? "tide " + tide + ". Your " + profile.blueprint.length + " reef structures carry over.<br><br>" + currents[current(tide)].slice(0,-1)
        : "a new expedition") +
      ".<br>Starter relic · " + (relics[profile.starter]?.[0] || "None equipped"),
    back,
    options.map(([name, detail], i) =>
      button("<span>" + name + "<small>" + detail + "</small></span>", () => run(false, tide, i + 1), "pick"),
    ),
    [button("Back", back), galleryButton(() => hatch(tide,back))],
  )
}
function journal(back) {
  const reset = () =>
    menu(
      "Start over?",
      "Replace your current dive. Your discoveries and completed dives stay in the journal.",
      () => journal(back),
      [],
      [
        button("Keep dive", () => journal(back)),
        button("New dive", () => hatch(0, () => journal(back)), "primary"),
      ],
    )
  const again = () => journal(back)
  const choices = [button("Back", back, "primary"), vaultButton(again), galleryButton(again), button("Companions", () => crew(again))]
  if (!active && saved) choices.push(button("New dive", reset))
  if (!active && !saved && profile.wins)
    choices.push(button("Higher tide", () => hatch(profile.highest || 1, () => journal(back))))
  menu(
    "Field journal",
    "Completed dives: " +
      profile.wins +
      (profile.fullBest ? " &nbsp; Six-sea best: " + time(profile.fullBest) : "") +
      (profile.expeditionBest ? "<br>Full expedition best: " + time(profile.expeditionBest) : "") +
      "<br>Star trails: " + profile.stars + " &nbsp; " +
      (starRank() ? "Nova rank " + starRank() + (starRank() < 3 ? " · Next rank at " + [1,3,8][starRank()] : " · Max") : "Finish a trail to hatch Nova") +
      "<br>Side trips: " + explored() + " / 18 · " + (explored() === 18 ? "Coral crown earned" : "Complete all for Pip’s crown") + "<br>First three mutations: " +
      profile.forms.length +
      " / 27<br>Six-part forms: " + profile.voyages.length + " / 729" +
      (profile.highest
        ? "<br>Highest unlocked tide: " +
          profile.highest +
          " / " +
          profile.blueprint.length +
          " structures inherited"
        : "") +
      "<br>Each clear grants future hatchlings 10 health and two starting pearls, up to 50 health and 12 bonus pearls.<br><br>" +
      zones
        .map(
          (z, i) =>
            "<strong>" +
            z[0] +
            "</strong><br>" +
            (profile.seen.includes(i) ? z[1] + " defeated" : "Guardian undiscovered") +
            "<br><small>" + detourNames.map((name,kind) => profile.routes[i] & (1 << kind) ? "<strong>✓ " + name + "</strong>" : name).join(" · ") + "</small>",
        )
        .join("<br><br>") +
      (active
        ? "<br><br>Current form: " +
          (g.traits.map((i) => organs.flat()[i][0]).join(" / ") || "Hatchling") +
          "<br>Genes woven: " +
          g.crafted +
          " &nbsp; Hunts: " +
          g.kills
        : ""),
    back,
    [],
    choices,
  )
}
const siteIcons = []
function siteIcon(kind) {
  if (!garden.naturalWidth) return ""
  if (!siteIcons[kind]) {
    const tile = document.createElement("canvas")
    tile.width = tile.height = 96
    gardenArt(tile.getContext("2d"), kind, 48, 48, 92)
    siteIcons[kind] = tile.toDataURL()
  }
  return '<img alt="" src="' + siteIcons[kind] + '">'
}
function reef(index = -1) {
  if (g.detour) return
  let nodes = g.nodes
  const list = [],
    chain = document.createElement("div")
  chain.id = "chain"
  const filters = production(0)
  function buy(kind) {
    let price = species[kind][1]
    if (g.pearls < price || nodes.length >= 8 || (kind && !filters.length)) return
    g.pearls -= price
    let link = nodes.findIndex((n, i) => n.kind === 0 && !nodes.some((v) => v.source === i))
    if (link < 0) link = nodes.findIndex((n) => !n.kind)
    nodes.push({ kind, wait: 0.35, level: 1, stock: 0, source: kind === 1 ? link : null })
    reefFeats()
    wave(spawnAt(nodes.length - 1), 90, "#9bffe3")
    tone(330, 0.55, 0.18, 660)
    save()
    resumePlay()
  }
  nodes.forEach((n, i) => {
    let name = species[n.kind][0] + " " + (i + 1)
    chain.append(
      button(name + (n.level > 1 ? " ×" + n.level : ""), () => reef(i), index === i ? "chosen" : ""),
    )
  })
  if (nodes.length) {
    const summary = document.createElement("div")
    summary.className = "flow"
    const lines = filters.map((f) => {
      const links = nodes.filter((n) => n.source === nodes.indexOf(f))
      if (!links.length) return "Filter " + (nodes.indexOf(f) + 1) + " needs a Loom."
      const rate = reefSpeed(),
        supply = (rate * f.level) / 4.3,
        demand = rate * links.reduce((a, l) => a + l.level / 3.5, 0)
      const limit =
        supply < demand
          ? f.level === 4
            ? "Add a filter"
            : "Upgrade filter"
          : links.some((n) => n.level < 4)
            ? "Upgrade loom"
            : "Add a loom"
      return (
        "Filter " +
        (nodes.indexOf(f) + 1) +
        " → " +
        links.map((n) => "Loom " + (nodes.indexOf(n) + 1)).join(" + ") +
        " / " +
        (60 * min(supply, demand)).toFixed(0) +
        " genes per min. " +
        limit +
        "."
      )
    })
    if (production(1).length) {
      summary.innerHTML = "<strong>Output before boosts and healing</strong>" + lines.join("<br>")
      list.push(summary)
    }
    list.push(chain)
  }
  if (index === -1) {
    species.forEach(([name, price, detail], k) => {
      const blocked = (!filters.length && k !== 0) || (k > 1 && !production(1).length)
      if (!blocked && nodes.length < 8 && (k < 4 || g.stage > 0 || g.tide > 0))
        list.push(
          button(
            '<span class="building">' + siteIcon(k) + '<span>' + name + '<small>' + detail + '</small></span></span><b>' + price + " pearls</b>",
            () => buy(k),
            k === 1 && !production(1).length ? "pick chosen" : "pick",
            g.pearls < price,
          ),
        )
    })
    if (nodes.length === 8)
      list.push(document.createTextNode("All sites occupied. Select a structure to tune its output."))
  } else {
    const n = nodes[index],
      price = n.level * 10
    const note = [
      n.stock + " of 8 plankton stored. One growth every " + (2.15 / n.level / reefSpeed()).toFixed(1) + "s.",
      "One gene every " + (3.5 / n.level / reefSpeed()).toFixed(1) + "s when supplied. Select a source below.",
      17 * n.level + " damage per sting.",
      5 * n.level + " health every five seconds. Reserves food for evolution above 65% health.",
      n.stock + " of " + (n.level + 2) + " missiles loaded. 60 damage each, one gene per missile.",
      "Collects one pearl drop every " + (5 / n.level).toFixed(1) + "s.",
    ][n.kind]
    let info = document.createElement("p")
    info.textContent = species[n.kind][0] + " " + (index + 1) + " / Level " + n.level + ". " + note
    list.push(info)
    if (n.kind === 1)
      nodes.forEach((f, i) => {
        if (!f.kind)
          list.push(
            button(
              "Filter " + (i + 1) + " — " + f.stock + " stored" + (i === n.source ? " (linked)" : ""),
              () => {
                n.source = i
                save()
                reef(index)
              },
              "pick" + (i === n.source ? " chosen" : ""),
            ),
          )
      })
    if (n.level < 4)
      list.push(
        button(
          "Grow to level " + (n.level + 1) + " <b>" + price + " pearls</b>",
          () => {
            g.pearls -= price
            n.level++
            reefFeats()
            n.wait = 0.1
            tone(655)
            save()
            reef(index)
          },
          "pick",
          g.pearls < price,
        ),
      )
    if (n.kind !== 0 || filters.length > 1) {
      list.push(
        button(
          "Recycle for " + floor(species[n.kind][1] / 2) + " pearls",
          () => {
            g.pearls += floor(species[n.kind][1] / 2)
            nodes.splice(index, 1)
            nodes.forEach((v) => {
              if (v.kind === 1)
                v.source =
                  v.source === index
                    ? nodes.findIndex((q) => q.kind === 0)
                    : v.source > index
                      ? v.source - 1
                      : v.source
            })
            save()
            reef()
          },
          "pick",
        ),
      )
    }
  }
  const buttons = [button("Back to sea", resumePlay, "primary")]
  if (index === -1 && !evolved() && g.stage > 0 && production(1).length && g.genes < cost()) {
    buttons.push(
      button(g.autoTrade ? "Stop auto-trade" : "Auto-trade 12 pearls for 5 genes until ready", () => {
        g.autoTrade = !g.autoTrade
        resumePlay()
      }),
    )
  }
  if (index !== -1) buttons.unshift(button("Build", () => reef()))
  menu(
    "Living reef",
    g.pearls +
      " pearls / " +
      food() +
      " plankton / " +
      g.genes +
      " genes<br>" +
      nodes.length +
      " of 8 sites planted. " +
      (nodes.length ? "Select a structure to upgrade it." : "Plant your first filter."),
    resumePlay,
    list,
    buttons,
  )
}
function evolve() {
  if (g.detour) return
  if (evolved()) {
    menu(
      "Your form",
      g.traits
        .map((i) => "<strong>" + organs.flat()[i][0] + "</strong> — " + organs.flat()[i][1])
        .join("<br>") + "<br><br>Spend genes to heal or fire 50% faster for eight seconds.",
      resumePlay,
      [],
      [
        button(
          "Rapid fire for 12 genes",
          () => {
            g.genes -= 12
            g.surge = 8
            g.fire = 0
            tone(490, 0.4, 0.18, 960)
            resumePlay()
          },
          "",
          g.genes < 12 || g.surge > 0,
        ),
        button(
          "Heal 35 for 2 genes",
          () => {
            g.genes -= 2
            heal(35)
            tone(740)
            resumePlay()
          },
          "",
          g.genes < 2 || g.hp >= hpMax(),
        ),
        button("Back", resumePlay, "primary"),
      ],
    )
    return
  }
  menu(
    "Choose a mutation",
    g.genes +
      " / " +
      cost() +
      " genes. " +
      (g.genes < cost() ? (production(1).length ? "Follow shoals and use vents to grow faster." : "Build a filter and a loom to weave genes.")
        : g.trail ? "Evolving now ends this star trail." : "Your choice lasts the whole dive."),
    resumePlay,
    organs[g.stage].map(([name, desc], i) =>
      button(
        "<span>" + name + "<small>" + desc + "</small></span><b>" + cost() + " genes</b>",
        () => {
          g.genes -= cost()
          g.trail = g.vent = g.shoal = null
          g.traits.push(g.stage * 3 + i)
          g.hp = hpMax()
          wave(g, 180, "#ffb4cc")
          tone(392, 0.7, 0.21, 784)
          g.route = "chart"
          save()
          routeMenu()
        },
        "pick",
        g.genes < cost(),
      ),
    ),
    [button("Back", resumePlay)],
  )
}
function defeat() {
  g.deaths++
  g.hp = hpMax()
  g.x = 800
  g.y = 550
  g.shield = 4
  g.cd = 0
  g.vx = g.vy = 0
  if (g.boss) {
    g.boss.x = 1370
    g.boss.y = 360
    g.boss.hp = g.boss.max
    g.boss.charge = 5
    g.boss.ward = null
    g.boss.split = false
  }
  clearTransient()
  save()
  menu(
    "A new bell",
    "Your reef, trials and mutations survived. " +
      (g.boss
        ? "The guardian recovered. Stay near it to fire, then dodge its marked charge."
        : "Use Pulse to clear nearby shots and recover between fights."),
    null,
    [],
    [button("Hatch again", resumePlay, "primary"), button("Main menu", home)],
  )
}
function finishStage() {
  const id = g.stage
  const earned = rewardGuardian()
  tone(262, 1, 0.2, 523)
  tone(392, 1.4, 0.15, 784)
  g.boss = null
  if (id === 2) {
    const trio = g.traits.slice(0,3).join("")
    if (!profile.forms.includes(trio)) profile.forms.push(trio)
    g.sunbell = true
  }
  if (id < zones.length - 1) {
    g.pearls += 14
    g.stage++
    startStage()
    arrival(id,earned)
  } else {
    if (g.tide + 1 >= profile.highest) {
      profile.highest = g.tide + 1
      profile.blueprint = g.nodes.map((n) => ({ ...n, stock: 0, wait: 0.35 }))
    }
    profile.wins++
    profile.best = profile.best ? min(profile.best, g.total) : g.total
    active = false
    saved = null
    save()
    menu(
      "The reef awakens",
      routeStrip(6) + "Six guardians defeated. +" + earned + " opals. Your reef can travel into Higher Tide.<br><br><strong>" +
        time(g.total) +
        "</strong> at sea / " +
        g.kills +
        " hunts / " +
        g.crafted +
        " genes<br>Star trails: " + (g.trails || 0) + "<br>" +
        g.traits.map((i) => organs.flat()[i][0]).join(" / ") +
        "<br>Side trips this dive: " + (g.trips || 0) + " · Relics found: " + profile.relics.length + "/12<br><br>Six-part forms discovered: " + profile.voyages.length + " / 729",
      home,
      [],
      [button("Higher tide", () => hatch(profile.highest, home), "primary"), vaultButton(home), button("Main menu", home)],
    )
  }
}
function target() {
  if (g.detour) return detourTarget()
  if (!evolved() && g.trail) return trailPoint(g.trail.step)
  if (!evolved() && g.genes >= cost()) return null
  if (!evolved())
    return !production(1).length
      ? loot.reduce((a, p) => (!a || dist(g, p) < dist(g, a) ? p : a), null)
      : g.shoal || g.vent
  if (g.stage >= 3) return horizonGoal()
  if (g.boss) return g.boss.ward || g.boss
  if (g.stage === 0) return g.targets[g.trial]
  if (g.stage === 1) return g.targets.filter((p) => p.hp > 0).sort((a, b) => dist(g, a) - dist(g, b))[0]
  return g.ray
}
function label(id, text) {
  if ($(id).textContent !== String(text)) $(id).textContent = text
}
function updateHUD() {
  let z = zones[g.stage],
    f = production(0).length,
    l = production(1).length,
    can = !evolved() && g.genes >= cost()
  label("zone", (g.stage + 1) + "/6  " + z[0] + (g.tide ? " +" + g.tide : ""))
  label("pearls", g.pearls)
  label("food", food())
  label("dna", g.genes)
  $("hp").style.width = (g.hp / hpMax()) * 100 + "%"
  $("health").setAttribute("aria-valuenow", Math.ceil(g.hp))
  $("health").setAttribute("aria-valuemax", hpMax())
  $("cool").style.width = max(0,1 - g.cd / (g.detour ? 0.8 : pulseDelay())) * 100 + "%"
  $("bossbar").hidden = !g.boss
  if (g.boss) {
    $("bh").style.width = max(0, (g.boss.hp / g.boss.max) * 100) + "%"
    label("bossname", z[1])
  }
  $("evolve").classList.toggle("primary", can)
  $("reef").classList.toggle("primary", !evolved() && ((!f && g.pearls >= 6) || (!!f && !l && g.pearls >= 8)))
  $("reef").hidden = $("evolve").hidden = !!g.detour
  let a, b
  if (g.detour) {
    ;[a,b] = detourHints()
  } else if (!can && !evolved() && (!f || !l)) {
    let need = f ? 8 : 6,
      name = f ? "loom" : "filter"
    a =
      g.pearls >= need ? "Open Reef and plant a " + name : "Gather " + (need - g.pearls) + (need - g.pearls === 1 ? " more gold pearl" : " more gold pearls")
    b = glide.links === 3 ? "Riding a current · Swim faster for a moment." : !f ? "Drag or use arrows to swim. Stings fire automatically." : "A loom converts plankton into genes."
  } else if (!evolved()) {
    a = can
      ? "Open Evolve and choose a mutation"
      : (g.autoTrade ? "Auto-trading  " : "Weave genes  ") + g.genes + " / " + cost()
    b = can
      ? "Your next trial awaits."
      : g.shoal
        ? "Swim with the shoal for +" + shoalYield() + " genes (" + Math.ceil(g.shoal.time) + "s left)."
        : g.vent
          ? "Pulse at the vent for double output and a star trail."
          : g.boost > 0
            ? "Double production for " + Math.ceil(g.boost) + "s."
            : g.stage > 0 && g.pearls >= 12
              ? "Open Reef to upgrade or trade pearls for genes."
              : "Open Reef to upgrade your filters and looms."
  } else if (g.stage >= 3 && (!g.boss || g.boss.ward)) {
    ;[a,b] = horizonHints()
  } else if (g.boss?.ward) {
    const w = g.boss.ward
    if (w.kind === "counter") {
      a = canParry(g.boss) ? "Pulse now!" : "Counter the charge"
      b = dist(g, g.boss) > 215 ? "Swim closer to Splitfin." : "Pulse when the ring opens around Splitfin."
    } else if (w.kind === "beam") {
      a = "Intercept the beam  " + floor((w.held / 3) * 100) + "%"
      b = "Stay in the moving circle to protect the ray."
    } else {
      a = "Swim through the gold seal"
      b = "Break the shield. Follow the gold compass."
    }
  } else if (g.boss) {
    a = "Defeat " + z[1]
    b =
      g.surge > 0
        ? "Rapid fire: " + Math.ceil(g.surge) + "s"
        : g.genes >= 12
          ? "Open Evolve for rapid fire. Dodge the charge."
          : g.stage >= 3 ? "Pulse up close for " + (has(11) ? 6 : 3) + "% bonus damage." : "Stay close to fire. Pulse clears enemy shots."
  } else {
    a =
      z[2] +
      "  " +
      (g.stage === 2 ? floor(g.ray.progress * 100) + "%" : g.trial + " / " + (g.stage === 0 ? 3 : 4))
    b = [
      "Follow the gold arrow. Swim through each ring.",
      "Use Pulse near the red nests.",
      "Stay inside the ray’s circle to lead it home.",
    ][g.stage]
  }
  if (g.ray?.snared) {
    a = "Free the trapped ray"
    b = "Swim beside the ray and Pulse."
  }
  $("pulse").classList.toggle(
    "primary",
    g.detour ? detourReady() : horizonCanPulse() || !!(g.vent && g.cd <= 0 && dist(g, g.vent) < (has(4) ? 269 : 190)) || !!g.ray?.snared || !!(g.boss?.ward?.kind === "counter" && canParry(g.boss)),
  )
  if (g.trail) {
    b = (can ? "Optional stars " : "Follow stars ") + g.trail.step + "/5 · " + Math.ceil(g.trail.time) + "s · " + (starRank() ? "+" + trailYield() + " genes" : "Hatch Nova!")
  }
  const growing = f && l
  const ratio = growing ? g.genes / cost() : g.pearls / (f ? 8 : 6)
  $("progress").hidden = evolved()
  $("fill").style.transform = "scaleX(" + clamp(ratio,0,1) + ")"
  $("fill").classList.toggle("ready", ratio >= 1)
  label("goal", a)
  label("tip", b)
}
$("begin").onclick = () => {
  if (canSave)
    try {
      if (lastRecord !== localStorage.getItem(storageKey)) {
        location.reload()
        return
      }
    } catch {
      canSave = false
    }
  if (saved) run(true)
  else hatch(0, home)
}
$("guide").onclick = () => guide(home)
$("chart").onclick = () => chart(home)
$("vault").onclick = () => vault(home)
$("log").onclick = () => journal(home)
$("pause").onclick = pause
$("reef").onclick = () => reef()
$("evolve").onclick = evolve
$("pulse").onclick = pulse
for (const id of ["pulse", "pause", "reef", "evolve", "audio"]) {
  $(id).addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" && !e.isPrimary) {
      e.preventDefault()
      $(id).click()
    }
  })
}
$("classic").onclick = () => {
  mode = "classic"
  $("home").hidden = $("extra").hidden = $("top").hidden = true
  const frame = document.createElement("iframe")
  frame.title = "Classic survival"
  frame.srcdoc = new TextDecoder().decode(Uint8Array.from(atob(legacy), (s) => s.charCodeAt(0)))
  const exit = button("Exit classic", () => {
    frame.remove()
    exit.remove()
    $("top").hidden = false
    home()
  })
  exit.id = "classicBack"
  document.body.append(frame, exit)
  frame.focus()
}
addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase()
  if (mode !== "play") return
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (
    k === " " &&
    document.activeElement?.matches("button:focus-visible") &&
    document.activeElement !== $("pulse")
  )
    return
  if (k === " " || k.startsWith("arrow")) e.preventDefault()
  keys.add(k)
  if (e.repeat) return
  if (k === "escape" || k === "p") {
    e.preventDefault()
    pause()
  }
  if (k === "r" && !g.detour) reef()
  if (k === "e" && !g.detour) evolve()
  if (k === " ") pulse()
})
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()))
canvas.onpointerdown = (e) => {
  if (mode === "play") {
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY }
  }
}
canvas.onpointermove = (e) => {
  if (drag?.id === e.pointerId) Object.assign(drag, point(e.clientX, e.clientY))
}
canvas.onlostpointercapture =
  canvas.onpointercancel =
  canvas.onpointerup =
    (e) => {
      if (e.pointerId === drag?.id) drag = null
    }
addEventListener("blur", () => {
  keys.clear()
  drag = null
  if (mode === "play") pause()
})
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "play") pause()
})
addEventListener("pagehide", () => {
  if (active) save()
})

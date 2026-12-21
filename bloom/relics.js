// Stable save IDs. Append new relics without reordering earlier finds.
const relics = [
  ["Pearl chime", "Each loose pearl you swim through shortens Pulse recovery by 0.4s."],
  ["Honeycomb", "Each Pulse adds one plankton to every Filter with space."],
  ["Moon shell", "Pulse pulls loose pearls within 380 units halfway toward you."],
  ["Lightning rod", "Every fourth hunt restores Pulse and fires three homing bolts at a nearby foe."],
  ["Glass anemone", "Defeated hunters burst, clearing enemy shots within 180 units."],
  ["Sun spindle", "Every sixth gene woven fires a homing missile at a nearby foe."],
  ["Silver spool", "Every eighth gene woven drops a cluster of three pearls beside you."],
  ["Star lantern", "Each trail star heals 6 health and extends double production by 2s."],
  ["Dawn shard", "Breaking a guardian shield grants 6s of rapid fire and 2s of protection."],
  ["Storm eye", "Taking damage restores Pulse and fires four homing bolts at a nearby foe."],
  ["Reef fang", "During rapid fire, Pulse launches three homing bolts at a nearby foe."],
  ["Hunting horn", "Every third hunt grants 3s of rapid fire."],
]
function relicIds(value) {
  return Array.isArray(value)
    ? [...new Set(value.filter(id => Number.isInteger(id) && id >= 0 && id < relics.length))]
    : []
}
function loadRelics(data) {
  profile.relics = relicIds(data.relics)
  profile.starter = profile.relics.includes(data.starter) ? data.starter : -1
}
function initRelics(resume) {
  g.relics = resume
    ? relicIds(g.relics).filter(id => profile.relics.includes(id)).slice(0, g.stage + 2)
    : profile.starter < 0 ? [] : [profile.starter]
}
function relicVolley(count, power) {
  const aim = nearest(g, 640)
  if (!aim) return
  for (let i = 0; i < count; i++) sting(polar(g, tau*i/count, 36), aim, power, "#ffd478")
}
function relicEvent(event, enemy) {
  const ids = g.relics
  if (!ids?.length || g.detour) return
  if (event === "pulse") {
    if (ids.includes(1))
      for (const n of production(0)) n.stock = min(8, n.stock + 1)
    if (ids.includes(2)) {
      for (const p of loot) {
        if (dist(g, p) > 380) continue
        p.x = (g.x + p.x) / 2
        p.y = (g.y + p.y) / 2
      }
      wave(g, 380, "#ffe18d")
    }
    if (ids.includes(10) && g.surge > 0) relicVolley(3, 25)
  } else if (event === "kill") {
    if (ids.includes(3) && g.kills % 4 === 0) {
      g.cd = 0
      relicVolley(3, 20)
    }
    if (ids.includes(4)) {
      shots = shots.filter(p => dist(enemy, p) > 180)
      wave(enemy, 180, "#81f7ff")
    }
    if (ids.includes(11) && g.kills % 3 === 0) g.surge = max(3, g.surge)
  } else if (event === "gene") {
    if (ids.includes(5) && g.crafted % 6 === 0) relicVolley(1, 42)
    if (ids.includes(6) && g.crafted % 8 === 0) drop(g, 3)
  } else if (event === "star" && ids.includes(7)) {
    heal(6)
    g.boost += 2
  } else if (event === "break" && ids.includes(8)) {
    g.surge = max(g.surge, 6)
    g.shield = max(g.shield, 2)
    wave(g, 160, "#ffb953")
  } else if (event === "hurt" && ids.includes(9)) {
    g.cd = 0
    relicVolley(4, 18)
  } else if (event === "pearl" && ids.includes(0)) g.cd = max(0, g.cd - 0.4)
}

// Rebuild the same offer after a reload without consuming simulation randomness.
// One slot guarantees an undiscovered relic whenever any remain.
function relicOffer() {
  const pool = relics.map((_, id) => id).filter(id => !g.relics.includes(id))
  let seed = 41 + g.stage + profile.wins * 17 + g.tide * 37
  for (const n of [...g.traits, ...g.relics]) seed = Math.imul(seed, 31) + n
  for (let i = pool.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor(seed / 4294967296 * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const unseen = pool.findIndex(id => !profile.relics.includes(id))
  if (unseen >= 3) pool[2] = pool[unseen]
  return pool.slice(0, 3)
}
// Small silhouettes also distinguish relics when colors are hard to tell apart.
const relicMarks = [
  "M4 17Q7 14 7 9A5 5 0 0 1 17 9Q17 14 20 17ZM10 20Q12 22 14 20",
  "M12 2L21 7V17L12 22L3 17V7ZM12 8L16 10V14L12 16L8 14V10Z",
  "M17 3A10 10 0 1 0 21 17A10 10 0 0 1 17 3Z",
  "M14 2L4 14H11L9 22L20 9H13Z",
  "M12 21Q3 18 2 9Q9 9 12 17Q15 9 22 9Q21 18 12 21ZM12 16Q6 10 12 3Q18 10 12 16Z",
  "M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M19 5L17 7M5 19L7 17M7 12A5 5 0 1 0 17 12A5 5 0 1 0 7 12",
  "M5 4H19M5 20H19M7 4V20M17 4V20M7 10L17 6M7 14L17 10M7 18L17 14",
  "M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z",
  "M12 2L21 10L12 22L3 10ZM3 10H21M12 2L9 10L12 22L15 10Z",
  "M2 12Q12 -1 22 12Q12 25 2 12ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12",
  "M5 3Q13 7 20 3Q19 15 6 22Q12 10 5 3Z",
  "M3 16Q11 15 16 4L22 17Q13 14 5 20ZM16 4L20 2M22 17L23 16",
]
function relicLabel(id, tag) {
  const [name, detail] = relics[id]
  const hue = ["#80f4e3","#ffd076","#e9aeff","#90caff"][id%4]
  return '<span class="relicName"><svg aria-hidden="true" viewBox="0 0 24 24" style="stroke:' + hue +
    '" fill="none" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' + relicMarks[id] +
    '"/></svg>' + name + "<small>" + detail + "</small></span><b>" + tag + "</b>"
}
function draftRelic(done) {
  const picks = relicOffer().map(id => button(relicLabel(id, profile.relics.includes(id) ? "" : "New"), () => {
    if (!profile.relics.includes(id)) profile.relics.push(id)
    g.relics.push(id)
    tone(523, 0.5, 0.2, 1046)
    done()
  }, "pick"))
  menu("Choose a relic", "Keep one for this dive. New finds unlock as starters in your Field journal.",
    null, picks)
}
function galleryButton(back) {
  return button("Relics · " + profile.relics.length + "/" + relics.length, () => gallery(back))
}
function gallery(back, focus = -1) {
  const dive = active ? g : saved
  const items = relics.map((_, id) => {
    const found = profile.relics.includes(id)
    const equipped = profile.starter === id
    const item = button(relicLabel(id, !found ? "Locked" : equipped ? "Starter" : "Equip"), () => {
      profile.starter = equipped ? -1 : id
      save()
      gallery(back, id)
    }, equipped ? "pick chosen" : "pick", !found)
    item.setAttribute("aria-pressed", String(equipped))
    return item
  })
  const held = relicIds(dive?.relics).map(id => relics[id][0]).join(" · ")
  const starter = relics[profile.starter]?.[0] || "None"
  menu("Relic collection", "<strong>Next dive · " + starter + "</strong><br>" +
    (held ? "Current dive · " + held + "<br>" : "") +
    "Complete side trips to discover relics. Equip one for future dives. Select it again to remove it.",
    back, [...items.filter(el => !el.disabled), ...items.filter(el => el.disabled)], [button("Back", back, "primary")])
  if (focus >= 0) {
    items[focus].focus({preventScroll:true})
    items[focus].scrollIntoView({block:"center"})
  }
}
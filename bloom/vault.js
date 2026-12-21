// Permanent upgrades store the lifetime total, so a refund never mints more opals.
const gifts = [
  ["Heart coral", "12 more maximum health", -1],
  ["Undertow", "Attract pearls from 24 units farther", -1],
  ["Quick tide", "5% shorter Pulse cooldown", 0],
  ["Seed garden", "8% faster Filters and Looms", 1],
  ["Barbed silk", "8% stronger stingers", 2],
  ["Sea glass", "5% less incoming damage", 3],
]
const feats = [
  ["Star catcher", "Finish a five-star trail"],
  ["Builder", "Plant four kinds of reef structure at once"],
  ["Clean break", "Defeat a guardian without getting hit in the fight"],
  ["Three ways", "Beat Tidekeeper with each opening mutation"],
  ["Trailblazer", "Complete trails in three habitats in one dive"],
  ["Thriving reef", "Raise three structures to level four"],
  ["Polymorph", "Discover three full six-part forms"],
  ["High water", "Clear a Higher Tide"],
]
function loadVault(data) {
  loadRelics(data)
  loadRoutes(data)
  const count = v => Number.isSafeInteger(v) && v >= 0 ? v : 0
  profile.opals = Number.isSafeInteger(data.opals) ? count(data.opals) : profile.seen.length * 3
  profile.ranks = gifts.map((gift,i) => {
    const n = count(data.ranks?.[i])
    return n <= 4 && (gift[2] < 0 || profile.seen.includes(gift[2])) ? n : 0
  })
  if (balance() < 0) profile.ranks.fill(0)
  profile.badges = feats.map((_,i) => data.badges?.[i] === true)
  profile.openers = count(data.openers) & 7
  profile.voyages = Array.isArray(data.voyages) ? [...new Set(data.voyages.filter(v => typeof v === "string" && /^[012]{6}$/.test(v)))] : []
  profile.fullBest = Number.isFinite(data.fullBest) && data.fullBest > 0 ? data.fullBest : 0
}
function balance() {
  return profile.opals - profile.ranks.reduce((spent,n) => spent + n * (n + 1) / 2, 0)
}
function earnBadge(i) {
  if (profile.badges[i]) return
  profile.badges[i] = true
  profile.opals += 2
  notify(feats[i][0] + " · +2 opals")
}
function reefFeats() {
  if (new Set(g.nodes.map(n => n.kind)).size >= 4) earnBadge(1)
  if (g.nodes.filter(n => n.level === 4).length >= 3) earnBadge(5)
}
function rewardTrail() {
  if (g.trailPaid) return 0
  g.trailPaid = true
  g.starSites = (g.starSites || 0) + 1
  const before = profile.opals
  profile.opals++
  earnBadge(0)
  if (g.starSites >= 3) earnBadge(4)
  return profile.opals - before
}
function rewardGuardian() {
  const before = profile.opals
  profile.opals += 2
  if (!profile.seen.includes(g.stage)) {
    profile.seen.push(g.stage)
    profile.opals++
  }
  if (g.boss.untouched) earnBadge(2)
  if (!g.stage) {
    profile.openers |= 1 << g.traits[0]
    if (profile.openers === 7) earnBadge(3)
  }
  if (g.stage === 5) {
    const form = g.traits.map(n => n % 3).join("")
    if (!profile.voyages.includes(form)) profile.voyages.push(form)
    if (profile.voyages.length >= 3) earnBadge(6)
    if (g.tide) earnBadge(7)
    if (g.trips === 6) profile.expeditionBest = profile.expeditionBest ? Math.min(profile.expeditionBest,g.total) : g.total
    profile.fullBest = profile.fullBest ? Math.min(profile.fullBest,g.total) : g.total
  }
  return profile.opals - before
}
function vaultButton(back) {
  return button("Tide Vault · " + balance(), () => vault(back))
}
function vault(back, badges = false, focus = -1) {
  const available = balance()
  const items = badges ? feats.map(([name, text],i) => {
    const item = document.createElement("div")
    item.className = "pick"
    item.innerHTML = "<span>" + name + "<small>" + text + "</small></span><b>" + (profile.badges[i] ? "Earned" : "+2") + "</b>"
    return item
  }) : gifts.map(([name,text,gate],i) => {
    const n = profile.ranks[i]
    const open = gate < 0 || profile.seen.includes(gate)
    const detail = open ? text + " per rank" : "Beat " + zones[gate][1] + " to unlock"
    const tag = !open ? "Locked" : n === 4 ? "Max" : (n + 1) + (n ? " opals" : " opal")
    return button('<span>' + name + ' · ' + n + '/4<small>' + detail + '</small></span><b>' + tag + '</b>', () => {
      if (!open || n >= 4 || balance() <= n) return
      profile.ranks[i]++
      tone(523 + n * 90)
      save()
      vault(back, false, i)
    }, "pick", !open || n === 4 || n >= available)
  })
  const actions = [button("Back",back,"primary"),button(badges ? "Upgrades" : "Milestones",()=>vault(back,!badges))]
  if (!badges && profile.ranks.some(Boolean)) actions.push(button("Reassign", () =>
    menu("Reassign opals?", "Return all spent opals to your vault for free. Reducing maximum health also caps current health.",
      () => vault(back), [], [button("Keep build",()=>vault(back)),button("Refund all",()=>{
        profile.ranks.fill(0)
        if (active) g.hp = min(g.hp,hpMax())
        if (!active && saved) saved.hp = min(saved.hp, hpMax(saved))
        save()
        vault(back)
      },"primary")])))
  menu(badges ? "Milestones" : "Tide Vault", '<strong>' + available + ' opals available</strong> · ' + profile.opals + " earned<br>" +
    (badges ? "Each milestone awards two opals once." : "Permanent across dives. Earn opals from guardians and the first star trail in each habitat."),back,items,actions)
  if (focus >= 0) {
    const el = items[focus]
    if (!el.disabled) el.focus({preventScroll:true})
    el.scrollIntoView({block:"center"})
  }
}
function routeStrip(next) {
  return '<span class="voyage" aria-label="Voyage progress">' + zones.map(([name],i) =>
    '<span title="' + name + '" class="' + (i < next ? "done" : i === next ? "current" : "") + '">' +
    (i < next ? "✓" : i + 1) + "</span>").join("") + "</span>"
}
function arrival(id, earned) {
  const unlocked = gifts.find(item=>item[2] === id)
  const descend = () => {
    cam.x = g.x
    cam.y = g.y
    setSea(g.stage)
    resumePlay()
  }
  menu(zones[id][1] + " falls", routeStrip(g.stage) +
    "<strong>+" + earned + " opals</strong> · +14 pearls" + (canSave ? " · Dive saved" : " · Keep this page open") +
    (unlocked ? "<br>" + unlocked[0] + " available in the Tide Vault." : "") +
    (id === 0 ? "<br>Tideforge and Skimmer now available in Reef." : "") +
    "<br><br><strong>Next · " + zones[g.stage][0] + "</strong><br>" +
    zones[g.stage][2] + ". Evolve first at " + cost() + " genes.",
    null, [], [button("Descend",descend,"primary"),vaultButton(()=>arrival(id,earned)),button("Main menu",home)])
}

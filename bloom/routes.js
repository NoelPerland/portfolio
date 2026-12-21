// The mutation, optional expedition, and relic draft share one resumable checkpoint.
function leaveTrip() {
  menu("Leave side trip?", "Go straight to the trial without earning this relic. Your mutation stays.",pause,[],
    [button("Keep exploring", resumePlay, "primary"),button("Leave",returnFromTrip)])
}
function explored() {
  return profile.routes.reduce((sum,n) => sum + (n & 1) + ((n >> 1) & 1) + (n >> 2),0)
}
const buddyNames = ["Nova", "Mango", "Mint", "Plum"]
function loadRoutes(data) {
  profile.expeditionBest = Number.isFinite(data.expeditionBest) && data.expeditionBest > 0 ? data.expeditionBest : 0
  profile.routes = Array.from({length:6}, (_,i) => (data.routes?.[i] | 0) & 7)
  profile.buddy = Number.isInteger(data.buddy) && buddyUnlocked(data.buddy) ? data.buddy : 0
}
function buddyUnlocked(id) {
  if (id === 1) return profile.routes.reduce((mask,n) => mask | n,0) === 7
  if (id === 2) return profile.routes.every(Boolean)
  if (id === 3) return profile.relics.length === relics.length
  return id === 0
}
function buddySprite(ctx, id, x, y, size, frame = 0) {
  if (!id || !companions.naturalWidth) return
  ctx.drawImage(companions, frame*160, (id-1)*160, 160,160, x-size/2,y-size/2,size,size)
}
function crew(back) {
  const hints = ["Finish a star trail", "Try all three activities", "Explore all six habitats on side trips", "Discover all " + relics.length + " relics"]
  const items = buddyNames.map((name,i) => {
    const open = i ? buddyUnlocked(i) : !!starRank()
    const pick = button("<span>" + name + "<small>" + (open ? (profile.buddy === i ? "Swimming with you" : "Choose companion") : hints[i]) + "</small></span>", () => {
      profile.buddy = i
      save()
      crew(back)
    }, "pick crew" + (profile.buddy === i ? " chosen" : ""), !open)
    const icon = document.createElement("canvas")
    icon.width = icon.height = 112
    const ctx = icon.getContext("2d")
    if (i) buddySprite(ctx,i,56,56,112)
    else gardenArt(ctx,11,56,56,88)
    pick.prepend(icon)
    return pick
  })
  menu("Companions", "All companions share Nova’s firepower. Finish star trails to raise their rank.", back, items, [button("Back",back,"primary")])
}
const tripArt = [
  '<path fill="none" stroke="#88ede9" stroke-width="3" d="M28 34Q30 46 18 49"/><path fill="#51eadd" d="M4 13Q18 20 24 13Q27 8 32 14Q39 20 50 13Q47 27 33 33L27 40L20 33Q7 27 4 13"/><path fill="#acf9ff" d="M9 19Q28 29 45 19Q26 47 9 19"/><g fill="#093252"><circle cx="21" cy="21" r="3"/><circle cx="33" cy="21" r="3"/></g>',
  '<g fill="#ff96ad" stroke="#9e425f" stroke-width="1.5"><ellipse cx="27" cy="26" rx="8" ry="19"/><ellipse cx="27" cy="26" rx="8" ry="19" transform="rotate(-37 27 40)"/><ellipse cx="27" cy="26" rx="8" ry="19" transform="rotate(37 27 40)"/></g><ellipse cx="27" cy="38" rx="19" ry="6" fill="#ffaf7c"/><circle cx="27" cy="30" r="10" fill="#ffebb2"/><circle cx="24" cy="27" r="4" fill="white"/>',
  '<circle cx="25" cy="28" r="18" fill="#8099ed"/><circle cx="23" cy="25" r="15" fill="#d4f4ff"/><circle cx="17" cy="19" r="5" fill="#fff"/><circle cx="29" cy="32" r="4" fill="#b5d7fa"/><path fill="#ffda67" d="M43 3L45 10L52 12L45 14L43 21L41 14L34 12L41 10Z"/>',
]
function routeMenu() {
  const first = (g.stage + g.tide + profile.wins) % 3
  const visited = kind => !!(profile.routes[g.stage] & (1 << kind))
  const activities = [first, (first + 1) % 3, (first + 2) % 3]
    .sort((a,b) => Number(visited(a)) - Number(visited(b))).slice(0,2)
  const choices = activities.map(kind => {
    const seen = visited(kind)
    return button('<span class="routeIcon" aria-hidden="true"><svg viewBox="0 0 54 54">' + tripArt[kind] + '</svg></span><span>' + detourNames[kind] +
      '<small>' + detourDescriptions[kind] + '</small></span><b>' + (seen ? 'Replay' : 'New') + '</b>', () => {
        g.route = "away"
        g.detour = makeDetour(kind,g.stage)
        clearTransient()
        loot = []
        centerPip()
        resumePlay()
      }, "pick sideTrip")
  })
  const skip = () => {
    g.route = null
    notify(zones[g.stage][2])
    resumePlay()
  }
  menu("Choose a route", "<strong>" + zones[g.stage][0] + "</strong> · " + (g.stage+1) +
    " / 6<br>Take a side trip to choose a relic, or go straight to the trial. Your reef waits while you explore.", skip, choices,
    [button("Go straight to trial",skip)])
}
function centerPip() {
  g.x = cam.x = hub.x
  g.y = cam.y = hub.y
  g.vx = g.vy = g.cd = 0
  g.shield = 2
  g.fire = 0
}
function returnFromTrip() {
  g.route = g.detour = null
  clearTransient()
  centerPip()
  g.spawn = 4
  resumePlay()
  notify(zones[g.stage][2])
}
function finishDetour() {
  if (!g.detour) return
  const wasComplete = explored() === 18
  const before = buddyNames.map((_,i) => buddyUnlocked(i))
  profile.routes[g.stage] |= 1 << g.detour.kind
  if (!wasComplete && explored() === 18) g.crowned = true
  g.trips = (g.trips || 0) + 1
  g.detour = null
  g.route = "draft"
  save()
  claimRelic(before)
}
function claimRelic(before = buddyNames.map((_,i) => buddyUnlocked(i))) {
  draftRelic(() => {
    const crowned = g.crowned
    delete g.crowned
    returnFromTrip()
    if (crowned) return notify("All 18 side trips! Pip earned the coral crown.")
    const found = buddyNames.filter((_,i) => !before[i] && buddyUnlocked(i))
    if (found.length) notify(found.join(" & ") + " unlocked! See Field journal.")
  })
}
function resumeRoute() {
  if (!Number.isInteger(g.trips) || g.trips < 0 || g.trips > g.traits.length) g.trips = 0
  if (!evolved() || g.boss) g.route = null
  if (g.route !== "away") g.detour = null
  if (g.route === "chart" || g.route === "draft") {
    display(true)
    updateHUD()
    ocean(false)
    drawScene(0)
  }
  if (g.route === "draft") return claimRelic()
  if (g.route === "chart") return routeMenu()
  if (g.route === "away" && g.detour && g.detour.stage === g.stage && validDetour(g.detour)) loot = []
  else g.detour = g.route = null
  resumePlay()
}

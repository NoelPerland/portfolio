// One state object is shared by the save, simulation, and workshop.
// Only ore extraction moves a sector forward. Offline time pays credits.
const Econ = (() => {
  const maxSector = 30
  const shop = [
    { id:"beam", name:"Beam array", desc:"+20% beam damage and +16% drone damage", cap:70, base:45, growth:1.55 },
    { id:"drones", name:"Mining drone", desc:"Add a ship that mines independently", cap:8, base:80, growth:3.1 },
    { id:"refine", name:"Refinery", desc:"+20% of base credits from every rock", cap:30, base:95, growth:1.85 },
    { id:"auto", name:"Autopilot", desc:"Idle beam starts at 50%, then +10% per level", cap:6, base:160, growth:2.6 },
    { id:"rare", name:"Ore scanner", desc:"+3% chance to find premium ore", cap:12, base:210, growth:2.2 },
    { id:"power", name:"Reactor", desc:"+25% base damage for all ships", cap:40, permanent:true },
    { id:"yield", name:"Exchange", desc:"+25% base payout for all ore", cap:40, permanent:true },
  ]
  const items = Object.fromEntries(shop.map(item => [item.id,item]))
  const count = (value, limit = Number.MAX_SAFE_INTEGER) =>
    Number.isFinite(value) ? Math.min(limit, Math.max(0, Math.floor(value))) : 0
  const goal = s => 36 + 6 * (s.sector - 1)
  function load(data) {
    const sector = count(data?.sector,maxSector) || 1
    return {
      sector, progress: count(data?.progress,goal({sector})),
      credits: count(data?.credits), cores: count(data?.cores),
      runs: count(data?.runs), mined: count(data?.mined),
      best: Math.max(sector,count(data?.best,maxSector)),
      levels: Object.fromEntries(shop.map(item => [item.id,count(data?.levels?.[item.id],item.cap)])),
    }
  }
  function cost(s,id) {
    const item = items[id], level = s.levels[id]
    if (!item || !(level < item.cap)) return Infinity
    return item.permanent ? level + 1 : Math.round(item.base * item.growth ** level)
  }
  function buy(s,id) {
    const price = cost(s,id)
    if (!Number.isFinite(price)) return false
    const wallet = items[id].permanent ? "cores" : "credits"
    if (s[wallet] < price) return false
    s[wallet] -= price
    s.levels[id]++
    return true
  }
  function stats(s) {
    const { beam, drones, auto, rare, power } = s.levels
    const boost = 1 + power * 0.25
    return {
      beam: 30 * 1.2 ** beam * boost,
      drone: 10 * 1.16 ** beam * boost, drones,
      auto: auto ? (4 + auto)/10 : 0,
      rare: 0.06 + Math.min(0.14,(s.sector-1)*0.02) + 0.03*rare
    }
  }
  function kind(s,roll) {
    const rare = stats(s).rare
    if (roll < rare * 0.12) return 4
    if (roll < rare * 0.42) return 3
    if (roll < rare) return 2
    return (roll-rare) / (1-rare) < 0.34 ? 1 : 0
  }
  const hardness = [1,1.15,1.3,1.6,2]
  const grade = [10,13,22,36,64]
  const size = r => (r/45) ** 1.35
  const hp = (s,k,r) => Math.round(60 * 1.39 ** (s.sector-1) * (1 + Math.min(7,s.sector-1) ** 1.6 * 0.8) * hardness[k] * size(r))
  const value = (s,k,r) => grade[k] * 1.88 ** (s.sector-1) * size(r)
    * (1 + s.levels.refine * 0.2) * (1 + s.levels.yield * 0.25)
  function deposit(s,amount) {
    const gain = count(Math.round(amount),Number.MAX_SAFE_INTEGER-s.credits)
    s.credits += gain
    return gain
  }
  function mine(s,k,r,multiplier=1) {
    s.mined++
    s.progress = Math.min(s.progress+1,goal(s))
    return deposit(s,value(s,k,r)*multiplier)
  }
  function advance(s) {
    if (s.progress < goal(s) || s.sector >= maxSector) return false
    s.sector++
    s.best = Math.max(s.best,s.sector)
    s.progress = 0
    return true
  }
  const reward = s => s.sector < 6 ? 0 : Math.floor((s.sector-4)**1.75)
    + (s.sector === maxSector && s.progress === goal(s) ? 100 : 0)
  function prestige(s) {
    const gain = reward(s)
    if (!gain) return false
    s.cores += gain
    s.runs++
    s.credits = s.progress = 0
    s.sector = 1
    for (const item of shop) if (!item.permanent) s.levels[item.id] = 0
    return true
  }
  function offline(s,seconds) {
    const {beam,auto,drones,drone} = stats(s)
    const damage = (beam*auto + drones*drone) * count(seconds,7200) * 0.2
    return deposit(s,damage * value(s,0,45) / hp(s,0,45))
  }
  return { maxSector,shop,load,cost,buy,stats,kind,hp,mine,goal,advance,reward,prestige,offline }
})()

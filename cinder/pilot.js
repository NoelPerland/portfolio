const $=id=>document.getElementById(id), canvas=document.querySelector("canvas"), c=canvas.getContext("2d"), dialog=document.querySelector("dialog")
const key="cinderbelt.1", TAU=Math.PI*2, reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
const minerals=["Iron","Copper","Cobalt","Iridium","Gold"], colors=["#ffbc7b","#ff8352","#68dbff","#da91ff","#ffe070"]
const belts=["Ashfall","Caldera","Orion Spur","Lagrange","Helios","Blackglass","Red Shift","Hesperus","Deadlight","Event Horizon"]
const icons=[
"M3 21L11 13M6 22L13 15M2 18L9 11M8 9L15 16L22 9L15 2ZM13 7L17 11",
"M12 2L19 9V17L12 21L5 17V9ZM2 6V15M22 6V15M9 10L12 8L15 10L12 13Z",
"M3 6L12 2L21 6L12 10ZM3 12L12 16L21 12M3 18L12 22L21 18",
"M12 2V7M12 17V22M2 12H7M17 12H22M4 12A8 8 0 1 1 20 12A8 8 0 1 1 4 12M10 12H14",
"M12 12L20 4M21 12A9 9 0 1 1 12 3M17 12A5 5 0 1 1 12 7",
"M12 1L22 7V17L12 23L2 17V7ZM12 6L17 9V15L12 18L7 15V9Z",
"M2 7H21L16 2M22 17H3L8 22"]
const svg=d=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>'
const fmt=n=>n<10000?Math.floor(n).toLocaleString("en-US"):Intl.NumberFormat("en",{notation:"compact",maximumSignificantDigits:3}).format(n)
let data={},record=null,storage=true
try{record=localStorage.getItem(key);data=JSON.parse(record)||{}}catch{storage=false}
const s=Econ.load(data.state)
let charge=Math.min(100,Math.max(0,Number(data.charge)||0)),route=data.route===1?1:0,sound=data.sound===true,ac
let w,h,time=0,stats=Econ.stats(s),pilot,rocks=[],drones=[],particles=[],labels=[],target=null,aim=null,boost=0,lab=false,dirty=true,lastSave=0,message="",until=0,chain=0,chainEnd=0
function notify(text,seconds=2.6){message=text;until=time+seconds}
function save(){
  if(!storage)return
  try{
    if(record!==localStorage.getItem(key)){storage=false;return}
    const next=JSON.stringify({state:s,charge,route,sound,autoJump,stamp:Date.now()})
    localStorage.setItem(key,next);record=next;lastSave=time
  }catch{storage=false}
}
function tone(hz,end=hz,length=.12){
  if(!sound||!ac)return
  const o=ac.createOscillator(),v=ac.createGain(),now=ac.currentTime
  o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,now+length)
  v.gain.value=.055;v.gain.exponentialRampToValueAtTime(.0001,now+length)
  o.connect(v).connect(ac.destination);o.start();o.stop(now+length)
}
function enable(){if(sound&&!ac&&window.AudioContext)ac=new AudioContext()}
document.addEventListener("pointerdown",enable)
function soundIcon(){
  $("sound").innerHTML=svg("M3 9H7L12 5V19L7 15H3Z"+(sound?"M16 8Q20 12 16 16M19 5Q26 12 19 19":"M16 10L21 15M21 10L16 15"))
  $("sound").setAttribute("aria-label",sound?"Mute":"Enable sound")
}
$("sound").onclick=()=>{sound=!sound;enable();soundIcon();tone(440,880);save()}
function popup(title,text,choices){
  dialog.querySelector("h2").textContent=title
  dialog.querySelector("p").textContent=text
  const row=dialog.querySelector("section")
  row.replaceChildren()
  choices.forEach(([label,fn],i)=>{
    const b=document.createElement("button")
    b.textContent=label;if(!i)b.className="action"
    b.onclick=()=>{dialog.close();fn?.();save()}
    row.append(b)
  })
  dialog.showModal()
}
$("help").onclick=()=>popup("Flight manual","Tap a rock to lock your laser, or drag across the belt. Arrow keys also select targets. Pick the next rock within 2 seconds of a manual break for a chain worth up to 50% extra. Blue, violet and gold seams pay more. Lock a cyan salvage ring with E or tap it for a chance at 4× credits. Press Space for overdrive when charged. Drones mine independently. Autopilot chains targets when idle. At sector 6 you can reforge your fleet for permanent cores.",[["Back to mining"]])
$("pause").onclick=()=>popup("Flight paused","Sector "+s.sector+" of 30. You have broken "+fmt(s.mined)+" asteroids across "+(s.runs+1)+" flights. "+(storage?"Progress saves on this device.":"Storage unavailable or changed in another tab."),[["Resume"]])
function refit(){
  stats=Econ.stats(s)
  while(drones.length<stats.drones)drones.push({x:pilot.x,y:pilot.y,a:0})
  dirty=true;save()
}
function shop(){
  $("yard").setAttribute("aria-pressed",!lab)
  $("lab").setAttribute("aria-pressed",lab)
  $("shop").replaceChildren()
  Econ.shop.forEach((item,i)=>{
    if(!!item.permanent!==lab)return
    const b=document.createElement("button")
    b.className="upgrade";b.id=item.id
    b.innerHTML=svg(icons[i])+'<span>'+item.name+' <small></small><em>'+item.desc+'</em></span><b class="price"></b>'
    b.onclick=()=>{
      if(Econ.buy(s,item.id)){refit();tone(392,820,.2);notify(item.name+" upgraded");hud()}
    }
    $("shop").append(b)
  })
  $("return").hidden=!lab
  dirty=true;hud()
}
$("yard").onclick=()=>{lab=false;shop()}
$("lab").onclick=()=>{lab=true;shop()}
$("return").onclick=()=>popup("Reforge fleet","Return to sector 1. Spend all current credits and shipyard upgrades to receive "+fmt(Econ.reward(s))+" cores. Keep your foundry upgrades, cores and records.",[["Reforge",()=>{
  if(!Econ.prestige(s))return
  route=boost=charge=0;drones=[];refit();field();shop()
}],["Cancel"]])
function hud(){
  const ready=s.progress>=Econ.goal(s)
  $("hint").textContent=!storage?"Storage unavailable or changed. Reload to reconnect.":time<until?message:bounty?"Salvage the cyan target   /   4×   /   "+Math.ceil(bounty.until-time)+"s":ready?(s.sector===30?"Belt cleared. Reforge in the Foundry.":"Quota met. Choose the next sector."):!target&&!stats.auto?(s.mined?"Select another asteroid":"Tap an asteroid to lock the mining beam"):chain>1&&time<chainEnd?"Chain ×"+chain+"   +"+(chain-1)*10+"%":""
  if(!dirty)return
  dirty=false
  $("credits").textContent=fmt(s.credits);$("cores").textContent=fmt(s.cores)
  $("number").textContent="Sector "+String(s.sector).padStart(2,"0")
  $("location").textContent=belts[(s.sector-1)%10]+(s.sector>10?" "+Math.ceil(s.sector/10):"")
  $("quota").textContent=s.progress+" / "+Econ.goal(s)
  $("progress").style.transform="scaleX("+s.progress/Econ.goal(s)+")"
  const jump=ready&&s.sector<30
  $("boost").disabled=!jump&&(charge<100||boost>0)
  $("boost").textContent=jump?"Jump sector →":boost>0?"Surge "+Math.ceil(boost)+"s":charge>=100?"Overdrive":"Boost "+Math.floor(charge)+"%"
  for(const item of Econ.shop){
    const b=$(item.id)
    if(!b)continue
    const price=Econ.cost(s,item.id)
    b.disabled=price>(lab?s.cores:s.credits)
    b.querySelector("small").textContent="LV "+s.levels[item.id]
    b.querySelector("b").textContent=isFinite(price)?fmt(price)+(lab?" ◆":" CR"):"MAX"
  }
  $("readout").textContent=lab?"Reforge from sector 6 to earn cores for permanent upgrades. Best sector "+s.best+" / 30.":"Beam "+fmt(stats.beam)+" DPS   /   Fleet "+fmt(stats.drone*stats.drones)+" DPS. "+(stats.auto||stats.drones?"Offline mining at 20% for up to 2 hours.":"Buy a drone to mine while away.")
  $("cruise").disabled=!stats.auto
  $("cruiseRow").hidden=lab
  $("cruiseLabel").textContent=stats.auto?"Auto-jump · "+(route?"Mineral pocket":"Fast currents"):"Auto-jump requires autopilot"
  $("return").disabled=!Econ.reward(s)
  $("return").textContent=Econ.reward(s)?"Reforge +"+Econ.reward(s)+" cores":"Unlock at sector 6"
}
$("boost").onclick=()=>{
  if(s.progress>=Econ.goal(s)&&s.sector<30){
    popup("Plot your jump","Choose a route for sector "+(s.sector+1)+". Fast currents boost fleet damage by 25%. A mineral pocket rerolls 15% of spawns as premium ore.",[["Fast currents",()=>jumpTo(0)],["Mineral pocket",()=>jumpTo(1)],["Stay here"]])
  }else if(charge>=100&&!boost){
    charge=0;boost=8;dirty=true;tone(110,880,.7);notify("Overdrive   /   Double output");save()
  }
}
function jumpTo(next){
  if(!Econ.advance(s))return
  route=next;refit();field();tone(70,520,.7);notify(next?"Mineral pocket":"Fast currents")
}
let bounty=null,cleared=0,autoJump=data.autoJump===true
$("cruise").onchange=()=>{autoJump=$("cruise").checked;save()}
$("cruise").checked=autoJump
function salvage(){
  if(!bounty||dialog.open)return
  select(bounty)
  $("hint").textContent=""
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function resize(){
  const oldW=w,oldH=h
  w=canvas.clientWidth;h=canvas.clientHeight
  const d=Math.min(2,devicePixelRatio,Math.sqrt(3000000/w/h))
  canvas.width=w*d;canvas.height=h*d;c.setTransform(d,0,0,d,0,0)
  if(oldW)for(const obj of [...rocks,...drones,pilot]){obj.x*=w/oldW;obj.y*=h/oldH}
  for(const rock of rocks)rock.r=rock.mass*scale()
}
function scale(){return Math.min(1.3,w/760,h/565)}
function spawn(index){
  const cols=wide?5:3,rows=wide?3:4
  const mass=26+Math.random()*34
  const kind=route&&Math.random()<.15?2+Math.floor(Math.random()*3):Econ.kind(s,Math.random())
  const hp=Econ.hp(s,kind,mass)
  const rock={mass,r:mass*scale(),kind,hp,max:hp,seed:1+Math.floor(Math.random()*65535),index}
  const jitter=()=>Math.random()*.23-.115
  rock.u=(index%cols+.5+jitter())/cols
  rock.v=.145+(.5+Math.floor(index/cols)+jitter())*.63/rows
  rock.x=rock.u*w;rock.y=rock.v*h;rocks.push(rock)
}
let wide
function field(){
  wide=w>h
  bounty=null;cleared=0;rocks=[];particles=[];labels=[];target=aim=null;chain=0
  pilot={x:w*.5,y:h*.5,a:-.6}
  const count=w>h?15:12
  for(let i=0;i<count;i++)if(i!==7)spawn(i)
  $("sky").style.filter="hue-rotate("+[0,166,315,198,45,282][(s.sector-1)%6]+"deg)"
}
function select(r){
  if(time>chainEnd)chain=0
  if(!r||r===target)return
  target=r;aim=null;tone(280,510,.08)
}
function pointer(e){
  const p={x:e.offsetX,y:e.offsetY}
  const r=rocks.reduce((a,b)=>distance(a,p)-a.r<distance(b,p)-b.r?a:b)
  if(distance(p,r)<r.r+24)select(r)
}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))pointer(e)}
addEventListener("keydown",e=>{
  if(dialog.open)return
  if(e.key.toLowerCase()==="e")salvage()
  if(e.key==="Escape")$("pause").click()
  if(e.key===" "&&document.activeElement.tagName!=="BUTTON"){e.preventDefault();$("boost").click()}
  if(e.key.startsWith("Arrow")){
    e.preventDefault()
    const delta=["ArrowLeft","ArrowUp"].includes(e.key)?-1:1
    select(rocks[(rocks.indexOf(target)+delta+rocks.length)%rocks.length])
  }
})
function fracture(r,manual){
  if(manual){
    chain=chain>0?Math.min(6,chain+1):1
    chainEnd=time+2
    if(!boost)charge=Math.min(100,charge+8)
  }else if(!boost)charge=Math.min(100,charge+4)
  const salvaged=r===bounty&&manual
  const gain=Econ.mine(s,r.kind,r.mass,(manual?1+(chain-1)*.1:1)*(salvaged?4:1))
  if(r===bounty){
    bounty=null
    if(salvaged){charge=Math.min(100,charge+25);notify("Salvaged   /   4× credits and +25% boost");tone(660,1320,.35)}
  }
  if(labels.length<14)labels.push({x:r.x,y:r.y,text:"+"+fmt(gain),life:1.15})
  if(!reduced)for(let i=0;i<24&&particles.length<320;i++)spark(r,colors[r.kind],160)
  tone(122+r.kind*26,42,.22)
  rocks.splice(rocks.indexOf(r),1);spawn(r.index)
  if(target===r)target=null
  if(++cleared%10===0&&!bounty){
    bounty=rocks.filter(o=>o!==target).reduce((a,b)=>a.mass<b.mass?a:b)
    bounty.until=time+14
    tone(520,260,.4)
  }
  dirty=true
}
function spark(p,color,v){
  const a=Math.random()*TAU,speed=Math.random()*v
  particles.push({x:p.x,y:p.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,life:.2+Math.random()*.44,color})
}
function tick(dt){
  time+=dt
  if(bounty&&time>=bounty.until)bounty=null
  if(autoJump&&s.levels.auto&&s.sector<30&&s.progress>=Econ.goal(s))jumpTo(route)
  if(boost){boost=Math.max(0,boost-dt);dirty=true}
  const unit=scale()
  for(const r of rocks){
    const phase=time*.28+r.seed
    r.x=r.u*w+(reduced?0:Math.sin(phase)*15*unit)
    r.y=r.v*h+(reduced?0:Math.cos(phase)*18*unit)
  }
  const drift=reduced?0:time
  pilot.x=w*.5+Math.sin(drift*.39)*unit*18
  pilot.y=h*(wide?.46:.54)+Math.cos(drift*.61)*unit*12
  const factor=dt*(boost?2:1)
  function fire(ship,rock,power){
    ship.lock=rock
    if(!rock)return
    const d=Math.atan2(rock.y-ship.y,rock.x-ship.x)-ship.a
    ship.a+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*17))
    if(Math.cos(d)<.91)return
    rock.hp-=power*factor
    if(rock.hp<=0){fracture(rock,rock===target);ship.lock=null}
  }
  if(target&&chain)chainEnd=time+2
  if(!aim||aim.hp<=0)aim=rocks.reduce((a,b)=>a.hp<b.hp?a:b)
  fire(pilot,target||(stats.auto?aim:null),stats.beam*(target?1:stats.auto))
  drones.forEach((ship,i)=>{
    const a=drift*.36+i*TAU/drones.length
    ship.x=pilot.x+Math.cos(a)*unit*92;ship.y=pilot.y+Math.sin(a)*unit*70
    const lock=ship.lock?.hp>0?ship.lock:rocks.reduce((a,b)=>distance(ship,a)<distance(ship,b)?a:b)
    fire(ship,lock,stats.drone*(s.sector>1&&!route?1.25:1))
  })
  if(time-lastSave>3&&storage)save()
}

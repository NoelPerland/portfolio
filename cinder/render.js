function line(x,y,u,v,col,size=1){
  c.strokeStyle=col;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function render(dt){
  c.clearRect(0,0,w,h)
  const unit=scale()
  for(const r of rocks){
    drawRock(c,r,reduced?0:time)
    if(r===bounty){
      c.strokeStyle="#77fff5"
      c.lineWidth=3
      c.beginPath()
      c.arc(r.x,r.y,r.r+13,-Math.PI/2,TAU*(bounty.until-time)/14-Math.PI/2)
      c.stroke()
      c.textAlign="center";c.font="18px Display";c.fillStyle="#aafffa"
      c.fillText("4×",r.x,r.y+5)
    }
    const marked=target===r||pilot.lock===r
    if(marked||r.hp<r.max){
      const size=r.r+6
      c.lineWidth=2;c.strokeStyle="#ffffff32";c.beginPath();c.arc(r.x,r.y,size,0,TAU);c.stroke()
      c.strokeStyle=colors[r.kind];c.beginPath();c.arc(r.x,r.y,size,-Math.PI/2,TAU*Math.max(0,r.hp/r.max)-Math.PI/2);c.stroke()
      if(marked){
        c.fillStyle="#fff";c.textAlign="center";c.font="bold 12px UI"
        c.fillText(minerals[r.kind].toUpperCase()+"  "+Math.ceil(r.hp/r.max*100)+"%",r.x,r.y-size-9)
      }
    }
  }
  for(const ship of [pilot,...drones]){
    const drone=ship!==pilot,R=(drone?22:59)*unit,r=ship.lock
    const x=ship.x+Math.cos(ship.a)*R*.88,y=ship.y+Math.sin(ship.a)*R*.88
    if(r&&r.hp>0&&Math.cos(Math.atan2(r.y-y,r.x-x)-ship.a)>.78){
      const a=Math.atan2(r.y-y,r.x-x),u=r.x-r.r*.63*Math.cos(a),v=r.y-r.r*.63*Math.sin(a)
      const col=boost?"#b294ff":drone?"#5ee7ff":"#ff8b38"
      c.globalCompositeOperation="lighter"
      const size=drone?1:2.2
      line(x,y,u,v,col+"22",size*7)
      line(x,y,u,v,col+"77",size*2.7)
      line(x,y,u,v,"#ffedd2",size)
      const g=c.createRadialGradient(u,v,0,u,v,26)
      g.addColorStop(0,"#fff");g.addColorStop(.2,col);g.addColorStop(1,col+"00")
      c.fillStyle=g;c.fillRect(u-26,v-26,52,52)
      c.globalCompositeOperation="source-over"
      if(!reduced&&Math.random()<dt*36)spark({x:u,y:v},col,84)
    }
    drawShip(c,ship.x,ship.y,R,ship.a,reduced?0:time,1+s.levels.beam,drone)
  }
  for(const p of particles){
    p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt
    c.globalAlpha=Math.max(0,Math.min(1,p.life*3))
    line(p.x,p.y,p.x-p.vx*.04,p.y-p.vy*.04,p.color,1.6)
  }
  particles=particles.filter(p=>p.life>0)
  c.font="22px Display";c.textAlign="center"
  for(const p of labels){
    p.life-=dt;if(!reduced)p.y-=dt*48
    c.globalAlpha=Math.max(0,Math.min(1,p.life*2))
    c.fillStyle="#ffe0a6";c.fillText(p.text,p.x,p.y)
  }
  c.globalAlpha=1
  labels=labels.filter(p=>p.life>0)
}
let hiddenAt=0
function collect(seconds){
  if(seconds<10)return
  const gain=Econ.offline(s,seconds)
  if(gain){dirty=true;notify("Offline haul   +"+fmt(gain)+" CR",5)}
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){hiddenAt=Date.now();save()}
  else if(hiddenAt){
    if(!dialog.open)collect((Date.now()-hiddenAt)/1000)
    hiddenAt=0;save()
  }
})
addEventListener("pagehide",save)
addEventListener("resize",resize)
resize();field();refitFleet()
function refitFleet(){
  for(let i=0;i<stats.drones;i++)drones.push({x:pilot.x,y:pilot.y,a:0})
}
if(Number.isFinite(data.stamp))collect((Date.now()-data.stamp)/1000)
shop();soundIcon();save()
let last=performance.now(),nextHUD=0
function frame(now){
  const dt=Math.max(0,Math.min(.08,(now-last)/1000))
  last=now
  if(!dialog.open&&!document.hidden){
    tick(dt);render(dt)
    if(now>nextHUD){hud();nextHUD=now+100}
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

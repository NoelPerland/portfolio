// Hand-built marine silhouettes. Draw each pose once, share it across the school.
// The body occupies a 100-unit collision radius. Only the fins extend beyond it.
const marineFrame = (() => {
  const tau = Math.PI * 2, { sin, cos } = Math
  const atlases = []
  const ink = "#031620", bone = "#ffedba", gold = "#ffc26a", ice = "#9effef"
  function paint(c, species, t) {
    const body = (path, fill, edge, w = 2) => {
      const p = new Path2D(path)
      if (fill) { c.fillStyle = fill; c.fill(p) }
      if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(p) }
    }
    const line = (d, color, w) => body(d, null, color, w)
    function spot(x, y, r, color, height = r, angle = 0) {
      c.beginPath()
      c.ellipse(x,y,r,height,angle,0,tau)
      c.fillStyle = color
      c.fill()
    }
    function lens(x,y,r,...stops) {
      const g = c.createRadialGradient(x,y,0,x,y,r)
      stops.forEach((s,i) => g.addColorStop(i / (stops.length - 1),s))
      return g
    }
    function bilateral(draw) {
      for (const sign of [-1,1]) {
        c.save()
        c.scale(1,sign)
        draw(sign)
        c.restore()
      }
    }
    function eye(x,y,r,tint=gold) {
      spot(x,y,r*1.6,ink,r*.95,-.29)
      spot(x,y,r,tint,r*.65,-.29)
      spot(x+1,y,r*.2,ink,r*.73,.3)
      spot(x-1,y-1,r*.14,"#fff")
    }
    // Run a row of minute photophores along a sensory ridge.
    function ridge(x,y,dx,dy,s) {
      for(let j=0;j<12;j++) {
        const r = (2.1-.12*j)*s
        spot(x+dx*j,y+dy*j,r+1,"#11233366")
        spot(x+dx*j,y+dy*j,r,"#fff8cd")
      }
    }
    c.lineCap = c.lineJoin = "round"
    if (species === 0) {
      // Tidekeeper. Porcelain tests with alternating rows of venomous spines.
      for (let i=0;i<24;i++) {
        c.save()
        c.rotate(i*tau/24 + .11*sin(t*.99+i*.78))
        c.scale((i%2 ? .74 : 1) + .065*sin(t+i),1)
        body("M53 -13Q98 -23 154 0Q93 -4 68 18Z","#145062",ink,5)
        body("M64 -11Q115 -14 154 0L64 6Z","#4ec2b6")
        line("M115 -6L154 0",bone,3)
        c.restore()
      }
      spot(0,0,94,ink)
      spot(0,0,89,lens(-15,-29,123,"#95f8dc","#10858b","#033647",ink))
      for (let i=0;i<12;i++) {
        c.save()
        c.rotate(i*tau/12)
        body("M29 0L51 -17Q74 -19 87 0Q70 19 51 17Z","#032839", "#64bab0")
        body("M38 0Q61 -23 83 0L57 7Z","#207378")
        spot(69,0,5 + 2*sin(t+i),ice)
        for(let j=0;j<4;j++) spot(46+j*8,12,1.8,bone)
        c.restore()
      }
      spot(0,0,46,ink)
      for (let i=0;i<5;i++) {
        c.save()
        c.rotate(i*tau/5 + .17*sin(t))
        body("M38 -21Q27 0 42 17L11 7L"+(12+4*sin(t))+" -9Z",
          lens(19,-4,23,bone,"#e78646","#9f3934"),"#361717",3)
        c.restore()
      }
      spot(0,0,6+2*sin(t),"#fff0ab")
    } else if (species === 1) {
      // Splitfin. The trailing edge lags the shoulder on the downstroke.
      const plume = lens(20,0,166,"#f57768","#a83f64","#542652","#16192c")
      bilateral(() => {
        line(`M-24 0Q-99 4 -169 ${17*sin(t)}`,ink,10)
        line(`M-24 0Q-99 4 -169 ${17*sin(t)}`,"#f59189",3)
        c.save()
        c.scale(1,.84+.15*sin(t))
        c.rotate(.065*cos(t))
        body("M68 13Q69 74 -85 176Q-68 113 -90 74Q-60 60 -49 5Z",plume,ink,7)
        line("M66 21Q59 79 -85 176Q-59 132 -69 91","#ffad8b",4)
        body("M38 39Q8 91 -62 150Q-9 90 18 42Z","#ffa580")
        for(let i=0;i<13;i++) {
          const u=i/12
          line(`M${30-77*u} 27Q${-35*u} 65 ${-76+11*sin(u*4)} ${160-90*u}`,"#ffc5b354",1.3)
          spot(44-i*8,57+9*i-4*i*u,3.8-2*u,bone)
          spot(42-i*8,51+9*i-4*i*u,2.4-2*u,gold)
        }
        c.restore()
        body("M48 13Q93 61 134 21Q92 39 61 3Z",bone,ink,4)
        body("M-91 0Q-34 74 77 30L91 0Z",plume,ink,5)
        line("M-69 0Q10 30 55 15","#ffa292",3)
        for(let j=0;j<5;j++) line(`M${18-j*10} 16q-8 9 -4 17`,ink,3)
        ridge(37,34,-8,-.4,.94)
        eye(56,29,8)
      })
      body("M-101 0Q-33 -25 88 0Q-33 25 -101 0","#9e3e5a")
      line("M-88 0L70 0","#ffd5a1",2)
      bilateral(()=>ridge(23,7,-7,-.38,1.25))
    } else if (species === 2) {
      // Pale Crown. Tapered siphons beyond a chambered, ridged mantle.
      bilateral(() => {
        for(let i=0;i<6;i++) {
          const a=t+i*1.6
          const d=`M-28 11C-71 ${8+i*12} -91 ${24+i*24+32*sin(a)} ${-171+i*11} ${22+i*21+22*cos(a)}`
          line(d,ink,13-i*1.6)
          line(d,i%2 ? "#58babc" : "#c2eece",10-i*1.5)
          line(d,bone,2)
        }
        body("M-36 59Q3 115 83 126Q54 105 63 44Z","#468682",ink,4)
        for(let i=0;i<5;i++)
          line(`M${8+i*12} 57Q42 95 ${59+i*6} ${112-i*6}`,bone,2)
      })
      spot(6,0,89,ink)
      spot(6,0,83,lens(10,-36,122,"#fffad1","#d2e3bf","#7cb4a5","#224554"))
      for(let j=0;j<20;j++) {
        c.save()
        c.translate(6,0)
        c.rotate(tau*j/20)
        const extra = j%2 ? 87 : 107
        body(`M23 1Q79 5 ${extra} -21Q80 13 62 12Z`, "#235b62")
        line(`M33 1Q79 5 ${extra} -21`,bone,3)
        c.restore()
      }
      bilateral(() => {
        body("M-47 7Q-37 68 66 40L103 0Z",lens(36,9,78,"#469f92","#074456",ink),ink,4)
        for (let i=0;i<5;i++) spot(-26+10*i,14+i*4,2+i*.55,ice)
        eye(52,26,9,"#ff995d")
      })
      body("M-53 0Q-15 -36 104 0Q-15 36 -53 0",bone)
      line("M-37 0L67 0","#8e7654",3)
      bilateral(()=>ridge(-15,8,7,-.46,1.12))
    } else if (species === 3) {
      // Sandclaw. Pincers open in opposition as the walking legs fold.
      const shell = lens(24,-28,120,"#ffd184","#cd5133","#742334","#3a1926")
      bilateral(sign => {
        for (let j=0;j<4;j++) {
          c.save()
          c.rotate(j*.32+.09*sin(t+j))
          body("M-6 28L-43 97L-112 118L-51 83L-43 36Z",shell,ink,5)
          line("M-46 60L-51 83L-112 118",gold,3)
          c.restore()
        }
        c.translate(21,51)
        c.rotate(.11*sin(t+sign))
        body("M-34 -12L-21 56L30 75L47 44L9 20L3 -5Z",shell,ink,5)
        c.translate(25,41)
        c.rotate(-.27)
        body("M-9 18Q-25 -45 39 -43Q78 -40 120 -7L75 -20L61 -16L56 -24L26 -5L33 17Z",lens(31,-29,76,"#fec375","#af2c17","#5c2230"),ink,6)
        line("M-10 -4Q-4 -73 118 -7","#ffb266",4)
        for(let j=0;j<6;j++) spot(j*8,-23+4*cos(j),3,bone)
        c.rotate(.18+.21*sin(t+sign))
        body("M-7 12Q58 67 117 -3L70 9L63 3L60 13L43 14L38 7L31 14Z","#cf4525",ink,5)
        line("M8 21Q63 43 114 0",gold,3)
      })
      body("M-91 0L-64 -71L-23 -63L1 -91Q80 -72 84 0Q80 72 1 91L-23 63L-64 71Z",shell,ink,6)
      bilateral(() => {
        for(let i=0;i<6;i++) line(`M${-74+i*17} 0q1 23 25 ${42+i*3}`,"#551921",5)
        line("M-51 54Q38 101 69 37","#ffbe75",3)
        eye(66,33,9,"#fff977")
        ridge(50,38,-8,1,1.25)
        for(let i=0;i<5;i++) spot(-42+20*i,51+i*2,3,bone)
      })
      body("M-84 0L4 -21L92 0L4 21Z","#b43620")
      line("M-62 0L84 0",gold,4)
      bilateral(()=>ridge(-9,8,7,-.46,1.12))
    } else if (species === 4) {
      // Aurora. The swimming wave travels from the skull to the tail.
      for (let i=20;i>=0;i--) {
        const u=i/20, x=44-9.15*i, y=u*53*sin(7*u-t), r=42-35*u
        c.save()
        c.translate(x,y)
        c.rotate(-.8*u*cos(7*u-t))
        bilateral(() => {
          const h=r*(1.9+.3*sin(t-8*u))
          body(`M0 0Q-7 ${h} -36 ${h}L-13 ${r*.9}L-27 0Z`,"#614db9",ink,3)
          line(`M0 0Q-7 ${h} -36 ${h}`,"#a085fa",2.5)
        })
        spot(0,0,r*.8,ink,r+3)
        spot(0,0,r*.77,lens(0,-r*.54,r*1.6,"#74e6ce","#197595","#182553","#071726"),r)
        bilateral(() => {
          spot(-r*.25,r*.65,2.4,ice)
          line(`M${-r*.4} 0q1 ${r*.7} ${r*.5} ${r*.92}`,"#60dbce",2)
        })
        c.restore()
      }
      bilateral(() => {
        body("M90 13Q41 81 -70 109Q2 52 41 13Z","#563f9d",ink,4)
        line("M90 13Q41 81 -70 109","#e6cbff",4)
        line(`M109 12C138 87 17 61 ${-44+28*sin(t)} ${112+26*cos(t)}`,ice,3)
        line(`M104 12Q148 56 93 ${74+16*cos(t)}`,"#ba9dff",1.7)
      })
      body("M6 0C11 -68 65 -81 116 -13L116 13C65 81 11 68 6 0",lens(59,-27,87,"#8cffdd","#2699af","#1f3567"),ink,4)
      bilateral(() => {
        body("M109 11Q53 44 5 31L-8 43L46 55Z","#1a2654")
        line("M108 12Q48 43 -7 33",ice,4)
        eye(79,24,7,bone)
        ridge(58,18,-6,1,1.25)
      })
      body("M15 0L42 -12L97 0L42 12Z",ice)
    } else if (species === 5) {
      // The Solar Regent bears a translucent fan supported by paired fin rays.
      bilateral(() => {
        c.save()
        c.rotate(.05*sin(t))
        body("M-56 12Q-113 -6 -139 0L-156 74Q-108 32 -56 32Z","#a04231",ink,4)
        for(let i=0;i<7;i++) line(`M-68 11L${-140-3*i} ${10*i}`,"#ffcf76",2)
        c.restore()
        for(let i=0;i<9;i++) {
          const a=.27*i+.06*sin(t-i*.3)
          c.save()
          c.rotate(a)
          c.scale(1,(.82+.14*sin(i*.81))*(1+.07*sin(t)))
          body("M30 11L8 167Q-10 115 -33 120L-21 50Z","#a03f29bb",ink,2)
          body("M-2 34L8 177L12 41Z",bone)
          body("M-2 39L6 149L6 40Z","#ff7854")
          spot(-9,100,6,ink,9)
          spot(-9,100,3,gold,5)
          spot(-6,86,3,bone)
          c.restore()
        }
      })
      const flesh = lens(16,-43,125,"#ffca6e","#e1692d","#923532","#461621")
      spot(0,0,108,ink,74)
      spot(0,0,102,flesh,67)
      bilateral(() => {
        for(let i=0;i<6;i++) {
          const x=-86+i*24
          const h=65*Math.sqrt(1-(x/98)**2)
          body(`M${x} 0q18 33 0 ${h}L${x+16} ${h}Q${x+19} 19 ${x+7} 0Z`,bone,"#7f3127",2)
          spot(x+10,22,3,ink)
          spot(x+11,21,1.3,bone)
        }
        line("M24 13Q9 51 -17 78","#1e1b31",5)
        body("M35 17L-8 81L37 54L92 134L58 42L127 61L90 20Z","#a02f24",ink,4)
        line("M16 62L34 44L85 122",gold,3)
        ridge(26,41,-7,-.34,1)
        eye(75,27,10)
      })
      body("M10 0Q90 -43 119 0Q90 43 10 0",flesh,ink,4)
      line("M29 0L115 0",bone,5)
      bilateral(() => {
        line(`M108 10Q157 28 ${135+10*sin(t)} 73`,bone,2)
        spot(99,10,3,ink)
      })
    } else if (species === 6) {
      // Nova. Five ambulacral grooves echo the radial geometry of the Tidekeeper.
      spot(0,0,61,"#a8581f")
      for(let i=0;i<5;i++) {
        c.save()
        c.rotate(tau*i/5-Math.PI*.5 + .05*sin(t+i))
        body("M14 -46Q32 -25 105 -21Q179 4 106 21Q34 25 14 46",lens(65,-15,104,"#ffea9e","#ef8d36","#b8381f"),"#38161a",6)
        line("M51 0Q99 5 130 0","#af4620",6)
        for(let j=0;j<5;j++) {
          bilateral(()=>spot(50+15*j,13,5-.5*j,bone))
        }
        c.restore()
      }
      spot(0,0,45,lens(-8,-10,50,bone,gold,"#d85821"))
      for(let j=0;j<10;j++) spot(29*cos(tau*j/10),29*sin(tau*j/10),4,"#9f4f29")
    } else if (species === 7) {
      // Mango. A raised lateral stripe and fine quills around a flattened profile.
      c.save()
      c.rotate(.25*sin(t))
      body("M-80 1L-148 -60L-158 0L-148 60Z",gold,ink,7)
      for(let i=-2;i<=2;i++) line(`M-93 0L-148 ${20*i}`,"#bd631c",3)
      c.restore()
      for(let i=0;i<26;i++) {
        c.save()
        c.rotate(tau*i/26)
        body("M87 -16L132 0L87 16Z",bone,"#873829",3)
        c.restore()
      }
      spot(0,0,113,ink,108)
      spot(0,0,106,lens(22,-45,151,"#fff9c9","#f6b541","#bd5126"),101)
      bilateral(() => {
        for(let i=0;i<6;i++) {
          spot(-64+23*i,49+14*sin(i),7,"#754527")
          spot(-66+17*i,23,4,"#583024")
        }
        eye(72,40,13,"#fffce7")
        c.rotate(.07*sin(t))
        body("M-8 44Q-65 53 -118 119Q-29 118 -8 44",gold,ink,5)
        line("M-17 55L-93 108","#f89027",5)
        line("M104 12Q118 7 125 15","#a32d18",7)
      })
    } else if (species === 8) {
      // Mint. Linked scutes and paired sweep strokes.
      bilateral(() => {
        c.save()
        c.translate(25,41)
        c.rotate(.35*sin(t))
        body("M0 0C36 45 -16 97 -98 119Q-50 67 -49 22Z","#46b59c",ink,7)
        line("M-12 11Q2 56 -77 103",ice,4)
        c.restore()
        body("M-66 26Q-124 11 -135 93Q-102 103 -66 26","#318a83",ink,6)
      })
      spot(104,0,48,ink,41)
      spot(104,0,43,"#4dab86",35)
      bilateral(()=>eye(126,21,8))
      spot(-15,0,104,ink,93)
      spot(-15,0,97,"#dfbf7d",84)
      spot(-15,0,92,lens(-18,-31,128,"#94cd97","#23836e","#17444a"),78)
      bilateral(() => {
        line("M-109 0L-81 19L-65 12L-33 30L0 15L35 29L70 0",ink,6)
        for(let i=0;i<4;i++) line(`M${-81+i*38} 19q8 17 -17 ${i?45:16}`,ink,5)
        for(let i=0;i<3;i++) spot(-60+i*37,37,8,"#ddce8e",4)
      })
    } else {
      // Plum. Branchial fans undulate behind the broad skull.
      const offset=30*sin(t)
      body(`M22 60Q-53 53 -149 ${offset}Q-58 -59 22 -60`, "#ed9cc2",ink,6)
      line(`M-13 0Q-67 ${offset} -149 ${offset}`,bone,8)
      bilateral(() => {
        for(let j=0;j<3;j++) {
          c.save()
          c.translate(56,29)
          c.rotate(.57*j-.05+.13*sin(t+j))
          line("M0 0Q-15 44 0 93","#af2761",14)
          for(let i=1;i<8;i++) {
            line(`M-5 ${i*10}l-16 20M-5 ${i*10}l16 20`,i%2?"#ec5781":"#ff8ca4",8)
          }
          c.restore()
        }
      })
      spot(68,0,76,ink,68)
      spot(68,0,70,lens(76,-33,114,"#ffeac9","#f7b3c9","#bb6095"),61)
      bilateral(()=>eye(107,42,12,ice))
    }
  }
  // Composite a shared plate of salt flecks, fine striations and light falloff
  // once per pose. A local seeded sequence never changes the gameplay seed.
  let plate
  function pigment() {
    if (plate) return plate
    plate = document.createElement("canvas")
    plate.width = plate.height = 384
    const p = plate.getContext("2d")
    let state = 135
    const unit = () => (state = (Math.imul(state,1664525)+1013904223)>>>0) / 4294967296
    const light = p.createLinearGradient(98,12,212,350)
    light.addColorStop(0,"#fffcdc6a")
    light.addColorStop(.31,"#fff2dc1c")
    light.addColorStop(.44,"#c0f0fd00")
    light.addColorStop(.58,"#0a1a2e15")
    light.addColorStop(1,"#06142e66")
    p.fillStyle = light
    p.fillRect(0,0,384,384)
    for (let i=0;i<5800;i++) {
      const x=unit()*384, y=unit()*384, r=unit()**4*1.15+.44
      p.fillStyle=i%4 ? "#fffad45e" : "#21153e66"
      p.fillRect(x,y,r,r)
    }
    const pigmentInk = "#ffefd31c"
    p.strokeStyle = pigmentInk
    for(let i=0;i<86;i++){
      const x=i*6-70
      p.beginPath()
      p.moveTo(x,0)
      p.quadraticCurveTo(x-71,192,x+43,384)
      p.stroke()
    }
    return plate
  }
  // A single, lazily populated sheet per species. Only the current pose is
  // rasterized on first use; subsequent draws share the same texture.
  return (ctx,species,phase,x,y,size) => {
    const n = species < 6 ? 320 : 152
    const index = Math.floor(phase*12)%12
    if (!atlases[species]) {
      const sheet = document.createElement("canvas")
      sheet.width = n*4
      sheet.height = n*3
      atlases[species] = { sheet, mask: 0 }
    }
    const atlas = atlases[species]
    const sx = index%4*n, sy = Math.floor(index/4)*n
    if (!(atlas.mask & (1 << index))) {
      const c = atlas.sheet.getContext("2d")
      c.save()
      c.beginPath()
      c.rect(sx,sy,n,n)
      c.clip()
      c.translate(sx+n/2,sy+n/2)
      c.scale(n/384,n/384)
      paint(c,species,index*tau/12)
      c.globalCompositeOperation="source-atop"
      c.drawImage(pigment(),-192,-192)
      c.restore()
      atlas.mask |= 1 << index
    }
    ctx.drawImage(atlas.sheet,sx,sy,n,n,x-size/2,y-size/2,size,size)
  }
})()
function drawHunter(id,size,ctx,time) {
  marineFrame(ctx,id,time*1.1 + id/4,0,0,size*3.84)
}
function drawFamiliar(ctx,id,x,y,size,phase=0) {
  marineFrame(ctx,6+id,phase,x,y,size)
}

const {chromium}=require("playwright-core"),assert=require("node:assert/strict")
;(async()=>{
const b=await chromium.launch({channel:"chrome"})
try{
const p=await b.newPage({viewport:{width:1366,height:768},hasTouch:true})
const errors=[]
p.on("pageerror",e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(5000)
await p.goto(process.argv[2]||require("url").pathToFileURL(require("path").resolve("public/cinderbelt.html")).href)
await p.evaluate(()=>document.fonts.ready)
const snap=async n=>{if(process.env.CAPTURE)await require('sharp')(await p.screenshot()).resize({width:n==="mobile"?390:950}).jpeg().toFile(process.env.CAPTURE+'/'+n+'.jpg')}
const tap=async()=>{const r=await p.evaluate(()=>{let a=rocks.find(o=>o.index===3);return {x:a.x,y:a.y}});await p.touchscreen.tap(r.x,r.y)}
await tap();await p.waitForTimeout(380);await snap("belt")
await p.waitForFunction(()=>s.mined>0)
await p.setViewportSize({width:390,height:844});await p.reload();await p.waitForTimeout(400);await snap("mobile")
assert(await p.evaluate(()=>s.mined>0))
await p.evaluate(()=>{s.credits=500;charge=100;dirty=true})
await p.tap('#drones');await p.tap('#auto');await p.tap('#boost')
assert(await p.evaluate(()=>boost>0&&drones.length===1))
await p.waitForFunction(()=>s.mined>1)
await p.tap("#pause");await p.getByText('Resume').tap()
await p.evaluate(()=>{s.progress=Econ.goal(s);dirty=true})
await p.tap('#boost');await p.getByText('Mineral pocket',{exact:true}).tap()
assert(await p.evaluate(()=>s.sector===2&&route===1))
await p.evaluate(()=>{s.sector=6;dirty=true})
await p.tap('#lab');await p.tap('#return');await p.getByRole('button',{name:'Reforge',exact:true}).tap()
await p.tap('#power');await p.reload()
assert(await p.evaluate(()=>s.runs===1&&s.levels.power===1&&s.levels.drones===0))
assert.deepEqual(errors,[])
console.log("PASS mining, touch, save, automation, boost, jump, reforge, permanent upgrade")
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Accelerated game clock. Use normal targeting and shop actions.
const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage()
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=87;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
 await page.goto(require('url').pathToFileURL(require('path').resolve("public/cinderbelt.html")).href)
 const result=await page.evaluate(()=>{
   const times={}
   let salvages=0
   for(let i=0;i<60000&&s.sector<6;i++){
     if(!target)select(bounty||rocks.reduce((a,b)=>a.kind>b.kind?a:b))
     if(!boost&&charge===100)$("boost").click()
     const before=bounty
     tick(.05)
     if(before&&!bounty&&before.hp<=0)salvages++
     if(i%5)continue
     hud()
     if(s.progress>=Econ.goal(s))jumpTo(0)
     for(const id of ["beam","drones","refine","auto","rare"]){
       if(!$(id).disabled){
         $(id).click()
         times[id]??=Math.round(time)
       }
     }
     if(stats.auto&&!autoJump)$("cruise").click()
     times[s.sector]??=Math.round(time)
   }
   render(.016)
   if(!Econ.reward(s)||!salvages||!autoJump)throw Error(JSON.stringify({s,times,salvages}))
   return {seconds:Math.round(time),times,salvages,mined:s.mined,cores:Econ.reward(s)}
 })
 console.log(result)
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

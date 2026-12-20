const test=require('node:test')
const assert=require('node:assert/strict')
const app=require('./server')
const calc=require('./grades')
const plan=(scores,weights,targetGrade=90)=>({categories:scores.map((score,i)=>({name:'Work '+i,score,weight:weights[i]})),targetGrade,scenarioScore:85})
const example=plan([94,86,88,null],[20,15,35,30])
test('sample grade and required score',()=>{
 const r=calc(example)
 assert.equal(r.currentAverage.toFixed(2),'89.29')
 assert.equal(r.requiredScore,91.67)
 assert.equal(r.projectedGrade,88)
})
test('zeros and multiple blanks',()=>{
 const r=calc(plan([0,100,null,null],[25,25,20,30],60))
 assert.equal(r.currentAverage,50)
 assert.equal(r.requiredScore,70)
})
test('boundary cases',()=>{
 assert.equal(calc(plan([null],[100])).currentAverage,null)
 assert.equal(calc(plan([90],[100])).requiredScore,null)
 assert.equal(calc(plan([100,null],[90,10])).requiredScore,0)
 assert.equal(calc(plan([50,null],[80,20])).status,'Out of reach')
 assert.equal(calc(plan([80,null],[75,25],85)).requiredScore,100)
})
test('real HTTP requests',async t=>{
 const server=app.listen(0,'127.0.0.1')
 await require('node:events').once(server,'listening')
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port
 for(const file of ['/','/app.js','/styles.css'])assert.equal((await fetch(base+file)).status,200)
 const send=body=>fetch(base+'/api/calculate',{method:'POST',headers:{'Content-Type':'application/json'},body})
 assert.equal((await (await send(JSON.stringify(example))).json()).requiredScore,91.67)
 for(const bad of ['', '{', '{}',JSON.stringify(plan([101],[100])),JSON.stringify(plan([80],[99]))]){
   const res=await send(bad)
   assert.equal(res.status,400)
   assert.ok((await res.json()).error)
 }
 assert.equal((await send(JSON.stringify({x:'x'.repeat(18000)}))).status,413)
})

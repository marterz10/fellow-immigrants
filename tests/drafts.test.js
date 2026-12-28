import test from 'node:test'
import assert from 'node:assert/strict'
import {inspect,drafts} from '../src/drafts.js'
import {payload} from '../src/worker.js'
const time=Date.parse('2026-12-27T00:25Z')
const a={id:'unit',hash:'sample',title:'I-130',date:'2026-12-16',kind:'notice',sourceText:'USCIS invited comments on the information it collects through Form I-130. The notice concerns paperwork and how the agency collects information.',firstSeen:new Date(time-10000).toISOString()}
const input=JSON.stringify(a)
const d={status:'draft',headings:['Form I-130','Formulario I-130'],summaries:['USCIS invited comments.','USCIS pidió comentarios.'],groups:[],forms:['I-130'],kind:'notice',dates:{publication:a.date,effective:null,comments:null},flags:[],spans:['USCIS invited comments']}
test('private draft rejects fabricated evidence, altered dates/forms, commands and links',()=>{
 assert.equal(inspect(JSON.stringify(d),a,input).status,'needs_review')
 for(const change of [{forms:['I-131']},{dates:{...d.dates,effective:a.date}},{spans:['invented quote']},{summaries:['1000','1000']},{headings:['https://test.com','hola']},{summaries:['Click here','Haz clic aquí']},{status:'needs_review'},{extra:'bad'}])assert.equal(inspect(JSON.stringify({...d,...change}),a,input),null)
})
test('disabled by default, bounded windows, private storage and no repeat inference',async()=>{
 const data=new Map([['test',JSON.stringify({items:[a]})]])
 const FEED={get:async(k,type)=>type==='json'?JSON.parse(data.get(k)||'null'):data.get(k),put:async(k,v)=>data.set(k,v)}
 let calls=0
 const AI={run:async()=>{calls++;return {choices:[{message:{content:JSON.stringify(d)}}]}}}
 const env={FEED,AI}
 await drafts(env,time,['test']);assert.equal(calls,0)
 env.DRAFTS='FREE_ONLY'
 await drafts(env,time,['test']);await drafts(env,time,['test'])
 await drafts(env,time+21600000,['test'])
 assert.equal(calls,1)
 assert.ok([...data.keys()].some(k=>k.startsWith('private:draft:')))
 assert.doesNotMatch(JSON.stringify(await payload(env,time)),/needs_review|private:|sample/)
})
test('any provider error pauses the day',async()=>{
 const m=new Map(),env={DRAFTS:'FREE_ONLY',FEED:{get:async k=>k==='test'?{items:[a]}:m.get(k),put:async(k,v)=>m.set(k,v)},AI:{run:async()=>{throw Error('quota')}}}
 await drafts(env,time,['test'])
 assert.equal(m.get('private:limit:2026-12-27'),'paused')
})

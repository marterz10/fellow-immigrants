import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {jobs,collect,rss,court,federal} from '../src/sources.js'
import {payload,rotate,health} from '../src/worker.js'
import {tag} from '../public/topics.js'
import {filter} from '../public/core.js'
import {stories,corrections} from '../src/editor.js'
const now=Date.parse('2026-12-28T18:00:00Z')
const stream=body=>'<rss version="2.0"><channel><item><title>Test title</title>'+body+'</item></channel></rss>'
const official='https://www.uscis.gov/newsroom/alerts/test-item'
const xml=(date='December 18, 2026')=>stream('<guid>'+official+'</guid><pubDate>'+date+'</pubDate>')
const press='<p>Friday, December 18, 2026<br>Notice<br><a href="/eoir/media/1478381/dl?inline">EOIR Announces Appellate Immigration Judges</a></p>'
const page=s=>'<div class="field_body">'+s+'</div><div class="node-updated-date">Updated December 22, 2026</div>'
const mock=()=>{
 const data=new Map()
 return {get:async key=>data.get(key)||null,put:async(k,v)=>data.set(k,JSON.parse(v)),data}
}
test('RSS date variants, GUID and alternate link must point to real publisher paths',async()=>{
 for(const stamp of ['December 18, 2026','12/18/2026','2026-12-18','Fri, 18 Dec 2026 08:00:00 -0500']){
  const [item]=(await rss(xml(stamp),jobs[1],now)).items
  assert.equal(item.url,official)
  assert.equal(item.date,'2026-12-18')
 }
 const rdf='<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel/><item><title>Test</title><link>'+official+'</link><dc:date>2026-12-18</dc:date></item></rdf:RDF>'
 assert.equal((await rss(rdf,jobs[1],now)).items.length,1)
 for(const [s,reason] of [[xml('02/30/2026'),'rss-date'],[xml('').replace('<item>','<item><updated>2026-12-18</updated>'),'rss-date'],[xml().replace('<guid>','<guid isPermaLink="false">'),'rss-link'],[xml().replace('www.uscis.gov','us.example'),'rss-link'],['<rss><channel/></rss>','rss-empty'],['<html/>','rss-root']]){
  await assert.rejects(rss(s,jobs[1],now),e=>e.code===reason)
 }
})
test('DOJ index requires a date for each document and ignores the page timestamp',async()=>{
 const s=page(press+press.replace('Friday, December 18, 2026','').replace('1478381','1477786'))
 const result=await collect(jobs[4],{},now,async()=>new Response(s,{headers:{'Content-Type':'text/html'}}))
 assert.equal(result.items.length,1)
 assert.equal(result.items[0].date,'2026-12-18')
 assert.deepEqual(result.items[0].topics,['court'])
 assert.equal(result.items[0].url,'https://www.justice.gov/eoir/media/1478381/dl?inline')
 assert.ok((await court(s,jobs[4],now-12*86400000)).future)
 for(const bad of [press.replace('/eoir','https://example.org/eoir'),press.replace('December 18','November 31'),press.replace('1478381','invalid'),press.replace('inline','bad'),press.replace('Notice','')])
  await assert.rejects(court(page(bad),jobs[4],now))
})
test('a full two-hour cycle runs exactly one source per tick, including four extra searches',async()=>{
 const FEED=mock(),calls=[]
 for(let i=0;i<24;i++)await rotate(now+i*300000,{FEED},async url=>{calls.push(url);return new Response('denied',{status:403})})
 assert.equal(new Set(calls).size,9)
 for(const j of jobs.slice(5))assert.equal(calls.filter(x=>x===j.url).length,1)
 assert.ok(calls.length<=24)
 assert.equal(FEED.data.size,9)
})
test('a failed old RSS parser is retried once, an HTTP block respects Retry-After',async()=>{
 const FEED=mock(),time=now+300000
 const key='snapshot:1:uscis'
 FEED.data.set(key,{v:1,items:[],issues:[],lastAttemptAt:new Date(now-1000).toISOString(),http:200,error:'format',failures:7,retryAt:new Date(now+9000000).toISOString()})
 await rotate(time,{FEED},async()=>new Response(xml(),{headers:{'content-type':'application/rss+xml'}}))
 assert.equal(FEED.data.get(key).items.length,1)
 await rotate(time+1800000,{FEED},async()=>new Response('',{status:403,headers:{'retry-after':'7200'}}))
 let n=0
 await rotate(time+3600000,{FEED},async()=>{n++})
 assert.equal(n,0)
 assert.equal(FEED.data.get(key).items.length,1)
})
test('focused search rejects scope drift, unrelated agencies and incorrect tag collisions',async()=>{
 const job=jobs[5],doc={title:'Affirmative Asylum Referrals Without Interview',document_number:'C3-2026-15190',publication_date:'2026-08-31',agencies:[{slug:'homeland-security-department'}],type:'Rule',html_url:'https://www.federalregister.gov/documents/2026/08/31/C3-2026-15190/affirmative-asylum-referrals-without-interview'}
 const body=()=>JSON.stringify({description:"Documents matching '"+job.term+"'",count:1,results:[doc]})
 const result=await federal(body(),job,now)
 assert.equal(result.items[0].kind,'correction')
 assert.ok(result.items[0].topics.includes('asylum'))
 await assert.rejects(federal(body().replace('I-589','I-485'),job,now))
 doc.agencies[0].slug='transportation-department'
 assert.equal((await federal(body(),job,now)).items.length,0)
 assert.ok(!tag('H.R.1 immigration fees').some(e=>e.id==='rvisa'))
 assert.ok(tag('I-485 adjustment of status').some(e=>e.id==='green'))
})
test('check freshness tracks the extended schedule and retains genuine publication dates',()=>{
 const snapshot={items:[],issues:[],lastSuccessAt:new Date(now).toISOString(),lastAttemptAt:new Date(now).toISOString()}
 assert.equal(health(jobs[0],snapshot,now+100*60000).status,'delayed')
 assert.equal(health(jobs[5],snapshot,now+100*60000).status,'automatic')
 assert.equal(health(jobs[5],snapshot,now+181*60000).status,'delayed')
})
test('each quick case has a dated archive fallback with no automatic check credit',async()=>{
 const d=await payload({},now)
 assert.equal(d.version,2)
 assert.ok(d.items.every(a=>stories.some(x=>x.id===a.id)))
 for(const id of ['asylum','asylumwork','work','citizen','family','green','court']){
  const rows=filter(d.items,[id],false,true,'',now).direct
  assert.ok(rows.length>0,id)
  assert.ok(rows.every(a=>a.topics.includes(id)&&a.summaries[1]))
 }
 assert.ok(d.sources.every(s=>!s.lastSuccessAt))
 for(const [key,value] of Object.entries(corrections)){
  assert.match(key,/@[0-9a-f]{32}$/)
  assert.ok(value.summaries.every(s=>s.length&&s.split(/\s+/).length<=45))
 }
})
test('production settings retain one Worker and one five-minute timer with explicit AI opt-in only',()=>{
 const config=JSON.parse(readFileSync(new URL('../wrangler.jsonc',import.meta.url)))
 assert.equal(config.name,'fellow-immigrants')
 assert.deepEqual(config.triggers.crons,['*/5 * * * *'])
 if(config.ai)assert.equal(config.vars?.DRAFTS,'FREE_ONLY')
 assert.equal(config.kv_namespaces[0].binding,'FEED')
})

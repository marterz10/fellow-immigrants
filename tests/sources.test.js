import test from 'node:test'
import assert from 'node:assert/strict'
import worker,{health,payload,rotate,slot,merge} from '../src/worker.js'
import {safe,plain,jobs,collect,federal,rss,bulletin,record} from '../src/sources.js'
import {issue} from '../public/core.js'

const time=Date.parse('2026-12-27T18:00Z')
const agency={slug:'u-s-citizenship-and-immigration-services'}
const doc={document_number:'2026-25582',title:'Petition for Alien Relative',type:'Notice',publication_date:'2026-12-16',agencies:[agency],
 html_url:'https://www.federalregister.gov/documents/2026/12/16/2026-25582/agency-information-collection-activities-revision-of-a-currently-approved-collection-petition-for'}
const json=(d=doc)=>JSON.stringify({count:1,description:'Documents from U.S. Citizenship and Immigration Services or Executive Office for Immigration Review',results:[d]})
const xml='<rss version="2.0"><channel><item><title>N-400 &amp; naturalization</title><link>https://www.uscis.gov/newsroom/alerts/unit-test?utm_source=test</link><pubDate>Thu, 17 Dec 2026 16:00:00 GMT</pubDate><description><![CDATA[<b>Form I-765</b><script>bad()</script>]]></description></item></channel></rss>'
const kv=()=>{const data=new Map();return {get:async k=>data.get(k)||null,put:async(k,v)=>data.set(k,JSON.parse(v)),data}}
const response=()=>new Response(json(),{headers:{'Content-Type':'application/json',ETag:'"fr1"'}})
test('real query shape, dates, kinds, current effect unknown',async()=>{
 const p=new URL(jobs[0].url).searchParams
 assert.equal(p.getAll('conditions[agencies][]').length,2)
 assert.equal(p.get('order'),'newest')
 for(const [type,kind] of [['Rule','rule'],['Proposed Rule','proposal'],['Notice','notice']]){
  const [r]=(await federal(json({...doc,type,comments_close_on:'2027-01-15',effective_on:'2027-01-25'}),jobs[0],time)).items
  assert.equal(r.kind,kind);assert.ok(r.effectUnknown);assert.notEqual(r.comments,r.effective)
 }
 assert.equal((await federal(json({...doc,title:'Correction'}),jobs[0],time)).items[0].kind,'correction')
 assert.equal((await federal(json(doc),jobs[0],time-20*86400000)).items.length,0)
 for(const d of [{agencies:[]},{publication_date:'2026-02-30'},{public_inspection:true},{html_url:'https://evil.test/'},{title:''}]){
  await assert.rejects(federal(json({...doc,...d}),jobs[0],time))
 }
 await assert.rejects(federal(json().replace('Citizenship','Housing'),jobs[0],time))
 assert.ok((await federal(JSON.stringify({count:0,description:"Documents matching 'immigration'",results:[]}),jobs[2],time)).empty)
})
test('RSS and Atom, no HTML, DTD, entity expansion, bad dates or unsafe links',async()=>{
 const a=(await rss(xml,jobs[1],time)).items[0]
 assert.equal(a.date,'2026-12-17');assert.ok(!a.url.includes('?'));assert.ok(!a.sourceText.includes('bad'));assert.equal(a.title,'N-400 & naturalization')
 const atom='<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>N-400</title><link href="https://www.uscis.gov/newsroom/alerts/unit-test"/><published>2026-12-17T12:00:00-05:00</published></entry></feed>'
 assert.equal((await rss(atom,jobs[1],time)).items.length,1)
 for(const bad of [xml.slice(0,-2),'<html></html>','<!DOCTYPE rss [<!ENTITY x "boom">]>'+xml,xml.replace('www.uscis.gov','www.uscis.gov.evil.test'),xml.replace('17 Dec','31 Feb'),xml.replace('https:','http:')])await assert.rejects(rss(bad,jobs[1],time))
 assert.equal(plain('<script>bad()</script><p>Ok</p>'),'Ok')
})
test('specific hosts, credentials, canonical links and malicious redirect',async()=>{
 const hosts=['www.uscis.gov']
 for(const s of ['javascript:alert(1)','https://www.uscis.gov.other.net/','https://u:p@www.uscis.gov/','http://www.uscis.gov/','https://www.uscis.gov:444/'])assert.equal(safe(s,hosts),null)
 assert.equal(safe('https://www.uscis.gov/test?fbclid=x#top',hosts),'https://www.uscis.gov/test')
 await assert.rejects(collect(jobs[1],{},time,async()=>new Response(null,{status:302,headers:{location:'https://evil.test'}})),/redirect/)
 await assert.rejects(collect(jobs[1],{},time,async()=>new Response('<html>',{headers:{'content-type':'text/html'}})),/type/)
 await assert.rejects(collect(jobs[1],{},time,async()=>new Response('x'.repeat(260001),{headers:{'content-type':'application/xml'}})),/size/)
})
test('Visa Bulletin is a labeled issue, not a publication date',()=>{
 const markup='<ul id="recent_bulletins"><li><h2>Current Visa Bulletin</h2><a href="'+issue.url+'">January<br>2027</a></li></ul>'
 const b=bulletin(markup,jobs[3])
 assert.equal(b.issues[0].month,'2027-01');assert.ok(!b.issues[0].date)
 for(const bad of ['<html></html>',markup.replace('January','August'),markup.replace('travel.state.gov','example.org')])assert.throws(()=>bulletin(bad,jobs[3]))
})
test('UTC rotation, conditional requests, backoff, retention, staleness, private storage',async()=>{
 const FEED=kv(),env={FEED}
 assert.deepEqual([0,1,2,3,4,5,6].map(i=>slot(time+300000*i)),[0,1,2,3,4,5,0])
 await rotate(time,env,response)
 await rotate(time+1800000,env,async(url,{headers})=>{assert.equal(headers['If-None-Match'],'"fr1"');return new Response(null,{status:304})})
 const state=[...FEED.data.values()][0]
 assert.equal(state.checks,2);assert.equal(state.items.length,1)
 assert.equal(health(jobs[0],state,time+7300000).status,'delayed')
 await rotate(time+3600000,env,async()=>new Response('',{status:429,headers:{'Retry-After':'7200'}}))
 let called=false;await rotate(time+5400000,env,async()=>{called=true});assert.ok(!called)
 await rotate(time+3900000,env,async()=>new Response('',{status:503}))
 const feed=await payload(env,time+5400000)
 assert.equal(feed.sources[0].status,'delayed');assert.equal(feed.sources[0].http,429);assert.equal(feed.sources[1].status,'unavailable')
 assert.equal(feed.sources[0].items,1)
 assert.equal(feed.items.filter(x=>x.id==='fr:2026-25582').length,1)
 assert.ok(!JSON.stringify(feed).includes('sourceText'))
})
test('changed material invalidates hash, preserves first seen and publication',async()=>{
 const one=await record({id:'a',title:'I-589',date:'2026-12-10'},'First',time)
 const two=await record({...one,date:'2026-12-11'},'Second',time+80000)
 const [revised]=merge([one],[two])
 assert.notEqual(one.hash,revised.hash);assert.equal(revised.date,one.date);assert.equal(one.firstSeen,revised.firstSeen)
})
test('GET only, health is sanitized, no upstream traffic or write on reads, cron simulation',async()=>{
 const FEED=kv(),env={FEED},orig=globalThis.fetch
 let calls=0
 globalThis.fetch=async()=>{calls++;return response()}
 try{
  await worker.scheduled({scheduledTime:time},env,{})
  assert.equal(calls,1)
  for(const [path,method,code] of [['feed','GET',200],['health','GET',200],['refresh','GET',404],['feed','POST',405]]){
   const res=await worker.fetch(new Request('https://example.org/api/'+path+'?q=secret',{method}),env,{})
   assert.equal(res.status,code)
   const s=await res.text()
   assert.doesNotMatch(s,/secret|snapshot:|sourceText|fr1/)
   if(path==='health')assert.doesNotMatch(s,/headings|title/)
  }
  assert.equal(calls,1)
 }finally{globalThis.fetch=orig}
})
test('all jobs fail independently, storage errors remain private',async()=>{
 const env={FEED:kv()}
 for(let i=0;i<24;i++)await rotate(time+300000*i,env,async()=>{throw Error('private')})
 for(const e of [env,{}, {FEED:{get:async()=>{throw Error('private')}}}]){
  const d=await payload(e,time+1800000)
  assert.ok(d.sources.every(s=>s.status==='unavailable'))
  assert.doesNotMatch(JSON.stringify(d),/private/)
  assert.ok(d.items.some(x=>x.archive))
 }
})

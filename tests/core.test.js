import test from 'node:test'
import assert from 'node:assert/strict'
import {search,tag,topics,groups,byId} from '../public/topics.js'
import {filter,published,day,dateLabel,dedupe,heading,preview} from '../public/core.js'
import {stories} from '../src/editor.js'
import {payload,manual} from '../src/worker.js'

const now=Date.parse('2026-12-28T02:00:00Z')
const match=s=>tag(s).map(x=>x.id)
test('bilingual taxonomy, distinct IDs, valid relations and aliases',()=>{
 assert.equal(groups.length,12)
 assert.equal(Object.keys(byId).length,topics.length)
 for(const t of topics){
  assert.ok(t.description.every(Boolean))
  for(const id of t.related)assert.ok(byId[id])
 }
 for(const s of ['n400','N-400','N 400','N.400','naturalización','ciudadanía'])assert.equal(search(s)[0].id,'citizen')
 for(const [q,id] of [['asilo pendiente','asylum'],['permiso de trabajo','work'],['residencia por matrimonio','spouse'],['corte de inmigración','court'],['renovar la residencia','renew']])assert.equal(search(q)[0].id,id)
})
test('boundary checks, ambiguous terms, no generic permit overmatch',()=>{
 for(const [s,yes,no] of [['I-130A','spouse','family'],['I-130','family','spouse'],['I-131','travel','family'],['I-821','tps','daca'],['I-821D','daca','tps'],['N-600K','certificates','citizen'],['USCIS application','general','cat'],['H-2B','h2b','h1b'],['H-1B','h1b','h2b'],['I-765','work','asylum'],['F1 family preference','preference','students'],['F-1 students','students','preference'],['application','general','cat'],['pending asylum','asylum','asylumwork'],['advance parole','advance','parole']]){
  assert.ok(match(s).includes(yes),s)
  assert.ok(!match(s).includes(no),s)
 }
 assert.deepEqual(match('F1'),['general'])
})
const item=(s,n=0)=>({id:s,url:'https://example.org/'+n,publisher:'test',title:s,evidence:tag(s),topics:match(s),date:'2026-12-27',kind:'notice'})
test('asylum ANY, ALL, interview, EAD and no matches',()=>{
 const list=['Pending asylum interview','USCIS employment authorization','Asylum-based EAD'].map(item)
 assert.equal(filter(list,['asylum','work'],false,false,'',now).direct.length,3)
 assert.equal(filter(list,['asylum','work'],true,false,'',now).direct.length,1)
 assert.equal(filter(list,['asylum'],false,false,'interview',now).direct.length,1)
 assert.equal(filter(list,['h1b'],false,false,'',now).direct.length,0)
})
test('relevance precedes importance and recency, Latest is chronological',()=>{
 const a={...item('N-400 naturalization'),date:'2026-12-10'},b=item('New edition of I-130',1)
 assert.deepEqual(filter([b,a],['citizen'],false,false,'',now).direct,[a])
 assert.deepEqual(filter([a,b],[],false,true,'',now).direct,[b,a])
})
test('Eastern date precision at midnight and DST',()=>{
 for(const [stamp,expected] of [['2026-03-08T04:59Z','2026-03-07'],['2026-03-08T05:00Z','2026-03-08'],['2026-03-08T07:00Z','2026-03-08'],['2026-11-01T05:15Z','2026-11-01'],['2026-11-01T06:15Z','2026-11-01'],['2026-07-02T03:59Z','2026-07-01']])assert.equal(day(stamp),expected)
 assert.equal(dateLabel('2026-12-17'),'Dec 17, 2026')
 assert.equal(dateLabel('2027-01'),'January 2027')
 for(const date of ['2026-02-30','2026-12-28','bad'])assert.equal(published({date},now),false)
})
test('dated archive records with waiting or missing storage, no false sync',async()=>{
 for(const entry of stories)assert.ok((await manual(entry)).summaries[1])
 const a=await payload({},now)
 assert.ok(a.items.some(x=>x.archive));assert.ok(a.items.every(x=>x.provenance==='editor'))
 assert.ok(a.sources.every(s=>!s.lastSuccessAt&&s.status==='unavailable'))
 const b=await payload({FEED:{get:async()=>null}},now)
 assert.ok(b.sources.every(s=>s.status==='waiting'))
 assert.equal(b.issues[0].month,'2027-01')
 assert.equal((await payload({},Date.parse('2026-01-01'))).items.length,0)
})
test('Spanish missing translation keeps original and no invented summary',()=>{
 const a={title:'English source title',headings:['English source title',null]}
 assert.equal(heading(a,1),a.title);assert.equal(preview(a,1),'')
})
test('dedupe syndicated reporting conservatively, keep separate legal documents',()=>{
 const a={...item('A sufficiently long reporting headline shared by two publications'),kind:'reporting'}
 const b={...a,publisher:'Other',url:'https://example.org/new',id:'copy'}
 assert.equal(dedupe([a,a,b]).length,1)
 assert.equal(dedupe([a,b])[0].related[0].url,b.url)
 assert.equal(dedupe([{...a,kind:'proposal'},{...b,kind:'rule'}]).length,2)
 assert.equal(dedupe([{...a,doc:'1'},{...b,doc:'2'}]).length,2)
})
test('determination is not a termination or an operational change',()=>{
 const a=item('Determination regarding an immigration process')
 const b=item('Termination of the designation of Sudan for Temporary Protected Status',1)
 assert.equal(filter([a,b],[],false,false,'',now).direct[0],b)
 assert.equal(search('asylum')[0].id,'asylum')
})
test('opt-in visit count excludes first session, initial imports and backfills',async()=>{
 const {since}=await import('../public/core.js')
 const stamp='2026-12-26T18:30:00Z'
 const story={id:'v',date:'2026-12-27',firstSeen:'2026-12-27T15:00:00Z',initialImport:false}
 assert.equal(since([story],null,now),0)
 assert.equal(since([story,story],stamp,now),1)
 for(const row of [{initialImport:true},{archive:true},{date:'2026-12-26'},{date:'2026-12-29'},{date:'2025-09-01'}])assert.equal(since([{...story,...row}],stamp,now),0)
})

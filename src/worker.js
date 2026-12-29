import {drafts} from './drafts.js'
import {jobs,collect,Problem,safe,hashOf} from './sources.js'
import {published,validDay,issue,dedupe,kinds} from '../public/core.js'
import {byId} from '../public/topics.js'
import {stories,corrections,suppress,trusted} from './editor.js'

export const slot=time=>Math.floor(time/300000)%6
const key=job=>'snapshot:1:'+job.key
const blank=()=>({v:1,items:[],issues:[],checks:0})
export function merge(old,fresh){
 const map=new Map(old.map(a=>[a.id,a]))
 for(const a of fresh){
  const prior=map.get(a.id)
  if(prior)map.set(a.id,{...a,firstSeen:prior.firstSeen,initialImport:prior.initialImport,changedAt:prior.hash===a.hash?prior.changedAt:a.firstSeen,date:prior.date,publishedAt:prior.publishedAt})
  else map.set(a.id,a)
 }
 return [...map.values()].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id)).slice(0,24)
}
export async function rotate(time,env,request=fetch){
 if(slot(time)===5&&env.AI&&env.DRAFTS==='FREE_ONLY'&&new Date(time).getUTCMinutes()===25&&new Date(time).getUTCHours()%6===0){
  try{await drafts(env,time,jobs.slice(0,3).map(key))}catch{}
  return
 }
 // Use the existing five-minute trigger. Never start a second job in this slot.
 const job=jobs[slot(time)===5?5+Math.floor(time/1800000)%4:slot(time)]
 if(!env.FEED||!job)return
 const prev=await env.FEED.get(key(job),'json')||blank()
 if(Date.parse(prev.lastAttemptAt)>=time)return
 // Retry a former parser failure once on upgrade. Keep HTTP Retry-After intact.
 const upgraded=job.key==='uscis'&&prev.error==='format'&&prev.http===200
 if(Date.parse(prev.retryAt)>time&&!upgraded)return
 const at=new Date(time).toISOString()
 let next={...prev,lastAttemptAt:at}
 try{
  const result=await collect(job,prev,time,request)
  if(!result.unchanged)Object.assign(next,{
   items:merge(prev.items,result.items.map(a=>({...a,initialImport:!prev.items.length}))).slice(0,job.term?8:job.key==='eoir'?10:24),issues:result.issues||[],etag:result.etag,modified:result.modified,
   returned:result.issues?.length??result.items.length})
  Object.assign(next,{checks:(prev.checks||0)+1,lastSuccessAt:at,http:result.http,failures:0,error:null,retryAt:null})
 }catch(e){
  const failures=upgraded?1:Math.min(7,(prev.failures||0)+1)
  const retry=Math.max(time+Math.min(43200000,1800000*2**(failures-1)),Number.isFinite(e.retry)?Math.min(8640000000000000,e.retry):0)
  Object.assign(next,{error:e instanceof Problem?e.code:'network',http:e.http||null,failures,retryAt:new Date(retry).toISOString()})
 }
 await env.FEED.put(key(job),JSON.stringify(next))
}
export function health(job,s,now){
 const stale=!s.lastSuccessAt||now-Date.parse(s.lastSuccessAt)>(job.minutes?180:90)*60000
 return {source:job.key,publisher:job.pub,intervalMinutes:job.minutes||30,status:s.storage?'unavailable':!s.lastAttemptAt?'waiting':
  !s.lastSuccessAt?'unavailable':s.error||stale?'delayed':'automatic',
  lastAttemptAt:s.lastAttemptAt||null,lastSuccessAt:s.lastSuccessAt||null,
  latestPublication:s.items[0]?.date||null,issues:s.issues.map(i=>i.month),
  items:s.items.length+s.issues.length,returned:s.returned??null,successfulChecks:s.checks||0,
  error:s.storage?'storage':s.error||null,http:s.http||null,retryAt:s.retryAt||null}
}
async function read(env,job){
 try{
  const s=await env.FEED.get(key(job),{type:'json',cacheTtl:60})
  if(!s)return blank()
  if(s.v===1&&Array.isArray(s.items)&&Array.isArray(s.issues))return s
 }catch{}
 return {...blank(),storage:true}
}
const translation=a=>['headings','summaries'].every(field=>Array.isArray(a[field])&&a[field].length===2&&
 a[field].every(t=>typeof t==='string'&&t.length>0&&t.length<=460&&!/[<>]|https?:/i.test(t)&&(field==='headings'||t.split(/\s+/).length<=45)))
export async function manual(a){
 const url=safe(a.url,trusted)
 if(!url||new URL(url).pathname==='/'||!a.id||!a.publisher||!a.title||!validDay(a.date)||!Object.hasOwn(kinds,a.kind)||!translation(a)||
 !a.evidence?.length||!a.evidence.every(([id,p])=>Object.hasOwn(byId,id)&&p))throw new Error('Check editorial record')
 const evidence=a.evidence.map(([id,phrase])=>({id,phrase,points:10}))
 return {id:a.id,url,publisher:a.publisher,title:a.title,doc:a.doc,kind:a.kind,date:a.date,
  headings:a.headings,summaries:a.summaries,teasers:a.teasers,archive:!!a.archive,language:a.language||'en',
  effective:validDay(a.effective)?a.effective:undefined,comments:validDay(a.comments)?a.comments:undefined,
  topics:evidence.map(x=>x.id),evidence,firstSeen:null,provenance:'editor',review:'editor',
  hash:await hashOf(JSON.stringify([a.title,a.date,a.summaries,a.effective,a.comments])),
  effectUnknown:!!a.effective||['rule','proposal','correction','ruling'].includes(a.kind),
  ...(a.pin?.reason&&Number.isFinite(Date.parse(a.pin.until))?{pin:{reason:a.pin.reason,until:a.pin.until}}:{})}
}
function edit(a){
 const {sourceText,...out}=a
 const c=corrections[a.id+'@'+a.hash]
 if(c&&translation(c))Object.assign(out,{headings:c.headings,summaries:c.summaries,teasers:undefined,provenance:'editor',review:'editor'})
 return out
}
export async function payload(env,now=Date.now(),onlyHealth=false){
 const states=await Promise.all(jobs.map(j=>read(env,j)))
 const sources=states.map((s,i)=>health(jobs[i],s,now))
 const data={version:2,generatedAt:new Date(now).toISOString(),sources}
 if(onlyHealth)return data
 const live=states.flatMap(s=>s.items).filter(a=>published(a,now))
  .sort((a,b)=>(b.changedAt||b.firstSeen).localeCompare(a.changedAt||a.firstSeen))
 const all=dedupe(live)
 for(const entry of stories){
  if(!published(entry,now))continue
  let a
  try{a=await manual(entry)}catch{continue}
  const current=all.find(x=>x.id===a.id||x.url===a.url)
  if(!current)all.push(a)
  else if(entry.sourceHash===current.hash)Object.assign(current,{headings:a.headings,summaries:a.summaries,evidence:a.evidence,topics:a.topics,provenance:'editor',review:'editor'})
 }
 data.items=dedupe(all).filter(a=>!suppress.includes(a.id)).map(edit)
 data.issues=states[3].issues.length?states[3].issues:[issue]
 return data
}
const headers={'Content-Type':'application/json; charset=utf-8','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",
 'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'public, max-age=60, s-maxage=120'}
export default {
 async scheduled(controller,env,ctx){
  try{await rotate(controller.scheduledTime,env)}
  catch{console.error('Scheduled storage failure');throw new Error('Check storage binding or quota')}
 },
 async fetch(request,env,ctx){
  const url=new URL(request.url)
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(request)
  if(!['/api/feed','/api/health'].includes(url.pathname)||request.method!=='GET')
   return Response.json({error:'Unavailable'},{status:request.method==='GET'?404:405,headers})
  const cache=globalThis.caches?.default,cacheKey=new Request(url.origin+url.pathname+'?v=2')
  try{const hit=await cache?.match(cacheKey);if(hit)return hit}catch{}
  const data=await payload(env,Date.now(),url.pathname==='/api/health')
  const res=Response.json(data,{headers})
  if(data.sources.some(s=>s.error==='storage'))return res
  if(cache&&ctx)ctx.waitUntil(cache.put(cacheKey,res.clone()).catch(()=>{}))
  return res
 }
}

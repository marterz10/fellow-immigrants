import {SaxesParser} from 'saxes'
import {Parser} from 'htmlparser2'
import {day, validDay, links, published} from '../public/core.js'
import {tag} from '../public/topics.js'

const agencies=['u-s-citizenship-and-immigration-services','executive-office-for-immigration-review']
function federalURL(byAgency,term='immigration'){
 const p=new URLSearchParams({order:'newest',per_page:term==='immigration'?'10':'8'})
 if(byAgency)for(const a of agencies)p.append('conditions[agencies][]',a)
 else p.append('conditions[term]',term)
 for(const name of 'document_number title abstract type publication_date html_url agencies effective_on comments_close_on'.split(' '))p.append('fields[]',name)
 return links.fr+'api/v1/documents.json?'+p
}
export const jobs=[
 {key:'agencies',pub:'Federal Register',url:federalURL(true),type:'json',limit:180000},
 {key:'uscis',pub:'USCIS',url:'https://www.uscis.gov/news/rss-feed/59144',type:'xml',limit:260000},
 {key:'terms',pub:'Federal Register',url:federalURL(false),type:'json',limit:180000},
 {key:'state',pub:'U.S. Department of State',url:links.state,type:'html',limit:440000},
 {key:'eoir',pub:'EOIR',url:links.eoir,type:'html',limit:210000},
 ...[['asylum','I-589',['asylum','asylumgeneral','asylumwork']],['work','I-765',['work','extensions','workrenew','premium','opt']],
     ['residence','I-485',['green','adjust','renew']],['employment','H-1B',['h1b','registration','perm','h4']]]
 .map(([key,form,topics])=>({key,form,topics,term:'"'+form+'"',pub:'Federal Register',type:'json',limit:160000,
   url:federalURL(false,'"'+form+'"'),minutes:120}))
]
export class Problem extends Error {
 constructor(code,extra={}){super(code);this.code=code;Object.assign(this,extra)}
}
function check(v){if(!v)throw new Problem('format')}
export function safe(value,hosts,base){
 try{
  if(typeof value!=='string'||!value.trim()||value.length>2000)return null
  const u=new URL(value,base)
  if(u.protocol!=='https:'||u.username||u.password||u.port||!hosts.includes(u.hostname))return null
  u.hash=''
  for(const k of [...u.searchParams.keys()])if(/^(utm_|gclid|fbclid|mc_)/i.test(k))u.searchParams.delete(k)
  return u.href
 }catch{return null}
}
export function plain(text){
 if(typeof text!=='string')return ''
 let out='',skip=0
 if(/[<&]/.test(text)){
  const hidden=['script','style','iframe','noscript','template','svg']
  new Parser({
   onopentag(n){if(hidden.includes(n))skip++;if(['p','br','div','li'].includes(n))out+=' '},
   onclosetag(n){if(hidden.includes(n))skip--},
   ontext(s){if(!skip)out+=s}
  }).end(text)
 }else out=text
 return out.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
}
// Never truncate an excerpt. Omit multi-sentence or qualified descriptions.
function excerpt(s){
 if(s.length<30||s.length>220||s.split(/\s+/).length>25||!/[.!?]$/.test(s)||
 /(?:\.\.\.|…|https?:|[!?]\s|\.\s+(?!S\.|Citizenship|Department|Immigration)|\b(?:unless|however|except|although|only if|it|they|these|this|those)\b)/i.test(s))return ''
 return s
}
const encoder=new TextEncoder()
export async function hashOf(value){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value)))
 return Array.from(bytes.slice(0,16),b=>b.toString(16).padStart(2,'0')).join('')
}
export async function record(base,body='',now=Date.now()){
 const evidence=tag(base.title,body), snippet=excerpt(body)
 const hash=await hashOf(JSON.stringify([base.title,body,base.kind,base.effective||'',base.comments||'']))
 return {...base,hash,firstSeen:new Date(now).toISOString(),language:'en',evidence,topics:evidence.map(x=>x.id),
  excerpt:snippet,provenance:snippet?'publisher':'headline',review:'original',headings:[base.title,null],
  effectUnknown:['rule','proposal','correction','ruling'].includes(base.kind)||!!base.effective||/terminat|injunction|suspension|vacat|stay of|restriction/i.test(base.title),
  // This internal field never leaves KV in a public response.
  sourceText:body.length<=3500?body:''}
}
export async function federal(raw,job,now){
 const data=JSON.parse(raw),a=job.key==='agencies'
 check(Array.isArray(data?.results)&&data.results.length<=10&&Number.isInteger(data.count)&&data.count>=data.results.length)
 check(a?/Citizenship and Immigration Services/i.test(data.description)&&/Executive Office for Immigration Review/i.test(data.description):
 job.term?data.description==="Documents matching '"+job.term+"'":/matching ['"]immigration['"]/i.test(data.description))
 if(!data.results.length){check(data.count===0);return {items:[],empty:true}}
 const items=[],today=day(now)
 let recognized=0,future=false
 for(const d of data.results){
  const title=plain(d?.title),body=plain(d?.abstract),date=d?.publication_date,doc=d?.document_number
  const url=safe(d?.html_url,['www.federalregister.gov'])
  if(!validDay(date)||!url||!/^(?:C\d*-)?20\d\d-\d{3,6}$/.test(doc)||!title||title.length>650||!Array.isArray(d.agencies)||
    !new URL(url).pathname.startsWith('/documents/'+date.replaceAll('-','/')+'/'+doc+'/')||d.public_inspection===true)continue
  const agency=d.agencies.some(x=>agencies.includes(x?.slug))
  if(a&&!agency)continue
  const kind=/^C\d*-/.test(doc)||/\bcorrection\b/i.test(title)?'correction':({'Notice':'notice','Proposed Rule':'proposal','Rule':'rule','Presidential Document':'announcement'})[d.type]
  if(!kind||typeof kind!=='string')continue
  recognized++
  if(date>today){future=true;continue}
  if(!job.term&&!agency&&!/\b(immigration|nonimmigrant|immigrant|asylum|visas?|refugee|naturalization|temporary protected status|employment authorization|h-?[12][ab]|labor certification|permanent resident|alien relative)\b/i.test(title+' '+body))continue
  if(job.term&&!d.agencies.some(x=>[...agencies,'homeland-security-department','labor-department','justice-department','state-department'].includes(x?.slug)))continue
  const item=await record({id:'fr:'+doc,doc,title,date,url,publisher:job.pub,kind,
    ...(validDay(d.effective_on)?{effective:d.effective_on}:{}),
    ...(validDay(d.comments_close_on)?{comments:d.comments_close_on}:{})},body,now)
  if(!job.term||item.topics.some(id=>job.topics.includes(id)))items.push(item)
 }
 check(recognized>0)
 return {items,empty:!items.length,future}
}
const monthIndex = s=>'january february march april may june july august september october november december'.split(' ').indexOf((s||'').toLowerCase())+1
function calendar(y,m,d){
 const date=[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-')
 return validDay(date)?date:null
}
function parseDate(raw){
 const s=raw?.trim()
 if(validDay(s))return {date:s}
 const usa=s?.match(/^(\d{1,2})\/(\d{1,2})\/(20\d\d)$/)
 const long=s?.match(/^([a-z]+)\s+(\d{1,2}),\s+(20\d\d)$/i)
 if(usa||long){
  const date=usa?calendar(usa[3],usa[1],usa[2]):calendar(long[3],monthIndex(long[1]),long[2])
  return date?{date}:null
 }
 if(!s||!/(?:[+-]\d\d:?\d\d|Z|GMT|UTC|EST|EDT)$/i.test(s)||!Number.isFinite(Date.parse(s)))return null
 const cal=s.match(/^(\d{4}-\d\d-\d\d)T/)
 if(cal&&!validDay(cal[1]))return null
 if(!cal){
  const d=s.match(/^(?:[A-Za-z]{3},?\s+)?(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})\s+\d\d?:\d\d/)
  if(!d||!validDay(d[3]+'-'+String('jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(d[2].toLowerCase())+1).padStart(2,'0')+'-'+d[1].padStart(2,'0')))return null
 }
 return {date:day(s),publishedAt:new Date(s).toISOString()}
}
export async function rss(raw,job,now){
 const xml=new SaxesParser({xmlns:true}),stack=[],rows=[]
 let root,current,depth,channel=false
 xml.on('doctype',()=>{throw new Problem('xml')})
 xml.on('opentag',node=>{
  const n=node.local.toLowerCase()
  if(!stack.length){root=n;if(!['rss','feed','rdf'].includes(n))throw new Problem('rss-root')}
  if(n==='channel'&&stack.length===1)channel=true
  if((root==='rss'&&n==='item'&&stack.at(-1)==='channel')||(root==='rdf'&&n==='item'&&stack.length===1)||(root==='feed'&&n==='entry'&&stack.length===1)){
   current={};depth=stack.length+1
  }
  if(n==='guid'&&current&&node.attributes.isPermaLink?.value==='false')current.noGuid=true
  if(n==='link'&&current&&stack.length===depth&&node.attributes.href&&(!node.attributes.rel||node.attributes.rel.value==='alternate'))current.href=node.attributes.href.value
  stack.push(n);check(stack.length<45)
 })
 const content=s=>{
  if(!current||stack.length<depth+1)return
  const key=stack[depth]
  if(['title','link','published','pubdate','description','summary','updated','date','guid','issued','datepublished'].includes(key))current[key]=(current[key]||'')+s
 }
 xml.on('text',content);xml.on('cdata',content)
 xml.on('closetag',()=>{if(current&&stack.length===depth){rows.push(current);current=null}stack.pop()})
 xml.write(raw).close()
 if(root!=='feed'&&!channel)throw new Problem('rss-channel')
 if(!rows.length)throw new Problem('rss-empty')
 let badDate=0,badLink=0,badTitle=0
 const items=[]
 let future=false
 for(const r of rows.slice(0,15)){
  const link=r.href?.trim()||r.link?.trim()||(!r.noGuid&&r.guid?.trim())
  const url=safe(link,['uscis.gov','www.uscis.gov'],links.uscis),title=plain(r.title)
  const when=parseDate(r.pubdate||r.published||r.datepublished||r.issued||r.date),updated=parseDate(r.updated)
  if(!url||!/^\/(?:newsroom|news|humanitarian|laws-and-policy)\/(?!all-news\/?$|rss-feed\/)(?:[\w.-]+\/)*[\w.-]+-[\w.-]+\/?$/i.test(new URL(url).pathname)){badLink++;continue}
  if(!title||title.length>550){badTitle++;continue}
  if(!when){badDate++;continue}
  if(!published(when,now)){future=true;continue}
  const slug=new URL(url).pathname.split('/').filter(Boolean).at(-1)
  items.push(await record({id:'uscis:'+slug,title,url,...when,kind:'announcement',publisher:job.pub,
   ...(updated&&published(updated,now)&&updated.date>=when.date?{updated:updated.publishedAt||updated.date}:{})},plain(r.description||r.summary),now))
 }
 if(!items.length&&!future)throw new Problem(badDate?'rss-date':badTitle?'rss-title':badLink?'rss-link':'rss-empty')
 return {items,future}
}
export function bulletin(raw,job){
 const issues=[]
 const months='january february march april may june july august september october november december'.split(' ')
 const start=raw.indexOf('id="recent_bulletins"'),end=raw.indexOf('</ul>',start)
 check(start>0&&end>start&&end-start<16000)
 let h=false,heading='',label='',link
 new Parser({
  onopentag(n,attrs){
   if(n==='h2'){h=true;heading=''}
   if(n==='a'){link=safe(attrs.href,['travel.state.gov'],job.url);label=''}
  },
  ontext(s){if(h)heading+=s;if(link)label+=s},
  onclosetag(n){
   if(n==='h2')h=false
   if(n!=='a'||!link)return
   const m=new URL(link).pathname.match(/^\/content\/travel\/en\/legal\/visa-law0\/visa-bulletin\/\d{4}\/visa-bulletin-for-([a-z]+)-(20\d\d)\.html$/)
   const role=heading.trim().match(/^(current|upcoming) visa bulletin$/i)?.[1].toLowerCase()
   if(m&&role&&months.includes(m[1])&&label.toLowerCase().replace(/\s/g,'')===m[1]+m[2])
    issues.push({role,month:m[2]+'-'+String(months.indexOf(m[1])+1).padStart(2,'0'),url:link})
   link=null
  }
 }).end('<ul '+raw.slice(start,end+5))
 check(issues.some(x=>x.role==='current')&&issues.length<=2&&new Set(issues.map(x=>x.role)).size===issues.length)
 return {items:[],issues}
}
// The DOJ index interleaves dated notices with undated supporting documents.
// Each paragraph must carry its own date, kind and official document link.
export async function court(raw,job,now){
 const begin=raw.indexOf('field_body"')
 const end=raw.indexOf('node-updated-date',begin)
 if(begin<0||end<=begin)throw new Problem('court-index')
 const rows=[]
 let p=null,anchor=false
 new Parser({
  onopentag(n,a){
   if(n==='p')p={lines:[''],title:'',count:0}
   if(!p)return
   if(n==='br'&&!anchor)p.lines.push('')
   if(n==='a'){anchor=true;p.count++;p.url=safe(a.href,['www.justice.gov'],job.url)}
  },
  ontext(t){if(p){if(anchor)p.title+=' '+t;else p.lines[p.lines.length-1]+=t}},
  onclosetag(n){
   if(n==='a')anchor=false
   if(n==='p'&&p){if(rows.length<16)rows.push(p);p=null}
  }
 }).end(raw.slice(begin,Math.min(begin+17000,end)))
 const items=[]
 let future=false
 for(const row of rows){
  const [stamp,kind]=row.lines.map(plain).filter(Boolean)
  const date=parseDate(stamp?.replace(/^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),\s+/i,''))?.date
  const url=row.url,title=plain(row.title)
  if(!date||!url||row.count!==1||!title||title.length>500||!/^(?:notice|press release|announcement)$/i.test(kind))continue
  const id=new URL(url).pathname.match(/^\/eoir\/media\/(\d{4,12})\/dl\/?$/)?.[1]
  if(!id||!['','?inline'].includes(new URL(url).search))continue
  if(!published({date},now)){future=true;continue}
  const a=await record({id:'eoir:'+id,title,url,date,kind:'court',publisher:job.pub},'',now)
  if(!a.topics.includes('court')&&/\bEOIR\b/.test(title)){
   a.evidence=[{id:'court',points:8,phrase:'EOIR'},...a.evidence.filter(e=>e.id!=='general')]
   a.topics=a.evidence.map(e=>e.id)
  }
  items.push(a)
  if(items.length>=6)break
 }
 if(!items.length&&!future)throw new Problem('court-entries')
 return {items,future}
}
export async function collect(job,prev={},now=Date.now(),request=fetch){
 if(!jobs.includes(job))throw new Problem('source')
 const signal=AbortSignal.timeout(11500),base=new URL(job.url),headers={Accept:({xml:'application/rss+xml, application/atom+xml, application/xml, text/xml',json:'application/json',html:'text/html'})[job.type]}
 if(prev.etag)headers['If-None-Match']=prev.etag
 if(prev.modified)headers['If-Modified-Since']=prev.modified
 let url=job.url,res
 for(let i=0;i<3;i++){
  res=await request(url,{headers,signal,redirect:'manual'})
  if(![301,302,303,307,308].includes(res.status))break
  url=safe(res.headers.get('location'),[base.hostname],url)
  await res.body?.cancel()
  if(!url||new URL(url).pathname.replace(/\/$/,'')!==base.pathname.replace(/\/$/,'')||new URL(url).search!==base.search||i===2)throw new Problem('redirect')
 }
 const meta={http:res.status,contentType:res.headers.get('content-type')?.split(';')[0]||'',domain:new URL(url).hostname}
 if(res.status===304&&prev.lastSuccessAt&&(prev.etag||prev.modified))return {...meta,unchanged:true}
 if(res.status!==200){
  const val=res.headers.get('retry-after')
  const retry=val&&(/^\d+$/.test(val)?now+Number(val)*1000:Date.parse(val))
  await res.body?.cancel()
  throw new Problem('http',{...meta,retry})
 }
 const type=meta.contentType.toLowerCase()
 if(!(job.type==='xml'?/^(application|text)\/(rss\+|atom\+)?xml$/.test(type):type===(job.type==='json'?'application/json':'text/html')))throw new Problem('type',meta)
 if(+res.headers.get('content-length')>job.limit)throw new Problem('size',meta)
 const reader=res.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true})
 let raw='',n=0
 for(;;){
  const {done,value}=await reader.read()
  if(done)break
  n+=value.length
  if(n>job.limit){await reader.cancel();throw new Problem('size',meta)}
  raw+=decoder.decode(value,{stream:true})
 }
 raw+=decoder.decode()
 try{
  const parsed=await ({json:federal,xml:rss,html:job.key==='eoir'?court:bulletin})[job.type](raw,job,now)
  return {...parsed,...meta,bytes:n,etag:parsed.future?null:res.headers.get('etag'),modified:parsed.future?null:res.headers.get('last-modified')}
 }catch(e){throw new Problem(e instanceof Problem?e.code:'parse',meta)}
}

import {byId,norm} from './topics.js'
const eastern = new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'})
export function day(value=Date.now()){
 if(typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value))return validDay(value)?value:''
 return Number.isFinite(+new Date(value))?eastern.format(new Date(value)):''
}
export function validDay(s){
 return typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
}
export function dateLabel(s,lang=0,clock=false){
 if(!s)return ''
 const month=/^\d{4}-\d\d$/.test(s),plain=validDay(s)||month
 return new Date(month?s+'-01':s).toLocaleString(lang?'es-US':'en-US',{
  timeZone:plain?'UTC':'America/New_York',month:month?'long':'short',year:'numeric',day:month?undefined:'numeric',
  ...(clock&&!plain?{hour:'numeric',minute:'2-digit',timeZoneName:'short'}:{})})
}
export function published(item,now=Date.now()){
 return validDay(item.date)&&item.date<=day(now)&&(!item.publishedAt||Date.parse(item.publishedAt)<=now)
}
export const links={
 fr:'https://www.federalregister.gov/',uscis:'https://www.uscis.gov/newsroom/all-news',
 state:'https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html',
 eoir:'https://www.justice.gov/eoir/notices-and-press-releases',operations:'https://www.justice.gov/eoir/eoir-operational-status',
 forms:'https://www.uscis.gov/forms/all-forms',citizen:'https://www.uscis.gov/n-400/',asylum:'https://www.uscis.gov/i-589',
 status:'https://www.uscis.gov/case-status-redirect',court:'https://www.justice.gov/eoir/check-case-status',
 fraud:'https://www.uscis.gov/avoidscams',legal:'https://www.justice.gov/eoir/list-pro-bono-legal-service-providers'
}
export const issue={month:'2027-01',url:'https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-january-2027.html',role:'archive'}
export const kinds={notice:['Notice','Aviso'],proposal:['Proposed rule','Regla propuesta'],rule:['Published rule','Regla publicada'],
 correction:['Correction','Corrección'],announcement:['Announcement','Anuncio'],court:['Court announcement','Anuncio judicial'],
 reporting:['Reporting','Reportaje'],analysis:['Analysis','Análisis'],ruling:['Court decision','Decisión judicial']}
export function heading(a,l){return a.headings?.[l]||a.title}
export function preview(a,l){return a.summaries?.[l]||a.excerpt||''}
export function dedupe(items){
 const ids=new Set(),urls=new Set(),titles=new Map(),out=[]
 for(const a of items){
  const k=[a.kind,a.date,norm(a.title)].join('|'),other=titles.get(k)
  if(ids.has(a.id)||urls.has(a.url))continue
  ids.add(a.id);urls.add(a.url)
  if(other&&other.publisher!==a.publisher&&!a.doc&&!other.doc&&a.kind==='reporting'&&a.title.length>45&&
    !/correct|amend|court|tps|designation/i.test(a.title)&&other.title.trim().toLowerCase()===a.title.trim().toLowerCase()){
   other.related=[...(other.related||[]),{publisher:a.publisher,url:a.url}].slice(0,3);continue
  }
  const c={...a};titles.set(k,c);out.push(c)
 }
 return out
}
export function rank(a,selected,now){
 const age=Math.max(0,(Date.parse(day(now))-Date.parse(a.date))/86400000)
 return (a.pin?.reason&&Date.parse(a.pin.until)>now?100:0)+
 Math.max(0,...a.evidence.filter(x=>selected.includes(x.id)).map(x=>30+x.points))+
 Math.max(0,25-age)+(/\b(?:new edition|extends?|closure|suspension|termination|reopens?|registration period|fee schedule|changes? to)\b/i.test(a.title+' '+(a.headings?.[0]||''))?20:0)+
 (['analysis','reporting'].includes(a.kind)?6:15)-(/information collection|personnel|sworn in|appoints|paperwork reduction/i.test(a.title)?24:0)
}
export function filter(items,ids=[],all=false,latest=false,focus='',now=Date.now()){
 const direct=[],related=[]
 const other=new Set(ids.flatMap(id=>byId[id]?.related||[]))
 for(const item of items){
  if(!published(item,now))continue
  const hit=id=>item.topics.includes(id)
  if(focus&&!hit(focus))continue
  if(!ids.length||(all?ids.every(hit):ids.some(hit)))direct.push(item)
  else if(!all&&!focus&&item.topics.some(id=>other.has(id)))related.push(item)
 }
 const compare=(a,b)=>(latest?0:rank(b,ids,now)-rank(a,ids,now))||
 b.date.localeCompare(a.date)||(b.publishedAt||'').localeCompare(a.publishedAt||'')||a.id.localeCompare(b.id)
 return {direct:direct.sort(compare),related:related.sort(compare)}
}
// Conservative: for calendar-only records, the entire Eastern publication day
// must begin after the previous visit. No inferred time for same-day stories.
export function since(items,marker,now=Date.now()){
 const stamp=Date.parse(marker)
 if(!Number.isFinite(stamp)||stamp>=now)return 0
 const seen=new Set()
 for(const a of items){
  if(a.archive||a.initialImport!==false||!published(a,now)||!a.firstSeen)continue
  if(Date.parse(a.firstSeen)<=stamp||Date.parse(a.firstSeen)>now)continue
  if(a.publishedAt?Date.parse(a.publishedAt)>stamp:a.date>day(stamp))seen.add(a.id)
 }
 return seen.size
}

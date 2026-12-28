import {jobs,collect} from '../src/sources.js'
for(const job of jobs){
 try{
  const r=await collect(job),first=r.items[0]||r.issues?.[0]
  console.log(job.key,r.http,r.contentType,r.domain,r.bytes+' bytes',r.issues?.length??r.items.length,'parsed',
    first?.date||first?.month||'',first?.title||(first?'Visa Bulletin ('+first.role+' issue)':'No eligible items'))
 }catch(e){
  console.log(job.key,e.http||'no response',e.contentType||'unknown',e.domain||new URL(job.url).hostname,'0 parsed',e.code||e.name)
  process.exitCode=1
 }
}
console.log('EOIR announcements and operations are manual links. No production writes.')

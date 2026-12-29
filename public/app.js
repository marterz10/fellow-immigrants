import {groups,byId,search} from './topics.js'
import {filter,dateLabel,kinds,heading,preview,issue,links,day} from './core.js'
import {icon} from './icons.js'

const $=s=>document.querySelector(s),modal=$('#modal')
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const b=(action,html,cls='',attr='')=>`<button type="button" data-a="${esc(action)}" class="${cls}" ${attr}>${html}</button>`
const ext=(url,label,cls='')=>`<a href="${esc(url)}" class="${cls}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${label}${icon('external',16)}</a>`
const aria=text=>'aria-label="'+esc(text)+'"'
let lang=0,current='',opened='',limit=4,focusBefore=null,privateMode=false
let saved=[],persist=false,blocked=false,sessionOnly=false,toastTimer
const t=(en,es)=>lang?es:en
const date=(v,clock=false)=>v?dateLabel(v,lang,clock):t('No check yet','Sin revisión')
const popular=['asylum','work','green','citizen','family','court']
const symbols=['shield','work','card','star','family','court']
const label=id=>id==='citizen'?t('Citizenship','Ciudadanía'):byId[id].label[lang]
const form=id=>byId[id].forms.join(' · ')
const subjects=id=>[form(id),groups[byId[id].group].name[lang]].filter(Boolean).join(' · ')
const menuSVG='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>'
const backSVG='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>'
const names=()=>({sources:t('Sources & updates','Fuentes y actualizaciones'),saved:t('Saved news','Noticias guardadas'),privacy:t('Privacy','Privacidad'),tools:t('Official resources','Recursos oficiales'),menu:t('Menu','Menú'),bulletin:t('Visa Bulletin','Boletín de Visas')})
function readSaved(){
 try{
  // Retire the prior multi-case and visit settings. No new case state is written.
  for(const key of ['fi.interests','fi.visit'])localStorage.removeItem(key)
  const ids=JSON.parse(localStorage.getItem('fi.saved'))
  persist=Array.isArray(ids)
  return persist?ids.filter(x=>typeof x==='string'):[]
 }catch{blocked=true;return []}
}
saved=readSaved()
function toast(text){
 $('#toast').textContent=text
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3500)
}
function shell(){
 document.documentElement.lang=lang?'es':'en'
 $('#mast').innerHTML=`<div class="wrap bar">
 ${b('home','<img src="/mark.svg" alt="" width="43" height="38">Fellow Immigrants','brand')}
 <nav aria-label="${names().menu}">${['EN','ES'].map((x,i)=>b('lang:'+i,x,'lang',aria(i?'Español':'English')+' aria-pressed="'+(i===lang)+'"')).join('')}
 ${b('menu',menuSVG,'menu',aria(names().menu))}</nav></div>`
 $('#foot').innerHTML=`<nav>${['sources','tools','saved','privacy'].map(x=>b(x,names()[x],'link')).join('')}</nav>
 <p>${t('Independent news project. Not affiliated with the U.S. government. General information only. This is not legal advice. This site cannot check your case or determine your eligibility.','Proyecto informativo independiente, sin afiliación con el Gobierno de EE. UU. Esta página no ofrece asesoría legal ni puede consultar tu caso o determinar si cumples los requisitos.')}</p>`
}
const option=(id,short=false)=>b('case:'+id,`${short?'<span class="emblem">'+icon(symbols[popular.indexOf(id)],25)+'</span>':''}<span class="title">${esc(label(id))}<small>${esc(short?form(id)||t('Permanent residence','Tarjeta verde'):subjects(id))}</small></span>${icon('right',17)}`,'option')
function intro(){
 const independent=t('Independent U.S. immigration news','Noticias independientes de inmigración en EE. UU.')
 if(!current)return `<div class="sky"><div class="wrap intro">
 <div class="kicker"><span>${independent}</span><span class="compact">${t("Independent news","Noticias independientes")}</span></div><h1 tabindex="-1">${t('Choose your case','Elige tu caso')}</h1>
 ${b('find',icon('search',22)+t('Search by case or form number','Buscar por caso o formulario')+icon('down',17),'finder','aria-haspopup="dialog"')}
 </div></div>
 <div class="wrap choices">${popular.map(id=>option(id,true)).join('')}</div>`
 const item=byId[current]
 return `<section class="sky"><div class="wrap intro detail">
 ${b('home',backSVG+t('All cases','Todos los casos'),'back')}
 <div class="kicker">${esc(groups[item.group].name[lang])}</div>
 <h1 tabindex="-1">${esc(label(current))}</h1>
 <div class="caseinfo">${form(current)?'<strong>'+esc(form(current))+'</strong>':''}${b('find',t('Change case','Cambiar caso')+icon('down',16),'link')}</div>
 </div></section><div class="wrap resource">${resource(current)}</div>`
}
function resource(id){
 const g=byId[id].group
 if(g===9||id==='consular'||id==='nvc')return b('bulletin',icon('calendar')+names().bulletin+icon('right',16),'link')
 const [url,name]=id==='citizen'||['oath','civics','citinterview'].includes(id)?[links.citizen,t('USCIS naturalization information','Naturalización en USCIS')]:
 ['asylum','affirmative','defensive','interview'].includes(id)?[links.asylum,t('USCIS asylum information','Información de asilo de USCIS')]:
 g===10?[links.eoir,t('Official court notices','Avisos oficiales de la corte')]:
 [links.forms,t('Find an official USCIS form','Buscar un formulario de USCIS')]
 return ext(url,name)+(g===10?ext(links.operations,t('Court operations','Funcionamiento de las cortes')):'')
}
function frame(){
 shell()
 $('#page').innerHTML=intro()+'<section id="news" class="wrap"></section>'
 paint()
}
function home(){
 current='';opened='';limit=4
 frame();window.scrollTo(0,0);$('h1').focus({preventScroll:true})
}
function choose(id){
 if(!Object.hasOwn(byId,id))return
 if(!current)try{history.pushState({detail:true},'')}catch{}
 current=id;opened=null;limit=5
 frame();window.scrollTo(0,0);$('h1').focus({preventScroll:true})
}
window.addEventListener('popstate',()=>{if(modal.open)modal.close();home()})
window.addEventListener('pageshow',e=>{if(e.persisted){if(modal.open)modal.close();home();load()}})
function dialog(title,content,cls=''){
 if(!modal.open)focusBefore=document.activeElement
 modal.className=cls
 modal.innerHTML=`<header><h2 id="modalTitle">${esc(title)}</h2>${b('close',icon('x',23),'close',aria(t('Close','Cerrar')))}</header><div class="inside">${content}</div>`
 if(!modal.open)modal.showModal()
 else modal.querySelector('.close').focus()
}
modal.addEventListener('close',()=>{if(modal.open)return;modal.replaceChildren();if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true})})
modal.addEventListener('click',e=>{if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()})
function picker(){
 dialog(t('Find your case','Busca tu caso'),`<label class="query">${icon('search',21)}<input id="query" type="search" autocomplete="off" spellcheck="false" autocapitalize="off" aria-labelledby="modalTitle" placeholder="${t('Asylum, N-400, work permit…','Asilo, N-400, permiso de trabajo…')}"></label>
 <div id="results"></div>`,'picker')
 const q=$('#query')
 q.oninput=results;results();q.focus()
}
function results(){
 const q=$('#query').value.trim(),matches=q?search(q):[]
 $('#results').innerHTML=q?(matches.map(x=>option(x.id)).join('')||`<p>${t('No case found. Try a form number or a shorter word.','No encontramos ese caso. Prueba con un número de formulario o una palabra más corta.')}</p>`):
 groups.map(g=>`<details><summary>${esc(g.name[lang])}${icon('down',18)}</summary>${g.list.map(item=>option(item.id)).join('')}</details>`).join('')
 $('#results').scrollTop=0
}
document.addEventListener('keydown',e=>{
 if(!modal.open&&e.key==='/'&&!e.metaKey&&!e.ctrlKey){e.preventDefault();picker();return}
 if(!modal.open||!$('#query'))return
 if(e.key==='Enter'&&e.target===$('#query')&&$('#query').value.trim()){
  e.preventDefault();$('#results .option')?.click()
 }
 if(['ArrowDown','ArrowUp'].includes(e.key)){
  const list=[$('#query'),...Array.from(modal.querySelectorAll('summary,.option')).filter(n=>n.offsetHeight)]
  const i=list.indexOf(document.activeElement)
  if(i>=0){e.preventDefault();list[Math.max(0,Math.min(list.length-1,i+(e.key==='ArrowUp'?-1:1)))].focus()}
 }
})

let data=null,last=0,pending=null,offline=false,busy=false,failures=0,retryTimer
function status(s){
 if(s.status==='automatic'&&(!s.lastSuccessAt||Date.now()-Date.parse(s.lastSuccessAt)>(s.intervalMinutes===120?180:90)*60000))return 'delayed'
 return s.status
}
function notice(){
 if(offline)return `<div class="warning" role="status">${data?t('Showing an earlier feed. Refresh failed.','Se muestra una versión anterior. Falló la actualización.'):t('Could not load the news. Retrying automatically.','No se pudieron cargar las noticias. Volveremos a intentarlo.')} ${data?date(data.generatedAt,true):''} ${b('retry',t('Retry','Reintentar'),'link')}</div>`
 if(!data)return `<p role="status">${t('Loading news…','Cargando noticias…')}</p>`
 const active=data.sources.filter(x=>status(x)==='automatic')
 const stamp=active.map(s=>s.lastSuccessAt).sort().at(-1)
 const partial=active.length!==data.sources.length
 const msg=!active.length?t('Updates pending','Actualizaciones pendientes'):partial?t('Partial coverage','Cobertura parcial'):t('Sources checked','Fuentes revisadas')
 return b('sources',`<i class="${partial?'amber':''}"></i>${msg}${icon('right',14)}`,'health',aria(msg+(stamp?' · '+date(stamp,true):'')))
}
const isArchive=a=>a.archive||Date.parse(day())-Date.parse(a.date)>60*86400000
function story(a){
 const isOpen=opened===a.id,orig=lang&&!a.headings?.[lang]&&a.language==='en'
 const h=heading(a,lang),blurb=preview(a,lang),marked=saved.includes(a.id)
 const archive=isArchive(a)
 const topics=a.topics.filter(id=>Object.hasOwn(byId,id)&&id!=='general').map(label)
 const dates=[[t('Source updated','Fuente actualizada'),a.updated],[t('Stated effective date','Fecha de vigencia indicada'),a.effective],[t('Comments close','Fin de comentarios'),a.comments]]
 return `<article>
 ${b('open:'+a.id,`<span class="meta"><b>${esc(a.publisher)}</b> · ${kinds[a.kind]?.[lang]||''} · <time datetime="${esc(a.date)}">${date(a.date)}</time>${archive?' · '+t('Archive','Archivo'):''}${orig?' · Original en inglés':''}</span>
 <span class="headline" lang="${orig?'en':lang?'es':'en'}">${esc(h).replace(/\b(?:EB|H|N|I|DS)-\d+[a-z]*\b/gi,'<span class="formcode">$&</span>')}</span>${icon('down',20)}`,'story','aria-expanded="'+isOpen+'"')}
 ${isOpen?`<div class="reader">
 ${blurb?`<p lang="${a.provenance==='publisher'?'en':lang?'es':'en'}">${esc(blurb)}</p><small>${a.provenance==='editor'?t('Summary by Fellow Immigrants','Resumen de Fellow Immigrants'):t('Excerpt from ','Extracto en inglés de ')+esc(a.publisher)}</small>`:'<p>'+t('Only the original headline is available. Open the source for the full text.','Solo está disponible el título original. Consulta el texto completo en la fuente.')+'</p>'}
 ${a.title!==h?`<p class="fine">${t('Original title','Título original')} · <span lang="en">${esc(a.title)}</span></p>`:''}
 ${topics.length?'<p class="fine">'+t('Topics','Temas')+' · '+esc(topics.join(', '))+'</p>':''}
 ${dates.filter(x=>x[1]).map(([s,d])=>'<p class="fine">'+s+' · '+date(d)+'</p>').join('')}
 ${a.effectUnknown?'<p class="caution">'+t('Current effect not verified.','Vigencia actual sin verificar.')+'</p>':''}
 <div class="actions">${ext(a.url,t('Read original','Ver original')+' · EN','primary')}
 ${b('save:'+a.id,icon('save',20,marked),'icon',aria(marked?t('Remove saved story','Quitar de guardados'):t('Save','Guardar')))}
 ${b('share:'+a.id,icon('share'),'icon',aria(t('Share original','Compartir original')))}</div>
 <small>${t('General news only. We cannot tell how this affects an individual case.','Información general. No podemos determinar cómo afecta a un caso individual.')}</small>
 </div>`:''}</article>`
}
function paint(){
 const el=$('#news')
 const rows=filter(data?.items||[],current?[current]:[],false,true).direct
 if(current&&opened===null&&rows.length)opened=rows[0].id
 const dates=data?.items.map(x=>x.date).sort()||[]
 const healthy=data?.sources.some(x=>x.source!=='state'&&status(x)==='automatic')
 const empty=!data?'':`<div class="empty"><p>${!healthy||offline?t('Coverage is incomplete. No matching stories in the available feed.','La cobertura está incompleta. No hay noticias sobre este tema en la lista disponible.'):t('No matching updates in the sources we checked.','No hay novedades sobre este tema en las fuentes revisadas.')}</p>
 ${dates.length?'<small>'+t('Feed dates','Fechas de las noticias')+' · '+date(dates[0])+' – '+date(dates.at(-1))+'</small>':''}
 <p>${t('This does not tell you whether your own case has changed.','Esto no indica si hubo cambios en tu caso personal.')}</p>${b('tools',names().tools+icon('right',16),'link')}</div>`
 el.innerHTML=`<div class="sectionhead"><h2>${rows.length&&rows.every(isArchive)?t('From the archive','Del archivo'):t('Latest news','Últimas noticias')}</h2>${notice()}</div>
 ${pending?b('new',t('Show new stories','Ver noticias nuevas'),'more'):''}
 ${rows.slice(0,limit).map(story).join('')||empty}
 ${rows.length>limit?b('more',t('Show older news','Ver noticias anteriores')+icon('down',16),'more'):''}`
}
function diagnostics(){
 const labels={automatic:t('Checked','Revisada'),delayed:t('Delayed','Con retraso'),waiting:t('Waiting','En espera'),unavailable:t('Unavailable','No disponible')}
 const groups=[['Federal Register',links.fr,'agencies terms asylum work residence employment'],['USCIS',links.uscis,'uscis'],['EOIR',links.eoir,'eoir'],[names().bulletin,links.state,'state']]
 const titles={agencies:t('Agencies','Agencias'),terms:t('Keyword','Palabra clave'),asylum:'I-589',work:'I-765',residence:'I-485',employment:'H-1B',uscis:'RSS',eoir:t('Court notices','Avisos de la corte'),state:t('Issue links','Enlaces a ediciones')}
 const info=s=>{
  const reason=s.http===403?t('The publisher declined the request.','La fuente rechazó la solicitud.'):s.error?.startsWith('rss-')||s.error==='format'?t('We could not verify the feed format.','No pudimos verificar el formato de la fuente.'):s.error?t('The last check failed.','Falló la última revisión.'):''
  return `<div class="stat"><b>${titles[s.source]}</b> · ${labels[status(s)]}<br>
  ${t('Last attempt','Último intento')} · ${date(s.lastAttemptAt,true)}<br>
  ${t('Last success','Última revisión exitosa')} · ${date(s.lastSuccessAt,true)}
  ${s.latestPublication?'<br>'+t('Latest publication','Última publicación')+' · '+date(s.latestPublication):''}
  ${s.issues?.length?'<br>'+s.issues.map(x=>date(x)).join(', '):''}
  ${reason?'<br>'+reason+' '+esc(s.error):''}
  ${s.retryAt?'<br>'+t('Retry after','Reintento a partir de')+' '+date(s.retryAt,true):''}</div>`
 }
 dialog(names().sources,`<p>${t('Main sources are scheduled every 30 minutes. Four extra searches run every two hours each. Times are Eastern. Coverage is limited to recent results.','Las fuentes principales se revisan cada 30 minutos. Hay cuatro búsquedas adicionales cada dos horas. Horario del este. La cobertura se limita a resultados recientes.')}</p>
 ${offline?'<p>'+t('Refresh failed. These are previous results.','Falló la actualización. Estos son resultados anteriores.')+'</p>':''}
 ${groups.map(([name,url,keys])=>{
  const checks=(data?.sources||[]).filter(s=>keys.split(' ').includes(s.source))
  const state=checks.length?['unavailable','delayed','waiting','automatic'].find(id=>checks.some(s=>status(s)===id)):'waiting'
  return `<details><summary>${name}<small>${labels[state]}</small>${icon('down',16)}</summary>${checks.map(info).join('')}${ext(url,t('Visit source','Visitar fuente'))}</details>`
 }).join('')}
 <p>${t('Archived stories and court operations links are maintained manually. A successful check may find no new articles.','Las noticias del archivo y los enlaces al funcionamiento de las cortes se mantienen manualmente. Una revisión exitosa puede no encontrar noticias nuevas.')}</p>
 ${b('retry',icon('refresh',17)+t('Reload feed','Actualizar noticias'),'link') }`,'sources')
}
function tools(){
 dialog(names().tools,`<div class="toolset">${ext(links.status,t('USCIS case status','Estatus del caso en USCIS'))}
 ${ext(links.forms,t('USCIS forms directory','Formularios de USCIS'))}
 ${ext(links.court,t('Immigration court case information','Consulta de casos de inmigración'))}
 ${ext(links.operations,t('Court operations','Funcionamiento de las cortes'))}
 ${ext(links.fraud,t('Avoid immigration scams','Evitar estafas migratorias'))}
 ${ext(links.legal,t('Free legal help directory','Directorio de ayuda legal gratuita'))}</div>`)
}
function bulletin(){
 const checked=!offline&&data?.sources.some(s=>s.source==='state'&&status(s)==='automatic')
 dialog(names().bulletin,`<p>U.S. Department of State</p>
 ${checked?'':'<p>'+t('Automatic checks are unavailable. Confirm the latest issue with the department.','No se pudo verificar la edición actual. Confírmala con el Departamento de Estado.')+'</p>'}
 <div class="toolset">${(data?.issues.length?data.issues:[issue]).map(i=>ext(i.url,date(i.month)+' · '+(!checked||i.role==='archive'?t('Archive','Archivo'):i.role==='current'?t('Current','Actual'):t('Upcoming','Próxima')))).join('')}
 ${ext(links.state,t('Check all bulletins','Consultar todos los boletines'))}</div>`)
}

function privacy(){
 dialog(names().privacy,`<p>${t('Searches and your current case stay in this tab. They are never sent with a request or saved as a preference. This site can keep a copy of the public feed for loading failures. Cloudflare receives normal hosting requests.','Tu búsqueda y el tema que consultas quedan en esta pestaña. No se envían al servidor ni se guardan como preferencias. Podemos conservar una copia de las noticias públicas si falla la conexión. Cloudflare recibe solicitudes normales de alojamiento.')}</p>
 <p>${t('Anyone using this browser may see saved stories. Private sessions hide previous bookmarks and keep new ones in memory.','Quien use este navegador puede ver las noticias guardadas. Una sesión privada oculta los marcadores anteriores y mantiene los nuevos en memoria.')}</p>
 ${blocked?'<p>'+t('Storage blocked. Use browser settings to clear previous data.','Almacenamiento bloqueado. Usa la configuración del navegador para borrar datos anteriores.')+'</p>':''}
 <div class="toolset">${b('private',privateMode?t('End private session','Terminar sesión privada'):t('Start private session','Iniciar sesión privada'))}${b('wipe',t('Clear this device','Borrar datos del dispositivo'))}</div>`)
}
function bookmark(id){
 saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id]
 if(persist&&!privateMode)try{localStorage.setItem('fi.saved',JSON.stringify(saved))}catch{blocked=true}
 toast(blocked?t('Device storage unavailable','Almacenamiento no disponible'):saved.includes(id)?t('Story saved','Noticia guardada'):t('Bookmark removed','Marcador eliminado'))
 paint()
}
async function share(a){
 try{if(navigator.share)return await navigator.share({url:a.url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(a.url);toast(t('Original link copied','Enlace original copiado'))}
 catch{dialog(t('Copy link','Copiar enlace'),`<input readonly aria-labelledby="modalTitle" value="${esc(a.url)}">`);modal.querySelector('input').select()}
}
function focusAction(a){
 const el=Array.from(document.querySelectorAll('main [data-a]')).find(n=>n.dataset.a===a)
 el?.focus({preventScroll:true})
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('button[data-a]')
 if(!button)return
 const [action,...rest]=button.dataset.a.split(':'),id=rest.join(':')
 const close=()=>{if(modal.open)modal.close()}
 switch(action){
  case 'menu':return dialog(names().menu,`<nav class="toolset">${['saved','bulletin','tools','sources','privacy'].map(k=>b(k,names()[k]+icon('right',17))).join('')}</nav>`)
  case 'home':close();if(current&&history.state?.detail)history.back();else home();return
  case 'lang':lang=Number(id);frame();return
  case 'find':return picker()
  case 'case':close();return choose(id)
  case 'close':return close()
  case 'sources':return diagnostics()
  case 'tools':return tools()
  case 'bulletin':return bulletin()
  case 'privacy':return privacy()
  case 'private':privateMode=!privateMode;saved=privateMode?[]:readSaved();sessionOnly=false;paint();return privacy()
  case 'wipe':
   saved=[];persist=false;sessionOnly=false
   try{for(const k of ['fi.interests','fi.visit','fi.saved'])localStorage.removeItem(k)}catch{blocked=true}
   try{await caches.delete(cacheName)}catch{}
   close();toast(blocked?t('Check browser storage settings','Revisa la configuración del navegador'):t('Cleared','Datos borrados'));return home()
  case 'saved':{
   const items=filter((data?.items||[]).filter(a=>saved.includes(a.id)),[],false,true).direct
   return dialog(names().saved,items.length?`<div class="toolset">${items.map(a=>b('read:'+a.id,esc(heading(a,lang))+icon('right',16))).join('')}</div>`:'<p>'+t('No bookmarks in the available news. Open a story to save it.','No hay marcadores en las noticias disponibles. Abre una noticia para guardarla.')+'</p>')
  }
  case 'read':
   close();current='';limit=data.items.length;opened=id;frame()
   if(history.state?.detail)history.replaceState(null,'')
   focusAction('open:'+id);document.activeElement.scrollIntoView({block:'start'});return
  case 'save':
   if(persist||sessionOnly||privateMode||blocked||saved.includes(id))return bookmark(id)
   return dialog(t('Save this story?','¿Guardar esta noticia?'),`<p>${t('Other people using this browser can see bookmarks saved on this device.','Otras personas que usen este navegador podrán ver los marcadores guardados aquí.')}</p><div class="toolset">${b('memory:'+id,t('This visit only','Solo esta visita'))}${b('device:'+id,t('Save on device','Guardar en el dispositivo'))}</div>`)
  case 'memory':case 'device':close();sessionOnly=action==='memory';persist=!sessionOnly;return bookmark(id)
  case 'share':return share(data.items.find(a=>a.id===id))
  case 'open':opened=opened===id?'':id;paint();focusAction('open:'+id)
   if(document.activeElement.getBoundingClientRect().top<0)document.activeElement.scrollIntoView({block:'start'})
   return
  case 'more':{
   const at=$$('article').length
   limit+=6;paint();$$('article')[at]?.querySelector('button').focus({preventScroll:true});return
  }
  case 'new':data=pending;pending=null;opened='';paint();return
  case 'retry':close();return load(true)
 }
})
function $$(selector){return Array.from(document.querySelectorAll(selector))}
const cacheName='fi-public-v2'
const valid=d=>d&&Array.isArray(d.items)&&Array.isArray(d.issues)&&Array.isArray(d.sources)&&Number.isFinite(Date.parse(d.generatedAt))&&
 d.items.every(a=>Array.isArray(a.topics)&&typeof a.title==='string'&&typeof a.id==='string'&&/^https:\/\//.test(a.url))&&
 d.issues.every(i=>/^https:\/\/travel\.state\.gov\//.test(i.url))
async function backup(value){
 try{
  if(privateMode||!('caches' in window))return
  const cache=await caches.open(cacheName)
  if(value)return await cache.put('/api/feed',new Response(JSON.stringify(value)))
  const cached=await (await cache.match('/api/feed'))?.json()
  if(valid(cached)&&Date.now()-Date.parse(cached.generatedAt)<86400000)return cached
 }catch{}
}
async function load(force=false){
 if(busy||!force&&(document.hidden||Date.now()-last<120000))return
 busy=true;clearTimeout(retryTimer)
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000)
 try{
  const response=await fetch('/api/feed',{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
  if(!response.ok)throw Error()
  const d=await response.json()
  if(!valid(d))throw Error()
  if(d.sources.some(s=>s.error==='storage')&&(!data||data.items.length>d.items.length)){
   const cached=data||await backup()
   if(cached&&cached.items.length>d.items.length){data=cached;throw Error()}
  }
  // Keep the reader's position if the new edition contains insertions.
  if(data&&d.items.some(x=>!data.items.some(y=>y.id===x.id))&&(opened||scrollY>200)){
   pending=d
   data={...d,items:d.items.filter(x=>data.items.some(y=>y.id===x.id))}
  }else{data=d;pending=null}
  last=Date.now();offline=false;failures=0
  if(!d.sources.some(s=>s.error==='storage'))void backup(d)
 }catch{
  offline=true
  if(!data)data=await backup()||null
  last=0
  retryTimer=setTimeout(()=>load(),[3500,15000,60000,150000][Math.min(failures++,3)])
 }finally{
  clearTimeout(timer);busy=false
  const active=$('#news').contains(document.activeElement)?document.activeElement.dataset.a:null
  paint()
  if(active)focusAction(active)
  if(modal.open&&modal.className==='sources')diagnostics()
 }
}
frame();load(true)
setInterval(()=>load(),180000)
window.addEventListener('online',()=>load(true))
window.addEventListener('focus',()=>load())
document.addEventListener('visibilitychange',()=>load())

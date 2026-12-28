import {topics,groups,search,byId} from './topics.js'
import {filter,since,dateLabel,links,issue,kinds,heading,preview,day} from './core.js'
import {icon,flag} from './icons.js'
import {art,capitol} from './art.js'
const $=s=>document.querySelector(s)
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const dlg=$('#modal'), t=(a,b)=>lang?b:a
let lang=0, view='news', mode='all', all=false, latest=false, sub='', limit=6
let lastLoadBeforePending=0
let data={items:[],sources:[],issues:[issue]},pending=null,busy=false,offline=false,last=0,opened=new Set(),draft,origin
let selected=[],saved=[],remember=false,persist=false,privateMode=false,blocked=false
const storageKeys=['fi.interests','fi.saved','fi.visit']
function get(key){
 try{const list=JSON.parse(localStorage.getItem(key));return Array.isArray(list)?list.filter(x=>typeof x==='string'):null}
 catch{blocked=true;return null}
}
function store(key,list){
 if(privateMode)return
 try{if(list===null)localStorage.removeItem(key);else localStorage.setItem(key,JSON.stringify(list))}
 catch{blocked=true;notify(t('Device storage unavailable. Changes last only on this page.','No hay almacenamiento. Los cambios solo duran en esta página.'))}
}
const remembered=get(storageKeys[0]),bookmarks=get(storageKeys[1])
let prior=get(storageKeys[2])?.[0]||null,visits=!!prior
function completeVisit(){
 if(visits&&!privateMode&&!offline&&last&&!pending){
  const previous=get(storageKeys[2])?.[0]
  if(previous&&Date.parse(previous)<last)store(storageKeys[2],[new Date(last).toISOString()])
 }
}
window.addEventListener('pagehide',completeVisit)
if(remembered){remember=true;selected=remembered.filter(id=>Object.hasOwn(byId,id));if(selected.length)mode='my'}
if(bookmarks){persist=true;saved=bookmarks}
const btn=(action,text,cls='',opts='')=>`<button type="button" class="${cls}" data-a="${esc(action)}" ${opts}>${text}</button>`
const label=(a)=>`aria-label="${esc(a)}" title="${esc(a)}"`
const pressed=on=>`aria-pressed="${!!on}"`
const ext=(url,text,cls='')=>`<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${text} ${icon('external',15)}</a>`
const date=(s,clock=false)=>s?dateLabel(s,lang,clock):t('None yet','Sin datos')
const names=()=>({news:t('News','Noticias'),topics:t('Topics','Temas'),saved:t('Saved','Guardados'),sources:t('Sources','Fuentes')})
const allNews=()=>t('All news','Todas las noticias'), my=()=>t('My topics','Mis temas')
const priv=()=>t('Privacy on this device','Privacidad en este dispositivo')
const short=()=>({asylum:t('Pending asylum','Asilo pendiente'),work:t('Work permits','Permisos de trabajo'),citizen:t('Citizenship','Ciudadanía'),green:t('Green cards','Residencia permanente'),family:t('Family petitions','Peticiones familiares'),tps:'TPS',court:t('Immigration court','Corte de inmigración'),visitor:t('Visitor visas','Visas de turista'),bulletin:t('Visa Bulletin','Boletín de Visas')})
const topicName=id=>short()[id]||byId[id].label[lang]
const quick=['asylum','work','citizen','green','family','tps','court','visitor','bulletin']
const glyph=['shield','work','star','card','family','folder','court','world','calendar']
function nav(keys){
 return keys.map(k=>btn(k,icon(k==='saved'?'save':k)+names()[k],view===k?'active':'',view===k?'aria-current="page"':'')).join('')
}
function chrome(){
 document.documentElement.lang=lang?'es':'en'
 $('#mast').innerHTML=`<div class="wrap mast"><div class="brand">
 ${btn('news',`<img src="/mark.svg" width="53" height="47" alt="">Fellow Immigrants`,'logo')}
 <div class="tagline">${t('U.S. immigration news in plain language.','Noticias de inmigración de EE. UU. en lenguaje claro.')}</div></div>
 <div class="independent">${flag}${t('Independent','Independiente')}</div>
 <nav>${nav(['news','saved','sources'])}</nav>
 <div class="language">${['EN','ES'].map((s,i)=>btn('lang:'+i,s,lang===i?'chosen':'',label(i?'Español':'English')+' '+pressed(lang===i))).join('')}</div></div>`
 $('#mobile').innerHTML=nav(['news','topics','saved','sources'])
 $('#foot').innerHTML=`<p>${t('Independent news project. Not affiliated with the U.S. government. General information only. This is not legal advice. This site cannot check your case or determine your eligibility.','Proyecto informativo independiente, sin afiliación con el Gobierno de EE. UU. Esta página no ofrece asesoría legal ni puede consultar tu caso o determinar si cumples los requisitos.')}</p>${btn('privacy',icon('lock',16)+priv())}`
}
function left(){
 const list=[...new Set([...quick,...selected])]
 const row=(id,i)=>btn('topic:'+id,icon(glyph[i]||'folder')+esc(topicName(id))+(selected.includes(id)&&mode==='my'?icon('x',16):''),'row',pressed(selected.includes(id)&&mode==='my'))
 return `<aside class="left">
 <h2>${names().topics}</h2>
 ${btn('all',icon('news')+allNews(),'row',pressed(mode==='all'&&view==='news'))}
 ${btn('my',icon('star')+my()+(selected.length?`<small>${selected.length}</small>`:''),'row',pressed(mode==='my'&&view==='news'))}
 <div class="line"></div><h3 class="eyebrow">${t('Popular topics','Temas populares')}</h3>
 ${list.map(row).join('')}
 ${btn('topics',icon('topics')+t('Browse all topics','Ver todos los temas')+icon('right',16),'browse')}
 <div class="sideprivacy">${btn('privacy',icon('lock',17)+(privateMode?t('Private session','Sesión privada'):priv()))}
 <p>${t('Your searches and topic choices stay on this device.','Tus búsquedas y los temas que elijas se quedan en este dispositivo.')}</p></div></aside>`
}
function bulletin(){
 const issues=data.issues.length?data.issues:[issue]
 const st=data.sources.find(s=>s.source==='state')
 const current=st?.status==='automatic'&&!offline
 return `<section class="bulletin">${capitol}<h2>${topicName('bulletin')}</h2>
 <span>${t('U.S. Department of State','Departamento de Estado')}</span>
 ${issues.map(i=>ext(i.url,`<span>${date(i.month)}</span><small>${current&&i.role!=='archive'?(i.role==='current'?t('Current','Actual'):t('Upcoming','Próximo')):t('Issue','Edición')}</small>`)).join('')}
 ${ext(links.state,t('All bulletins','Todos los boletines'),'smallink')}</section>`
}
function resources(ids=[]){
 const set=new Set(['forms'])
 if(ids.some(id=>byId[id].group===0))set.add('asylum')
 if(ids.some(id=>byId[id].group===5))set.add('citizen')
 if(ids.some(id=>byId[id].group===10))set.add('court')
 if(ids.some(id=>[8,9].includes(byId[id].group)))set.add('state')
 const labels={forms:t('USCIS forms directory','Formularios de USCIS'),asylum:t('Form I-589 · Asylum','Formulario I-589 · Asilo'),citizen:t('Form N-400 · Citizenship','Formulario N-400 · Ciudadanía'),court:t('EOIR court information','Información de EOIR'),state:topicName('bulletin')}
 return `<section class="box links"><h2>${t('Official resources','Recursos oficiales')}</h2>${[...set].reverse().map(k=>ext(links[k],labels[k])).join('')}</section>`
}
function tools(){
 return `<section class="box links"><h2>${t('Official case tools','Herramientas oficiales')}</h2>
 ${ext(links.status,t('USCIS case status','Estatus del caso en USCIS'))}
 ${ext(links.court,t('EOIR court information','Información judicial de EOIR'))}
 ${ext(links.fraud,t('Avoid immigration scams','Evitar estafas migratorias'))}
 ${ext(links.legal,t('Free legal help directory','Directorio de ayuda legal gratuita'))}</section>`
}
function status(s){
 return ({waiting:t('Waiting for first check','En espera del primer control'),automatic:t('Automatic','Automática'),delayed:t('Delayed','Con retraso'),unavailable:t('Unavailable','No disponible'),manual:'Manual',link:t('Link only','Solo enlace')})[s]
}
function groupsOfSources(){
 return ['USCIS','Federal Register',t('Department of State','Departamento de Estado'),'EOIR'].map((name,i)=>{
  const keys=[['uscis'],['agencies','terms'],['state'],[]][i]
  const checks=keys.map(k=>data.sources.find(s=>s.source===k)||{source:k,status:'waiting'})
  const state=offline&&keys.length?'unavailable':['unavailable','delayed','waiting','automatic'].find(k=>checks.some(s=>s.status===k))||'manual'
  return {name,url:[links.uscis,links.fr,links.state,links.eoir][i],checks,state}
 })
}
function right(){
 return `<aside class="right">${bulletin()}
 <section class="box"><h2>${t('Source status','Estado de las fuentes')}</h2>
 ${groupsOfSources().map(g=>`<div class="status"><span>${g.name}</span><small class="${g.state}">${g.state==='waiting'?t('Waiting','En espera'):status(g.state)}</small></div>`).join('')}
 ${btn('sources',t('View all sources','Ver todas las fuentes')+icon('arrow',16),'smallink')}</section>
 ${tools()}</aside>`
}
function diagnostics(){
 const notes=[t('All News RSS candidate. Access may be blocked.','Fuente RSS de noticias. El acceso puede estar bloqueado.'),
 t('Two searches of published documents. Each reads up to 10 results.','Dos búsquedas de documentos publicados, con hasta 10 resultados por consulta.'),
 t('Visa Bulletin issue links only. No personal cutoff calculations.','Solo enlaces a ediciones del Boletín de Visas. No calculamos fechas personales.'),
 t('The index did not expose dated entries. Confirm court operations directly.','El índice no mostró entradas con fecha. Confirma el funcionamiento de la corte directamente.')]
 return `<h1>${names().sources}</h1><p>${t('Checks scheduled about every 30 minutes. Each search covers a limited set of recent results. Times are Eastern.','Hay revisiones programadas cada 30 minutos aproximadamente. Cada búsqueda cubre un número limitado de resultados recientes. Horario del este.')}</p>
 ${groupsOfSources().map(({name,url,checks,state},i)=>`<section class="box diagnostic"><h2>${ext(url,name)}</h2><p>${notes[i]}</p>
 ${checks.map(s=>`<div class="status"><b>${({agencies:t('Agency search','Por agencia'),terms:t('Keyword search','Por término'),uscis:'RSS',state:topicName('bulletin')})[s.source]}</b><small class="${s.status}">${status(s.status)}</small></div>
 <dl>${[[t('Last attempt','Último intento'),date(s.lastAttemptAt,true)],[t('Last success','Último éxito'),date(s.lastSuccessAt,true)],
 [i===2?t('Issue months','Meses del boletín'):t('Latest publication','Última publicación'),s.issues?.length?s.issues.map(x=>date(x)).join(', '):date(s.latestPublication)],
 ...(s.retryAt?[[t('Next retry after','Nuevo intento a partir de'),date(s.retryAt,true)]]:[])].map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`).join('')}
 ${i===3?`<p>EOIR · Manual</p>${ext(links.operations,t('Court operations','Funcionamiento de las cortes'))} · ${status('link')}`:''}</section>`).join('')}
 <section class="box"><h2>${t('Editorial archive','Archivo editorial')} · Manual</h2><p>${t('Selected and summarized by Fellow Immigrants. Manual items do not count as automatic checks.','Fellow Immigrants selecciona y resume estas notas. No cuentan como revisiones automáticas.')}</p></section>
 ${btn('retry',icon('refresh')+t('Reload status','Volver a cargar'),'outline')}${btn('all',allNews(),'outline')}`
}


function freshness(){
 if(offline)return [t('Could not reload. Showing available content.','No se pudo actualizar. Se muestra lo disponible.'),true]
 if(!data.sources.length)return [t('Loading news…','Cargando noticias…')]
 const fresh=data.sources.filter(s=>s.status==='automatic'), times=data.sources.map(s=>s.lastSuccessAt).filter(Boolean).sort()
 if(data.sources.every(s=>s.status==='waiting'))return [t('Waiting for the first source check','En espera de la primera revisión')]
 if(!fresh.length)return [t('Automatic checks unavailable or delayed','Revisiones automáticas no disponibles o con retraso')+(times.length?' · '+date(times.at(-1),true):''),true]
 const time=date(times.at(-1),true)
 if(fresh.length<data.sources.length)return [t('Partial coverage','Cobertura parcial')+' · '+t('Last success ','Última revisión exitosa ')+time,true]
 return [t('Last checked ','Última revisión ')+time]
}
function notice(){
 const [msg,warn]=freshness()
 return `<div class="notice ${warn?'warn':''}">${icon(warn?'info':'clock',16)}<span>${msg}</span>
 ${offline?btn('retry',t('Retry','Reintentar')):btn('sources',t('Details','Detalles'))}</div>`
}
function tagName(id,a){
 const phrase=a.evidence.find(e=>e.id===id)?.phrase
 return byId[id].forms.includes(phrase)?phrase:topicName(id)
}
function card(a,i){
 const open=opened.has(a.id),save=saved.includes(a.id),original=lang&&!a.headings[lang]&&a.language==='en',excerpt=preview(a,lang)
 const h=heading(a,lang),ids=a.topics
 const evidence=a.evidence.map(e=>topicName(e.id)+(e.phrase?' ('+e.phrase+')':'')).join(' · ')
 const tags=[...new Set(ids.flatMap(id=>id==='general'&&ids.length===1?[t('Immigration','Inmigración')]:[topicName(id),tagName(id,a)]))].slice(0,3)
 const details=`<div class="reader" id="story-${i}">
 <h3>${t('What the source says','Qué dice la fuente')}</h3>
 ${excerpt?`<p class="fine">${a.provenance==='editor'?t('Summary by Fellow Immigrants','Resumen de Fellow Immigrants'):t('Publisher excerpt','Extracto de la fuente')} · ${esc(a.publisher)}</p>`:''}
 ${a.title!==h?`<p lang="en"><small>${t('Original title','Título original')} · EN</small><br>${esc(a.title)}</p>`:''}
 ${!excerpt?`<p>${t('Only the original headline is available. Read the source for details.','Solo está disponible el título original. Consulta los detalles en la fuente.')}</p>`:''}
 <h3>${t('Why this appears','Por qué aparece')}</h3><p>${esc(evidence)}</p>
 <dl>${[[t('Published','Publicación'),a.date],[t('Updated by source','Actualización de la fuente'),a.updated],
 [t('Stated effective date','Fecha de vigencia indicada'),a.effective],[t('Comments close','Fin de comentarios'),a.comments]].filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${date(v)}</dd>`).join('')}</dl>
 ${a.related?.map(x=>ext(x.url,esc(x.publisher))).join('')||''}
 <p class="fine">${t('General news only. We cannot tell how this affects an individual case.','Información general. No podemos determinar cómo afecta a un caso individual.')}</p></div>`
 const more=btn('open:'+a.id,(open?t('Close details','Cerrar detalles'):t('Read details','Ver detalles'))+icon('down',16),'read',`aria-expanded="${open}"`)
 return `<article class="story ${i===0?'lead':''}">
 <div class="meta"><b>${esc(a.publisher)}</b> <span>${kinds[a.kind][lang]}</span><time datetime="${a.date}">${date(a.date)}</time></div>
 ${a.archive||original?`<div class="archive">${[a.archive?t('From the archive','Del archivo'):'',original?'Original en inglés':''].filter(Boolean).join(' · ')}</div>`:''}
 <div class="storybody">${i<2?art(a,i):''}
 <h2>${btn('open:'+a.id,esc(h).replace(/\b(?:I|N|DS|AR|H|EB)-\d+[A-Z]?\b/g,'<span class="code">$&</span>'),'headline',`aria-expanded="${open}" lang="${original?'en':lang?'es':'en'}"`)}</h2>
 ${excerpt?`<p>${a.provenance==='publisher'?`<small>${t('Source excerpt','Extracto de la fuente · Original en inglés')} · ${esc(a.publisher)}</small> `:''}<span lang="${a.provenance==='publisher'?'en':lang?'es':'en'}">${esc(!open&&a.teasers?.[lang]?a.teasers[lang]:excerpt)}</span></p>`:''}</div>
 ${!excerpt&&a.effective&&!open?`<p class="stated">${t('Stated effective date','Fecha de vigencia indicada')} · ${date(a.effective)}</p>`:''}
 <div class="tags">${tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div>
 ${a.effectUnknown?`<p class="fine">${t('Current effect not verified','Vigencia actual sin verificar')}</p>`:''}
 ${open?details:''}
 <div class="actions">${more}${ext(a.url,t('Read original','Ver original')+(open?' · '+a.language.toUpperCase():''))}
 <div>${btn('save:'+a.id,icon('save',19,save),'icon',label(save?t('Remove saved story','Quitar de guardados'):t('Save story','Guardar noticia'))+' '+pressed(save))}
 ${btn('share:'+a.id,icon('share',19),'icon',label(t('Share original','Compartir original')))}</div></div>
 </article>`
}
function shortcuts(){
 return `<div class="quick">${quick.slice(0,4).map((id,i)=>btn('topic:'+id,[t('Asylum','Asilo'),t('Work permits','Permisos'),t('Citizenship','Ciudadanía'),t('Green cards','Residencia')][i],'',pressed(mode==='my'&&selected.includes(id)))).join('')}
 ${btn('topics',t('All topics','Todos')+icon('down',14))}</div>`
}
function feed(){
 const ids=mode==='my'?selected:[], saving=view==='saved'
 const title=saving?names().saved:ids.length===1?topicName(ids[0]):ids.length?my():allNews()
 const result=filter(saving?data.items.filter(x=>saved.includes(x.id)):data.items,saving?[]:ids,all,latest,saving?'':sub)
 const subs=ids.length!==1?[]:({asylum:[['interview',t('Asylum interviews','Entrevistas')],['work',topicName('work')],['court',t('Court updates','Cortes')]],citizen:[['citinterview',t('Interview','Entrevista')],['civics',t('Civics test','Examen cívico')],['oath',t('Oath','Juramento')]]})[ids[0]]||[]
 const count=visits&&!saving&&!privateMode?since(result.direct,prior):0
 const dates=data.items.map(a=>a.date).sort()
 const empty=saving?t('No saved stories in this edition. Save a story with the bookmark icon.','No hay noticias guardadas en esta edición. Usa el marcador para guardar una noticia.'):
 data.sources.slice(0,3).some(s=>s.status==='automatic')?t('No matching updates in the sources we checked.','No hay noticias que coincidan en las fuentes revisadas.'):
 t('No matches in the available stories. Automatic coverage is incomplete.','No hay coincidencias en las noticias disponibles. La cobertura automática está incompleta.')
 return `${saving?'':btn('topics',icon('search',23)+`<span><b>${t('Find your topic','Busca tu tema')}</b><span>${t('Asylum, N-400, work permit…','Asilo, N-400, permiso de trabajo…')}</span></span><kbd>/</kbd>`,'finder')+shortcuts()}
 <div class="feedhead"><h1>${esc(title)}</h1><div class="sort">${btn('top',t('Top','Destacadas'),'',pressed(!latest))}${btn('latest',t('Latest','Recientes'),'',pressed(latest))}</div></div>
 ${!saving&&ids.length?`<div class="chips">${ids.map(id=>btn('remove:'+id,esc(topicName(id))+icon('x',15))).join('')}
 ${btn('clear',t('Clear all','Borrar todo'))}${btn('all',allNews())}</div>
 ${ids.length>1?`<div class="sub">${btn('any',t('Matches any','Cualquier tema'),'',pressed(!all))}${btn('and',t('Matches all','Todos los temas'),'',pressed(all))}</div>`:''}
 <div class="sub">${subs.map(([id,n])=>btn('sub:'+id,n,'',pressed(sub===id))).join('')}</div>`:''}
 ${!saving&&!ids.length&&selected.length?`<div class="chiplink">${btn('my',my()+' ('+selected.length+')')}${btn('clear',t('Clear all','Borrar todo'))}</div>`:''}
 ${saving?btn('privacy',icon('lock',16)+priv(),'smallink'):notice()}
 ${count?`<p class="fine">${t('Since your last visit','Desde tu última visita')} · ${count}</p>`:''}
 ${pending?btn('new',since(pending.items,new Date(lastLoadBeforePending).toISOString())?t('Show new stories','Mostrar noticias nuevas'):t('Show updated feed','Mostrar lista actualizada'),'primary'):''}
 ${!saving&&ids.includes('bulletin')?bulletin():''}
 ${result.direct.slice(0,limit).map(card).join('')||(!busy?`<section class="box empty"><h2>${empty}</h2>
 ${!saving&&dates.length?`<p>${t('Available publication dates','Fechas disponibles')} · ${date(dates[0])} – ${date(dates.at(-1))}</p>`:''}
 ${btn('all',allNews(),'outline')}</section>${!saving?resources(ids):''}`:'')}
 ${result.direct.length>limit?btn('older',t('Show older items','Mostrar noticias anteriores')+icon('down'),'outline'):''}
 ${result.related.length?`<h2 class="related">${t('Related coverage','Noticias relacionadas')}</h2>${result.related.slice(0,3).map((a,i)=>card(a,i+100)).join('')}`:''}`
}
function render(){
 const active=document.activeElement,act=active?.dataset?.a
 chrome()
 $('#page').innerHTML=`${left()}<main>${view==='sources'?notice()+diagnostics():feed()}</main>${right()}`
 if(act&&!dlg.open){
  const choices=[...document.querySelectorAll('[data-a="'+CSS.escape(act)+'"]')].filter(b=>b.offsetWidth)
  const same=choices.find(b=>b.className===active.className)
  ;(same||choices[0])?.focus({preventScroll:true})
 }
}
let toastTimer
function notify(s){
 $('#toast').textContent=s
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',3800)
}
function dialog(title,html,cls=''){
 if(!dlg.open)origin=document.activeElement
 dlg.className=cls
 dlg.innerHTML=`<div class="modalhead"><h2 id="modalTitle">${title}</h2>${btn('close',icon('x'),'icon',label(t('Close','Cerrar')))}</div>${html}`
 if(!dlg.open)dlg.showModal()
}
dlg.onclose=()=>{if(origin?.isConnected)origin.focus({preventScroll:true});else $('.finder,main button')?.focus({preventScroll:true})}
function picker(q=''){
 draft=[...selected]
 dialog(t('Find your topic','Busca tu tema'),`<div class="input">${icon('search')}<input type="search" id="query" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${t('Asylum, N-400, work permit…','Asilo, N-400, permiso de trabajo…')}" aria-labelledby="modalTitle"></div>
 <div id="results"></div><div class="apply">${btn('clearDraft',t('Clear all','Borrar todo'))}${btn('apply','','primary')}</div>`,'picker')
 const input=$('#query');input.value=q;input.oninput=results;results();input.focus()
}
function results(){
 const q=$('#query').value.trim()
 const option=a=>btn('pick:'+a.id,`<span>${esc(topicName(a.id))}<small>${esc(a.forms.join(' · ')||groups[a.group].name[lang])}</small></span>${icon(draft.includes(a.id)?'x':'plus',18)}`,'option',pressed(draft.includes(a.id)))
 $('#results').innerHTML=q?(search(q).map(option).join('')||`<p>${t('No topic found. Try a simpler word or browse all topics.','No encontramos ese tema. Prueba con otra palabra o revisa los temas.')}</p>`):
 `${btn('plain',t('I don’t know my form number','No sé el número de mi formulario')+icon('right',16),'smallink')}
 <h3 class="eyebrow">${t('Popular topics','Temas populares')}</h3>${quick.slice(0,5).map(id=>option(byId[id])).join('')}
 <h3 class="eyebrow" id="browse">${t('Browse all','Ver todos')}</h3>
 ${groups.map(g=>`<details><summary>${g.name[lang]}</summary>${g.list.map(option).join('')}</details>`).join('')}`
 $('#results').scrollTop=0;applyText()
}
function applyText(){
 dlg.querySelector('[data-a="apply"]').textContent=t('Apply','Aplicar')+' ('+draft.length+')'
}
function privacy(){
 dialog(priv(),`<div class="modalbody"><p>${t('Search stays in this tab. People sharing this browser may see saved topics or bookmarks. Cloudflare receives normal hosting requests. Private mode ignores previous choices and keeps new ones in memory.','Tus búsquedas se quedan en esta pestaña. Quien use este navegador puede ver tus temas y marcadores guardados. Cloudflare recibe las solicitudes normales del sitio. El modo privado ignora las preferencias anteriores y guarda las nuevas solo en memoria.')}</p>
 ${blocked?`<p>${t('Storage blocked. Check browser settings to remove previous data.','Almacenamiento bloqueado. Revisa los ajustes del navegador para borrar datos anteriores.')}</p>`:''}
 ${[['private',privateMode,t('Private session','Sesión privada')],['visits',visits,t('Count stories since my last visit on this device','Contar noticias desde mi última visita en este dispositivo')],['remember',remember,t('Remember topics on this device','Recordar temas en este dispositivo')],['persist',persist,t('Keep saved stories on this device','Conservar noticias en este dispositivo')]].map(([k,on,n])=>`<label><input type="checkbox" data-a="${k}" ${on?'checked':''} ${k!=='private'&&(privateMode||blocked)?'disabled':''}>${n}</label>`).join('')}
 ${btn('wipe',t('Clear this device','Borrar datos del dispositivo'),'outline')}</div>`)
}


function toggle(list,id){return list.includes(id)?list.filter(x=>x!==id):[...list,id]}
function choose(ids){
 selected=ids;mode=ids.length?'my':'all';all=false;sub=''
 if(remember)store(storageKeys[0],selected)
}
function bookmark(id){
 saved=toggle(saved,id)
 if(persist)store(storageKeys[1],saved)
 notify(saved.includes(id)?t('Story saved','Noticia guardada'):t('Removed from saved','Se quitó de guardados'))
 render()
}
async function share(a){
 try{if(navigator.share)return await navigator.share({url:a.url})}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(a.url);notify(t('Original link copied','Enlace original copiado'))}
 catch{
  dialog(t('Copy original link','Copiar enlace original'),`<div class="modalbody"><input readonly value="${esc(a.url)}" aria-labelledby="modalTitle"></div>`)
  dlg.querySelector('input').select()
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]')
 if(!b)return
 const [action,...rest]=b.dataset.a.split(':'),id=rest.join(':')
 let reset=true
 switch(action){
  case 'close':return dlg.close()
  case 'topics':return picker()
  case 'plain':$('#query').value='';results();$('#browse').scrollIntoView();$('#results summary').focus();return
  case 'pick':draft=toggle(draft,id);b.setAttribute('aria-pressed',draft.includes(id));b.querySelector('svg').outerHTML=icon(draft.includes(id)?'x':'plus',18);return applyText()
  case 'clearDraft':draft=[];return results()
  case 'apply':choose(draft);dlg.close();view='news';break
  case 'lang':lang=Number(id);return render()
  case 'all':mode='all';sub='';view='news';break
  case 'my':if(!selected.length)return picker();mode='my';view='news';break
  case 'clear':choose([]);view='news';break
  case 'topic':case 'remove':choose(toggle(mode==='my'?selected:[],id));view='news';break
  case 'and':case 'any':all=action==='and';break
  case 'latest':case 'top':latest=action==='latest';break
  case 'sub':sub=sub===id?'':id;break
  case 'saved':case 'sources':case 'news':view=action;break
  case 'older':limit+=6;return render()
  case 'open':if(opened.has(id))opened.delete(id);else opened.add(id);return render()
  case 'share':return share(data.items.find(a=>a.id===id))
  case 'save':
   if(privateMode||persist||blocked||saved.includes(id)||saved.length)return bookmark(id)
   return dialog(t('Save this story?','¿Guardar esta noticia?'),`<div class="modalbody">
   <p>${t('Anyone using this browser can see bookmarks saved on this device. You can also save just for this page visit.','Cualquier persona que use este navegador puede ver las noticias guardadas en el dispositivo. También puedes guardarlas solo durante esta visita.')}</p>
   ${btn('memory:'+id,t('This visit only','Solo esta visita'),'outline')}${btn('device:'+id,t('Save on this device','Guardar en el dispositivo'),'primary')}</div>`)
  case 'device':case 'memory':persist=action==='device';dlg.close();return bookmark(id)
  case 'privacy':return privacy()
  case 'private':
   privateMode=b.checked
   prior=privateMode?null:get(storageKeys[2])?.[0]||null;visits=!!prior
   selected=privateMode?[]:(get(storageKeys[0])||[]).filter(i=>Object.hasOwn(byId,i));saved=privateMode?[]:get(storageKeys[1])||[]
   remember=!privateMode&&!!get(storageKeys[0]);persist=!privateMode&&!!get(storageKeys[1])
   mode=selected.length?'my':'all';sub='';all=false;opened.clear();render();return privacy()
  case 'visits':visits=b.checked;prior=null;store(storageKeys[2],visits?[new Date().toISOString()]:null);render();return
  case 'remember':remember=b.checked;store(storageKeys[0],remember?selected:null);return
  case 'persist':persist=b.checked;store(storageKeys[1],persist?saved:null);return
  case 'wipe':{
   let ok=true
   for(const k of storageKeys)try{localStorage.removeItem(k)}catch{ok=false}
   prior=null;visits=remember=persist=false;saved=[];choose([]);opened.clear();dlg.close()
   notify(ok?t('Device data cleared','Datos borrados'):t('Clear site data in your browser settings.','Borra los datos desde los ajustes de tu navegador.'));break
  }
  case 'new':data=pending;pending=null;break
  case 'retry':return load(true)
  default:reset=false
 }
 if(reset){limit=6;render();window.scrollTo(0,0)}
})
document.addEventListener('keydown',e=>{
 if(!dlg.open&&e.key==='/'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();picker();return}
 if(dlg.open&&$('#query')&&['ArrowDown','ArrowUp'].includes(e.key)){
  const options=[$('#query'),...Array.from(dlg.querySelectorAll('summary,.option')).filter(el=>el.offsetHeight)]
  const idx=options.indexOf(document.activeElement)
  if(idx<0)return
  e.preventDefault();options[Math.max(0,Math.min(options.length-1,idx+(e.key==='ArrowDown'?1:-1)))].focus()
 }
})
async function load(force=false){
 if(busy||(!force&&(document.hidden||Date.now()-last<150000)))return
 busy=true
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000)
 try{
  const res=await fetch('/api/feed',{credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})
  if(!res.ok)throw Error()
  const d=await res.json()
  if(!Array.isArray(d.items)||!Array.isArray(d.issues)||!Array.isArray(d.sources))throw Error()
  if(last&&d.items.some(x=>!data.items.some(y=>x.id===y.id))){
   if(!pending)lastLoadBeforePending=last
   pending=d;data={...d,items:data.items.map(x=>d.items.find(y=>x.id===y.id)).filter(Boolean)}
  }else{data=d;pending=null}
  offline=false;last=Date.now()
 }catch{offline=true}finally{clearTimeout(timer);busy=false;render()}
}
render();load(true)
setInterval(()=>load(),180000);window.addEventListener('focus',()=>load());window.addEventListener('online',()=>load(true))
document.addEventListener('visibilitychange',()=>load())


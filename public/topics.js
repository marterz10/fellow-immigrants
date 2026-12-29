// One line per editorial subject. Columns: ID | English | Spanish | forms/classifications |
// phrases in either language | related subjects | exclusions | optional search-only words.
const rows = `
#Asylum and refugees|Asilo y refugio
asylum|Pending asylum|Asilo pendiente|I-589|pending asylum,asilo pendiente,asylum application,asylum applicant,asylum applicants,asylum applications,solicitud de asilo,applicants for asylum|affirmative defensive interview asylumwork clock asylumgeneral||asylum,asilo,waiting for asylum
asylumgeneral|Asylum policy|Política de asilo||asylum,asilo|asylum|pending asylum,asylum application,asylum applicants,asylum interview,affirmative asylum,defensive asylum,asylum based ead,granted asylum,asylum ead
affirmative|Affirmative asylum|Asilo afirmativo||affirmative asylum,asilo afirmativo|asylum interview
defensive|Defensive asylum|Asilo defensivo||defensive asylum,asilo defensivo|asylum court
interview|Asylum interviews|Entrevistas de asilo||asylum interview,asylum interviews,entrevista de asilo|asylum
asylumwork|Asylum work permits|Permisos de trabajo por asilo|c(8)|asylum based ead,asylum ead,asylum based employment authorization,asylum work permit,permiso de trabajo por asilo,c08|asylum work clock
clock|Asylum EAD clock|Reloj de asilo||asylum clock,ead clock,asylum ead clock,reloj de asilo|asylumwork
granted|Asylum granted|Asilo concedido||grant of asylum,granted asylum,asylum granted,asilo concedido,asylees|asyleeadjust
withholding|Withholding of removal|Retención de remoción||withholding of removal,retencion de remocion|cat
cat|Convention Against Torture|Convención contra la Tortura|CAT|convention against torture,cat protection,convencion contra la tortura|withholding
refugee|Refugee admissions|Admisión de refugiados||refugee admissions,refugees,refugiados,usrap|settle
aidrefugee|Refugee assistance|Asistencia para refugiados||refugee cash assistance,refugee act assistance,asistencia para refugiados|settle
settle|Refugee resettlement|Reasentamiento de refugiados||refugee resettlement,reasentamiento|refugee
join|Refugee or asylee relatives|Familiares de refugiados o asilados|I-730|refugee asylee relative petition,follow to join,following to join|refugee granted
asyleeadjust|Asylee or refugee adjustment|Residencia para asilados o refugiados||asylee adjustment,refugee adjustment,adjustment of asylees,adjustment of refugees|adjust
#Humanitarian protection|Protección humanitaria
tps|Temporary Protected Status|Estatus de Protección Temporal|I-821,TPS|temporary protected status,estatus de proteccion temporal|tpscountry tpswork
tpscountry|TPS by country|TPS por país||designation for tps,designation of,redesignation of|tps
daca|Deferred Action for Childhood Arrivals|Acción Diferida para los Llegados en la Infancia|I-821D,DACA|deferred action for childhood arrivals,accion diferida para los llegados en la infancia|dacawork
parole|Humanitarian parole|Permiso humanitario||humanitarian parole,family reunification parole,parole processes,parole humanitario,permiso humanitario|reparole
reparole|Re-parole|Nuevo permiso de permanencia temporal||re parole,reparole,nuevo permiso de permanencia|parole
advance|Advance parole|Permiso adelantado de viaje||advance parole,permiso adelantado|travel
vawa|VAWA self-petitions|Autopeticiones VAWA|VAWA|violence against women act,autopeticion|special
tvisa|T status and trafficking|Estatus T y trata de personas|I-914|t visa,t nonimmigrant,visa t,human trafficking|uvisa
uvisa|U status and crime victims|Estatus U y víctimas de delitos|I-918|u visa,u nonimmigrant,visa u,victims of crime|tvisa
sij|Special immigrant juveniles|Jóvenes inmigrantes especiales|SIJ,SIJS|special immigrant juvenile,jovenes inmigrantes especiales|special
special|Special immigrant petitions|Peticiones de inmigrante especial|I-360|special immigrant petition,amerasian widow|sij vawa
deferred|Deferred action|Acción diferida||deferred action,accion diferida|daca|deferred action for childhood arrivals
ded|Deferred Enforced Departure|Salida Forzosa Diferida|DED|deferred enforced departure,salida forzosa diferida
#Family and sponsorship|Familia y patrocinio
family|Family petitions|Peticiones familiares|I-130|petition for alien relative,family based immigration,family petition,peticion familiar,peticion de familiar extranjero|spouse parents children siblings immediate sponsor familyadjust
spouse|Spouses and marriage|Cónyuges y matrimonio|I-130A|spousal visa,spouse beneficiary,marriage based,spouses of us citizens,residencia por matrimonio,conyuge,esposo,esposa|family familyadjust conditional
parents|Parents|Padres||parents of us citizens,parent of a us citizen,padres de ciudadanos|family immediate
children|Children|Hijos||child status protection act,children of us citizens,unmarried sons and daughters,hijos de ciudadanos,cspa|family
siblings|Siblings|Hermanos||siblings of us citizens,brothers and sisters of us citizens,hermanos de ciudadanos|family
immediate|Immediate relatives|Familiares inmediatos||immediate relatives,immediate relative,familiares inmediatos|family
preference|Family preference categories|Preferencias familiares|F1,F2A,F2B,F3,F4|family sponsored preferences,family preference,preferencia familiar|bulletin family
fiance|Fiancé visas|Visas de prometido|K-1,K-2,I-129F|fiance visa,fiancee visa,alien fiance,prometido,prometida|consular
consular|Consular processing|Proceso consular||consular processing,proceso consular|nvc
sponsor|Affidavit of Support|Declaración de patrocinio económico|I-864|affidavit of support,family sponsorship,patrocinio economico|family
#Green cards and residence|Residencia permanente
green|Green cards|Residencia permanente||green card,green cards,permanent residence,permanent resident,permanent residents,tarjeta verde,residencia permanente|adjust renew conditional resident
adjust|Adjustment of status|Ajuste de estatus|I-485|adjustment of status,adjust status,ajuste de estatus|green familyadjust jobadjust adjustwork
familyadjust|Family-based adjustment|Residencia por familia||family based adjustment,marriage based green card,residencia por matrimonio,residencia por familia|adjust family spouse
jobadjust|Employment-based adjustment|Residencia por empleo||employment based adjustment,employment based green card,residencia por empleo|adjust petition
conditional|Conditions on residence|Residencia condicional|I-751|conditional permanent residence,remove conditions on residence,residencia condicional|green investorconditions
investorconditions|Investor conditions|Condiciones para inversionistas|I-829|entrepreneur to remove conditions,investor conditions|eb5
renew|Renew or replace a green card|Renovar o reemplazar la residencia|I-90|replace permanent resident card,green card renewal,renew a green card,renovar la residencia,renovar residencia,reemplazar residencia|green
reentry|Reentry permits|Permisos de reingreso||reentry permit,re entry permit,permiso de reingreso|travel
resident|Resident documents|Documentos de residentes||proof of permanent residence,adit stamp,resident documentation|green
abandon|Abandonment of residence|Abandono de residencia|I-407|abandonment of lawful permanent resident,abandonment of residence,abandono de residencia|green
#Work permits|Permisos de trabajo
work|Work permits|Permisos de trabajo|I-765,EAD|employment authorization,employment authorisation,work permit,work permits,eads,autorizacion de empleo,permiso de trabajo,permisos de trabajo|workrenew extensions
workrenew|Work permit renewals|Renovación de permisos de trabajo||ead renewal,work permit renewal,renewal of employment authorization,renovar permiso de trabajo,renew their ead|work
extensions|EAD extensions|Extensiones de permisos de trabajo||ead extension,automatic extensions for certain employment authorization,automatic extension of employment authorization,extension de permisos de trabajo|work
adjustwork|Adjustment work permits|Permisos por ajuste|c(9)|c09,adjustment based ead|adjust work
studentwork|Student work permits|Permisos para estudiantes||student employment authorization,student ead|students opt work
tpswork|TPS work permits|Permisos por TPS||tps ead,tps employment authorization|tps work
dacawork|DACA work permits|Permisos por DACA||daca ead,daca employment authorization|daca work
#Citizenship|Ciudadanía
citizen|Citizenship and naturalization|Ciudadanía y naturalización|N-400|naturalization,naturalisation,naturalizacion,ciudadania,application for naturalization,become a citizen|citinterview civics oath certificates||citizenship,citizen
citinterview|Naturalization interview|Entrevista de ciudadanía||naturalization interview,citizenship interview,entrevista de ciudadania|citizen
civics|English and civics tests|Exámenes de inglés y educación cívica||civics test,naturalization test,english test,citizenship test,examen de ciudadania,examen de civismo|citizen
oath|Oath of Allegiance|Juramento de Lealtad||oath of allegiance,oath ceremony,naturalization ceremony,juramento de lealtad|citizen
disability|Disability exceptions|Excepciones por discapacidad|N-648|disability exceptions,excepciones por discapacidad|citizen
certificates|Citizenship certificates|Certificados de ciudadanía|N-600,N-600K|certificate of citizenship,citizenship certificate,certificado de ciudadania|derived
derived|Derived or acquired citizenship|Ciudadanía derivada o adquirida||derived citizenship,acquisition of citizenship,acquired citizenship,ciudadania derivada|certificates
replacecert|Replace a certificate|Reemplazar certificados|N-565|replacement naturalization,replacement citizenship|certificates
denatural|Denaturalization|Revocación de la naturalización||denaturalization,revocation of naturalization,desnaturalizacion
#Employment and investment|Empleo e inversión
temporary|Temporary workers|Trabajadores temporales|I-129|petition for a nonimmigrant worker,temporary workers,trabajadores temporales|h1b h2a h2b||work visa,visa de trabajo
petition|Immigrant workers|Trabajadores inmigrantes|I-140|immigrant petition for alien workers,immigrant workers,trabajadores inmigrantes|eb1 eb2 eb3
perm|Labor certification|Certificación laboral|PERM|labor certification,certificacion laboral|wage
wage|Prevailing wage|Salario prevaleciente||prevailing wage,salario prevaleciente|perm
h1b|Specialty occupations|Ocupaciones especializadas|H-1B|specialty occupation,ocupacion especializada|registration h4||work visa,visa de trabajo
registration|H-1B registration|Registro H-1B||h1b registration,h1b electronic registration,registro h1b|h1b
h2a|Temporary agricultural workers|Trabajo agrícola temporal|H-2A|temporary agricultural workers|temporary
h2b|Temporary nonagricultural workers|Trabajo temporal no agrícola|H-2B|temporary nonagricultural workers|temporary
h4|H-4 dependents|Dependientes H-4|H-4|h4 dependent|h1b
lvisa|Intracompany transfers|Traslados dentro de una empresa|L-1,L-2|intracompany transferee
ovisa|O visas|Visas O|O-1,O-2,O-3|o visa,o nonimmigrant,visa o
pvisa|P visas|Visas P|P-1,P-2,P-3,P-4|p visa,p nonimmigrant,visa p
rvisa|Religious workers|Trabajadores religiosos|R-1,R-2|religious workers,r visa,visa r
evisa|Treaty visas and E-3|Visas por tratado y E-3|E-1,E-2,E-3|treaty traders,treaty investors
tn|TN professionals|Profesionales TN|TN|tn visa,tn professionals,usmca professionals
eb1|First preference workers|Primera preferencia laboral|EB-1|priority workers
eb2|Second preference workers|Segunda preferencia laboral|EB-2|advanced degree professionals|niw
eb3|Third preference workers|Tercera preferencia laboral|EB-3|skilled workers
eb4|Fourth preference workers|Cuarta preferencia laboral|EB-4|certain special immigrants
eb5|Immigrant investors|Inversionistas inmigrantes|EB-5,I-526,I-526E|immigrant investor,immigrant investors,inversionistas inmigrantes|investorconditions
niw|National interest waiver|Exención por interés nacional|NIW|national interest waiver|eb2
portability|Job portability|Portabilidad laboral||job portability,employment portability,ac21
#Students and exchange|Estudiantes e intercambio
students|Academic students|Estudiantes académicos|F-1,F-2|student visa,international students,f1 students,f1 student,visa de estudiante|opt cpt sevis
vocational|Vocational students|Estudiantes vocacionales|M-1,M-2|vocational students
exchange|Exchange visitors|Visitantes de intercambio|J-1,J-2|exchange visitor,exchange visitors,visitante de intercambio|exchangeform exchangefee
sevis|Student records|Registros estudiantiles|SEVIS,I-20|student and exchange visitor information system|students
opt|Optional practical training|Capacitación práctica opcional|OPT|optional practical training|stem students studentwork
stem|STEM OPT|OPT en áreas STEM||stem opt,stem optional practical training|opt
cpt|Curricular practical training|Capacitación práctica curricular|CPT|curricular practical training|students
exchangeform|Exchange documents|Documentos de intercambio|DS-2019|certificate of eligibility for exchange|exchange
exchangefee|Exchange waivers|Exenciones de intercambio||exchange visitor waiver,j1 waiver,two year home residence requirement|exchange
reinstate|Student reinstatement|Restitución del estatus estudiantil||student reinstatement,reinstatement of student status|students
#Visas, consulates and travel|Visas, consulados y viajes
nvc|National Visa Center|Centro Nacional de Visas|NVC|national visa center,centro nacional de visas|consular
nonvisa|Nonimmigrant applications|Solicitudes de visa de no inmigrante|DS-160|nonimmigrant visa application|visitor
immvisa|Immigrant visa applications|Solicitudes de visa de inmigrante|DS-260|immigrant visa application|nvc
visitor|Visitor visas|Visas de visitante|B-1,B-2|visitor visa,tourist visa,visa de turista,visa de visitante
othernon|Other temporary visas|Otras visas temporales||nonimmigrant visas,temporary visas,visas temporales
esta|Visa Waiver Program|Programa de Exención de Visa|ESTA|visa waiver program,programa de exencion de visa
arrival|Arrival and departure records|Registro de entrada y salida|I-94|arrival departure record
change|Extend or change status|Extensión o cambio de estatus|I-539|change of status,extend nonimmigrant status,cambio de estatus
appointment|Visa appointments|Citas de visa||visa appointment,visa appointments,visa interview,cita de visa|posts
processing|Administrative processing|Procesamiento administrativo||administrative processing,procesamiento administrativo,221 g
interviewwaiver|Interview waivers|Exenciones de entrevista||interview waiver,interview waivers,exencion de entrevista
travel|Travel documents|Documentos de viaje|I-131|travel document,travel documents,documento de viaje|advance reentry
border|Border admission|Admisión en la frontera||port of entry,ports of entry,border admission|cbp
restrictions|Country and entry restrictions|Restricciones por país||entry restrictions,travel restrictions,restriction on entry,suspension of entry,travel ban
posts|Consulates and embassies|Consulados y embajadas||consular post,consulate,consulates,embassy,consulado,embajada|consular
#Visa Bulletin and diversity|Boletín de Visas y diversidad
bulletin|Visa Bulletin|Boletín de Visas||visa bulletin,boletin de visas|priority filing final charts retro preference jobpref
jobpref|Employment preferences|Preferencias laborales||employment based preferences,employment preference|bulletin
charge|Chargeability|País de asignación||chargeability,cross chargeability|bulletin
priority|Priority dates|Fechas de prioridad||priority date,priority dates,fecha de prioridad|bulletin
filing|Dates for Filing|Fechas para presentar solicitudes||dates for filing,fechas para presentar solicitudes|bulletin
final|Final Action Dates|Fechas de acción final||final action dates,fechas de accion final|bulletin
charts|USCIS chart selection|Selección de tablas de USCIS||which chart,filing charts,chart selection|bulletin
retro|Visa retrogression|Retroceso de fechas||retrogression,retroceso de fechas|bulletin
dv|Diversity Visa lottery|Lotería de visas|DV|diversity visa,dv lottery,loteria de visas
#Courts and enforcement|Cortes y control migratorio
court|Immigration court|Corte de inmigración|EOIR|immigration court,immigration courts,immigration judge,immigration judges,corte de inmigracion,executive office for immigration review|hearings removal bia
hearings|Hearings and closures|Audiencias y cierres||court closure,immigration hearing,hearing cancellations,court closures,audiencia de inmigracion|court
nta|Notices to appear|Avisos de comparecencia|NTA|notice to appear,notices to appear,aviso de comparecencia|removal
removal|Removal proceedings|Procesos de deportación||removal proceedings,deportation proceedings,proceso de deportacion|court
detention|Immigration detention|Detención migratoria||immigration detention,detention facilities,detencion migratoria|bond
bond|Immigration bond|Fianza migratoria||immigration bond,bond hearing,fianza migratoria|detention
cancel|Cancellation of removal|Cancelación de deportación||cancellation of removal,cancelacion de deportacion|removal
depart|Voluntary departure|Salida voluntaria||voluntary departure,salida voluntaria|removal
bia|Immigration appeals|Apelaciones de inmigración|BIA|board of immigration appeals,immigration appeals|motions
motions|Motions to reopen or reconsider|Mociones de reapertura o reconsideración||motion to reopen,motion to reconsider,motions to reopen|bia
courtcase|Federal litigation|Litigios federales||district court,court of appeals,injunction,federal litigation
ice|Immigration enforcement|Control migratorio|ICE|immigration and customs enforcement,ice enforcement
cbp|Customs and Border Protection|Aduanas y Protección Fronteriza|CBP|customs and border protection,border patrol
#Waivers and other processes|Exenciones y otros trámites
waiver|Waiver of inadmissibility|Exención de inadmisibilidad|I-601|waiver of grounds of inadmissibility
provisional|Provisional waiver|Exención provisional|I-601A|provisional unlawful presence waiver
reapply|Permission to reapply|Permiso para volver a solicitar admisión|I-212|permission to reapply
inadmissible|Inadmissibility|Inadmisibilidad||inadmissibility,inadmissible,inadmisibilidad|waiver
chargepublic|Public charge|Carga pública||public charge,carga publica
medical|Medical exam|Examen médico|I-693|medical examination,medical exam,examen medico
fees|Filing fees|Tarifas de presentación||filing fee,filing fees,fee schedule,tarifas de presentacion|feewaiver
feewaiver|Fee waivers|Exenciones de tarifas|I-912|fee waiver,fee waivers,exencion de tarifas|fees
premium|Premium processing|Procesamiento prioritario|I-907|premium processing,procesamiento prioritario
rfe|Requests for evidence|Solicitudes de evidencia|RFE|request for evidence,requests for evidence,solicitud de evidencia
noid|Notice of intent to deny|Aviso de intención de denegar|NOID|notice of intent to deny
bio|Biometrics|Datos biométricos||biometrics,biometric services,fingerprints,huellas,datos biometricos
address|Change of address|Cambio de dirección|AR-11|change of address,address change,cambio de direccion
delay|Processing delays|Demoras en trámites||processing delays,processing times,tiempos de procesamiento
lockbox|Lockbox and filing issues|Problemas de recepción de solicitudes||lockbox,filing locations
outage|Service disruptions|Interrupciones de servicio||service outage,service disruption,office closures,service disruptions
scams|Fraud alerts|Alertas de fraude||immigration scams,immigration fraud,avoid scams,estafas de inmigracion
edition|Form editions|Ediciones de formularios||new edition,edition date,form edition,nueva edicion
general|Other immigration news|Otras noticias de inmigración||immigration news,noticias de inmigracion
`.trim().split('\n')

export const groups = [], topics = [], byId = {}
export const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 .replace(/\b(i|n|ds|ar|h|eb|f|k|m|j|b|l|o|p|r|e|c|a)[\s._()/-]*(\d+)(?:[.-]*([abdek])\b)?/g,
 (_,p,d,x)=>p+d+(x||'')).replace(/[^a-z0-9]+/g,' ').trim()
const split = s => (s||'').split(',').filter(Boolean)
const dictionary = new Map()
for (const row of rows) {
 if (row.startsWith('#')) {groups.push({name:row.slice(1).split('|'),list:[]});continue}
 const [id,en,es,f,a,r,e,q]=row.split('|'), group=groups.at(-1)
 const forms=split(f), aliases=split(a), related=(r||'').split(' ').filter(Boolean), exclude=split(e).map(norm)
 const t={id,label:[en,es],forms,aliases,related,exclude,group:groups.length-1,
  words:[en,es,...forms,...aliases,...split(q)].map(norm)}
 byId[id]=t;topics.push(t);group.list.push(t)
 for(const phrase of [...forms,...aliases]){
  const word=norm(phrase), first=word.split(' ')[0]
  if(!dictionary.has(first))dictionary.set(first,[])
  dictionary.get(first).push({word,t,phrase,form:forms.includes(phrase)})
 }
}
for(const t of topics)t.description=t.label.map((name,i)=>[groups[t.group].name[i],name,t.forms.join(', '),
 ...t.related.slice(0,2).map(id=>byId[id].label[i])].filter(Boolean).join(' · '))
export function search(query) {
 const q=norm(query)
 if(!q)return topics
 return topics.map(t=>[t,Math.max(...t.words.map(w=>w===q?10:w.startsWith(q)?6:(' '+w).includes(' '+q)?4:0),
 t.description.some(s=>norm(s).includes(q))?1:0)]).filter(([,n])=>n).sort((a,b)=>b[1]-a[1]).map(([t])=>t)
}
export function tag(title,body=''){
 const clean=t=>norm(t.replace(/\bH\.\s*R\.\s*(?=\d)/gi,'house bill '))
 const head=clean(title), rest=clean(body), full=' '+head+' '+rest+' ', hits=new Map()
 const context=/\b(immigration|immigrant|immigrants|visa|visas|uscis|alien|asylum|refugee|nonimmigrant|naturalization|employment authorization|green card|citizenship|deportation|removal proceedings|homeland security|border patrol|students?)\b/.test(full)
 const add=(id,phrase,points)=>{if((hits.get(id)?.points||0)<points)hits.set(id,{id,phrase,points})}
 for(const [txt,score] of [[head,8],[rest,2]]){
  const line=' '+txt+' '
  for(const key of new Set(txt.split(' '))){
   const candidates=dictionary.get(key)
   if(!candidates)continue
   for(const {word,t,phrase,form} of candidates){
    if(!line.includes(' '+word+' ')||t.exclude.some(e=>full.includes(' '+e+' ')))continue
    if(form&&!/\d/.test(word)&&!context&&!['daca','vawa','eoir','sevis','uscis'].includes(word))continue
    if(['opt','ice','cat','tn','perm','esta','ded','dv','siJ'].includes(word)&&!new RegExp('\\b'+phrase+'\\b').test(title+' '+body))continue
    if(word==='cat'&&!/torture|withholding|removal/.test(full))continue
    if(word==='f1'||word==='f2'){
     if(t.id==='students'&&!/\b(student|students|academic|sevis|opt|school)\b/.test(line))continue
     if(t.id==='preference'&&!/\b(family|preference|unmarried|sons|daughters)\b/.test(line))continue
    }
    if(t.id==='tpscountry'&&!/\b(?:re)?designation of [a-z ]{2,70} for (?:temporary protected status|tps)\b/.test(full))continue
    if(['courtcase','processing','posts','wage','delay','scams','bio','address','fees','outage','edition'].includes(t.id)&&!context&&!/\b(i|n|ds)\d{3}/.test(full))continue
    add(t.id,phrase,score+(form?2:0))
   }
  }
 }
 if(hits.has('workrenew')||hits.has('extensions'))add('work','EAD',4)
 if(hits.has('adjust')||hits.has('renew'))add('green',hits.get('adjust')?.phrase||hits.get('renew').phrase,4)
 if(hits.has('asylumwork')||hits.has('adjustwork')||hits.has('tpswork')||hits.has('dacawork')||hits.has('studentwork'))add('work','EAD',5)
 if(hits.has('clock'))add('asylumwork','EAD clock',5)
 if(hits.has('interview')||hits.has('affirmative')||hits.has('defensive')||hits.has('asylumwork'))add('asylum',hits.get('asylumwork')?.phrase||'asylum',4)
 if(hits.has('work')&&hits.has('asylum')&&/\b(asylum applicants?|pending asylum|asylum (?:based )?employment authorization)\b/.test(full))add('asylumwork','asylum + EAD',4)
 if(['citinterview','oath','civics'].some(id=>hits.has(id)))add('citizen','naturalization',4)
 if(hits.has('asylum'))hits.delete('asylumgeneral')
 if(!hits.size)add('general','',1)
 return [...hits.values()].sort((a,b)=>b.points-a.points).slice(0,14)
}

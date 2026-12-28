// Small editorial decorations, drawn with vector paths. No agency marks.
export const capitol = `<svg class="capitol" aria-hidden="true" viewBox="0 0 220 140" fill="none" stroke="currentColor" stroke-width="1.3">
<path d="M1 139h219M12 135h208M23 131h197M29 128v-24h48m82 0h58v25M18 103l36-13 24 9m79 1 25-10 38 13M12 106h65m88 0h55M73 98h92M63 111l56-18 56 18zM79 107l40-12 38 12zM66 114h106M69 129h100M74 131v-17m89 0v17M78 99V81h82v18M73 81h92l-7-4H80zM81 77V63h76v14M76 63h86l-7-4H83zM84 59Q84 39 106 27h26q22 12 22 32M108 27V16h22v11M104 16l15-7 15 7zM116 9l3-8 3 8M104 24h30M113 17v6m6-6v6m6-6v6M86 54h66M87 49h64M90 44h58M94 39h50M100 34h38M110 27Q95 41 95 59m18-32q-8 15-8 32m11-32-2 32m14-32q15 14 15 32m-18-32q8 15 8 32m-11-32 2 32"/>
${Array.from({length:12},(_,i)=>'<path d="M'+(85+i*6.1)+' 76V66m2 10V66M'+(83+i*6.5)+' 94V84m2 10V84"/>').join('')}
${Array.from({length:10},(_,i)=>'<path d="M'+(78+i*9)+' 128v-12h4v12"/>').join('')}
${Array.from({length:6},(_,i)=>'<path d="M'+(32+i*6.5)+' 128v-18h3v18m139 0v-18h3v18"/>').join('')}
<path d="M16 86h30m-15-4h34M9 68h44m-30-4h18m3-16h24m-36 4h21M174 74h40m-33-4h15m-39-38h25m-11-4h26"/>
</svg>`
// A line drawing of a travel booklet and boarding papers.
const passport=`<g transform="rotate(13 87 78)">
<rect x="56" y="31" width="65" height="88" rx="4" fill="#fff" stroke="#3b6491" stroke-width="1.6"/>
<path d="M64 39h49v70H64z" fill="#e0eaf4" stroke="#6286aa"/>
<path d="M98 48h11m-11 4h7m-7 4h11m-13 27h15m-15 4h15m-15 4h11" stroke="#7799bc"/>
<circle cx="106" cy="68" r="9" fill="#fff" stroke="#ad233d"/><circle cx="106" cy="68" r="6" fill="none" stroke="#ad233d" stroke-dasharray="1 2"/>
</g>
<g transform="rotate(-12 66 77)">
<path fill="#fff" stroke="#123664" stroke-width="1.8" d="M28 31h64q5 0 5 6v83q0 6-5 6H28q-4 0-4-6V37q0-6 4-6Z"/>
<rect x="24" y="28" width="70" height="94" rx="5" fill="#173e70"/>
<path d="M29 30v89M33 31v87" stroke="#5278a4"/>
<path d="M38 34h51v82H38Z" fill="none" stroke="#82a2c2" stroke-width=".8"/>
<g stroke="#fff" stroke-width="1.25" fill="none"><circle cx="63" cy="75" r="19"/>
<ellipse cx="63" cy="75" rx="9" ry="19"/><path d="M44 75h38M63 56v38M47 65q16 5 32 0M47 85q16-5 32 0"/></g>
<path fill="white" d="m63 38 1.5 4.6h5l-4 3 1.5 4.6-4-3-4 3 1.5-4.6-4-3h5Z"/>
<path d="M48 104h29m-23 4h17" stroke="#fff" stroke-width="1.5"/>
</g>`
const paper=`<g transform="rotate(-9 75 75)" stroke="#315887" stroke-width="1.6">
<path fill="#a4bed6" d="M23 35h82v91H23z"/><path fill="#fff" d="M28 30h82v92H28z"/>
<path fill="#fff" d="M35 22h59l21 21v74H35z"/><path fill="#d4e2f0" d="M94 22v21h21"/>
<path stroke="#ad233d" stroke-width="4" d="M46 38h29"/><path d="M46 49h51m-51 6h56M46 61h34M46 75h55M46 82h56M46 89h43M46 96h27"/>
<path fill="none" d="M48 109q19-19 15-10t8 1l-2 5 14-3"/>
</g><g transform="rotate(30 103 91)" stroke="#123664"><path fill="#123664" d="M99 50h9v61l-5 14-4-14Z"/><path stroke="#fff" d="M102 52v56M99 104h9"/><path fill="none" stroke-width="2" d="M109 54h3v23"/><path fill="white" d="m99 111 5 10 4-10Z"/></g>`
const shield=`<g transform="rotate(-7 74 77)">
<path d="M40 27h59l20 21v68H40Z" fill="white" stroke="#315887" stroke-width="2"/>
<path d="M99 27v21h20" fill="#d6e3ef" stroke="#315887" stroke-width="2"/>
<path d="M53 42h31" stroke="#ad233d" stroke-width="4"/>
<path d="M53 54h54M53 60h54M53 66h45M53 72h31M53 81h36M53 87h48M53 93h38" stroke="#83a1be" stroke-width="2"/>
</g>
<g transform="translate(3 1)"><path d="M57 53Q72 63 91 64Q92 106 57 127Q24 107 23 64Q41 63 57 53Z" fill="#163e70" stroke="#fff" stroke-width="3"/>
<path d="M57 60Q70 68 84 69Q83 102 57 119Q31 101 30 69Q43 68 57 60Z" fill="none" stroke="#94b6d6"/>
<path d="m57 73 4.2 11.3h12L64 92l3.3 11.2L57 96.3 46.9 103l3.2-11.2-9.4-7.6h12Z" fill="white"/></g>`
export function art(a,i){
 return `<svg viewBox="0 0 150 150" class="art" aria-hidden="true">
 <circle cx="75" cy="76" r="64" fill="#eef4fa"/>
 <path d="M10 58h61M4 64h95M92 105h52M88 111h49M10 100h50M34 130h69" stroke="#bbcfe4"/>
 ${a.topics.includes('tps')&&!i?shield:a.topics.some(t=>['citizen','travel','students','green','visitor','parole','tps','asylum','daca','work'].includes(t))&&(!i||a.topics.includes('citizen'))?passport:paper}
 </svg>`
}

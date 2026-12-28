const paths={
 news:'M5 18V4h16v15q0 2-2 2H5q-3 0-3-3V8h3 M9 8h8M9 12h8M9 16h4',
 topics:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1z',
 sources:'M3 9h18L12 3zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 search:'M17 10a7 7 0 1 0-14 0 7 7 0 0 0 14 0m-2 5 6 6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 external:'M14 3h7v7m0-7L10 14M9 5H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6',
 arrow:'M3 12h17m-6-6 6 6-6 6',right:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',x:'m6 6 12 12M6 18 18 6',plus:'M5 12h14M12 5v14',
 share:'M12 15V2M7 7l5-5 5 5M6 10H4v11h16V10h-2',
 shield:'M12 2Q16 5 21 5Q21 18 12 22Q3 18 3 5Q8 5 12 2ZM8 12l3 3 5-6',
 work:'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2M8 7V4q0-1 1-1h6q1 0 1 1v3M2 12q10 4 20 0M12 13v3',
 star:'m12 2 3.1 6.5 7 .9-5.2 5 1.3 7L12 18l-6.2 3.4 1.3-7-5.2-5 7-.9z',
 card:'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M10 11a2 2 0 1 0-4 0 2 2 0 0 0 4 0M5 16q3-4 6 0m3-6h5m-5 4h3',
 family:'M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M2 21q0-6 7-6t7 6M17 5q5 3 0 6m1 4q4 1 4 6',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 court:'M12 3v17M4 21h16M3 7l18-2M5 7l-4 8q4 4 8 0L5 7m14-2-4 8q4 4 8 0z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 calendar:'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 8v.4M12 12v5',
 folder:'M3 6h7l2 3h9v11H3zM3 6V4h8l2 2h7v3',
 refresh:'M20 10a8.5 8.5 0 1 0-1.6 7M20 4v6h-6',
 sliders:'M4 7h5m4 0h7M4 17h9m4 0h3M9 4h4v6H9zM13 14h4v6h-4z'
}
export const icon=(id,size=20,fill=false)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="'+(fill?'currentColor':'none')+'"><path d="'+paths[id]+'"/></svg>'
export const flag='<svg aria-hidden="true" viewBox="0 0 247 130" width="24" height="14"><path fill="#fff" d="M0 0h247v130H0z"/><path stroke="#b22234" stroke-width="10" d="M0 5h247M0 25h247M0 45h247M0 65h247M0 85h247M0 105h247M0 125h247"/><path fill="#3c3b6e" d="M0 0h98.8v70H0z"/>'+Array.from({length:9},(_,r)=>Array.from({length:r%2?5:6},(_,i)=>'<path fill="white" transform="translate('+(98.8*(2*i+1+r%2)/12)+' '+(7*(r+1))+')" d="M0-4 .9-1.2 3.8-1.2 1.5.5 2.35 3.24 0 1.55-2.35 3.24-1.5.5-3.8-1.2-.9-1.2Z"/>').join('')).join('')+'</svg>'

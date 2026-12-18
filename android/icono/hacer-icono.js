const fs=require('fs');const {chromium}=require('playwright');
const C=JSON.parse(fs.readFileSync('contorno2.json'));const headfill='data:image/png;base64,'+fs.readFileSync('cabeza-rellena.png').toString('base64');const headimg='data:image/png;base64,'+fs.readFileSync('cabeza-pad.png').toString('base64');
const mk=sd=>{let s=sd;return()=>((s=(s*16807)%2147483647)/2147483647)};
const g=r=>(r()+r()+r()-1.5)/1.5;
const stars=(rnd,n,minR,maxR,op,box,col=true)=>{let s='';for(let i=0;i<n;i++){const x=box[0]+rnd()*box[2],y=box[1]+rnd()*box[3],r=minR+rnd()**4*(maxR-minR),v=rnd();s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${!col?'#fff':v<.12?'#ffcf9a':v<.28?'#c4dcff':'#fff'}" opacity="${(op[0]+rnd()*(op[1]-op[0])).toFixed(2)}"/>`}return s};
const constel=(ox,oy,k)=>{const P=C.map(([x,y])=>[ox+x*k,oy+y*k]);let s=`<polygon points="${P.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="url(#hg)" stroke-width="1.6" stroke-linejoin="round" opacity=".75"/>`;
P.forEach(([x,y],i)=>{const r=[0,5,9,14,19,24].includes(i)?2.6:1.7;s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r*3.4}" fill="url(#glow)" opacity=".5"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fff"/>`});return s};
const r=mk(77);
// Vía Láctea: muchas estrellas a lo largo de una banda + nubes + polvo oscuro
let mw='';for(let i=0;i<900;i++){const t=r()*620-60,y=g(r)*38;mw+=`<circle cx="${t.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.3+r()**3*0.9).toFixed(2)}" fill="#fff" opacity="${(0.25+r()*0.6).toFixed(2)}"/>`}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#000" flood-opacity=".55"/></filter><clipPath id="c"><circle cx="256" cy="256" r="236"/></clipPath>
<filter id="b3"><feGaussianBlur stdDeviation="3"/></filter><filter id="b10"><feGaussianBlur stdDeviation="10"/></filter><filter id="b22"><feGaussianBlur stdDeviation="22"/></filter>
<filter id="noise"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -.55"/></filter>
<radialGradient id="glow"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#cfe6ff" stop-opacity=".6"/><stop offset="1" stop-color="#7fb6ff" stop-opacity="0"/></radialGradient>
<linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc0ff"/><stop offset=".55" stop-color="#8ab8ff"/><stop offset=".7" stop-color="#ffae5c"/><stop offset="1" stop-color="#ff8a2a"/></linearGradient>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03060f"/><stop offset=".55" stop-color="#0b1a3a"/><stop offset=".82" stop-color="#1d3f78"/><stop offset=".93" stop-color="#3b6aa8"/><stop offset="1" stop-color="#6a8fc0"/></linearGradient>
<radialGradient id="dome" cx="38%" cy="28%" r="85%"><stop offset="0" stop-color="#f4f7fb"/><stop offset=".35" stop-color="#c9d3e0"/><stop offset=".75" stop-color="#7d8aa0"/><stop offset="1" stop-color="#3e475a"/></radialGradient>
<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d97a8"/><stop offset=".35" stop-color="#b9c2cf"/><stop offset="1" stop-color="#3a4252"/></linearGradient>
<linearGradient id="slit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1838"/><stop offset="1" stop-color="#1a1410"/></linearGradient>
<linearGradient id="tube" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5d6778"/><stop offset=".45" stop-color="#eef2f7"/><stop offset="1" stop-color="#6b7486"/></linearGradient>
<clipPath id="domeclip"><path d="M-104 0 A104 98 0 0 1 104 0Z"/></clipPath>
</defs>
<rect width="512" height="512" fill="#0a1a2a"/><g clip-path="url(#c)">
<rect width="512" height="512" fill="url(#sky)"/>
<g transform="translate(256 250) rotate(-58) translate(-280 0)">
<ellipse cx="300" cy="0" rx="330" ry="44" fill="#8fb4ff" opacity=".13" filter="url(#b22)"/>
<ellipse cx="330" cy="4" rx="210" ry="24" fill="#ffe2c0" opacity=".12" filter="url(#b10)"/>

${mw}
<path d="M-40 2 C60 -8 120 10 200 0 S340 -10 420 6 600 0 640 4" stroke="#050912" stroke-width="7" fill="none" opacity=".55" filter="url(#b3)"/>
<path d="M120 -10 C180 -4 220 -14 260 -6" stroke="#050912" stroke-width="5" fill="none" opacity=".45" filter="url(#b3)"/>
</g>
${stars(r,260,0.35,1.9,[.25,.95],[20,20,472,380])}

<!-- resplandor del horizonte -->
<ellipse cx="256" cy="440" rx="300" ry="60" fill="#7fa6d8" opacity=".25" filter="url(#b22)"/>
<!-- colinas y pinos -->
<path d="M0 418 Q80 402 150 412 Q240 396 320 410 Q410 398 512 414 L512 512 L0 512Z" fill="#070b14"/>
${(()=>{let s='';const rr=mk(5);for(let x=-10;x<530;x+=9+rr()*10){if(x>212&&x<424)continue;const h=14+rr()*26,b=412+rr()*6;s+=`<path d="M${x} ${b} L${x+h*0.22} ${b-h} L${x+h*0.44} ${b}Z" fill="#05080f"/>`}return s})()}
<!-- observatorio -->
<g transform="translate(318 408)">
<rect x="-98" y="-2" width="196" height="70" fill="url(#wall)"/>
<rect x="-98" y="-2" width="196" height="5" fill="#d9e0ea" opacity=".8"/>
<rect x="-14" y="22" width="26" height="46" rx="2" fill="#1a2030"/><rect x="-12" y="24" width="22" height="2" fill="#ffcf8a" opacity=".5"/>
<g>
<path d="M-104 0 A104 98 0 0 1 104 0Z" fill="url(#dome)"/>
<g clip-path="url(#domeclip)" stroke="#5a6478" stroke-width="1.2" opacity=".55" fill="none">
${[-78,-52,-26,26,52,78].map(x=>`<path d="M${x} 0 Q${x*0.55} -70 0 -98"/>`).join('')}
<path d="M-104 -2 L104 -2"/><path d="M-96 -36 Q0 -52 96 -36"/><path d="M-72 -68 Q0 -84 72 -68"/>
</g>
<!-- rendija abierta -->
<path d="M-17 0 L-17 -84 Q0 -100 17 -84 L17 0Z" fill="url(#slit)"/>
<path d="M17 0 L17 -84 Q22 -78 24 -70 L24 0Z" fill="#2a3242" opacity=".9"/>
<!-- telescopio asomando -->
<g transform="translate(-4 -40) rotate(-24)"><rect x="-9" y="-92" width="18" height="96" rx="3" fill="url(#tube)"/><rect x="-11" y="-96" width="22" height="9" rx="2" fill="#2a3142"/><rect x="-9" y="-56" width="18" height="4" fill="#3a4354"/></g>
<path d="M-17 0 L-17 -84 Q0 -100 17 -84 L17 -66 Q0 -78 -17 -66Z" fill="#000" opacity="0"/>
<ellipse cx="-40" cy="-62" rx="34" ry="18" fill="#fff" opacity=".22" filter="url(#b10)"/>
</g></g>
<path d="M0 470 L512 470 L512 512 L0 512Z" fill="#05080f"/>
<g id="hd"><image href="${headfill}" x="-34" y="72" width="214" height="305" filter="url(#sh)"/></g></g>
<circle cx="256" cy="256" r="236" fill="none" stroke="#2a8de6" stroke-width="18"/></svg>`;
fs.writeFileSync('icono-O5.svg',svg);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1024,height:1024}});await p.setContent(`<style>body{margin:0;background:transparent}</style>${svg.replace('<svg ','<svg width="1024" height="1024" ')}`);await p.waitForTimeout(300);await p.screenshot({path:'icono-O5-1024.png',omitBackground:true});await b.close()})();

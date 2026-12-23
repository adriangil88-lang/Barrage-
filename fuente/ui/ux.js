/* ================= CAPA DE EXPERIENCIA (ux.js) =================
   Barra de pasos, vista previa de efectos, resaltado, sonido, resumen de ronda, ajustes, portada acogedora.
   Se inserta al final del módulo principal (marcador UX en src.html). Solo LEE el estado del motor: no cambia reglas. */
var UXS={snd:true,vol:.6,tips:true,left:false,cb:false,scale:1,seen:{}};
try{Object.assign(UXS,JSON.parse(localStorage.getItem('barrage_ux')||'{}'));}catch(e){}
function uxSave(){try{localStorage.setItem('barrage_ux',JSON.stringify(UXS));}catch(e){}}
var UXH=[],UXP=null,UXG=null,UXR=0;
/* ---------- sonido (síntesis WebAudio: sin archivos) ---------- */
var uxAcx=null;
function uxAc(){if(!uxAcx){try{uxAcx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(uxAcx&&uxAcx.state==='suspended')uxAcx.resume();return uxAcx;}
function uxTone(f,t0,d,type,g,f2){const ac=uxAc();if(!ac)return;const T=ac.currentTime+t0,o=ac.createOscillator(),gn=ac.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(f2,T+d);
  gn.gain.setValueAtTime(.0001,T);gn.gain.exponentialRampToValueAtTime(Math.max(.0002,g*UXS.vol),T+.012);gn.gain.exponentialRampToValueAtTime(.0001,T+d);o.connect(gn);gn.connect(ac.destination);o.start(T);o.stop(T+d+.03);}
function uxNoise(t0,d,g,fc){const ac=uxAc();if(!ac)return;const n=Math.floor(ac.sampleRate*d),buf=ac.createBuffer(1,n,ac.sampleRate),a=buf.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=ac.createBufferSource();s.buffer=buf;const bp=ac.createBiquadFilter();bp.type='lowpass';bp.frequency.value=fc;const gn=ac.createGain();gn.gain.value=g*UXS.vol;s.connect(bp);bp.connect(gn);gn.connect(ac.destination);s.start(ac.currentTime+t0);}
var UXSFX={
  click:()=>uxTone(660,0,.07,'triangle',.25,420),
  build:()=>{uxNoise(0,.14,.9,500);uxTone(120,0,.2,'sine',.6,55);},
  water:()=>{uxTone(880,0,.12,'sine',.28,360);uxTone(1180,.09,.1,'sine',.2,520);},
  prod:(n)=>{const k=Math.min(6,2+Math.floor((n||1)/3));for(let i=0;i<k;i++)uxTone(330*Math.pow(1.26,i),i*.07,.2,'sawtooth',.14);},
  coin:()=>{uxTone(1320,0,.08,'square',.12);uxTone(1760,.07,.14,'square',.12);},
  vp:()=>{uxTone(523,0,.12,'triangle',.28);uxTone(659,.1,.12,'triangle',.28);uxTone(784,.2,.22,'triangle',.28);},
  round:()=>{uxTone(392,0,.18,'sine',.3);uxTone(523,.16,.3,'sine',.3);},
  turn:()=>{uxTone(740,0,.09,'sine',.22);uxTone(988,.09,.14,'sine',.22);},
  win:()=>{[523,659,784,1047].forEach((f,i)=>uxTone(f,i*.14,.4,'triangle',.3));},
  err:()=>uxTone(180,0,.2,'sawtooth',.2,110)};
function uxSfx(n,a){if(!UXS.snd)return;try{const f=UXSFX[n];if(f)f(a);}catch(e){}}
document.addEventListener('pointerdown',()=>{if(UXS.snd)uxAc();},{once:true});
/* ---------- estilos de la capa ---------- */
(function(){const st=document.createElement('style');st.textContent=`
#stepbar{position:fixed;left:0;right:0;top:0;height:32px;z-index:19;display:flex;align-items:center;gap:8px;padding:0 8px;background:linear-gradient(#0e151bf2,#0e151bcc);border-bottom:2px solid #ffd35a55;font-size:13px}
#stepbar .dot{width:12px;height:12px;border-radius:50%;flex:none;box-shadow:0 0 0 2px #fff3}
#stepbar .tx{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stepbar .rd{flex:none;opacity:.85;font-size:12px}
#stepbar button{padding:2px 9px;min-height:24px;font-size:13px}
#stepbar.ai{border-bottom-color:#6a8a}
#stepbar.me{border-bottom-color:#ffd35a}
#hud{top:38px!important}#top{top:38px!important}#aihl{top:84px!important}#info{top:84px!important}#actbar{top:38px!important}
body.lefty #hud{left:auto;right:6px}body.lefty #top{right:auto;left:6px;justify-content:flex-start}body.lefty #aihl,body.lefty #info{right:auto;left:6px}
#uxchips{position:fixed;inset:0;pointer-events:none;z-index:18}
.uxchip{position:fixed;font-weight:700;font-size:15px;text-shadow:0 1px 3px #000;animation:uxup 1.5s ease-out forwards;white-space:nowrap}
@keyframes uxup{0%{opacity:0;transform:translateY(6px)}15%{opacity:1}100%{opacity:0;transform:translateY(-34px)}}
.pl.flash{animation:uxflash .9s ease-out}@keyframes uxflash{0%{background:#4a6a3a}100%{background:#1b2630ee}}
#pop .o small,#modal .dl{color:#ffd9a0;font-size:11.5px;margin-left:6px;opacity:.95}
#pop .o small:empty{display:none}
#uxsum,#uxtip{position:fixed;left:50%;transform:translateX(-50%);z-index:21;background:#16212bf6;border:2px solid #ffd35a;border-radius:12px;padding:10px 14px;max-width:min(480px,92vw);font-size:13px;box-shadow:0 6px 24px #000a;display:none}
#uxsum{top:44px}#uxtip{top:44px;border-color:#7ec8a0}
#uxsum table{border-collapse:collapse;margin-top:6px;width:100%}#uxsum td,#uxsum th{padding:2px 8px;text-align:right}#uxsum td:first-child,#uxsum th:first-child{text-align:left}
#uxsum .up{color:#8fdc8f}
#uxcover{position:fixed;left:0;right:0;top:3vh;text-align:center;z-index:31;pointer-events:none;display:none}
#uxcover .ttl{font:800 clamp(34px,9vw,64px)/1 Georgia,serif;letter-spacing:.12em;color:#ffe3a3;text-shadow:0 3px 0 #7a4a1a,0 8px 22px #000b}
#uxcover .sub{margin-top:6px;font-size:clamp(13px,3.4vw,18px);color:#f3d9a8;opacity:.92;text-shadow:0 2px 8px #000}
#setup.cozy{align-items:flex-end;background:linear-gradient(to bottom,#1a110800 0%,#1a1108d9 38%,#1a1108f4 100%)}
#setup.cozy .box{background:#2a1c10f2;border:2px solid #c98f3c;border-radius:20px;color:#f6e7c8;max-height:64vh;overflow:auto;margin-bottom:10px;box-shadow:0 10px 40px #000a}
body.uxcov #hud,body.uxcov #top,body.uxcov #aibar,body.uxcov #actbar,body.uxcov #stepbar,body.uxcov #uxchips,body.uxcov #uxsum,body.uxcov #uxtip,body.uxcov #log,body.uxcov #info{display:none!important}
#setup.cozy .box h2{display:none}
#setup.cozy select,#setup.cozy input{background:#1a110a;color:#f6e7c8;border:1px solid #8a6a3a;border-radius:8px}
#setup.cozy button{background:#6b4a22;border-radius:10px}#setup.cozy button:active{background:#8b6232}
#setup.cozy #go{background:#d98a1f;color:#2a1608;font-weight:800;font-size:20px;padding:14px;border-radius:14px;box-shadow:0 4px 0 #8a560f}
#setup.cozy details{margin:8px 0;border:1px solid #8a6a3a;border-radius:10px;padding:4px 10px;background:#1a110a66}
#setup.cozy summary{cursor:pointer;padding:6px 0;font-weight:600;color:#ffd990}
/* ---- adaptación a pantallas: móvil pequeño/grande, tableta, escritorio, vertical y horizontal ---- */
#setup.cozy{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box;height:100vh;height:100dvh}
#setup.cozy .box{width:min(560px,94vw);max-height:calc(100dvh - 30vmin - env(safe-area-inset-top) - env(safe-area-inset-bottom));max-height:calc(100vh - 30vmin);max-height:calc(100dvh - 30vmin - env(safe-area-inset-top) - env(safe-area-inset-bottom));padding-bottom:0;font-size:clamp(14px,2.2vmin + 8px,19px);-webkit-overflow-scrolling:touch}
#setup.cozy #go{position:sticky;bottom:0;z-index:2;margin-bottom:8px}
#uxcover{top:calc(2vh + env(safe-area-inset-top))}
#uxcover .ttl{font-size:clamp(30px,min(9vw,8vh),84px)}
#uxcover .sub{font-size:clamp(12px,min(3.4vw,2.6vh),22px)}
@media (min-width:700px) and (min-height:600px){#setup.cozy .box{width:min(680px,80vw);max-height:calc(100dvh - 34vmin)}#setup.cozy{align-items:center}}
@media (min-width:1100px){#setup.cozy{justify-content:flex-end;padding-right:6vw}#setup.cozy .box{width:min(560px,40vw);max-height:88dvh}#uxcover{text-align:left;left:6vw;right:auto;top:30vh}#uxcover .ttl{font-size:clamp(60px,8vw,130px)}}
@media (orientation:landscape) and (max-height:520px){#setup.cozy{align-items:center;justify-content:flex-end;padding-right:max(3vw,env(safe-area-inset-right))}#setup.cozy .box{max-height:calc(100dvh - 12px);width:min(560px,56vw);font-size:14px}#uxcover{top:12vh;text-align:left;left:max(4vw,env(safe-area-inset-left));right:auto}#uxcover .ttl{font-size:clamp(28px,9vh,60px)}}
@media (max-width:380px){#setup.cozy .box{padding:10px}#setup.cozy label,#setup.cozy select{font-size:14px}}
/* barra de botones del juego más compacta en móvil y reparto según el ancho */
body[data-dev=phone] #top button{padding:4px 8px;font-size:12px;min-height:30px}
body[data-dev=phone] #top{gap:4px;max-width:calc(100vw - 12px)}
@media (max-width:420px){#top button{padding:4px 7px;font-size:11.5px}}
@media (min-width:1000px){#top button{font-size:14px;padding:6px 12px}#hud{max-width:26vw}}
`;document.head.appendChild(st);})();
/* ---------- barra de pasos ---------- */
var uxBar=document.createElement('div');uxBar.id='stepbar';uxBar.innerHTML='<span class="dot"></span><span class="tx"></span><span class="rd"></span><button id="uxund" title="Deshacer">↶</button><button id="uxopt" title="Ver opciones en el mapa">🎯</button><button id="uxhelp" title="Ayuda de este paso">❓</button>';
document.body.appendChild(uxBar);
['uxchips','uxsum','uxtip'].forEach(id=>{const d=document.createElement('div');d.id=id;document.body.appendChild(d);});
var UXHELP={
  turn:'Elige UNA acción. Construir usa la Rueda de construcción; los espacios de Gestión (Banco, Patentes, contratos…) cuestan ingenieros: el número entre paréntesis. Mira el efecto bajo cada botón antes de elegir.',
  bloc:'Toca un disco dorado del mapa (o elige de la lista). Solo se ofrecen ubicaciones legales.',
  freeloc:'Construcción gratuita: toca un disco dorado del mapa. Solo salen sitios permitidos.',
  prodsel:'Elige la presa y el circuito para producir. Energía = gotas × valor del conducto (más bonos).',
  prodn:'Cuántas gotas usar: más gotas = más energía, y el agua baja río abajo.',
  ctr:'Puedes cumplir un contrato si la energía alcanza el número ⚡ del contrato.',
  draft:'Elige compañía, oficial y contrato inicial: definen tus ingresos y tu habilidad.',
  mach:'Icono marrón+gris = maquinaria a tu elección: excavadora u hormigonera.',
  bpay:'Elige con qué recursos pagas el coste.',incpay:'Ingreso opcional: puedes pagar créditos para activarlo.',
  ctake:'Toma un contrato del display.',discard:'Tienes demasiados contratos abiertos: descarta hasta el límite.',hsdrop:'Reparte las gotas de manantial entre cuencas.',info:'Aviso del motor: pulsa OK para continuar.'};
var UXGLOS=[['Base','primera pieza de una presa; ocupa un espacio de la cuenca.'],['Elevación','sube la presa y aumenta su capacidad de agua.'],['Conducto','lleva el agua a una central; su valor es la energía por gota.'],['Central','transforma el agua en energía.'],['Ingeniero','se coloca en espacios de acción para ejecutarlos.'],['Rueda','rueda de construcción: excavadoras y hormigoneras disponibles.'],['Contrato','se cumple con energía y da PV, créditos o recursos.'],['Excavadora / Hormigonera','maquinaria que se gasta al construir (marrón / gris).']];
function uxName(){return S&&S.pending&&S.P[S.pending.pl]?S.P[S.pending.pl].co:'';}
function uxBarUpdate(){
  if(!S){uxBar.style.display='none';return;}uxBar.style.display='flex';
  const pd=S.pending,dot=uxBar.querySelector('.dot'),tx=uxBar.querySelector('.tx');
  if(S.over){tx.textContent='Fin de la partida';uxBar.className='';return;}
  uxBar.querySelector('.rd').textContent='R'+S.round;
  if(!pd){tx.textContent='…';return;}
  const p=S.P[pd.pl]||{co:'Jugador '+(pd.pl+1)},mine=seats[pd.pl]==='H';
  dot.style.background='#'+(COL[p.co]||0x888).toString(16).padStart(6,'0');
  uxBar.className=mine?'me':'ai';
  const what=(KIND[pd.kind]||pd.kind)+(pd.text?' — '+String(pd.text).replace(/\s+/g,' ').slice(0,90):'');
  tx.textContent=mine?'Tu turno ('+p.co+'): '+what:'🤖 '+p.co+' piensa… '+what;
}
document.getElementById('uxund').onclick=()=>document.getElementById('bund').click();
document.getElementById('uxopt').onclick=()=>{const ch=pickG.children;if(!ch.length){uxToast('No hay ubicaciones en el mapa en este paso');return;}
  UXR=(UXR+1)%ch.length;const m=ch[UXR].position;const a=[(m.x/WW+.5)*A.W,(m.z/HH+.5)*A.H];focusAt(a,450);};
document.getElementById('uxhelp').onclick=()=>{const k=S&&S.pending?S.pending.kind:'turn';
  showModal('<div style="font-size:13px;opacity:.7">Ayuda de este paso</div><div class="big" style="font-size:17px;white-space:normal">'+esc(UXHELP[k]||'Elige una opción de la lista.')+'</div><div style="margin-top:10px;font-size:13px;line-height:1.5"><b>Glosario</b><br>'+UXGLOS.map(g=>'<b>'+esc(g[0])+'</b>: '+esc(g[1])).join('<br>')+'</div>',[['Reglamento',()=>document.getElementById('bdoc').click()],['Cerrar']]);};
function uxToast(t){aibar.style.display='block';aibar.textContent=t;clearTimeout(uxToast.t);uxToast.t=setTimeout(()=>aibar.style.display='none',1800);}
/* ---------- vista previa de efectos (sobre una COPIA del estado) ---------- */
function uxSnap(p){const b=p.built||{};return {vp:p.vp,credits:p.credits,energy:p.energy,eng:p.eng,exc:p.exc,mix:p.mix,base:b.base||0,elev:b.elev||0,cond:b.cond||0,ph:b.ph||0};}
var UXLAB={vp:['PV',''],credits:['💰',''],energy:['⚡',''],eng:['👷',''],exc:['Exc',''],mix:['Horm',''],base:['Base',''],elev:['Elev',''],cond:['Cond',''],ph:['Central','']};
function uxPrev(pd,i){try{const c=B.clone(S),b=uxSnap(c.P[pd.pl]);const r=B.choose(c,i)||c;const a=uxSnap(r.P[pd.pl]);const d={};for(const k in b)if(a[k]!==b[k])d[k]=[b[k],a[k]];d._next=r.pending&&r.pending!==c.pending?r.pending.kind:null;return d;}catch(e){return null;}}
function uxDeltaTxt(d){if(!d)return '';return Object.keys(d).filter(k=>k!=='_next').map(k=>{const x=d[k][1]-d[k][0];return UXLAB[k][0]+' '+(x>0?'+':'')+x;}).join(' · ');}
function uxDecoratePop(b,opts){
  if(!S||!S.pending||seats[S.pending.pl]!=='H'||S.pending.kind==='info'||opts.length>60)return;const pd=S.pending,btns=[...b.querySelectorAll('button.o')];
  if(btns.length!==opts.length)return;const tok=S;let i=0;
  (function nx(){if(S!==tok||!b.isConnected||i>=btns.length)return;const k=i++;const sm=document.createElement('small');const d=uxPrev(pd,k);const tt=uxDeltaTxt(d);sm.textContent=tt?'→ '+tt:(d&&d._next&&d._next!=='turn'&&d._next!=='info'&&KIND[d._next]?'→ después: '+KIND[d._next]:'');btns[k].appendChild(sm);setTimeout(nx,0);})();
}
function uxShowConfirm(pd,o,i,go,no){
  const d=uxPrev(pd,i)||{};const rows=Object.keys(d).filter(k=>k!=='_next').map(k=>`<div>${UXLAB[k][0]} <b>${d[k][0]} → ${d[k][1]}</b></div>`).join('')||'<div style="opacity:.6">Sin cambios inmediatos en tus recursos</div>';
  showModal('<div style="font-size:13px;opacity:.7">Confirmar mi acción</div><div class="big">'+esc((S.P[pd.pl]?S.P[pd.pl].co+' — ':'')+(o.txt||KIND[pd.kind]||pd.kind))+'</div><div style="margin-top:10px;font-size:15px;line-height:1.6">'+rows+'</div>',[['Cancelar',no],['Confirmar',go]]);
}
/* ---------- resaltado de ubicaciones legales y calidad adaptativa ---------- */
var uxLast=performance.now(),uxEma=16,uxAcc=0,uxQT=0;
function uxFrame(){
  const now=performance.now(),dt=now-uxLast;uxLast=now;if(dt<500)uxEma=uxEma*.95+dt*.05;
  const picking=pickG.children.length>0;
  if(plane&&plane.material&&plane.material.color)plane.material.color.setScalar(picking?.6:1);
  if(picking){const t=now/380;pickG.children.forEach((m,i)=>{m.material.opacity=.45+.3*Math.sin(t+i*.6);const s=1+.12*Math.sin(t+i*.6);m.scale.set(s,1,s);});}
  uxAcc+=dt;if(uxAcc>2500){uxAcc=0;const pr=R.getPixelRatio(),mx=Math.min(devicePixelRatio,2);
    if(uxEma>27&&pr>1){R.setPixelRatio(Math.max(1,pr-.25));resize();}else if(uxEma<15&&pr<mx&&now-uxQT>8000){uxQT=now;R.setPixelRatio(Math.min(mx,pr+.25));resize();}}
  if(uxCoverFlag)uxCoverTick(now);
  requestAnimationFrame(uxFrame);
}
/* ---------- cambios entre estados: sonido, números flotantes, resumen de ronda ---------- */
function uxSum(p){const b=p.built||{};return {vp:p.vp,energy:p.energy,credits:p.credits,bld:(b.base||0)+(b.elev||0)+(b.cond||0)+(b.ph||0)};}
function uxChip(i,txt,col){const cards=document.querySelectorAll('#hud .pl');const el=cards[i];if(!el)return;const r=el.getBoundingClientRect();const c=document.createElement('div');c.className='uxchip';c.textContent=txt;c.style.color=col;c.style.left=(r.left+10+Math.random()*40)+'px';c.style.top=(r.top+r.height/2)+'px';document.getElementById('uxchips').appendChild(c);setTimeout(()=>c.remove(),1600);if(el.classList)el.classList.add('flash');}
function uxHud(){
  try{uxBarUpdate();}catch(e){}
  if(!S||!S.P)return;
  if(!S.P.length||Array.from(S.P).some(p=>!p))return;
  try{
    const cur=S.P.map(uxSum),key=gameId||'';
    if(!UXP||UXG!==key||UXP.length!==cur.length){UXP=cur;UXG=key;UXH=[{r:S.round,vp:S.P.map(p=>p.vp)}];UXR=0;return;}
    const snd=[];
    cur.forEach((c,i)=>{const o=UXP[i];
      if(c.vp!==o.vp)uxChip(i,(c.vp>o.vp?'+':'')+(c.vp-o.vp)+' PV','#ffe36a');
      if(c.energy>o.energy)uxChip(i,'+'+(c.energy-o.energy)+' ⚡','#8fd4ff');
      if(c.credits!==o.credits)uxChip(i,(c.credits>o.credits?'+':'')+(c.credits-o.credits)+' 💰','#ffd35a');
      if(c.bld>o.bld&&!snd.includes('build'))snd.push('build');
      if(c.energy>o.energy)snd.push(['prod',c.energy-o.energy]);
      if(c.vp>o.vp&&!snd.includes('vp'))snd.push('vp');
      if(c.credits>o.credits&&!snd.includes('coin')&&c.vp===o.vp)snd.push('coin');});
    const last=UXH[UXH.length-1];
    if(S.round>last.r){UXH.push({r:S.round,vp:S.P.map(p=>p.vp)});snd.push('round');uxRoundSummary(last);}
    snd.slice(0,3).forEach((s,k)=>setTimeout(()=>Array.isArray(s)?uxSfx(s[0],s[1]):uxSfx(s),k*140));
    UXP=cur;
  }catch(e){}
}
function uxRoundSummary(prev){
  if(!UXS.tips)return;const el=document.getElementById('uxsum');
  const rows=S.P.map((p,i)=>`<tr><td>${p.co} ${seats[i]==='A'?'🤖':'👤'}</td><td>${p.vp}</td><td class="up">+${p.vp-prev.vp[i]}</td><td>⚡${p.energy}</td><td>💰${p.credits}</td></tr>`).join('');
  el.innerHTML='<b>Fin de la ronda '+prev.r+'</b> · empieza la '+S.round+'<table><tr><th></th><th>PV</th><th>ronda</th><th></th><th></th></tr>'+rows+'</table><div style="opacity:.6;font-size:11px;margin-top:4px">Toca para cerrar</div>';
  el.style.display='block';clearTimeout(uxRoundSummary.t);uxRoundSummary.t=setTimeout(()=>el.style.display='none',7000);el.onclick=()=>el.style.display='none';
}
/* ---------- consejos de primera vez ---------- */
function uxTip(pd){
  if(!UXS.tips||!pd||seats[pd.pl]!=='H'||pd.kind==='info'||UXS.seen[pd.kind]||!UXHELP[pd.kind])return;
  UXS.seen[pd.kind]=1;uxSave();const el=document.getElementById('uxtip');el.innerHTML='<b>Consejo</b> · '+esc(UXHELP[pd.kind])+'<div style="margin-top:6px"><button id="uxtok">Entendido</button> <button id="uxtoff">No mostrar más consejos</button></div>';el.style.display='block';
  document.getElementById('uxtok').onclick=()=>el.style.display='none';document.getElementById('uxtoff').onclick=()=>{UXS.tips=false;uxSave();el.style.display='none';};
  clearTimeout(uxTip.t);uxTip.t=setTimeout(()=>el.style.display='none',14000);
}
/* ---------- fin de partida: gráfica de PV por ronda ---------- */
function uxEnd(){
  try{uxSfx('win');UXH.push({r:S.round,vp:S.P.map(p=>p.vp)});const W=300,Hh=130,mx=Math.max(10,...UXH.map(h=>Math.max(...h.vp)));
    const n=UXH.length;const X=i=>10+i*(W-20)/Math.max(1,n-1),Y=v=>Hh-10-(v/mx)*(Hh-20);
    const lines=S.P.map((p,i)=>`<polyline fill="none" stroke="#${(COL[p.co]||0x888).toString(16).padStart(6,'0')}" stroke-width="3" points="${UXH.map((h,k)=>X(k)+','+Y(h.vp[i])).join(' ')}"/>`).join('');
    const leg=S.P.map(p=>`<span style="color:#${(COL[p.co]||0x888).toString(16).padStart(6,'0')}">■</span> ${p.co}`).join(' &nbsp; ');
    document.getElementById('endbox').insertAdjacentHTML('beforeend','<div style="margin-top:10px;font-size:12px;opacity:.8">PV por ronda</div><svg viewBox="0 0 '+W+' '+Hh+'" width="100%" style="background:#0e1419;border-radius:8px">'+lines+'</svg><div style="font-size:12px">'+leg+'</div>');}catch(e){}
}
/* ---------- ajustes ---------- */
var UXCB={USA:0xd55e00,Italy:0x009e73,Germany:0x555555,France:0xffffff,Netherlands:0xcc79a7,Japan:0x0072b2,Brazil:0xf0e442},UXCO=Object.assign({},COL);
function uxApplyLook(){
  document.body.classList.toggle('lefty',!!UXS.left);document.documentElement.style.setProperty('--uz',UXS.scale);
  Object.assign(COL,UXS.cb?UXCB:UXCO);
  let st=document.getElementById('uxzoom');if(!st){st=document.createElement('style');st.id='uxzoom';document.head.appendChild(st);}
  st.textContent='#hud,#top,#pop,#actbar,#log,#info,#aihl,#uxsum,#uxtip{zoom:var(--uz)}';
  if(S&&S.P){try{draw();}catch(e){}}
}
document.getElementById('bcfg').onclick=()=>{
  showModal('<div class="big" style="font-size:16px;white-space:normal"><b>Ajustes</b>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_cfm"> Confirmar mis acciones (con resumen de recursos antes → después)</label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_anim"> Animaciones de fichas</label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_snd"> Sonido</label>'
   +'<label style="display:block;margin:8px 0">Volumen <input type="range" id="u_vol" min="0" max="1" step=".05" style="width:55%"> <button id="u_test">Probar</button></label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_tips"> Consejos y resumen de ronda</label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_why"> Explicar las jugadas de la IA («Por qué»)</label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_cb"> Colores para daltonismo</label>'
   +'<label style="display:block;margin:8px 0"><input type="checkbox" id="u_left"> Modo zurdo (paneles a la derecha)</label>'
   +'<label style="display:block;margin:8px 0">Tamaño de texto <select id="u_sc"><option value="1">Normal</option><option value="1.15">Grande</option><option value="1.3">Muy grande</option></select></label>'
   +'<div style="font-size:12px;opacity:.7">La calidad gráfica se ajusta sola según el rendimiento. En iPhone la vibración no está disponible en el navegador.</div></div>',[['🎓 Tutorial',()=>uxTour()],['Cerrar']]);
  const g=id=>document.getElementById(id);
  g('u_cfm').checked=CFG.confirm;g('u_anim').checked=CFG.anim;g('u_snd').checked=UXS.snd;g('u_vol').value=UXS.vol;g('u_tips').checked=UXS.tips;g('u_why').checked=UXS.why!==false;g('u_cb').checked=UXS.cb;g('u_left').checked=UXS.left;g('u_sc').value=String(UXS.scale);
  g('u_cfm').onchange=e=>{CFG.confirm=e.target.checked;saveCfg();};g('u_anim').onchange=e=>{CFG.anim=e.target.checked;saveCfg();};
  g('u_snd').onchange=e=>{UXS.snd=e.target.checked;uxSave();if(UXS.snd){uxAc();uxSfx('click');}};g('u_vol').oninput=e=>{UXS.vol=+e.target.value;uxSave();};g('u_test').onclick=()=>{uxAc();uxSfx('vp');setTimeout(()=>uxSfx('build'),700);};
  g('u_tips').onchange=e=>{UXS.tips=e.target.checked;if(UXS.tips)UXS.seen={};uxSave();};
  g('u_why').onchange=e=>{UXS.why=e.target.checked;uxSave();};
  g('u_cb').onchange=e=>{UXS.cb=e.target.checked;uxSave();uxApplyLook();};g('u_left').onchange=e=>{UXS.left=e.target.checked;uxSave();uxApplyLook();};
  g('u_sc').onchange=e=>{UXS.scale=+e.target.value;uxSave();uxApplyLook();};
};
/* ---------- portada acogedora (carátula con piezas 3D girando) ---------- */
var uxCoverFlag=false,uxCoverG=new THREE.Group();sc.add(uxCoverG);
function uxCoverBuild(){
  const defs=[['ph_Italy','Italy',2.1,-2.3,0],['dam_USA','USA',2.6,0,0],['ph_Germany','Germany',2.1,2.3,0],['dam_France','France',1.6,-1.2,1.6],['ph_Netherlands','Netherlands',1.6,1.2,1.6]];
  defs.forEach(([key,co,sz,x,z])=>{const g=geo(key);if(!g)return;const k=sz/Math.max(g.userData.sz[0],g.userData.sz[2]);const me=new THREE.Mesh(g,m(COL[co]||0xcccccc));me.scale.setScalar(k);me.position.set(x,.2,z);me.userData.spin=.4+Math.random()*.5;uxCoverG.add(me);});
  const w=new THREE.Mesh(new THREE.TorusGeometry(3.6,.05,8,80),new THREE.MeshBasicMaterial({color:0x39a8ff,transparent:true,opacity:.5}));w.rotation.x=Math.PI/2;w.position.y=.05;uxCoverG.add(w);
}
function uxCoverOn(on){
  uxCoverFlag=on;document.body.classList.toggle('uxcov',!!on);uxCoverG.visible=on;const cov=document.getElementById('uxcover');if(cov)cov.style.display=on?'block':'none';
  if(on){if(!uxCoverG.children.length)uxCoverBuild();ctl.autoRotate=true;ctl.autoRotateSpeed=1.1;cam.position.set(0,3.4,8.2);ctl.target.set(0,.5,0);cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.17,innerWidth,innerHeight);dyn.visible=false;}
  else{ctl.autoRotate=false;cam.clearViewOffset();dyn.visible=true;}
}
function uxCoverTick(now){uxCoverG.children.forEach(c=>{if(c.userData.spin)c.rotation.y=now/1000*c.userData.spin;});}
(function(){
  const cov=document.createElement('div');cov.id='uxcover';cov.innerHTML='<div class="ttl">BARRAGE</div><div class="sub">Presas · agua · energía</div>';document.body.appendChild(cov);
  const su=document.getElementById('setup');su.classList.add('cozy');
  // opciones avanzadas plegadas
  const box=su.querySelector('.box');const adv=document.createElement('details');adv.innerHTML='<summary>Opciones avanzadas</summary>';
  ['x5c','x5a','xd','xi','seed'].forEach(id=>{const el=document.getElementById(id);if(el&&el.parentElement&&el.parentElement.tagName==='LABEL')adv.appendChild(el.parentElement);});
  const goBtn=document.getElementById('go');box.insertBefore(adv,goBtn);
  const onl=document.getElementById('goHost');if(onl){const row=onl.parentElement;const d2=document.createElement('details');d2.innerHTML='<summary>Online y partidas guardadas</summary>';const onlDiv=document.getElementById('onl');d2.appendChild(row);if(onlDiv)d2.appendChild(onlDiv);const sv=document.getElementById('saves');if(sv&&sv.parentElement)d2.appendChild(sv.parentElement);box.appendChild(d2);}
  uxCoverOn(true);
})();
/* ---------- enganches con el resto de la interfaz ---------- */
function uxNewGame(){UXP=null;UXG=null;UXH=[];uxCoverOn(false);document.getElementById('bview').click();}
requestAnimationFrame(uxFrame);
uxApplyLook();

/* =====  capa UX 2: agua animada, explicación de la IA, tutorial, ayuda por pulsación larga  ===== */
var uxWG=new THREE.Group();sc.add(uxWG);var uxWF=[],uxWPrev=null,uxWGame='',uxWMat=null;
function uxWaterSpawn(id,delta){
  const a=A.dams&&A.dams[id];if(!a)return;const p=pos(a);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.12,.2,28),new THREE.MeshBasicMaterial({color:delta>0?0x4db8ff:0xff9d4d,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Math.PI/2;ring.position.set(p.x,.5,p.z);uxWG.add(ring);uxWF.push({m:ring,t:0,d:900,k:'ring'});
  const n=Math.min(4,Math.abs(delta));
  for(let k=0;k<n;k++){const dr=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:delta>0?0x39a8ff:0xffb347,transparent:true,opacity:1}));
    dr.position.set(p.x,delta>0?2.4:.6,p.z);uxWG.add(dr);uxWF.push({m:dr,t:-k*160,d:700,k:delta>0?'in':'out',x:p.x,y:p.y||0,z:p.z,ang:Math.random()*6.28});}
  if(delta>0)uxSfx('water');
}
function uxWaterDiff(){
  if(!S||!S.map||!S.map.dams)return;
  const cur={};for(const d of Object.values(S.map.dams))cur[d.id]=d.water||0;
  if(!uxWPrev||uxWGame!==gameId){uxWPrev=cur;uxWGame=gameId;return;}
  if(CFG.anim!==false&&!document.hidden){let n=0;for(const id in cur){const dl=cur[id]-(uxWPrev[id]||0);if(dl&&n++<6)uxWaterSpawn(id,dl);}}
  uxWPrev=cur;
}
function uxWaterTick(dt){
  for(let i=uxWF.length-1;i>=0;i--){const f=uxWF[i];f.t+=dt;if(f.t<0)continue;const u=Math.min(1,f.t/f.d);
    if(f.k==='ring'){const s=1+u*3.2;f.m.scale.set(s,s,s);f.m.material.opacity=.9*(1-u);}
    else if(f.k==='in'){f.m.position.y=2.4-1.9*u*u;f.m.material.opacity=1-u*u*.8;}
    else{f.m.position.set(f.x+Math.cos(f.ang)*u*.8,.6-.25*u+Math.sin(u*3.14)*.35,f.z+Math.sin(f.ang)*u*.8);f.m.material.opacity=1-u;}
    if(u>=1){uxWG.remove(f.m);try{f.m.geometry.dispose();f.m.material.dispose();}catch(e){}uxWF.splice(i,1);}}
}
(function(){const o=uxFrame;uxFrame=function(){o();try{uxWaterTick(Math.min(100,performance.now()-(uxWT||performance.now())));uxWT=performance.now();}catch(e){}};})();
var uxWT=0;
(function(){const o=uxHud;uxHud=function(){o();try{uxWaterDiff();}catch(e){}};})();

/* ---- explicación de la jugada de la IA (por efecto medido sobre una copia, no por su razonamiento interno) ---- */
function uxScore(d){if(!d)return 0;const g=k=>d[k]?d[k][1]-d[k][0]:0;return g('vp')*3+g('energy')*1.2+g('credits')*.5+g('eng')*.4+(g('exc')+g('mix'))*.4+(g('base')+g('elev')+g('cond')+g('ph'))*1.5;}
function uxWhy(st,pd,i){
  try{if(pd.kind==='info'||pd.opts.length<2||pd.opts.length>40)return '';
    const ds=pd.opts.map((o,k)=>uxPrev(pd,k));const sc0=ds.map(uxScore);const mine=sc0[i];const best=Math.max(...sc0);const rank=sc0.filter(x=>x>mine).length+1;
    const tt=uxDeltaTxt(ds[i]);let why='';
    if(tt)why=tt+(rank===1?' — la mejor de '+pd.opts.length+' por efecto inmediato':' — puesto '+rank+' de '+pd.opts.length+' por efecto inmediato; la elige por posición a futuro (aprendizaje)');
    else why='sin efecto inmediato; prepara el siguiente paso'+(ds[i]&&ds[i]._next?' ('+(KIND[ds[i]._next]||ds[i]._next)+')':'');
    return why;}catch(e){return '';}
}
(function(){const o=aiShow;aiShow=function(st,pd,i,f){o(st,pd,i,f);try{const w=UXS.why!==false?uxWhy(st,pd,i):'';if(w&&aibar.style.display==='block'){aibar.innerHTML=esc(aibar.textContent)+'<br><small style="opacity:.8">Por qué: '+esc(w)+'</small>';const last=aiList[aiList.length-1];if(last&&!last.why){last.why=w;last.txt+=' ⟶ '+w;renderAiList();}}}catch(e){}};})();

/* ---- tutorial guiado con foco ---- */
var UXTOUR=[
 {sel:null,t:'Bienvenido a Barrage',x:'Construyes presas, conductos y centrales para convertir agua en energía y cumplir contratos. Gana quien más PV (puntos de victoria) tenga al final de 5 rondas.'},
 {sel:'#stepbar',t:'Barra de pasos',x:'Siempre dice de quién es el turno y qué decisión toca. ↶ deshace, 🎯 salta entre ubicaciones legales y ❓ explica el paso actual con glosario y reglamento.'},
 {sel:'#hud',t:'Tablero de jugadores',x:'Cada tarjeta muestra PV, créditos, energía, ingenieros, excavadoras, mezcladoras y lo construido. Cuando algo cambia verás +PV, +⚡ o +💰 flotando.'},
 {sel:null,t:'Una ronda',x:'1) Reparto de gotas de manantial. 2) Cada jugador, por turnos, coloca ingenieros en acciones (construir, producir, contratos, gestión…). 3) Se resuelve la ronda: agua, energía, bonificación y PV.'},
 {sel:null,t:'Elegir en el mapa',x:'Cuando toca elegir ubicación, el mapa se oscurece y los discos dorados palpitan. Toca uno. Si hay varias piezas en el mismo sitio, sale una lista con «Elegir».'},
 {sel:'#pop',t:'Opciones con vista previa',x:'Bajo cada opción verás su efecto antes de pulsarla (p. ej. 💰 +3 · 👷 −3). Si no cambia nada ahora, dirá qué paso viene después.'},
 {sel:null,t:'Agua y energía',x:'Los anillos azules marcan dónde entra agua y los naranjas dónde sale. Las centrales transforman el agua que cae por cuencas en energía, que se usa en contratos.'},
 {sel:null,t:'Ayuda a mano',x:'Mantén pulsada cualquier presa, central o conducto del mapa para ver qué es y qué contiene. Doble toque da el desglose de unidades. Los consejos de cada paso salen solo la primera vez.'},
 {sel:'#bcfg',t:'Ajustes',x:'Aquí cambias velocidad de animaciones, sonido, daltonismo, modo zurdo, tamaño de texto y la explicación de las jugadas de la IA («Por qué»).'}
];
var uxTourBox=document.createElement('div');uxTourBox.id='uxtour';uxTourBox.style.cssText='display:none;position:fixed;inset:0;z-index:60';
uxTourBox.innerHTML='<div id="uxspot" style="position:fixed;border-radius:12px;box-shadow:0 0 0 9999px #000b;border:2px solid #ffd35a;transition:all .25s;pointer-events:none"></div><div id="uxtcard" style="position:fixed;left:10px;right:10px;bottom:14px;background:#1b242d;border:2px solid #ffd35a;border-radius:16px;padding:14px;color:#fff;font:15px/1.45 system-ui"><div id="uxtt" style="font-weight:700;font-size:17px;margin-bottom:4px"></div><div id="uxtx"></div><div style="display:flex;gap:8px;margin-top:10px;align-items:center"><span id="uxtn" style="opacity:.6;font-size:12px;flex:1"></span><button id="uxtsk">Salir</button><button id="uxtpv">←</button><button id="uxtnx" style="background:#ffd35a;color:#222;font-weight:700">Siguiente</button></div></div>';
document.body.appendChild(uxTourBox);
var uxTi=0;
function uxTourShow(){
  const s=UXTOUR[uxTi],sp=document.getElementById('uxspot'),card=document.getElementById('uxtcard');
  document.getElementById('uxtt').textContent=s.t;document.getElementById('uxtx').textContent=s.x;document.getElementById('uxtn').textContent=(uxTi+1)+' / '+UXTOUR.length;
  document.getElementById('uxtnx').textContent=uxTi===UXTOUR.length-1?'Empezar':'Siguiente';document.getElementById('uxtpv').style.visibility=uxTi?'visible':'hidden';
  const el=s.sel&&document.querySelector(s.sel);const r=el&&el.offsetParent!==null?el.getBoundingClientRect():null;
  if(r&&r.width>0){sp.style.cssText+=';left:'+(r.left-4)+'px;top:'+(r.top-4)+'px;width:'+(r.width+8)+'px;height:'+(r.height+8)+'px;display:block';card.style.top=r.top>innerHeight/2?'14px':'auto';card.style.bottom=r.top>innerHeight/2?'auto':'14px';}
  else{sp.style.cssText+=';left:50%;top:40%;width:0;height:0;display:block';card.style.top='auto';card.style.bottom='14px';}
}
function uxTour(){uxTi=0;uxTourBox.style.display='block';uxTourShow();}
function uxTourEnd(){uxTourBox.style.display='none';UXS.seen.tour=1;uxSave();}
document.getElementById('uxtnx').onclick=()=>{if(uxTi>=UXTOUR.length-1){uxTourEnd();return;}uxTi++;uxTourShow();uxSfx('click');};
document.getElementById('uxtpv').onclick=()=>{if(uxTi>0){uxTi--;uxTourShow();}};
document.getElementById('uxtsk').onclick=uxTourEnd;
/* botón del tutorial en el menú y en la ayuda */
(function(){const g=document.getElementById('go');if(g&&g.parentNode){const b=document.createElement('button');b.id='uxtbtn';b.textContent='🎓 Tutorial';b.style.cssText='margin-top:8px;width:100%;padding:10px;border-radius:14px';b.onclick=()=>uxTour();g.parentNode.insertBefore(b,g.nextSibling);}})();
(function(){const o=document.getElementById('uxhelp').onclick;document.getElementById('uxhelp').onclick=function(){o();try{const row=document.querySelector('#modal .row');if(row){const b=document.createElement('button');b.textContent='🎓 Tutorial';b.onclick=()=>{document.getElementById('modal').style.display='none';uxTour();};row.insertBefore(b,row.firstChild);}}catch(e){}};})();
/* primera partida: ofrece el tutorial una vez */
(function(){const o=uxNewGame;uxNewGame=function(){o();try{if(!UXS.seen.tour){UXS.seen.tour=1;uxSave();setTimeout(uxTour,700);}}catch(e){}};})();

/* ---- ayuda por pulsación larga sobre el mapa ---- */
var uxLP=null,uxLPpt=null;
function uxHelpAt(e){
  if(!plane||!S)return;mv.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mv,cam);const h=ray.intersectObject(plane)[0];if(!h)return;
  const l=nearbyAt(h.point);if(!l.length)return;
  const gl=[];if(l.some(x=>/^Presa/.test(x)))gl.push('Presa: se construye en una cuenca; las elevaciones aumentan su capacidad de agua.');if(l.some(x=>/^Central/.test(x)))gl.push('Central: el agua que llega a ella se convierte en energía al producir.');if(l.some(x=>/^Conducto/.test(x)))gl.push('Conducto: lleva el agua de una presa a una central.');
  try{if(navigator.vibrate)navigator.vibrate(15);}catch(_){}
  showModal('<div style="font-size:13px;opacity:.7">¿Qué es esto?</div><div class="big" style="font-size:16px;white-space:pre-line">'+l.map(esc).join('\n')+'</div><div style="margin-top:8px;font-size:13px;opacity:.85;line-height:1.45">'+gl.map(esc).join('<br>')+'</div>');
}
cv.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;uxLPpt=[e.clientX,e.clientY];clearTimeout(uxLP);uxLP=setTimeout(()=>{uxLP=null;uxHelpAt({clientX:uxLPpt[0],clientY:uxLPpt[1]});window.__uxlp=1;},550);});
cv.addEventListener('pointermove',e=>{if(uxLP&&uxLPpt&&Math.hypot(e.clientX-uxLPpt[0],e.clientY-uxLPpt[1])>8){clearTimeout(uxLP);uxLP=null;}});
['pointerup','pointercancel','pointerleave'].forEach(t=>cv.addEventListener(t,()=>{clearTimeout(uxLP);uxLP=null;}));

// ---------- DÉROULEMENT DU JEU ----------
import * as V from './maison.js';
const LIEN='',CLE='la-maison-a-brancher-1',DUREE=2400,PRET=240;
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const JR=['Lundi','Mardi','Mercredi','Jeudi','Vendredi'],heure=m=>{if(m>=DUREE)return'Vendredi 17 h';const j=Math.floor(m/480),t=m%480,h=(t<240?480:540)+t;return JR[j]+' '+Math.floor(h/60)+' h'+(h%60?' '+String(Math.floor(h%60)).padStart(2,'0'):'')},M=id=>MISSIONS.find(m=>m.id==id);
const neuf=()=>({v:1,nom:'',pre:'',ini:'',sid:'',deb:0,out:0,lock:null,att:null,classe:'',min:0,m:{},x:-9,z:12,son:1,vu:0,fin:0});
let S=null,mode='titre',P=null,K={},joy=null,cible=null;
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}};
const fiche=id=>S.m[id]||(S.m[id]={f:M(id).tirer(),s:null,ok:0,mesures:0,erreurs:0,chocs:0,aides:0,min:0,trouve:[]});
const faits=()=>MISSIONS.filter(m=>S.m[m.id]&&S.m[m.id].ok).length;
const points=f=>Math.max(100,1000-40*f.erreurs-150*f.chocs-60*f.aides);
let tt;function toast(t,k='',d=3200){const e=$('toast');e.textContent=t;e.className='v '+k;clearTimeout(tt);tt=setTimeout(()=>e.className=k,d)}
// ---------- sons fabriqués par le jeu ----------
let A=null,pl=null,mu=null;
function audio(){if(A){A.state=='suspended'&&A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)();mu=A.createGain();mu.gain.value=S.son?.8:0;mu.connect(A.destination);const b=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.965+(Math.random()*2-1)*.035;d[i]=l*4+(Math.random()*2-1)*.06}const s=A.createBufferSource();s.buffer=b;s.loop=true;pl=A.createGain();pl.gain.value=.22;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;s.connect(f).connect(pl).connect(mu);s.start();A.bruit=b}catch(e){A=null}}
function note(f,t=0,d=.15,v=.16,ty='sine'){if(!A)return;const o=A.createOscillator(),g=A.createGain(),n=A.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(0,n);g.gain.linearRampToValueAtTime(v,n+.008);g.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(g).connect(mu);o.start(n);o.stop(n+d+.05)}
function souffle(f,d,v,q=1,t=0){if(!A)return;const s=A.createBufferSource(),g=A.createGain(),b=A.createBiquadFilter(),n=A.currentTime+t;s.buffer=A.bruit;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);s.connect(b).connect(g).connect(mu);s.start(n,Math.random()*2);s.stop(n+d)}
const SON={clac(){souffle(1900,.06,2.4,2);note(150,0,.07,.25,'square')},bip(){note(1250,0,.07,.07)},cont(){note(2200,0,.35,.1)},choc(){for(let i=0;i<5;i++)souffle(3200,.07,4,3,i*.06);note(60,0,.5,.4,'sawtooth')},non(){note(180,0,.18,.14,'square');note(130,.14,.25,.14,'square')},oui(){[523,659,784,1047].forEach((f,i)=>note(f,i*.09,.5,.13,'triangle'))},lum(){souffle(1700,.09,2.5,2);note(110,.05,1.2,.12,'sawtooth');[392,494,587,784].forEach((f,i)=>note(f,.45+i*.13,1.3,.11,'triangle'))},pas(){souffle(420,.07,.7,1)},ton(){souffle(90,2.4,7,.6,.5);souffle(60,3.2,8,.5,.9)}};

// ---------- temps ----------
function passe(n,f){S.min+=n;if(f)f.min+=n;hud();if(S.min>=DUREE&&!S.fin&&mode!='cine')tard()}
function ambiance(){if(pl)pl.gain.setTargetAtTime(.02,A.currentTime,1)}
function hud(){$('hh').textContent=heure(S.min);const n=faits();$('hr').textContent=n+' sur 6';$('hi').style.left=Math.min(100,S.min/DUREE*100)+'%';$('bson').innerHTML=`<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${S.son?'<path d="M16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12"/>':'<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`}
// ---------- fenêtres ----------
function fen(h){$('sh').innerHTML=h;$('ov').hidden=false;$('sh').scrollTop=0;$('sh').focus({preventScroll:true});K={};lache()}
const ferme=()=>{$('ov').hidden=true};
function qrc(){const h=location.hostname,u=/claude/.test(h)||!/^https?:/.test(location.protocol)||h=='localhost'?LIEN:location.href.split('#')[0];fen('<h2>QR code du jeu</h2><p>À scanner avec l\'appareil photo du téléphone.</p><div id="qr"></div><p class="url" id="ur"></p><button class="go" id="g">Fermer</button>');$('ur').textContent=u;try{const q=qrcode(0,'M');q.addData(u);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){}$('g').onclick=ferme}
function lignes(){return MISSIONS.filter(m=>S.m[m.id]).map(m=>{const f=S.m[m.id];return `<div class="ms"><div><span>${esc(m.nom)}</span><span>${f.ok?points(f)+' pts':'en cours'}</span></div><p>${esc(m.c)}, ${f.erreurs?pl2(f.erreurs,'remarque')+' au contrôle'+(f.chocs?', dont '+pl2(f.chocs,'danger'):''):'aucune remarque au contrôle'}.</p>${f.trouve.length?`<ul>${f.trouve.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>`}).join('')}
const pl2=(n,s)=>n+' '+s+(n>1?'s':''),total=()=>Object.values(S.m).filter(f=>f.ok).reduce((a,f)=>a+points(f),0),fautes=()=>Object.values(S.m).reduce((a,f)=>a+f.chocs,0);
function carnet(){fen(`<h2>Carnet de chantier</h2><p>${esc(S.nom)}${S.classe?', '+esc(S.classe):''}</p><div class="ch"><div><b>${faits()} / 6</b>terminés</div><div><b>${total().toLocaleString('fr-FR')}</b>points</div><div><b>${fautes()}</b>danger${fautes()>1?'s':''} relevé${fautes()>1?'s':''}</div></div>${lignes()||'<p>Rien de commencé. Suis les éclairs orange.</p>'}<button class="go" id="g">Reprendre</button><div class="rg"><button class="sec" id="b4">Classement</button><button class="sec" id="b2">QR code</button><button class="sec" id="b3">Nouvelle partie</button></div>`);$('g').onclick=ferme;$('b2').onclick=qrc;$('b2').hidden=!LIGNE;$('b4').onclick=classement;let k=0;$('b3').onclick=()=>{if(!k++){$('b3').textContent='Toucher encore pour effacer';return}recommence()}}
function recommence(dep=0){dep=+dep||0;const o=S;S=neuf();for(const k of['nom','pre','ini','sid','classe','son','att'])S[k]=o[k];S.deb=Math.max(Date.now(),dep+1);P=null;document.body.classList.remove('a');$('arm').hidden=true;post('debut');for(const m of MISSIONS){V.allume(m.id,0,1);V.fait(m.id,0)}V.etat.soir=0;V.etat.toit=0;V.etat.cine=null;garde();ferme();$('cine').hidden=true;joue()}
// ---------- plans à équiper ----------
function ouvre(id){const m=M(id);if(id=='tab'&&faits()<5){SON.non();return toast('« Le tableau se fait en dernier : termine d\'abord les pièces et la prise de terre. »')}
 const f=fiche(id);if(f.ok)return toast('« C\'est parfait, merci ! »');
 fen(`<h2>${esc(m.titre)}</h2><div class="dit"><small>${esc(m.qui)}</small>« ${esc(m.dit(f.f))} »</div><p><b>Objectif.</b> ${esc(m.but)}</p><p class="url" style="text-align:left">${m.k=='mur'?'Choisis un appareil, touche le mur pour le poser, puis fais-le glisser. Les blocs sont dessinés plus grands que nature.':m.k=='terre'?'Choisis un outil, touche le sol, et mesure au telluromètre quand tu veux. Valeurs de sol simplifiées pour le jeu.':'Pose chaque circuit sur une rangée, puis règle son disjoncteur et sa section.'} Chaque remarque au contrôle fait perdre du temps et des points.</p><button class="go" id="g">Commencer</button><button class="sec" id="r">Plus tard</button>`);
 $('r').onclick=ferme;$('g').onclick=()=>{ferme();mode='arm';const e=moteur(m,f.f,f.s||undefined);P={m,f,e,sel:null,ou:m.k=='mur'?m.app[0]:m.k=='terre'?'piquet':e.reste()[0],mes:null};if(f.vol)e.vol=1;document.body.classList.add('a');$('toast').className='';$('jeu').hidden=true;$('arm').hidden=false;$('an').textContent=m.nom;$('ab').textContent=m.but;$('sv').setAttribute('viewBox',`0 0 ${m.vb[0]} ${m.vb[1]}`);SON.clac();trace()}}
function sort(){document.body.classList.remove('a');mode='jeu';P=null;$('arm').hidden=true;$('jeu').hidden=false;hud();garde()}
const sauve=()=>{P.f.s=P.m.k=='mur'?P.e.it:P.e.sauve;garde()};
const bt=(a,h,s,x='')=>`<button data-a="${a}" class="${s?'s':''}" ${x}>${h}</button>`,ic=(s,z=30)=>`<svg viewBox="-${z/2} -${z/2} ${z} ${z}">${s}</svg>`;
const VG=x=>String(x).replace('.',',');
function trace(){const{m,e,sel}=P;$('sv').innerHTML=e.dessine(sel);let l='',u='',h='',cl='';
 if(m.k=='mur'){const n={};e.it.forEach(i=>n[i.k]=(n[i.k]||0)+1);l=sel?(sel.k=='dcl'?'Plafond':sel.h+' cm'):e.it.length+' posé'+(e.it.length>1?'s':'');u=sel?APP[sel.k].n+(sel.k=='dcl'?'':', hauteur de l\'axe au sol fini'):'Choisis un appareil et touche le mur.';
  h=m.app.map(k=>bt('k:'+k,ic(APP[k].s,k=='ss'?100:k=='ap'?50:k=='dcl'?44:27)+`<span>${APP[k].n}${n[k]?' ('+n[k]+')':''}</span>`,P.ou==k)).join('');cl='c3'}
 else if(m.k=='terre'){l=P.mes===null?'- - -':P.mes>9999?'OL':Math.round(P.mes)+' Ω';u=P.mes===null?'Telluromètre : pas encore de mesure':P.mes<=100?'Résistance de la prise de terre':'Trop élevée, 100 Ω au maximum';
  h=bt('o:piquet','<b>Piquet 2 m</b>',P.ou=='piquet')+bt('o:plus','<b>Rallonge + 1 m</b>',0,sel&&sel.l<5?'':'disabled')+bt('o:mes','<b>Mesurer</b>',0)+FILS.slice(1).map((n,i)=>bt('f:'+(i+1),n,e.fil==i+1)).join('');cl='c3'}
 else{const r=e.reste(),k=sel&&sel.k;l=k?CIR[k][0]:r.length?r.length+' à poser':'Tout est posé';const c=k&&(e.o.c[k]||{});u=k?`${c.a?c.a+' A':'calibre à choisir'}, ${c.s?VG(c.s)+' mm²':'section à choisir'}`:r.length?'Choisis un circuit, puis touche une rangée.':'Touche un disjoncteur pour le régler.';
  h=k?CAL.map(a=>bt('a:'+a,`<b>${a} A</b>`,c.a==a)).join('')+SEC.map(s=>bt('s:'+s,`<b>${VG(s)} mm²</b>`,c.s==s)).join(''):r.map(q=>bt('c:'+q,CIR[q][0],P.ou==q)).join('');cl=k?'c4':'c3'}
 $('lv').textContent=l;$('lu').textContent=u;$('ou').className=cl;$('ou').innerHTML=h;$('b_r').disabled=!sel||!!(sel&&sel.r!==undefined&&!sel.k);$('b_c').disabled=m.k=='mur'?!e.it.length:false}
$('ou').onclick=ev=>{const b=ev.target.closest('[data-a]');if(!b||mode!='arm')return;const[a,v]=b.dataset.a.split(':'),{e,f}=P;SON.bip();
 if(a=='k'){P.ou=v;P.sel=null}else if(a=='c')P.ou=v;else if(a=='f'){e.fil=e.fil==+v?0:+v;P.mes=null}
 else if(a=='o'){if(v=='plus'){P.sel.l++;P.mes=null;SON.clac()}else if(v=='mes'){f.mesures++;P.mes=e.R();SON.cont();passe(10,f)}else{P.ou=v;P.sel=null}}
 else if(a=='a'||a=='s'){const c=e.o.c[P.sel.k]||(e.o.c[P.sel.k]={});c[a]=+v;if(c.a&&c.s){SON.clac()}}
 if(P&&mode=='arm'){sauve();trace()}};
$('b_r').onclick=()=>{if(!P||!P.sel)return;const{e,sel}=P;if(P.m.k=='tab'){e.o.r=e.o.r.map(l=>l.filter(k=>k!=sel.k));P.ou=sel.k}else e.it.splice(e.it.indexOf(sel),1);P.sel=null;P.mes=null;SON.clac();sauve();trace()};
function point(e){const r=$('sv').getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(r);return[q.x,q.y]}
let prise=null;
$('sv').addEventListener('pointerdown',ev=>{if(mode!='arm')return;const[x,y]=point(ev),{m,e}=P;
 if(m.k=='tab'){const c=ev.target.closest('[data-c]'),d=ev.target.closest('[data-d]'),i=Math.max(0,Math.min(2,Math.floor((y-14)/124)));if(c){const k=c.dataset.c;P.sel=P.sel&&P.sel.k==k?null:{k,r:e.o.r.findIndex(l=>l.includes(k))};SON.bip()}else if(d){e.o.d[+d.dataset.d]=(e.o.d[+d.dataset.d]+1)%3;SON.clac()}
  else if(P.sel)P.sel=null;else if(P.ou&&e.reste().includes(P.ou)){if(e.o.r[i].length>=9){SON.non();toast('Cette rangée est pleine.')}else{e.o.r[i].push(P.ou);SON.clac();P.ou=e.reste()[0]}}sauve();return trace()}
 const h=m.k=='mur'?YS(0)-y:0;let s=null,b=1e9;for(const i of e.it){const dx=Math.abs(i.x-x),dy=m.k=='mur'?Math.abs(i.k=='dcl'?y-44:i.h-h):0;const w=m.k=='mur'?Math.max(17,bw(i.k)/2+3):17,H=m.k=='mur'?Math.max(i.k=='dcl'?26:17,bh(i.k)/2+3):0;if(dx<w&&dy<=H&&dx+dy<b){b=dx+dy;s=i}}
 if(m.k=='terre'&&y>Y0+5*PM)s=null;
 if(!s){if(P.sel&&m.k=='mur'&&P.ou===null){P.sel=null;return trace()}
  if(m.k=='mur'){const[a,c]=e.cale(P.ou,x,h);if(!e.libre(P.ou,a,c)){SON.non();return toast('Pas la place ici : un autre appareil gêne.')}s={k:P.ou,x:a,h:c};e.it.push(s)}else{if(e.it.length>=4){SON.non();return toast('Quatre piquets au maximum sur ce terrain.')}const a=Math.round(Math.max(30,Math.min(W-70,x))/5)*5;s={x:a,l:2};e.it.push(s);P.mes=null}SON.clac()}
 P.sel=s;prise={s,dx:s.x-x,dy:m.k=='mur'?s.h-h:0,x,y,b:0};try{$('sv').setPointerCapture(ev.pointerId)}catch(z){}trace()});
$('sv').addEventListener('pointermove',ev=>{if(!prise||!P||mode!='arm')return;const[x,y]=point(ev),{m,e}=P,s=prise.s;if(!prise.b&&Math.hypot(x-prise.x,y-prise.y)<5)return;prise.b=1;
 if(m.k=='mur'){const[a,c]=e.cale(s.k,x+prise.dx,YS(0)-y+prise.dy);if((a!=s.x||c!=s.h)&&e.libre(s.k,a,c,s)){s.x=a;s.h=c;trace()}}else{const a=Math.round(Math.max(30,Math.min(W-70,x+prise.dx))/5)*5;if(a!=s.x){s.x=a;P.mes=null;trace()}}});
for(const v of['pointerup','pointercancel'])addEventListener(v,()=>{if(prise){prise=null;if(P)sauve()}});
$('aq').onclick=()=>mode=='arm'&&sort();
$('ah').onclick=()=>{if(mode!='arm')return;const{m,f,e}=P,n=Math.min(f.aides,m.aides.length-1),deja=f.aides>=m.aides.length;if(!deja)f.aides++;if(m.id=='sdb'){e.vol=1;f.vol=1}fen(`<h2>Aide de Sofia</h2><div class="dit"><small>Conductrice de travaux</small>${esc(m.aides[n])}</div>${deja?`<p>${esc(m.aides[0])}</p>`:'<p>20 minutes et 60 points en moins.</p>'}<button class="go" id="g">Bien reçu</button>`);$('g').onclick=ferme;if(!deja)passe(20,f);if(P&&mode=='arm')trace()};
$('b_c').onclick=()=>{if(mode!='arm')return;const{e,f,m}=P,R=e.controle(),g=R.filter(r=>r.g).length;P.sel=null;if(!R.length){mode='gagne';SON.oui();trace();toast('Contrôle réussi, aucune remarque !','ok',1500);const id=m.id;setTimeout(()=>reussi(id),1500);return}
 g?SON.choc():SON.non();f.erreurs+=R.length;f.chocs+=g;for(const r of R)if(!f.trouve.includes(r.t))f.trouve.push(r.t);sauve();trace();
 fen(`<h2>${pl2(R.length,'remarque')}</h2><ul class="rq">${R.slice(0,6).map(r=>`<li class="${r.g?'d':''}">${r.g?'<b>Danger.</b> ':''}${esc(r.t)}</li>`).join('')}</ul>${R.length>6?`<p>Et ${pl2(R.length-6,'autre')} point${R.length>7?'s':''} à revoir.</p>`:''}<p>${R.length*15} minutes perdues à reprendre.</p><button class="go" id="g">Corriger</button>`);$('g').onclick=ferme;passe(R.length*15,f)};
// ---------- réussite, fin ----------
function reussi(id){if(S.fin)return;const f=S.m[id],m=M(id);f.ok=1;S.min=Math.min(DUREE-1,S.min+PRET);P=null;document.body.classList.remove('a');$('toast').className='';$('arm').hidden=true;$('jeu').hidden=true;mode='cine';V.etat.cine={id,t:0,a:-.25};V.fait(id,1);garde();if(faits()<6)resultat('score');setTimeout(()=>{V.allume(id,1);SON.lum();V.degage()},1200);
 $('ct').textContent='Les finitions arrivent…';$('cp').textContent='';$('cg').hidden=true;$('cine').hidden=false;
 setTimeout(()=>{$('ct').textContent=m.nom+' : conforme';$('cp').textContent=m.bilan;$('cg').hidden=false;$('cg').textContent='Continuer, + '+points(f)+' points';$('cg').onclick=()=>{V.etat.cine=null;$('cine').hidden=true;if(faits()==6)fin(true);else{S.x=V.etat.x;S.z=V.etat.z;joue();const n=faits();toast(n==5?'Il ne reste que le tableau électrique !':'Encore '+(6-n)+' étapes avant la mise sous tension.')}}},2600)}
function tard(){S.fin=1;garde();ferme();fin(false)}
function fin(ok){S.fin=1;document.body.classList.remove('a');P=null;mode='cine';$('arm').hidden=$('jeu').hidden=true;V.etat.soir=ok?1:.55;V.etat.toit=ok?1:0;V.etat.cine={fin:ok?1:0,id:'sej',t:0,a:ok?.3:-.2};if(!S.envoye){S.envoye=1;resultat('fin')}garde();$('ct').textContent=ok?'La maison est sous tension':'Vendredi 17 h : le contrôleur est là';$('cp').textContent=ok?'Le toit est posé, les lampes s\'allument et l\'installation est conforme. La famille Rolland peut emménager.':'Le chantier n\'est pas fini : '+faits()+' étape'+(faits()>1?'s':'')+' sur 6. Vérifie tes plans avant de demander le contrôle, et tu y arriveras.';$('cine').hidden=false;$('cg').hidden=false;$('cg').textContent='Voir mon bilan';$('cg').onclick=()=>bilan(ok)}
function bilan(ok){const t=total(),q=fautes(),g=ok&&!q&&t>5200?'Maître électricien':ok&&q<2?'Électricien confirmé':ok?'Électricien, sécurité à revoir':'Apprenti en progrès';fen(`<h2>${g}</h2><p>${esc(S.nom)}${S.classe?', '+esc(S.classe):''}</p><div class="ch"><div><b>${t.toLocaleString('fr-FR')}</b>points sur 6&nbsp;000</div><div><b>${faits()} / 6</b>terminés</div><div><b>${q}</b>danger${q>1?'s':''}</div></div><h3>Le challenge</h3><div id="cla"></div><h3>À revoir</h3>${lignes()}<button class="go" id="g">Rejouer avec d'autres plans</button><button class="sec" id="r">Admirer la maison</button>`);charge();$('g').onclick=()=>recommence();$('r').onclick=ferme}
// ---------- déplacement ----------
function joue(){mode='jeu';V.etat.titre=0;V.etat.cine=null;V.etat.x=S.x;V.etat.z=S.z;$('titre').hidden=true;$('jeu').hidden=false;$('cine').hidden=true;hud();ambiance()}
const z=$('zone'),jy=$('joy');function lache(){joy=null;jy.style.cssText='';jy.firstChild.style.transform=''}
z.onpointerdown=e=>{try{z.setPointerCapture(e.pointerId)}catch(x){}joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};jy.style.left=e.clientX-62+'px';jy.style.top=e.clientY-62+'px';jy.style.bottom='auto'};
z.onpointermove=e=>{if(!joy||joy.id!=e.pointerId)return;let a=e.clientX-joy.x,b=e.clientY-joy.y;const l=Math.hypot(a,b),k=l>46?46/l:1;joy.dx=a*k/46;joy.dy=b*k/46;jy.firstChild.style.transform=`translate(${a*k}px,${b*k}px)`};z.onpointerup=z.onpointercancel=lache;z.oncontextmenu=e=>e.preventDefault();
const TC={ArrowUp:'h',z:'h',w:'h',ArrowDown:'b',s:'b',ArrowLeft:'g',q:'g',a:'g',ArrowRight:'d',d:'d'};
addEventListener('keydown',e=>{if(S&&S.lock||/INPUT/.test(e.target.tagName))return;if(!$('ov').hidden){if(e.key=='Escape'&&mode!='cine')ferme();return}const k=TC[e.key.length==1?e.key.toLowerCase():e.key];if(k&&mode=='jeu'){K[k]=1;e.preventDefault()}else if((e.key=='Enter'||e.key==' '||e.key=='e')&&mode=='jeu'&&cible&&e.target.tagName!='BUTTON'){e.preventDefault();ouvre(cible)}else if(e.key=='Escape'&&mode=='arm'&&!P.ch)sort()});
addEventListener('keyup',e=>{const k=TC[e.key.length==1?e.key.toLowerCase():e.key];if(k)K[k]=0});addEventListener('blur',()=>K={});
$('act').onclick=()=>cible&&ouvre(cible);$('bcar').onclick=carnet;$('bqr').onclick=qrc;$('bcl').onclick=classement;$('bson').onclick=()=>{S.son=S.son?0:1;audio();if(mu)mu.gain.value=S.son?.8:0;hud();garde()};
addEventListener('pointerdown',()=>S&&audio());addEventListener('resize',V.taille);
$('fid').onsubmit=e=>{e.preventDefault();const p=$('ip').value.trim(),n=$('in').value.trim();if(!p||!n){$('ie').hidden=false;return}S.pre=p;S.nom=p+' '+n;S.ini=n[0].toUpperCase()+'.';S.classe=$('ic').value.trim();identite();S.deb=Date.now();post('debut');garde();audio();joue();fen(`<h2>Lundi, 8 h sur le chantier</h2><div class="dit"><small>Sofia, conductrice de travaux</small>« Le contrôleur passe vendredi à 17 h. Il te faut une prise de terre, quatre pièces équipées et un tableau conforme. »</div><p>Marche vers les éclairs orange. Commence par la prise de terre, dans le jardin à gauche de la maison.</p><button class="go" id="g">Au travail</button>`);$('g').onclick=ferme};
// ---------- challenge : suivi formateur, classement, blocage à la sortie ----------
// Même protocole que « Suivi des élèves » d'Atelier Schémas (messages gardés 12 h, puis relayés par le formateur).
const GA='Jeu La maison à brancher',NT='https://eidf-suivi.netlify.app/r/eidf-jeux-4b9e17c2d60a83f5';
const LIGNE=!/claude/.test(location.hostname)&&/^https?:/.test(location.protocol);$('avis').hidden=$('bqr').hidden=!LIGNE;
const h53=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 4294967296*(2097151&b)+(a>>>0)};
const codeDe=(x,y)=>String(1000+h53('deb|eidf-deb-7c41b9|'+x+'|'+y)%9000),alea=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');
function identite(){let o={};try{o=JSON.parse(localStorage.getItem(CLE+'-id'))||{}}catch(e){}const q=S.nom.toLowerCase();if(!o[q]){o[q]=alea(10);try{localStorage.setItem(CLE+'-id',JSON.stringify(o))}catch(e){}}S.sid=o[q]}
const post=(e,x)=>LIGNE&&S.sid?fetch(NT,{method:'POST',keepalive:true,body:JSON.stringify({v:1,e,sid:S.sid,prenom:S.pre,nom:S.ini,classe:S.classe,app:GA,t:Date.now(),deb:S.deb,...x})}).then(r=>r.ok,()=>false):Promise.resolve(false);
const alerte=m=>LIGNE&&fetch(NT+'-alerte',{method:'POST',keepalive:true,body:`${S.pre} ${S.ini} (${GA}) : ${m}. Ouvrez le suivi des élèves.`}).catch(()=>{});
let et0=0,RK=null,enCours=0,auto=0;
function resultat(e){const q=fautes();S.att={e,d:{deb:S.deb,pts:total(),score:faits(),total:6,min:S.min,secu:q,pour_rien:Object.values(S.m).reduce((a,f)=>a+f.erreurs,0),sorties:S.out||0,res:total()+' points'}};envoi()}
async function envoi(){clearTimeout(et0);const a=S.att;if(!a||!LIGNE)return;const ok=await post(a.e,a.d);if(ok){if(S.att===a)S.att=null;garde();setTimeout(charge,1200)}else et0=setTimeout(envoi,9000)}
// lecture : meilleur score de chaque élève depuis la dernière remise à zéro
function lire(txt){let eff=0;const D=[];txt.split('\n').forEach(l=>{try{const m=JSON.parse(l);if(m.event!=='message')return;const d=JSON.parse(m.message);if(!d||d.v!==1||d.app!==GA)return;
  if(d.e==='raz'&&d.k===codeDe('raz',d.t))eff=Math.max(eff,+d.t||0);
  else if(d.e==='palmares'&&d.k===codeDe('palmares',d.eff+'|'+d.t)){eff=Math.max(eff,+d.eff||0);(d.l||[]).forEach(z=>D.push({sid:z[0],prenom:z[1],nom:z[2],classe:z[3],pts:+z[4],score:+z[5],min:+z[6],deb:+z[7]}))}
  else if((d.e==='score'||d.e==='fin')&&d.sid&&d.pts>0)D.push(d)}catch(e){}});return{eff,D}}
const mieux=(a,b)=>b.pts-a.pts||a.min-b.min;
async function charge(){if(!LIGNE){RK={ok:0,l:[],prive:1};return peint()}if(enCours)return;enCours=1;let r0=null;try{const r=await fetch(NT+'/json?poll=1&since=12h',{cache:'no-store'});if(r.ok)r0=lire(await r.text())}catch(e){}enCours=0;
 if(!r0){RK={ok:0,l:RK?RK.l:[]};return peint()}
 if(S.sid&&S.deb&&r0.eff>S.deb){razRecue(r0.eff);r0.D=r0.D.filter(d=>d.sid!==S.sid||d.deb>r0.eff)}
 const L={};if(S.sid&&total()>0)r0.D.push({sid:S.sid,prenom:S.pre,nom:S.ini,classe:S.classe,pts:total(),score:faits(),min:S.min,deb:S.deb});
 for(const d of r0.D)if(d.deb>r0.eff&&(!L[d.sid]||mieux(d,L[d.sid])<0))L[d.sid]=d;RK={ok:1,l:Object.values(L).sort(mieux)};peint()}
function razRecue(eff){S.lock=null;verrou();S.att=null;recommence(eff);fen('<h2>Nouveau challenge</h2><p>Ton formateur a remis le classement à zéro. Tout le monde repart au lundi matin, avec de nouveaux plans.</p><button class="go" id="g">C\'est reparti</button>');$('g').onclick=ferme}
function peint(){const z=$('cla');if(!z)return;if(!RK){z.innerHTML='<p>Chargement du classement…</p>';return}const l=RK.l,i=l.findIndex(d=>d.sid===S.sid),ln=(d,k)=>`<li class="${d.sid===S.sid?'moi':''}"><b>${k+1}</b><span>${esc(d.prenom)} ${esc(d.nom)}<small>${d.classe?esc(d.classe)+', ':''}${+d.score} sur 6 terminés</small></span><span></span><span class="p">${(+d.pts).toLocaleString('fr-FR')} pts</span></li>`;
 z.innerHTML=RK.prive?'<p>Le classement fonctionne sur la version en ligne, avec le QR code.</p>':(l.length?`<ul class="cl">${l.slice(0,10).map(ln).join('')}${i>9?ln(l[i],i):''}</ul>`:RK.ok?'<p>Personne n\'a encore marqué de points. La première place est à prendre !</p>':'')+(RK.ok?'':'<p class="err">Classement indisponible pour le moment. Vérifie le réseau.</p>')}
function classement(){fen('<h2>Challenge : les 10 meilleurs</h2><p>Chaque étape conforme rapporte jusqu\'à 1&nbsp;000 points. Moins il y a de remarques au contrôle, plus tu en gagnes.</p><div id="cla"></div><button class="go" id="g">Fermer</button>');$('g').onclick=ferme;RK=null;peint();charge()}
setInterval(()=>{if($('cla')&&!$('ov').hidden&&!document.hidden)charge()},30000);
const verrou=()=>{const b=!!S.lock;$('ver').hidden=!b;for(const i of['jeu','arm','ov','cine'])$(i).inert=b;if(b){K={};lache();$('vm').textContent='';$('vc').value='';$('vq').disabled=false}};
function bloque(r){if(!LIGNE||!S||!S.sid||!S.nom||S.fin||S.lock||mode=='titre')return;S.lock={lk:alea(6)};S.out=(S.out||0)+1;garde();post('fraude',{r,lk:S.lock.lk});alerte('a quitté le jeu');verrou()}
$('vd').onclick=()=>{if(!S.lock)return;if($('vc').value.trim()===codeDe(S.sid,S.lock.lk)){S.lock=null;verrou();garde();post('deblocage')}else $('vm').textContent='Code incorrect.'};$('vc').onkeydown=e=>{if(e.key==='Enter')$('vd').click()};
$('vq').onclick=()=>{if(!S.lock)return;post('demande',{lk:S.lock.lk});alerte('demande le code de déblocage');$('vq').disabled=true;$('vm').textContent='Demande envoyée à ton formateur.'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)bloque('sortie de la page')});addEventListener('pagehide',()=>bloque('sortie de la page'));
function reprise(){if(!S.sid){const w=S.nom.split(/\s+/);S.pre=S.pre||w[0];S.ini=S.ini||((w[1]||'')[0]||'').toUpperCase()+(w[1]?'.':'');identite();S.deb=S.deb||Date.now()}if(S.lock)verrou();else bloque('rechargement de la page');envoi();if(LIGNE)charge()}
let der=0,pp=0;
function boucle(t){t/=1000;const dt=Math.min(.05,t-der||.016);der=t;const e=V.etat;
 if(mode=='jeu'&&!S.lock){let a=(K.d||0)-(K.g||0),b=(K.b||0)-(K.h||0);if(joy){a=joy.dx;b=joy.dy}let l=Math.hypot(a,b);if(l>1){a/=l;b/=l;l=1}if(l>.12&&$('ov').hidden){const v=8.2*dt,x=e.x+a*v,y=e.z+b*v;if(V.libre(x,e.z))e.x=x;if(V.libre(e.x,y))e.z=y;let d=Math.atan2(a,b)-e.ry;d=Math.atan2(Math.sin(d),Math.cos(d));e.ry+=d*Math.min(1,dt*12);e.marche=l;S.x=e.x;S.z=e.z;if((pp+=dt*l)>.35){pp=0;SON.pas()}}else e.marche=0;
  cible=null;let m=3.4;for(const id in V.PORTE){const d=Math.hypot(V.PORTE[id][0]-e.x,V.PORTE[id][1]-e.z);if(d<m&&!(S.m[id]&&S.m[id].ok)){m=d;cible=id}}const tx=cible?M(cible).nom:'';if($('act').textContent!=tx)$('act').textContent=tx;$('act').hidden=!cible;
  // repère de la destination la plus proche
  let n=null,bd=1e9;for(const q of MISSIONS){if(S.m[q.id]&&S.m[q.id].ok||q.id=='tab'&&faits()<5)continue;const d=Math.hypot(V.PORTE[q.id][0]-e.x,V.PORTE[q.id][1]-e.z)-(q.id=='ter'&&!faits()?99:0);if(d<bd){bd=d;n=q}}const fl=$('fl');fl.hidden=!n||!!cible;if(n&&!cible){const[x,y,av]=V.projette(n.id),W=innerWidth,H=innerHeight;let X=x*W,Y=y*H;if(!av){X=W-X;Y=H}const s=n.nom+(X<0?' ←':X>W?' →':'');if(fl.textContent!=s)fl.textContent=s;const w=fl.offsetWidth;fl.style.transform=`translate(${Math.max(10,Math.min(W-w-10,X-w/2))}px,${Math.max(96,Math.min(H*.55,Y-52))}px)`}}
 if(mode!='arm'&&mode!='gagne')V.image(t,dt);requestAnimationFrame(boucle)}
function demarre(d){let s=d&&d.S;if(!s)try{s=JSON.parse(localStorage.getItem(CLE))}catch(e){}S=s&&s.v==1?s:neuf();V.etat.calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
 setTimeout(()=>{try{V.init($('vue'))}catch(e){console.error(e);$('cht').textContent='Ce navigateur ne peut pas afficher la 3D. Essaie avec Chrome ou Safari à jour.';return}
  for(const m of MISSIONS){const f=S.m[m.id];if(f&&f.ok){V.allume(m.id,1,1);V.fait(m.id,1)}}$('charge').hidden=true;if(!S.nom){$('titre').hidden=false;if(d&&d.ip)$('ip').value=d.ip;if(d&&d.in)$('in').value=d.in}else{joue();if(S.fin)fin(faits()==6);reprise()}requestAnimationFrame(boucle)},30);setInterval(()=>S&&garde(),5000)}
const h=window.claude&&window.claude.hot;h&&h.snapshot&&h.snapshot(()=>({S,ip:$('ip').value,in:$('in').value}));h&&h.ready?h.ready(demarre):demarre(h&&h.data||{});
window.__t={bloque,charge,get RK(){return RK},get S(){return S},get P(){return P},ouvre,V,trace,joue,fin,get mode(){return mode}};

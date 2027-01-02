// ---------- SIMULATEUR ÉLECTRIQUE ET MISSIONS ----------
// Chaque armoire est un vrai circuit : le calcul des tensions se fait borne par borne.
// Pour ajouter une panne : une ligne dans « pannes » (type, élément, texte).
const RF=.05,CO={r:'#e0352b',b:'#2673d9',n:'#23272b',m:'#7d4b24',g:'#97a1a6',v:'vj',o:'#f08a1c',w:'#eef1f0'};
const TY={ // bornes relatives, taille
 dj:{w:64,h:84,t:{'1':[14,10],'N':[50,10],'2':[14,74],'N2':[50,74]},p:[['1','2'],['N','N2']],sw:1},
 dji:{w:64,h:84,t:{'N2':[14,10],'2':[50,10],'N':[14,74],'1':[50,74]},p:[['1','2'],['N','N2']],sw:1},
 dj3:{w:100,h:84,t:{'1':[14,10],'3':[50,10],'5':[86,10],'2':[14,74],'4':[50,74],'6':[86,74]},p:[['1','2'],['3','4'],['5','6']],sw:1},
 fus:{w:44,h:84,t:{'1':[22,10],'2':[22,74]},p:[['1','2']]},
 app:{w:76,h:92,t:{'L':[13,12],'N':[38,12],'T':[63,12]}},
 va1:{w:84,h:84,t:{'L':[14,42],'1':[70,22],'2':[70,64]}},va2:{w:84,h:84,t:{'1':[14,22],'2':[14,64],'L':[70,42]}},
 lampe:{w:110,h:96,t:{'N':[28,12],'L':[82,12]}},
 four:{w:260,h:120,t:{'U':[40,14],'V':[130,14],'W':[220,14]}},
 nf:{w:76,h:84,t:{'11':[14,62],'12':[62,62]}},no:{w:76,h:84,t:{'13':[14,62],'14':[62,62]}},
 km:{w:190,h:130,t:{'13':[24,28],'14':[166,28],'A2':[24,104],'A1':[166,104]}},
 kmp:{w:200,h:96,t:{'A1':[22,14],'A2':[22,82],'1':[122,14],'2':[122,82]}},
 rt:{w:104,h:130,t:{'96':[24,24],'95':[80,106]}},
 mot:{w:130,h:92,t:{}},bat:{w:78,h:88,t:{'-':[17,14],'+':[61,14]}},ond:{w:260,h:80,t:{'-':[34,70],'+':[70,70]}},
 cre:{w:88,h:84,t:{'1':[44,12],'2':[44,72]}},pha:{w:150,h:92,t:{'L':[40,12],'N':[110,12]}},bar:{w:70,h:34,t:{'T':[35,20]}}};
const MISSIONS=[
{id:'mai',nom:'Maison Rivière',qui:'Mme Rivière',titre:'Le différentiel saute',h:470,genre:'mono',c:'Défaut d\'isolement',
 dit:'Dès que je remets le courant, tout ressaute ! Et j\'ai le congélateur plein…',
 but:'Tous les circuits remis en service, sans déclenchement.',
 comps:[['Q0','dj',14,14,'Branchement'],['DD','dj',118,14,'Diff. 30 mA',{ddr:1,on:0}],['PE','bar',231,40,'Terre'],
  ['Q1','dj',14,170,'Éclairage 16 A',{on:1}],['Q2','dj',102,170,'Prises 20 A',{on:1}],['Q3','dj',190,170,'Lave-linge 20 A',{on:1}],['Q4','dj',278,170,'Ballon 20 A',{on:1}],
  ['A1','app',8,350,'Éclairage',{R:600,ic:'lum'}],['A2','app',96,350,'Congélateur',{R:350,ic:'con'}],['A3','app',184,350,'Lave-linge',{R:60,ic:'lav'}],['A4','app',272,350,'Chauffe-eau',{R:35,ic:'bal'}]],
 fils:[['Q0.2','DD.1','r',[112,98,6]],['Q0.N2','DD.N','b',[120,106,0]],['DD.2','Q1.1','r',[136]],['DD.N2','Q1.N','b',[150]],
  ...[1,2,3].flatMap(i=>[[`Q${i}.1`,`Q${i+1}.1`,'r',[136]],[`Q${i}.N`,`Q${i+1}.N`,'b',[150]]]),
  ...[1,2,3,4].flatMap(i=>[[`Q${i}.2`,`A${i}.L`,'r',[290]],[`Q${i}.N2`,`A${i}.N`,'b',[302]],['PE.T',`A${i}.T`,'v',i<4?[318]:[318]]])],
 pannes:[1,2,3,4].map(i=>['fuite','A'+i,['L\'éclairage extérieur a pris l\'eau : fuite à la terre.','Le compresseur du congélateur a un défaut d\'isolement.','La résistance du lave-linge fuit à la terre.','La résistance du chauffe-eau est percée : fuite à la terre.'][i-1]]),
 ok:p=>['Q0','DD','Q1','Q2','Q3','Q4'].every(k=>p.c[k].on),
 aides:['Ouvre tous les disjoncteurs divisionnaires, réarme le différentiel, puis referme-les un par un. Celui qui fait tout sauter porte le défaut.','Hors tension, mesure à l\'ohmmètre entre L et la terre de chaque appareil : un appareil sain affiche OL.'],
 bilan:'Un différentiel 30 mA compare le courant qui part et celui qui revient. S\'il en manque, une partie file à la terre : il coupe. On isole le circuit fautif par élimination.'},
{id:'caf',nom:'Café du Port',qui:'Yannick, patron du café',titre:'La salle reste dans le noir',h:420,genre:'mono',c:'Va-et-vient',
 dit:'Deux interrupteurs, une lampe, et rien du tout. Mes clients boivent à la bougie !',
 but:'La lampe s\'allume et s\'éteint depuis les deux interrupteurs.',
 comps:[['Q0','dj',14,16,'Éclairage 16 A'],['S1','va1',124,140,'Interrupteur 1'],['S2','va2',262,140,'Interrupteur 2'],['E1','lampe',150,300,'Lampe de la salle',{R:500}]],
 fils:[['Q0.2','S1.L','r',[182],'phase vers l\'interrupteur 1'],['S1.1','S2.1','o',null,'navette 1'],['S1.2','S2.2','n',null,'navette 2'],['S2.L','E1.L','m',[272],'retour lampe'],['Q0.N2','E1.N','b',[260],'neutre de la lampe']],
 pannes:[['hs','S1','L\'interrupteur 1 ne fait plus contact.'],['hs','S2','L\'interrupteur 2 ne fait plus contact.'],['hs','E1','Le filament de la lampe est coupé.'],...[['0','La phase n\'arrive plus au premier interrupteur.'],['1','La navette 1 est coupée.'],['2','La navette 2 est coupée.'],['3','Le retour lampe est coupé.'],['4','Le neutre de la lampe est débranché.']].map(x=>['fil',+x[0],x[1]])],
 ok:p=>{if(!p.c.Q0.on||p.cad)return false;const a=p.c.S1.pos,b=p.c.S2.pos,r=[];for(const x of[0,1])for(const y of[0,1]){p.c.S1.pos=x;p.c.S2.pos=y;r.push(p.volt('E1.L','E1.N')>200)}p.c.S1.pos=a;p.c.S2.pos=b;return !p.a('hs','E1')&&r[0]&&r[3]&&!r[1]&&!r[2]},
 aides:['Pose la pointe noire sur le neutre du disjoncteur, puis avance la rouge le long du chemin de la phase. Là où le 230 V disparaît, tu as dépassé la panne.','Si toute la phase arrive jusqu\'à la lampe, vérifie le neutre, puis la lampe à l\'ohmmètre hors tension. Pense à changer la position des interrupteurs.'],
 bilan:'Suivre la phase depuis la source, borne après borne, coupe le problème en deux à chaque mesure. Un va-et-vient se teste dans toutes ses positions.'},
{id:'bou',nom:'Boulangerie Le Fournil',qui:'Inès, boulangère',titre:'Le four chauffe à moitié',h:440,genre:'tri',c:'Triphasé',
 dit:'La première fournée est à quatre heures et le four ne monte pas en température !',
 but:'Les trois résistances du four chauffent.',
 comps:[['Q0','dj3',130,12,'Général 400 V'],['F1','fus',68,140,'Fusible 1'],['F2','fus',158,140,'Fusible 2'],['F3','fus',248,140,'Fusible 3'],['Z1','four',50,300,'Four triphasé']],
 fils:[['Q0.2','F1.1','m',[116],'phase L1 avant fusible'],['Q0.4','F2.1','n',null,'phase L2 avant fusible'],['Q0.6','F3.1','g',[116],'phase L3 avant fusible'],['F1.2','Z1.U','m',null,'phase L1 du four'],['F2.2','Z1.V','n',null,'phase L2 du four'],['F3.2','Z1.W','g',null,'phase L3 du four']],
 pannes:[['hs','F1','Le fusible de la phase 1 a fondu.'],['hs','F2','Le fusible de la phase 2 a fondu.'],['hs','F3','Le fusible de la phase 3 a fondu.'],['fil',3,'Le conducteur L1 du four est desserré.'],['fil',4,'Le conducteur L2 du four est desserré.'],['fil',5,'Le conducteur L3 du four est desserré.'],['hs','Z1','Une résistance du four est coupée.']],
 ok:p=>p.c.Q0.on&&!p.cad&&['U','V','W'].every(k=>p.volt('Z1.'+k,'Z1.S')>200),
 aides:['Mesure entre les phases : L1-L2, L2-L3, L1-L3. Avant les fusibles tu dois lire 400 V partout. Compare après les fusibles.','Une tension mesurée entre l\'entrée et la sortie d\'un même fusible prouve qu\'il est fondu. Vérifie-le hors tension à l\'ohmmètre.'],
 bilan:'En triphasé 400 V, il manque une phase dès qu\'une des trois mesures tombe. Un fusible sain a la même tension des deux côtés : 0 V à ses bornes.'},
{id:'cha',nom:'Chantier naval',qui:'Marc, chef d\'atelier',titre:'La pompe de cale ne démarre plus',h:470,genre:'mono',c:'Automatisme',
 dit:'La cale se remplit et la pompe refuse de rester en marche. Dépêche-toi !',
 but:'Appui sur S1 : la pompe démarre et reste en marche une fois S1 relâché.',
 comps:[['Q0','dj',8,14,'Commande'],['F1','fus',98,14,'Fusible'],['S0','nf',170,14,'S0 arrêt'],['S1','no',272,14,'S1 marche'],['RT','rt',8,176,'Relais therm.'],['KM','km',150,170,'Contacteur KM1',{R:600}],['M','mot',150,352,'Pompe de cale']],
 fils:[['Q0.2','F1.1','r',[112,84,5],'phase vers le fusible'],['F1.2','S0.11','r',[112],'fusible vers S0'],['S0.12','S1.13','r',[112],'S0 vers S1'],['S1.13','KM.13','r',[132],'S1 vers le contact 13 de KM1'],['S1.14','KM.14','r',[132],'S1 vers le contact 14 de KM1'],['KM.14','KM.A1','r',null,'contact 14 vers la bobine A1'],['KM.A2','RT.95','b',[318],'bobine A2 vers le relais thermique'],['RT.96','Q0.N2','b',[140],'retour neutre']],
 pannes:[['hs','F1','Le fusible de commande a fondu.'],['hs','S0','Le contact du bouton arrêt reste ouvert.'],['hs','S1','Le bouton marche ne ferme plus.'],['bob','KM','La bobine du contacteur est coupée.'],['aux','KM','Le contact d\'auto-maintien 13-14 est usé.'],['fil',2,'Fil coupé entre S0 et S1.'],['fil',3,'Le fil de l\'auto-maintien (borne 13) est coupé.'],['fil',6,'Fil coupé entre la bobine et le relais thermique.'],['decl','RT','Le relais thermique avait déclenché : la pompe a forcé.']],
 ok:p=>p.c.Q0.on&&!p.cad&&p.c.KM.col&&!p.c.S1.app&&!p.c.S0.app,
 aides:['Essaie : garde S1 appuyé. Si la pompe tourne puis s\'arrête quand tu lâches, la panne est dans l\'auto-maintien. Si rien ne bouge, suis la phase.','Pointe noire sur le neutre, avance la rouge : fusible, S0, S1. Pense aussi au relais thermique : il se réarme à la main.'],
 bilan:'Le contact 13-14 est en parallèle du bouton marche : il garde la bobine alimentée. À la moindre coupure, tout retombe et la pompe ne repart pas toute seule.'},
{id:'cam',nom:'Camping autonome',qui:'Lucie, gérante du camping',titre:'L\'onduleur est en défaut',h:372,genre:'dc',c:'Courant continu',
 dit:'On vit sur batteries solaires ici. L\'onduleur affiche un défaut et les bungalows sont dans le noir.',
 but:'Au moins 48 V à l\'entrée de l\'onduleur.',
 comps:[['O1','ond',40,8,'Onduleur 48 V',{R:20}],['Q0','dji',60,122,'Sectionneur'],['F1','fus',190,112,'Fusible CC'],['B1','bat',6,262,'Batterie 1'],['B2','bat',96,262,'Batterie 2'],['B3','bat',186,262,'Batterie 3'],['B4','bat',276,262,'Batterie 4']],
 fils:[['Q0.N2','O1.-','n',null,'négatif de l\'onduleur'],['Q0.2','O1.+','r',null,'positif de l\'onduleur'],['F1.1','Q0.1','r',[104,160,218],'fusible vers sectionneur'],['B4.+','F1.2','r',[222],'positif du parc de batteries'],['B1.-','Q0.N','n',[230],'négatif du parc de batteries'],['B1.+','B2.-','n',[246],'pont entre batteries 1 et 2'],['B2.+','B3.-','n',[246],'pont entre batteries 2 et 3'],['B3.+','B4.-','n',[246],'pont entre batteries 3 et 4']],
 pannes:[...[1,2,3,4].map(i=>['hs','B'+i,`La batterie ${i} est en fin de vie : elle ne tient plus la tension.`]),['hs','F1','Le fusible courant continu a fondu.'],...[5,6,7].map(i=>['fil',i,`Cosse corrodée sur le pont entre les batteries ${i-4} et ${i-3}.`])],
 ok:p=>p.c.Q0.on&&!p.cad&&p.volt('O1.+','O1.-')>46,
 aides:['Quatre batteries de 12 V en série : tu dois trouver environ 50 V au total. Mesure chacune, puis l\'ensemble.','Si chaque batterie est bonne mais que le total est nul, un pont ou le fusible est coupé. Mesure entre deux bornes reliées : tu dois lire 0 V.'],
 bilan:'En série, les tensions s\'ajoutent. Une seule batterie faible fait tomber tout le parc. Attention : des batteries restent toujours sous tension, même sectionneur ouvert.'},
{id:'pha',nom:'Le phare',qui:'Gaël, gardien du phare',titre:'Rallumer le phare',h:480,genre:'mono',c:'Double panne',
 dit:'Un chalutier cherche l\'entrée du port. Sans le phare, il va sur les rochers. Tout le village compte sur toi.',
 but:'Le phare s\'allume. Attention, la foudre a fait deux dégâts.',
 comps:[['Q0','dj',130,6,'Général'],['Q1','dj',60,128,'Commande',{on:1}],['Q2','dj',230,128,'Puissance',{on:1}],['CR','cre',30,250,'Crépusculaire'],['KM','kmp',140,250,'Contacteur KM2',{R:600}],['E1','pha',196,384,'Lampe du phare',{R:50}]],
 fils:[['Q0.2','Q1.1','r',[102],'phase vers Q1'],['Q0.N2','Q1.N','b',[113],'neutre vers Q1'],['Q0.2','Q2.1','r',[102],'phase vers Q2'],['Q0.N2','Q2.N','b',[113],'neutre vers Q2'],['Q1.2','CR.1','r',null,'phase du crépusculaire'],['CR.2','KM.A1','o',[345,132,240],'crépusculaire vers la bobine A1'],['KM.A2','Q1.N2','b',[354,123,224],'bobine A2 vers le neutre'],['Q2.2','KM.1','r',[230],'phase vers le contact 1'],['KM.2','E1.L','m',[364],'contact 2 vers la lampe'],['Q2.N2','E1.N','b',[222,351,370],'neutre de la lampe']],
 double:[[['hs','CR','Le contact de l\'interrupteur crépusculaire est grillé.'],['bob','KM','La bobine du contacteur a grillé.'],['fil',5,'Fil coupé entre le crépusculaire et la bobine.'],['fil',6,'Neutre de la bobine coupé.']],[['hs','E1','La lampe du phare est grillée.'],['fil',7,'Phase coupée avant le contact de puissance.'],['fil',8,'Fil coupé entre le contacteur et la lampe.'],['fil',9,'Neutre de la lampe coupé.']]],
 ok:p=>p.c.Q0.on&&!p.cad&&!p.a('hs','E1')&&p.volt('E1.L','E1.N')>200,
 aides:['Deux circuits, deux pannes. Commence par la commande : le contacteur doit coller. Il fait nuit, donc le contact du crépusculaire doit être fermé.','Quand le contacteur colle, passe à la puissance : phase au contact 1, au contact 2, à la lampe, puis le neutre.'],
 bilan:'La commande donne l\'ordre, la puissance fait le travail. On dépanne toujours l\'une puis l\'autre, jamais les deux à la fois.'}];

class Armoire{
 constructor(m,pannes){this.m=m;this.pannes=pannes.map(x=>[...x]);this.c={};this.cad=false;this.vat=false;this.pos={};
  m.comps.forEach(([id,ty,x,y,nom,o])=>{const t=TY[ty];this.c[id]={id,ty,x,y,nom,w:t.w,h:t.h,on:1,pos:0,app:0,col:0,...(o||{})};for(const k in t.t)this.pos[id+'.'+k]=[x+t.t[k][0],y+t.t[k][1]]});this.regle()}
 a(k,e){return this.pannes.some(p=>p[0]==k&&p[1]===e)}
 // éléments : [a,b,R,E] (E : source continue)
 el(){const L=[];this.m.fils.forEach((f,i)=>{if(!this.a('fil',i))L.push([f[0],f[1],RF])});
  for(const id in this.c){const c=this.c[id],t=TY[c.ty],n=k=>id+'.'+k,hs=this.a('hs',id);
   if(t.sw){if(c.on)t.p.forEach(p=>L.push([n(p[0]),n(p[1]),RF]))}
   else if(c.ty=='fus'){if(!hs)L.push([n('1'),n('2'),RF])}
   else if(c.ty=='app'){L.push([n('L'),n('N'),c.R]);if(this.a('fuite',id))L.push([n('L'),n('T'),2200])}
   else if(c.ty=='va1'||c.ty=='va2'){if(!hs)L.push([n('L'),n(c.pos?'2':'1'),RF])}
   else if(c.ty=='lampe'||c.ty=='pha'){if(!hs)L.push([n('L'),n('N'),c.R])}
   else if(c.ty=='four'){['U','V','W'].forEach((k,i)=>{if(!(hs&&i==1))L.push([n(k),n('S'),30])})}
   else if(c.ty=='nf'){if(!hs&&!c.app)L.push([n('11'),n('12'),RF])}
   else if(c.ty=='no'){if(!hs&&c.app)L.push([n('13'),n('14'),RF])}
   else if(c.ty=='km'){if(!this.a('bob',id))L.push([n('A1'),n('A2'),c.R]);if(c.col&&!this.a('aux',id))L.push([n('13'),n('14'),RF])}
   else if(c.ty=='kmp'){if(!this.a('bob',id))L.push([n('A1'),n('A2'),c.R]);if(c.col&&!this.a('aux',id))L.push([n('1'),n('2'),RF])}
   else if(c.ty=='rt'){if(!this.a('decl',id))L.push([n('95'),n('96'),RF])}
   else if(c.ty=='cre'){if(!hs)L.push([n('1'),n('2'),RF])}
   else if(c.ty=='bat')L.push([n('+'),n('-'),hs?.4:.03,hs?1.4:12.6]);
   else if(c.ty=='ond')L.push([n('+'),n('-'),c.R]);
   else if(EL2[c.ty])EL2[c.ty](this,c,n,hs,L)}
  return L}
 src(){const g=this.m.genre,s=Math.sqrt(3)/2;if(g=='dc')return{};if(g=='tri')return{'Q0.1':[230.9,0],'Q0.3':[-115.5,-230.9*s],'Q0.5':[-115.5,230.9*s]};return{'Q0.1':[230,0],'Q0.N':[0,0],'PE.T':[0,0]}}
 res(ex=[],mort=false,inj){const L=[...this.el(),...ex],N={};let n=0;const id=k=>k in N?N[k]:N[k]=n++;Object.keys(this.pos).forEach(id);L.forEach(e=>{id(e[0]);id(e[1])});
  const G=Array.from({length:n},()=>new Float64Array(n+2));for(let i=0;i<n;i++)G[i][i]=1e-10;
  for(const[a,b,r,E]of L){const i=N[a],j=N[b],g=1/r;G[i][i]+=g;G[j][j]+=g;G[i][j]-=g;G[j][i]-=g;if(E&&!mort){G[i][n]+=E*g;G[j][n]-=E*g}}
  const s=this.src();for(const k in s)if(k in N){const i=N[k];G[i][i]+=1e4;if(!mort){G[i][n]+=1e4*s[k][0];G[i][n+1]+=1e4*s[k][1]}}
  if(inj){G[N[inj[0]]][n]+=1e-3;G[N[inj[1]]][n]-=1e-3}
  for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(G[r][i])>Math.abs(G[p][i]))p=r;[G[i],G[p]]=[G[p],G[i]];for(let r=i+1;r<n;r++){const f=G[r][i]/G[i][i];if(f)for(let k=i;k<n+2;k++)G[r][k]-=f*G[i][k]}}
  for(let i=n-1;i>=0;i--)for(const q of[n,n+1]){let v=G[i][q];for(let k=i+1;k<n;k++)v-=G[i][k]*G[k][q];G[i][q]=v/G[i][i]}
  return k=>[G[N[k]][n],G[N[k]][n+1]]}
 volt(a,b,ex){const v=this.res([[a,b,1e7],...(ex||[])]),x=v(a),y=v(b);return Math.hypot(x[0]-y[0],x[1]-y[1])}
 vdc(a,b){const v=this.res([[a,b,1e7]]);return v(a)[0]-v(b)[0]}
 ohm(a,b){const v=this.res([],true,[a,b]);return Math.abs(v(a)[0]-v(b)[0])/1e-3}
 regle(){this.saut=false;for(let i=0;i<7;i++){const v=this.res();let ch=false;for(const id in this.c){const c=this.c[id];if(RG2(this,c,(a,b)=>{const x=v(id+'.'+a),y=v(id+'.'+b);return Math.hypot(x[0]-y[0],x[1]-y[1])}))ch=true;
   if(c.ty=='km'||c.ty=='kmp'){const n=this.a('bob',id)?0:Math.abs(v(id+'.A1')[0]-v(id+'.A2')[0])>150?1:0;if(n!=c.col){c.col=n;ch=true}}
   if(c.ddr&&c.on){const f=(a,b)=>(v(id+'.'+a)[0]-v(id+'.'+b)[0])/RF;if(Math.abs(f('1','2')+f('N','N2'))>.025){c.on=0;this.saut=true;ch=true}}}if(!ch)break}}
 gagne(){return this.m.ok(this)}
 aval(){return TY[this.c.Q0.ty].p.map(p=>'Q0.'+p[1])}
 nomBorne(k){const[i,b]=k.split('.');return this.c[i].nom+' '+b}
 nomPanne(p){return p[0]=='fil'?'le fil « '+(this.m.fils[p[1]][4]||'')+' »':this.c[p[1]].nom}
 trajet(i){const f=this.m.fils[i],a=this.pos[f[0]],b=this.pos[f[1]],P=[a];if(f[3]){let x=a[0];f[3].forEach((v,k)=>{if(k%2==0){P.push([x,v])}else{P.push([v,P.at(-1)[1]]);x=v}});P.push([b[0],P.at(-1)[1]])}P.push(b);return P}}
const tirer=m=>{const r=a=>a[Math.random()*a.length|0];return m.double?m.double.map(r):[r(m.pannes)]};
// ---------- dessin de l'armoire ----------
const DEF=`<defs><linearGradient id="gm" x2="0" y2="1"><stop stop-color="#fbfcfb"/><stop offset="1" stop-color="#cfd8d6"/></linearGradient><linearGradient id="gd" x2="0" y2="1"><stop stop-color="#56666e"/><stop offset="1" stop-color="#2b373e"/></linearGradient><linearGradient id="gr" x2="0" y2="1"><stop stop-color="#eef2f2"/><stop offset=".5" stop-color="#8e9ca1"/><stop offset="1" stop-color="#c7d0d2"/></linearGradient><radialGradient id="gl"><stop stop-color="#fff6cf"/><stop offset=".35" stop-color="#ffd766" stop-opacity=".85"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient><radialGradient id="gb"><stop stop-color="#f7faf9"/><stop offset="1" stop-color="#8c999d"/></radialGradient></defs>`;
const tx=(s,x,y,z,f,a='middle',w=700)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${a}">${s}</text>`;
const bx=(w,h,f='url(#gm)',r=7)=>`<rect x="2" y="4" width="${w}" height="${h}" rx="${r}" fill="#0006"/><rect width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="#18242b" stroke-width="1.5"/><path d="M${r} 1.6H${w-r}" stroke="#fff" stroke-opacity=".7" stroke-width="1.6"/>`;
const manette=(x,on,saut)=>`<rect x="${x-11}" y="21" width="22" height="28" rx="3" fill="#1b262c"/><rect x="${x-8}" y="${on?23:34}" width="16" height="13" rx="2.5" fill="${on?'#2d9b57':saut?'#f0a21c':'#d8402f'}"/><rect x="${x-8}" y="${on?23:34}" width="16" height="4" rx="2" fill="#fff5"/>`;
const symb={lum:'<circle cx="38" cy="52" r="13" fill="F"/><path d="M29 43l18 18M47 43L29 61" stroke="#1b262c" stroke-width="2"/>',con:'<rect x="25" y="34" width="26" height="36" rx="3" fill="#dfe9ec" stroke="#1b262c" stroke-width="1.5"/><path d="M25 47h26M38 53v12M33 56l10 6M43 56l-10 6" stroke="#2673d9" stroke-width="1.8"/>',lav:'<rect x="23" y="34" width="30" height="35" rx="3" fill="#dfe9ec" stroke="#1b262c" stroke-width="1.5"/><circle cx="38" cy="54" r="10" fill="#7fb7d1" stroke="#1b262c" stroke-width="2"/><path d="M29 55q5-4 9 0t9 0" stroke="#fff" fill="none" stroke-width="2"/>',bal:'<rect x="26" y="32" width="24" height="39" rx="9" fill="#dfe9ec" stroke="#1b262c" stroke-width="1.5"/><path d="M38 41q8 9 0 17q-8-8 0-17z" fill="#e0352b"/>'};
function dessine(p,v,t){const c=p,out=[];
 const W=(a,b)=>{const x=v(a),y=v(b);return Math.hypot(x[0]-y[0],x[1]-y[1])};
 for(const id in p.c){const k=p.c[id],n=b=>id+'.'+b;let s='';
  if(TY[k.ty].sw){s=bx(k.w,k.h)+(k.w>90?manette(50,k.on):manette(32,k.on,k.ddr))+(k.ddr?`<rect x="48" y="30" width="11" height="11" rx="2" fill="#f0a21c"/>`+tx('T',53.5,39,8.5,'#1b262c'):'')+tx(k.on?'I':'O',k.w>90?26:12,40,12,k.on?'#2d9b57':'#c1392b');
   if(id=='Q0'&&p.cad)s+=`<g transform="translate(${k.w/2-13},18)"><path d="M6 14V9a7 7 0 0114 0v5" fill="none" stroke="#c7d0d2" stroke-width="4"/><rect y="13" width="26" height="21" rx="4" fill="#e0352b" stroke="#7c1710" stroke-width="1.5"/><circle cx="13" cy="23" r="3" fill="#fff"/></g>`}
  else if(k.ty=='fus')s=bx(44,84)+`<rect x="11" y="22" width="22" height="40" rx="4" fill="#1b262c"/><rect x="15" y="26" width="14" height="32" rx="5" fill="#efe7d6"/><path d="M15 32h14M15 52h14" stroke="#b9a27a" stroke-width="4"/>`;
  else if(k.ty=='app'){const on=W(n('L'),n('N'))>200;s=bx(76,92,'#f3f1ea')+symb[k.ic].replace('"F"',on?'"#ffd23f"':'"#c9d2d2"')+`<circle cx="66" cy="34" r="4" fill="${on?'#35c46c':'#9aa5a8'}"/>`}
  else if(k.ty=='va1'||k.ty=='va2'){const g=k.ty=='va2',a=g?70:14,b=g?14:70;s=bx(84,84)+`<rect x="26" y="20" width="32" height="46" rx="5" fill="#fff" stroke="#9aa5a8"/><path d="M26 43h32" stroke="#9aa5a8"/><rect x="26" y="${k.pos?43:20}" width="32" height="23" rx="4" fill="#dbe4e3"/><path d="M42 ${k.pos?50:28}v8" stroke="#1b262c" stroke-width="2.5"/>`}
  else if(k.ty=='lampe'){const on=W(n('L'),n('N'))>200&&!p.a('hs',id);s=bx(110,96,'#2f3d45')+(on?'<circle cx="55" cy="54" r="74" fill="url(#gl)"/>':'')+`<path d="M55 32a21 21 0 0112 38v7H43v-7a21 21 0 0112-38z" fill="${on?'#ffe48a':'#c6d3d6'}" stroke="#18242b" stroke-width="1.5"/><rect x="45" y="77" width="20" height="10" rx="2" fill="#8e9ca1"/><path d="M48 60l4-9 3 7 3-7 4 9" fill="none" stroke="${on?'#e07b00':'#5f6d73'}" stroke-width="2"/>`}
  else if(k.ty=='four'){s=bx(260,120,'url(#gd)')+'<rect x="16" y="36" width="190" height="72" rx="6" fill="#12191d"/>'+['U','V','W'].map((q,i)=>{const on=W(n(q),n('S'))>200,d=W(n(q),n('S'))>60;return`<path d="M28 ${52+i*20}h20q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0h20" fill="none" stroke="${on?'#ff7a2e':d?'#7a3a20':'#45535a'}" stroke-width="5" stroke-linecap="round"/>${on?`<path d="M28 ${52+i*20}h20q6-9 12 0t12 0 12 0 12 0 12 0 12 0 12 0 12 0h20" fill="none" stroke="#ffd08a" stroke-width="1.6"/>`:''}`}).join('')+tx(['U','V','W'].every(q=>W(n(q),n('S'))>200)?'240°':'90°',232,76,17,'#ffc94d')}
  else if(k.ty=='nf'||k.ty=='no'){const r=k.ty=='nf';s=bx(76,84)+`<circle cx="38" cy="32" r="17" fill="#1b262c"/><circle cx="38" cy="${k.app?33:30}" r="13" fill="${r?'#d8402f':'#2d9b57'}"/><circle cx="34" cy="${k.app?29:26}" r="4" fill="#fff5"/>`+tx(r?'O':'I',38,k.app?38:35,13,'#fff')}
  else if(k.ty=='km'||k.ty=='kmp'){const g=k.ty=='kmp',cx=k.w/2+(g?-14:0);s=bx(k.w,k.h,'url(#gd)')+`<rect x="${cx-26}" y="${k.h/2-20}" width="52" height="40" rx="5" fill="#12191d"/><rect x="${cx-18}" y="${k.h/2-13+(k.col?7:0)}" width="36" height="20" rx="3" fill="${k.col?'#2d9b57':'#d6dedc'}"/>`+tx(k.col?'collé':'repos',cx,k.h/2+36,11.5,'#dfe8e8')+(g?`<path d="M122 ${26}v8l${k.col?0:13} 26M122 60v10" stroke="#dfe8e8" stroke-width="2" fill="none"/>`:`<path d="M38 28h38l40 ${k.col?0:-12}M118 28h34" stroke="#dfe8e8" stroke-width="2" fill="none"/>`)}
  else if(k.ty=='rt'){const d=p.a('decl',id);s=bx(104,130)+`<circle cx="52" cy="62" r="17" fill="#2673d9"/><circle cx="52" cy="62" r="17" fill="none" stroke="#123a70" stroke-width="2"/>`+tx('RESET',52,65.5,9,'#fff')+`<rect x="58" y="22" width="34" height="12" rx="2" fill="#1b262c"/><rect x="${d?76:60}" y="24" width="14" height="8" rx="1.5" fill="${d?'#f0a21c':'#2d9b57'}"/>`}
  else if(k.ty=='mot'){const on=p.c.KM.col;s=bx(130,92,'#243640')+`<rect x="18" y="32" width="66" height="44" rx="8" fill="#2f86b8"/><path d="M28 32v44M39 32v44M50 32v44M61 32v44M72 32v44" stroke="#1b5678" stroke-width="3"/><circle cx="101" cy="54" r="17" fill="#c7d0d2" stroke="#18242b" stroke-width="2"/><g ${on?'class="tourne"':''} style="transform-origin:101px 54px"><path d="M101 40v28M87 54h28" stroke="#18242b" stroke-width="5"/></g>`+(on?'<circle cx="26" cy="22" r="5" fill="#35c46c"/>':'')}
  else if(k.ty=='bat')s=bx(78,88,'#2f3d45')+`<rect x="8" y="40" width="62" height="38" rx="4" fill="#2d9b57"/>`+tx('12 V',39,57,14,'#fff')+tx('100 Ah',39,71,10.5,'#d8f0e0')+tx('−',17,34,14,'#fff')+tx('+',61,34,14,'#fff');
  else if(k.ty=='ond'){const u=W(n('+'),n('-'));s=bx(260,80,'#e9eeec')+`<rect x="110" y="24" width="136" height="42" rx="5" fill="#16242a"/>`+tx(u>46?'EN SERVICE':u>5?'TENSION BASSE':'PAS D\'ENTRÉE',178,42,13,u>46?'#6ff0a0':'#ff9c6b')+tx(u.toFixed(1).replace('.',',')+' V CC',178,58,12,'#bfd6d8')}
  else if(k.ty=='cre')s=bx(88,84)+'<circle cx="26" cy="42" r="13" fill="#1d2b4f"/><path d="M29 33a9 9 0 100 18a11 11 0 010-18z" fill="#ffe48a"/>'+tx('Nuit',68,46,11.5,'#33434a');
  else if(k.ty=='pha'){const on=W(n('L'),n('N'))>200&&!p.a('hs',id);s=bx(150,92,'#24333b')+(on?'<circle cx="75" cy="54" r="95" fill="url(#gl)"/>':'')+`<ellipse cx="75" cy="56" rx="27" ry="29" fill="${on?'#fff3b8':'#aebfc4'}" stroke="#18242b" stroke-width="2"/><path d="M52 42h46M49 50h52M49 60h52M52 69h46" stroke="${on?'#e9b93b':'#7b8c92'}" stroke-width="2"/>`}
  else if(k.ty=='bar')s=bx(70,34,'#c98a3c')+'<path d="M12 20h12M46 20h12" stroke="#7a4d17" stroke-width="5" stroke-dasharray="4 3"/>';
  if(DS2[k.ty])s=DS2[k.ty](p,k,(a,b)=>W(n(a),n(b)));
  out.push(`<g transform="translate(${k.x},${k.y})">${s}</g>`)}
 return out.join('')}

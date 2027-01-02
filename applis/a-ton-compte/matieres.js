// ---------- MATIÈRES ET CONSTRUCTEUR ----------
// Toutes les textures sont calculées ici, sans image à télécharger.
import * as T from './three.module.min.js';
export const C=h=>new T.Color(h);
let graine=11;export const al=()=>(graine=(graine*16807)%2147483647)/2147483647;export const seme=n=>{graine=n};
const R=new Float32Array(65536);for(let i=0;i<65536;i++)R[i]=al();
const br=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>R[(((a%p)+p)%p)+(((b%p)+p)%p)*256&65535];return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v};
const fb=(u,v,p,o=3)=>{let s=0,a=.5,t=0;for(let k=0;k<o;k++){s+=a*br(u*p,v*p,p);t+=a;a*=.5;p*=2}return s/t};
// f(u,v) -> [hauteur, r, v, b]
function tisse(n,force,f){const h=new Float32Array(n*n),c=document.createElement('canvas');c.width=c.height=n;const q=c.getContext('2d'),I=q.createImageData(n,n),d=I.data;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const r=f(x/n,y/n),i=y*n+x;h[i]=r[0];d[i*4]=r[1]*255;d[i*4+1]=r[2]*255;d[i*4+2]=r[3]*255;d[i*4+3]=255}q.putImageData(I,0,0);
 const e=document.createElement('canvas');e.width=e.height=n;const w=e.getContext('2d'),J=w.createImageData(n,n),g=J.data;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=(h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n])*force,b=(h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x])*force,l=1/Math.hypot(a,b,1);g[i*4]=(.5-a*l*.5)*255;g[i*4+1]=(.5+b*l*.5)*255;g[i*4+2]=(.5+l*.5)*255;g[i*4+3]=255}w.putImageData(J,0,0);
 const m=k=>{const t=new T.CanvasTexture(k);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t},A=m(c);A.colorSpace=T.SRGBColorSpace;return{map:A,normalMap:m(e)}}
const ser=(v,l)=>[v*l[0],v*l[1],v*l[2]];
const TX={
 enduit:[256,.55,(u,v)=>{const a=fb(u,v,48,2),b=fb(u,v,4,3),k=.86+.1*b+.05*a;return[a,k,k,k*.99]}],
 brique:[512,3,(u,v)=>{const L=16,y=v*L,r=Math.floor(y),x=u*8+(r%2)*.5,i=Math.floor(x),f=x-i,g=y-r,j=Math.min(f*8,(1-f)*8,g*3.4,(1-g)*3.4),b=Math.min(1,Math.max(0,(j-.22)*5)),n=fb(u,v,60,2),t=R[(i%8)*31+r*7&65535];const k=.72+.38*t+.18*(n-.5);return b>.5?[.6+.3*n,.72*k,.36*k+.03*t,.27*k]:[.1+.2*n,.72+.1*n,.69+.1*n,.63+.1*n]}],
 tuile:[256,2.4,(u,v)=>{const x=u*8,i=Math.floor(x),f=x-i,y=v*5,r=Math.floor(y),g=y-r,w=Math.sqrt(Math.max(0,1-Math.pow(f*2-1,2))),t=R[i*13+r*57&65535],n=fb(u,v,32,2),k=(.62+.3*t+.22*(n-.5))*(.62+.38*w)*(g>.93?.55:1);return[w*.75+g*.5,k,k*.97,k*.93]}],
 ardoise:[256,2.4,(u,v)=>{const y=v*8,r=Math.floor(y),x=u*8+(r%2)*.5,i=Math.floor(x),f=x-i,g=y-r,t=R[(i%8)*17+r*91&65535],n=fb(u,v,40,2),e=f<.05||g>.93?0:1,k=(.66+.25*t+.2*(n-.5))*(e?1:.5);return[e*(.4+g*.4),k,k,k]}],
 bardage:[256,3,(u,v)=>{const f=(u*6)%1,w=f<.5?Math.min(1,f*8,(.5-f)*8):0,n=fb(u,v,6,3),k=.84+.12*w+.07*(n-.5);return[w,k,k,k]}],
 beton:[256,.5,(u,v)=>{const a=fb(u,v,64,2),b=fb(u,v,5,4),k=.66+.24*b+.1*a;return[a*.6+b*.5,k,k*.99,k*.97]}],
 asphalte:[512,1.1,(u,v)=>{const a=fb(u,v,128,2),b=fb(u,v,6,4),t=R[(u*512|0)*3+(v*512|0)*517&65535],k=.27+.1*b+.13*(a-.5)+(t>.93?.13:0);return[a+(t>.93?.5:0),k*1.02,k*1.02,k*1.04]}],
 pave:[256,1.5,(u,v)=>{const x=(u*4)%1,y=(v*4)%1,j=Math.min(x,1-x,y,1-y)>.025?1:0,t=R[(u*4|0)*5+(v*4|0)*77&65535],a=fb(u,v,70,2),b=fb(u,v,5,3),k=(.6+.1*t+.16*b+.1*(a-.5))*(j?1:.55);return[j*.7+a*.3,k,k*.98,k*.94]}],
 herbe:[512,1.3,(u,v)=>{const a=fb(u,v,110,2),b=fb(u,v,7,4),s=fb(u+.3,v*.4,160,1),k=.42+.5*a*.9+.22*(s-.5);return[a+s*.6,k*(.46+.2*b),k*(.66+.04*b),k*.27]}],
 haie:[256,2.2,(u,v)=>{const a=fb(u,v,26,2),b=fb(u+.5,v,52,1),k=.2+.62*Math.pow(a,1.4)+.2*(b-.5);return[a*1.3+b*.5,k*.56,k*.74,k*.36]}],
 bois:[256,1.8,(u,v)=>{const x=u*6,i=Math.floor(x),f=x-i,t=R[i*41],g=fb(u*3+t*3,v*.35,28,3),e=f<.04?0:1,k=(.62+.2*t+.4*(g-.5))*(e?1:.4);return[e*.7+g*.4,k,k*.86,k*.7]}],
 terre:[256,2,(u,v)=>{const a=fb(u,v,60,2),b=fb(u,v,6,3),k=.5+.3*b+.3*(a-.5);return[a,k,k*.88,k*.72]}]};
const DIM={enduit:[3,3],brique:[1.84,1.2],tuile:[1.9,1.7],ardoise:[1.9,1.6],bardage:[1.5,3],beton:[4,4],asphalte:[7,7],pave:[1.8,1.8],herbe:[7,7],haie:[1.5,1.5],bois:[1,2.4],terre:[6,6]};
export const MAT={};
export function matieres(){const g=(k,o)=>{const t=tisse(...TX[k]);return new T.MeshStandardMaterial({vertexColors:true,...t,...o})};
 Object.assign(MAT,{enduit:g('enduit',{roughness:.93}),brique:g('brique',{roughness:.88}),tuile:g('tuile',{roughness:.82}),ardoise:g('ardoise',{roughness:.62}),bardage:g('bardage',{roughness:.48,metalness:.35}),beton:g('beton',{roughness:.9}),asphalte:g('asphalte',{roughness:.9}),pave:g('pave',{roughness:.88}),herbe:g('herbe',{roughness:1}),haie:g('haie',{roughness:.95}),bois:g('bois',{roughness:.75}),terre:g('terre',{roughness:1}),
  lisse:new T.MeshStandardMaterial({vertexColors:true,roughness:.55}),metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.85}),mat:new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),
  verre:new T.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:.72,envMapIntensity:1.25}),verre2:new T.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:.72,envMapIntensity:1.25,emissive:'#ffb765',emissiveIntensity:0}),
  feu:new T.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#fff0c8',emissiveIntensity:.15}),
  feur:new T.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff1a12',emissiveIntensity:.1}),
  ligne:new T.MeshStandardMaterial({vertexColors:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
  peinture:new T.MeshPhysicalMaterial({vertexColors:true,roughness:.42,metalness:.15,clearcoat:1,clearcoatRoughness:.06}),
  eau:new T.MeshStandardMaterial({vertexColors:true,roughness:.04,metalness:.3,transparent:true,opacity:.86})})}
// Assemble des milliers de pièces en peu de maillages : un par matière et par quartier
export class Pile{constructor(pas=0){this.pas=pas;this.k={};this.m=new T.Matrix4()}
 add(mat,g,m,col='#ffffff',uv){g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();const M=this.m.clone().multiply(m),N=new T.Matrix3().getNormalMatrix(M),NL=new T.Matrix3().getNormalMatrix(m),v=new T.Vector3(),n=new T.Vector3(),k=C(col),P=g.attributes.position,Q=g.attributes.normal,U=g.attributes.uv,d=DIM[mat]||[2,2],cle=mat+'|'+(this.pas?Math.floor(M.elements[12]/this.pas)+'_'+Math.floor(M.elements[14]/this.pas):0),b=this.k[cle]||(this.k[cle]={p:[],n:[],c:[],u:[]});
  for(let i=0;i<P.count;i+=3){let ax=0;{n.fromBufferAttribute(Q,i).applyMatrix3(NL);const a=Math.abs(n.x),c=Math.abs(n.y),e=Math.abs(n.z);ax=c>.62||c>a&&c>e?1:a>e?0:2}
   for(let j=i;j<i+3;j++){v.fromBufferAttribute(P,j).applyMatrix4(m);if(uv)b.u.push(U.getX(j)*uv[0],U.getY(j)*uv[1]);else if(ax==1)b.u.push(v.x/d[0],-v.z/d[1]);else if(ax==0)b.u.push(v.z/d[0],v.y/d[1]);else b.u.push(v.x/d[0],v.y/d[1]);
    v.applyMatrix4(this.m);b.p.push(v.x,v.y,v.z);n.fromBufferAttribute(Q,j).applyMatrix3(N).normalize();b.n.push(n.x,n.y,n.z);b.c.push(k.r,k.g,k.b)}}return this}
 en(x,z,ry,f,y=0){const s=this.m.clone();this.m.multiply(new T.Matrix4().makeRotationY(ry||0).setPosition(x,y,z));f();this.m=s}
 bati(par,ombre=1){const L=[];for(const k in this.k){const b=this.k[k],g=new T.BufferGeometry();for(const[a,z,s]of[['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])g.setAttribute(a,new T.Float32BufferAttribute(z,s));const n=k.split('|')[0],o=new T.Mesh(g,MAT[n]);o.castShadow=!!ombre&&!['ligne','verre','verre2','herbe','asphalte','eau'].includes(n);o.receiveShadow=n!='feu';par.add(o);L.push(o)}this.k={};return L}}
export const mt=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
export const outils=P=>{const Bo={},bo=(w,h,d)=>{const k=w+','+h+','+d;return Bo[k]||(Bo[k]=new T.BoxGeometry(w,h,d).toNonIndexed())};return{
 B:(M,w,h,d,x,y,z,c,ry=0,rx=0,rz=0)=>P.add(M,bo(w,h,d),mt(x,y+h/2,z,rx,ry,rz),c),
 Y:(M,a,b,h,x,y,z,c,s=12,rx=0,rz=0)=>P.add(M,new T.CylinderGeometry(a,b,h,s),mt(x,y+h/2,z,rx,0,rz),c),
 S:(M,r,x,y,z,c,sy=1)=>P.add(M,new T.SphereGeometry(r,14,10),mt(x,y,z).scale(new T.Vector3(1,sy,1)),c)}};
// adoucit les arrondis en gardant les arêtes vives
export function adouci(g,ang=.62){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,n=P.count,F=[],H={},a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),k=i=>Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);b.sub(a);c.sub(a);F.push(b.clone().cross(c));for(let j=0;j<3;j++)(H[k(i+j)]=H[k(i+j)]||[]).push(i/3)}const N=new Float32Array(n*3),L=Math.cos(ang);for(let i=0;i<n;i++){const f=F[i/3|0],u=f.clone().normalize(),s=new T.Vector3();for(const q of H[k(i)])if(F[q].lengthSq()>1e-12&&F[q].clone().normalize().dot(u)>L)s.add(F[q]);s.normalize();N.set([s.x,s.y,s.z],i*3)}g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return g}
// feuillage découpé
export function feuilles(){const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');q.clearRect(0,0,256,256);for(let i=0;i<210;i++){const a=al()*6.28,r=Math.sqrt(al())*108,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r,s=9+al()*9,g=95+al()*110;q.save();q.translate(x,y);q.rotate(al()*6.28);q.fillStyle=`rgb(${g*.62|0},${g|0},${g*.33|0})`;q.beginPath();q.moveTo(-s,0);q.quadraticCurveTo(0,-s*.62,s,0);q.quadraticCurveTo(0,s*.62,-s,0);q.fill();q.restore()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function panneau(t,w,h,f,c,o={}){const k=document.createElement('canvas');k.width=1024;k.height=Math.max(32,Math.round(1024*h/w));const q=k.getContext('2d');if(f){q.fillStyle=f;q.fillRect(0,0,1024,k.height)}q.fillStyle=c;q.textAlign='center';q.textBaseline='middle';const L=[].concat(t);L.forEach((s,i)=>{let z=k.height*(i?.24:L.length>1?.46:.64);do{q.font=`800 ${z}px Barlow,Arial,sans-serif`;z-=3}while(q.measureText(s).width>940&&z>12);q.fillText(s,512,k.height*(L.length>1?(i?.77:.36):.54))});const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:x,roughness:.5,transparent:!f,emissive:'#ffffff',emissiveMap:x,emissiveIntensity:o.lum||0}));m.userData.txt=1;return m}

// Parsel hesabı: imar durumundan yapılaşma sınırını, taban ve inşaat alanını bulur, çizilen binayı denetler.
// Dayanak: Planlı Alanlar İmar Yönetmeliği md. 5, 6, 23, 34.
const Parsel=(()=>{
const uz=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const alanH=h=>{let s=0;for(let i=0,j=h.length-1;i<h.length;j=i++)s+=(h[j][0]-h[0][0])*(h[i][1]-h[0][1])-(h[i][0]-h[0][0])*(h[j][1]-h[0][1]);return s/2};
const alan=P=>P.reduce((a,H)=>a+Math.abs(alanH(H[0]))-H.slice(1).reduce((s,h)=>s+Math.abs(alanH(h)),0),0);
// Halkayı sadeleştir: tekrar eden ve aynı doğru üzerindeki köşeler atılır, yön saat yönünün tersi yapılır
function halka(h){let R=h.filter((p,i)=>!i||uz(p,h[i-1])>.02);if(R.length>1&&uz(R[0],R[R.length-1])<.02)R=R.slice(0,-1);for(let d=true;d&&R.length>3;){d=false;for(let i=0;i<R.length;i++){const a=R[(i+R.length-1)%R.length],b=R[i],c=R[(i+1)%R.length],u=uz(a,c)||1,s=Math.abs((c[0]-a[0])*(b[1]-a[1])-(c[1]-a[1])*(b[0]-a[0]))/u;if(s<.03&&(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])>0){R.splice(i,1);d=true;break}}}return alanH(R)<0?R.reverse():R}
const kenarlar=R=>R.map((a,i)=>({a,b:R[(i+1)%R.length],u:uz(a,R[(i+1)%R.length])}));
// Yola bakan kenarlar "on". Ona değen kenar yan, ötekiler arka bahçedir.
// Bitişik nizamda yan sınır mesafesizdir; blok başında yalnız bir yanda bahçe kalır.
const tipler=(n,yol,nizam)=>{let ilk=true;return Array.from({length:n},(_,i)=>{if(yol.includes(i))return'on';if(!(yol.includes((i+1)%n)||yol.includes((i+n-1)%n)))return'arka';if(nizam==='bitisik')return'bit';if(nizam==='blok'){const v=ilk?'yan':'bit';ilk=false;return v}return'yan'})};
const NM={on:5,yan:3,arka:3};
// Planda yazan mesafe ile yönetmeliğin kat artışlı en az mesafesinden büyüğü
function mesafe(tip,kat,g){if(tip==='bit')return 0;const t=tip==='park'?'yan':tip,p=g[t];let y=NM[t];if(t!=='on'&&tip!=='park'&&kat>4)y+=.5*(kat-4);const h=kat*3;if(h>=60.5)y=Math.max(y,15+.5*Math.ceil((h-60.5)/3));return p>0||p===0?(p===0?0:Math.max(p,t==='on'&&h<60.5?0:y)):y}
const daire=(c,r)=>[Array.from({length:64},(_,i)=>[c[0]+r*Math.cos(i*Math.PI/32),c[1]+r*Math.sin(i*Math.PI/32)])];
const kapali=P=>P.map(H=>H.map(h=>h.length&&uz(h[0],h[h.length-1])<1e-9?h.slice(0,-1):h));
// Yapılaşma sınırı: her kenarın kendi mesafesi kadar içeri çekilmiş parsel
const don=(P,c,s)=>P.map(H=>H.map(h=>h.map(p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c])));
// Kütüphane çakışan doğrularda hata verebilir; şekiller küçük bir açıyla döndürülüp yeniden denenir
function guvenli(f,...X){for(const t of[0,.3719,1.0473,.7131]){const c=Math.cos(t),q=Math.sin(t),yv=P=>P.map(H=>H.map(h=>h.map(p=>[Math.round(p[0]*1e6)/1e6,Math.round(p[1]*1e6)/1e6])));try{return don(kapali(f(...X.map(P=>yv(don(P,c,q))))),c,-q)}catch{}}throw Error('sekil')}
function zarf(R,T,kat,g,PC){const o=R[0],y=R.map(p=>[p[0]-o[0],p[1]-o[1]]),n=y.length,S=[],K=kenarlar(y),D=K.map((k,i)=>mesafe(T[i],kat,g)),aci=y.map((p,i)=>{const a=y[(i+n-1)%n],b=y[(i+1)%n],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];return{ic:(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0])<0,genis:u[0]*v[0]+u[1]*v[1]<-1e-6}});
K.forEach((k,i)=>{const d=D[i];if(!(d>0))return;const ux=(k.b[0]-k.a[0])/k.u,uy=(k.b[1]-k.a[1])/k.u,e=.05,j=(i+1)%n,ea=aci[i].ic?0:e,eb=aci[j].ic?0:e,A=[k.a[0]-ux*ea,k.a[1]-uy*ea],B=[k.b[0]+ux*eb,k.b[1]+uy*eb],f=(p,m)=>[p[0]-uy*m,p[1]+ux*m];S.push([[f(A,-e),f(B,-e),f(B,d),f(A,d)]]);if(aci[i].ic||aci[i].genis)S.push(daire(k.a,d*.9999));if(aci[j].ic||aci[j].genis)S.push(daire(k.b,d*.9999))});
let Z=[[y]];for(const q of S)if(Z.length)Z=guvenli(PC.difference,Z,[q]);return Z.map(H=>H.map(h=>h.map(p=>[p[0]+o[0],p[1]+o[1]]))).filter(H=>Math.abs(alanH(H[0]))>.5)}
const taksSinir=g=>g.taks>0?g.taks:g.nizam==='bitisik'?1:g.emsal>0?.6:.4;
function kapasite(R,T,g,PC){const A=g.alan>0?g.alan:Math.abs(alanH(R)),t=taksSinir(g),son=g.kat>0?g.kat:30,L=[];let E=g.emsal>0?g.emsal*A:0;for(let k=1;k<=son;k++){const Z=zarf(R,T,k,g,PC),z=alan(Z),tb=Math.min(t*A,z),i=E?Math.min(E,tb*k):tb*k;L.push({k,z,tb,i,sinir:z<t*A?'cekme':'taks',dolu:!!E&&tb*k>=E-.01});if(!g.kat&&(E?tb*k>=E-.01:k>=8)||z<1)break}
const d=L.find(x=>x.dolu);if(d&&g.kat)L.length=Math.max(d.k,1);const en=L.reduce((a,b)=>b.i>a.i+.01?b:a,L[0]);return{A,E:E||en.i,L,en,yeter:d?.k||0,taks:t,kayip:E?Math.max(0,E-en.i):0,harici:.3*(E||en.i)}}
const nk=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
function denetle(R,T,g,B,PC){const o=R[0],kay=P=>P.map(H=>H.map(h=>h.map(p=>[p[0]-o[0],p[1]-o[1]]))),geri=P=>P.map(H=>H.map(h=>h.map(p=>[p[0]+o[0],p[1]+o[1]])));const k=Math.max(1,g.bkat||g.kat||1),A=g.alan>0?g.alan:Math.abs(alanH(R)),Bk=B.length>1?guvenli(PC.union,...B.map(b=>kay([b]))):kapali(kay(B)),tb=alan(Bk),Z=zarf(R,T,k,g,PC),dis=Z.length?guvenli(PC.difference,Bk,kay(Z)):Bk,da=alan(dis),y=R.map(p=>[p[0]-o[0],p[1]-o[1]]);
const K=kenarlar(y).map((e,i)=>{if(T[i]==='bit')return{no:i+1,tip:'bit',u:e.u,var:0,gerek:0,az:false};let m=1/0;for(const H of Bk)for(const p of H[0])m=Math.min(m,nk(p,e.a,e.b));for(const q of[e.a,e.b])for(const H of Bk)for(let j=0;j<H[0].length;j++)m=Math.min(m,nk(q,H[0][j],H[0][(j+1)%H[0].length]));const g0=mesafe(T[i],k,g);return{no:i+1,tip:T[i],u:e.u,var:m,gerek:g0,az:m<g0-.01}});
const t=taksSinir(g),ins=g.ealan>0?g.ealan:tb*k,S=[];const ek=(ad,v,s,ok,dy)=>S.push({ad,v,s,ok,dy});
ek('Taban alanı',tb,t*A,tb<=t*A+.01,'PAİY 5/6');if(g.emsal>0)ek(g.ealan>0?'Emsal alanı':'Emsal alanı (taban × kat)',ins,g.emsal*A,ins<=g.emsal*A+.01,'imar durumu');if(g.kat>0)ek('Kat adedi',k,g.kat,k<=g.kat,'imar durumu');if(g.harici>0&&g.emsal>0)ek('Emsal harici alan',g.harici,.3*g.emsal*A,g.harici<=.3*g.emsal*A+.01,'PAİY 5/8');
return{S,K,Z,dis:da>.05?geri(kapali(dis)):[],da:da>.05?da:0,tb,k,agac:Math.floor(Math.max(0,A-tb)/(g.agacm||30)),asansor:k>=4?'zorunlu':k===3?'yer':''}}
// Otopark Yönetmeliği EK-1 (konut: RG 25.3.2021, dükkân: RG 16.6.2022). Kesir yukarı yuvarlanır (md. 8/4).
function otopark(g){const L=[['80 m² altı daire',g.d1,1/3],['80-120 m² daire',g.d2,1/2],['120-180 m² daire',g.d3,1],['180 m² ve üstü daire',g.d4,2]].filter(x=>x[1]>0).map(([ad,n,o])=>({ad:`${n} adet ${ad}`,v:n*o}));if(g.dkm>0){const n=Math.max(g.dkm/50,g.dkn||1);L.push({ad:'Dükkân ya da büro',v:n})}const t=L.reduce((a,x)=>a+x.v,0),n=Math.ceil(t-1e-9);if(!n)return null;return{L,n,alan:n*20,engelli:Math.max(1,Math.ceil(n/20)),sarj:n>=20?Math.max(1,Math.ceil(n*.05-1e-9)):0,iki:n*.2,eksik:g.op>=0?Math.max(0,n-g.op):null}}
// Yeni ifrazda en az parsel genişliği ve derinliği (konut ve ticaret). PAİY 6/2-3, İzmir BB İmar Yön. 6
function ifraz(R,T,kat,g){const K=kenarlar(R),y=T.map((t,i)=>t==='on'?i:-1).filter(i=>i>=0);if(y.length<1)return null;const e=K[y.sort((a,b)=>K[a].u-K[b].u)[0]],k=Math.max(1,kat),b=g.bel==='izmir'?(k<=4?6:k<=9?9:12):(k<=4?6:k<=9?6+.6*(k-4):12);let yan=0;T.forEach((t,i)=>{if(t==='yan'||t==='park')yan+=mesafe(t,k,g)});if(y.length>1)yan+=mesafe('on',k,g);const nx=-(e.b[1]-e.a[1])/e.u,ny=(e.b[0]-e.a[0])/e.u,d=Math.max(...R.map(p=>(p[0]-e.a[0])*nx+(p[1]-e.a[1])*ny)),on=mesafe('on',k,g);return{gen:e.u,genG:b+yan,der:d,derG:13+on}}
// Çekme sınırını CAD’e geri vermek için sade DXF (R12, metre)
const dxf=K=>{const s=['0','SECTION','2','HEADER','9','$ACADVER','1','AC1009','9','$INSUNITS','70','6','0','ENDSEC','0','SECTION','2','ENTITIES'];for(const[ad,renk,P]of K)for(const H of P)for(const h of H){s.push('0','POLYLINE','8',ad,'62',''+renk,'66','1','70','1','10','0','20','0','30','0');for(const p of h)s.push('0','VERTEX','8',ad,'10',p[0].toFixed(4),'20',p[1].toFixed(4),'30','0');s.push('0','SEQEND')}s.push('0','ENDSEC','0','EOF');return s.join('\r\n')+'\r\n'};
return{otopark,ifraz,halka,kenarlar,tipler,mesafe,zarf,kapasite,denetle,dxf,alan,taksSinir}})();
if(typeof module!=='undefined')module.exports=Parsel;

// Kütle üretici: yapılaşma sınırı içine, aynı emsali dolduran dikdörtgen kütleler yerleştirir
const Kutle=(()=>{
const ic=(p,h)=>{let c=false;for(let i=0,j=h.length-1;i<h.length;j=i++){const[a,b]=h[i],[d,e]=h[j];if(b>p[1]!==e>p[1]&&p[0]<(d-a)*(p[1]-b)/(e-b)+a)c=!c}return c};
const kose=(c,w,d,t)=>{const a=Math.cos(t),b=Math.sin(t);return[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,y])=>[c[0]+x*a-y*b,c[1]+x*b+y*a])};
const kucult=(K,c)=>K.map(p=>[p[0]+(c[0]-p[0])*1e-4,p[1]+(c[1]-p[1])*1e-4]);
const sigar=(Z,K,c)=>{const k=kucult(K,c);return Z.some(H=>{const h=H[0];if(!k.every(p=>ic(p,h)))return false;return!H.some(g=>g.some(p=>ic(p,k)))})};
// Sınırın merkezine en yakın uygun yeri bulur
function yer(Z,w,d,t){const P=Z.flatMap(H=>H[0]);if(!P.length)return null;const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),y0=Math.min(...P.map(p=>p[1])),y1=Math.max(...P.map(p=>p[1])),m=[(x0+x1)/2,(y0+y1)/2],A=[m];const n=14;for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)A.push([x0+(x1-x0)*i/n,y0+(y1-y0)*j/n]);
// Kenara dayanan yerler: dikdörtgen sınırda tam oturma kaçmasın
const c=Math.cos(t),s=Math.sin(t),don=p=>[p[0]*c+p[1]*s,-p[0]*s+p[1]*c],ger=p=>[p[0]*c-p[1]*s,p[0]*s+p[1]*c],D=P.map(don),u0=Math.min(...D.map(p=>p[0])),u1=Math.max(...D.map(p=>p[0])),v0=Math.min(...D.map(p=>p[1])),v1=Math.max(...D.map(p=>p[1]));for(const u of[u0+w/2,(u0+u1)/2,u1-w/2])for(const v of[v0+d/2,(v0+v1)/2,v1-d/2])A.push(ger([u,v]));
A.sort((a,b)=>Math.hypot(a[0]-m[0],a[1]-m[1])-Math.hypot(b[0]-m[0],b[1]-m[1]));for(const q of A){const K=kose(q,w,d,t);if(sigar(Z,K,q))return{c:q,K}}return null}
const azimut=(a,b)=>{const nx=b[1]-a[1],ny=-(b[0]-a[0]);return(Math.atan2(nx,ny)*180/Math.PI+360)%360};
function olc(K,kat,kh,il,E,G){const C=K.map((p,i)=>{const q=K[(i+1)%4],u=Math.hypot(q[0]-p[0],q[1]-p[1]),az=azimut(p,q),L=G.yuzey(il,az);return{a:p,b:q,u,az,yaz:G.topla(L,G.YAZ),kis:G.topla(L,G.KIS),alan:u*kat*kh}});const T=k=>C.reduce((s,c)=>s+c[k]*c.alan,0);return{C,yaz:T('yaz')/E,kis:T('kis')/E,cephe:C.reduce((s,c)=>s+c.alan,0)}}
function uret({R,T,g,il,kh=3},PC,Parsel,G){const A=g.alan>0?g.alan:Parsel.alan([[R]]),E=g.emsal*A,ts=Parsel.taksSinir(g),kmax=Math.min(g.kat||30,30),yi=T.indexOf('on'),e=Parsel.kenarlar(R)[Math.max(0,yi)],t0=Math.atan2(e.b[1]-e.a[1],e.b[0]-e.a[0]),AC=[t0];const sp=((t0*180/Math.PI)%90+90)%90;if(Math.min(sp,90-sp)>8)AC.push(0);const L=[];
for(let k=1;k<=kmax;k++){const F=E/k;if(F>ts*A+.01)continue;const Z=Parsel.zarf(R,T,k,g,PC);if(Parsel.alan(Z)<F)continue;for(const t of AC)for(const o of[1,1.25,1.5,1.8,2.2,2.7,3.3,1/1.25,1/1.5,1/1.8,1/2.2,1/2.7,1/3.3]){const w=Math.sqrt(F*o),d=F/w;if(Math.min(w,d)<8)continue;const y=yer(Z,w,d,t);if(!y)continue;L.push({k,w,d,t,cev:t===0&&AC.length>1,F,...y,...olc(y.K,k,kh,il,E,G)})}}
return{A,E,L,Z:k=>Parsel.zarf(R,T,k,g,PC)}}
function sec(L){if(!L.length)return[];const enk=(f)=>L.reduce((a,b)=>f(b)<f(a)?b:a),S=[['En az yaz güneşi',enk(x=>x.yaz)],['En az katlı',enk(x=>x.k*1e4+x.yaz)],['Yaz-kış dengesi en iyi',enk(x=>x.yaz/x.kis)],['En çok yaz güneşi',enk(x=>-x.yaz)]],R=[];for(const[ad,m]of S){const v=R.find(r=>r.m===m);if(v)v.ad+=', '+ad.toLocaleLowerCase('tr');else R.push({ad,m})}return R}
return{uret,sec,yer,olc,kose,sigar}})();
if(typeof module!=='undefined')module.exports=Kutle;

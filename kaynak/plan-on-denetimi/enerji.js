// Enerji tahmini: EnergyPlus sonuçlarına uydurulmuş küçük model. Yalnız İzmir ve konut.
// Önce her cepheye gelen güneşi komşu gölgesiyle hesaplar, sonra ikinci derece denklemle tahmin eder.
const Enerji=(()=>{
const MD=EnerjiModel,R=Math.PI/180,LAT=38.4*R,AY=[21,52,80,111,141,172,202,233,264,294,325,355],YON=['on','sag','arka','sol'];
// Güneş konumları (her ayın 21'i, saat başı) ve gökyüzü parçaları
const S=[],K=[];
AY.forEach((n,m)=>{const d=23.45*Math.sin(2*Math.PI*(284+n)/365)*R;for(let h=4.5;h<20;h++){const w=15*(h-12)*R,s=Math.sin(LAT)*Math.sin(d)+Math.cos(LAT)*Math.cos(d)*Math.cos(w);if(s<=.03)continue;S.push({m,h,e:-Math.cos(d)*Math.sin(w),n:Math.cos(LAT)*Math.sin(d)-Math.sin(LAT)*Math.cos(d)*Math.cos(w),z:s,b:1000*Math.exp(-.2/s),yaz:m>3&&m<10,kis:m>9||m<3,tem:m===6})}});
for(const a of[7.5,22.5,37.5,52.5,67.5,82.5])for(let z=11.25;z<360;z+=22.5)K.push({e:Math.cos(a*R)*Math.sin(z*R),n:Math.cos(a*R)*Math.cos(z*R),z:Math.sin(a*R),w:Math.cos(a*R)});
// Işın kutuya çarpıyor mu? kutu: [x0,x1,y0,y1,yükseklik]
const vur=(p,v,B)=>{let a=1e-6,b=1/0;for(let i=0;i<3;i++){const d=Math.abs(v[i])<1e-9?1e-9:v[i],lo=i===2?-1:B[i*2],hi=i===2?B[4]:B[i*2+1],t=(lo-p[i])/d,u=(hi-p[i])/d;a=Math.max(a,Math.min(t,u));b=Math.min(b,Math.max(t,u))}return b>a};
const engel=(p,v,X)=>{for(const B of X)if(vur(p,v,B))return true;return false};
// g: kat, en, der, aci (0 güney, 90 batı), kom:{on:[yükseklik,mesafe],...}, panjur, cam
function girdi(g){const{kat:k,en:w,der:d,panjur:pj,cam}=g,A=w*d,c=Math.cos(g.aci*R),s=Math.sin(g.aci*R),yer=o=>[o.e*c-o.n*s,o.e*s+o.n*c,o.z],SD=S.map(yer),KD=K.map(yer),X=[];
for(const y of YON){const[h,m]=g.kom[y]||[0,0];if(h>0)X.push({on:[w/2-10,w/2+10,-m-15,-m,h],arka:[w/2-10,w/2+10,d+m,d+m+15,h],sag:[w+m,w+m+15,d/2-10,d/2+10,h],sol:[-m-15,-m,d/2-10,d/2+10,h]}[y])}
let yaz=0,kis=0,tem=0,yazp=0,temp=0,og=0,mx=0,ust=0;
for(const[N,L,q]of[[[0,-1],w,t=>[t*w,-.01]],[[1,0],d,t=>[w+.01,t*d]],[[0,1],w,t=>[t*w,d+.01]],[[-1,0],d,t=>[-.01,t*d]]]){
const ck=KD.map((v,i)=>Math.max(0,v[0]*N[0]+v[1]*N[1])*K[i].w),ct=ck.reduce((a,b)=>a+b,0),o=L*.75/A,n=k*3;let t0=0,sv=0;
for(let f=0;f<k;f++)for(const t of[.25,.5,.75]){const p=[...q(t),f*3+1.5];let u=0;KD.forEach((v,i)=>{if(ck[i]>0&&!engel(p,v,X))u+=ck[i]});u/=ct;sv+=u/n;
SD.forEach((v,i)=>{const G=S[i],co=v[0]*N[0]+v[1]*N[1],b=co>0&&!engel(p,v,X)?co*G.b:0,I=b+100*Math.pow(G.z,.3)*(u*.5+.1)*2*.6,J=I>150?.12*I:I,z=o/1000/n;if(G.yaz){yaz+=I*z;yazp+=J*z}if(G.kis)kis+=I*z;if(G.tem){tem+=I*z;t0+=I*z;temp+=J*z;if(G.h>13)og+=I*z}})}
mx=Math.max(mx,t0);ust+=sv*L}
const gd=cam?.3:.45,U=cam?1.2:1.8,cev=2*(w+d)*3/A;let rs=0,rt=0,ks=0,kt=0;K.forEach(v=>ks+=v.w*v.z);S.forEach(v=>{if(v.tem)kt+=v.z*v.b});
for(const a of[.2,.5,.8])for(const b of[.2,.5,.8]){const p=[w*a,d*b,3*k+.01];KD.forEach((v,i)=>{if(!engel(p,v,X))rs+=K[i].w*K[i].z/ks/9});SD.forEach((v,i)=>{if(S[i].tem&&!engel(p,v,X))rt+=S[i].z*S[i].b/kt/9})}
return[gd*(pj?yazp:yaz),gd*kis,gd*(pj?temp:tem),gd*og*(pj?.15:1),gd*mx*(pj?.2:1),cev*(.3+.25*U),cev,1/k,rs/k,rt/k,ust/(2*(w+d)),Math.log(A),pj?1:0,cam?1:0]}
const hesap=f=>{const z=f.map((v,i)=>(v-MD.ort[i])/MD.std[i]),T=MD.ciftler.map(c=>c.reduce((a,i)=>a*z[i],1)),o={};for(const h in MD.model){const m=MD.model[h];o[h]=Math.max(0,T.reduce((a,t,i)=>a+t*m.k[i],m.b))}return o};
// Öğrenilen aralık: dışında tahmin verilmez
const disi=g=>!(g.kat>=2&&g.kat<=10)?'kat sayısı 2 ile 10 arasında değil':!(g.en>=8&&g.en<=40&&g.der>=8&&g.der<=40)?'bina eni ya da derinliği 8-40 m arasında değil':YON.some(y=>{const[h,m]=g.kom[y]||[0,0];return h>0&&(h<3||h>30||m<3||m>30)})?'komşu yüksekliği ya da mesafesi 3-30 m arasında değil':'';
const tahmin=g=>{const h=disi(g);if(h)return{hata:h};const r=hesap(girdi(g));return{isi:r.isitma_kwh_m2,sog:r.sogutma_kwh_m2,kap:r.dh_kapali,ac:r.dh_acik}};
return{tahmin,girdi,hesap,YON}})();
if(typeof module!=='undefined')module.exports=Enerji;

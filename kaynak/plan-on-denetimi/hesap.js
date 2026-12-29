// Donatı ve cephe hesabı. Değerler: MPYY EK-2 (Değişik: RG 17.5.2017-30069) ve MPYY 26/5-b.
const Hesap=(()=>{
const GRUP=['0 - 75.000','75.001 - 150.000','150.001 - 500.000','501.000 ve üstü'];
// ad, m²/kişi (dört nüfus grubu), asgari birim alan (dört grup)
const EK2=[['Anaokulu',[.5,.5,.6,.6],[1500,1500,1500,2000]],['İlkokul',[2,2,2,2],[5000,5000,5000,5000]],['Ortaokul',[2,2,2,2],[6000,6000,6000,6000]],['Lise',[2,2,2,2],[6000,6000,6000,6000]],['Park, meydan, çocuk bahçesi, spor',[10,10,10,10],0],['Aile sağlık merkezi',[1.5,1.5,1.5,1.6],[750,750,750,750]],['Sosyal ve kültürel tesis',[.75,1,1.25,1.5],0],['İbadet yeri',[.5,.5,.75,.75],[1000,1000,1000,1000]],['Teknik altyapı (yol, otopark hariç)',[1,1.25,1.5,2],0]];
const say=s=>{s=String(s??'').trim().replace(/\s/g,'');if(!s)return NaN;if(/,/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return+s};
const yz=(v,k=0)=>v.toLocaleString('tr-TR',{maximumFractionDigits:k});
function yap(h={}){const A=say(h.alan),e1=say(h.e1),e2=say(h.e2),kb=say(h.kb),n0=say(h.n);let n=NaN,nasil='';
if(n0>0){n=Math.ceil(n0);nasil='elle girildi'}else if(A>0&&e1>=0&&e2>=0&&kb>0){const f=(e2-e1)*A;n=f>0?Math.ceil(f/kb-1e-9):0;nasil=`${yz(A,2)} m² × (${yz(e2,2)} - ${yz(e1,2)}) ÷ ${yz(kb,1)} m²/kişi`}
const g=+h.grup||0,R=n>0?EK2.map(([ad,k,b],i)=>{const ger=n*k[g],v=say(h.v?.[i]),as=b?b[g]:0;return{ad,k:k[g],ger,as,v,s:Number.isNaN(v)?'':v+.005<ger?'eksik':'yeter',fark:Number.isNaN(v)?0:ger-v,kucuk:as>ger}}):[];
const y1=say(h.y1),y2=say(h.y2),yol=say(h.yol),K=y1>0&&y2>0?(y1+y2)/2+7:NaN;return{n,nasil,R,K,yol,ks:K>0&&yol>0?(yol+.005<K?'eksik':'yeter'):''}}
function metin(h){const o=yap(h),L=[];if(o.n>0){const g=o.R.map(r=>`${r.ad}: en az ${yz(r.ger)} m²${r.s?`, planda ${yz(r.v)} m²${r.s==='eksik'?`, ${yz(r.fark)} m² eksik`:', yeterli'}`:''}`);L.push(`İlave ${yz(o.n)} kişi için donatı ihtiyacı (${o.nasil}; MPYY 26/5-a, EK-2)\n${g.map(x=>'- '+x).join('\n')}`)}
if(o.K>0)L.push(`Karşılıklı bina cepheleri arası en az ${yz(o.K,2)} m olmalı${o.ks?`, girilen mesafe ${yz(o.yol,2)} m: ${o.ks==='eksik'?`${yz(o.K-o.yol,2)} m eksik`:'yeterli'}`:''} (MPYY 26/5-b)`);return L.join('\n\n')}
const eksik=h=>{const o=yap(h);return[...o.R.filter(r=>r.s==='eksik').map(r=>`${r.ad}: ${yz(r.fark)} m² eksik (MPYY EK-2)`),...(o.ks==='eksik'?[`Bina cepheleri arası ${yz(o.K-o.yol,2)} m kısa (MPYY 26/5-b)`]:[])]};
return{GRUP,EK2,say,yz,yap,metin,eksik}})();
if(typeof module!=='undefined')module.exports=Hesap;

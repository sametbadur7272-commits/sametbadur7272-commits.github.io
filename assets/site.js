// Kaydırma çubuğu, ana sayfadaki altıgen harita ve dijital ikizi sayfa içinde açma
addEventListener('scroll',function(){var d=document.documentElement,p=document.getElementById('prog');if(p)p.style.width=(100*d.scrollTop/(d.scrollHeight-d.clientHeight))+'%'},{passive:true});
(function(){if(!document.getElementById('hex'))return;
var cv=document.getElementById('hex'),cx=cv.getContext('2d');
var W=cv.width,H=cv.height,R=19,cols=[],layer=0;
function n(x,y,k){return Math.sin(x*.021*k+1.3)*Math.cos(y*.017*k+.4)+Math.sin((x+y)*.013*k+2.1)*.7+Math.cos((x-y)*.019*k)*.5}
var cells=[],dx=R*Math.sqrt(3),dy=R*1.5;
for(var r=0,y=R;y<H+R;y+=dy,r++){for(var x=(r%2?dx/2:0)+dx/2;x<W+R;x+=dx){cells.push({x:x,y:y,a:n(x,y,1),b:n(x+300,y*1.2,1.7),c:n(y,x,1.3)})}}
var ramps=[['#dbe9fb','#8fbaf0','#3f86e0','#1b5fc0','#0d3a85'],['#fde7c9','#f8b878','#ee8043','#d4401b','#8f220a'],['#f6e0d8','#e8a58f','#cf6e63','#a8384b','#5e1d4b']];
function col(v,l){var t=(v+2.2)/4.4;t=Math.max(0,Math.min(.999,t));return ramps[l][Math.floor(t*5)]}
function draw(){cx.clearRect(0,0,W,H);
cells.forEach(function(c){var v=layer===0?c.a:layer===1?c.b:c.c;
cx.beginPath();for(var i=0;i<6;i++){var a=Math.PI/180*(60*i-30);var px=c.x+(R-1)*Math.cos(a),py=c.y+(R-1)*Math.sin(a);i?cx.lineTo(px,py):cx.moveTo(px,py)}cx.closePath();cx.fillStyle=col(v,layer);cx.fill()});
cx.fillStyle='rgba(14,26,34,.78)';cx.fillRect(12,H-34,300,22);cx.fillStyle='#fff';cx.font='12px JetBrains Mono, monospace';cx.fillText('H3 · res 10 · ŞEMATİK / SCHEMATIC',18,H-19)}
draw();
document.querySelectorAll('[data-layer]').forEach(function(b){b.addEventListener('click',function(){layer=+b.dataset.layer;document.querySelectorAll('[data-layer]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});draw()})});
})();
(function(){var b=document.getElementById('ikiz-ac'),p=document.getElementById('ikiz-poster');if(!b)return;b.onclick=function(){var f=document.createElement('iframe');f.src=b.dataset.src;f.className='ikiz';f.title=b.textContent;f.allow='fullscreen';f.allowFullscreen=true;p.replaceChildren(f);b.hidden=true}})();
(function(){
var K=document.body.dataset.kok||'./',R=document.documentElement,en=R.lang==='en',q=function(s){return document.querySelector(s)},qa=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
// tema
q('#tema').onclick=function(){var k=R.dataset.theme?R.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;R.dataset.theme=k?'light':'dark';try{localStorage.setItem('tema',R.dataset.theme)}catch(e){}};
// proje filtresi
qa('.suz button').forEach(function(b){b.onclick=function(){qa('.suz button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});qa('.pcc').forEach(function(c){c.hidden=b.dataset.f!=='hepsi'&&c.dataset.t.split(' ').indexOf(b.dataset.f)<0})}});
// yazdırma
if(q('.yaz'))q('.yaz').onclick=function(){print()};
// görsel büyütme: ilk tık ekrana sığdırır, ikinci tık gerçek boyut
var B=document.createElement('dialog');B.id='buyuk';B.setAttribute('aria-label',en?'Enlarged image':'Büyütülmüş görsel');document.body.append(B);
qa('.pj figure img,#tire figure img').forEach(function(i){if(i.closest('#ikiz-poster'))return;i.addEventListener('click',function(e){e.preventDefault();var m=new Image();m.src=i.src;m.alt=i.alt;B.className='';B.replaceChildren(m);m.onclick=function(e){if(!B.classList.contains('tam')&&m.naturalWidth>innerWidth){e.stopPropagation();B.classList.add('tam')}};B.showModal()})});
B.onclick=function(){B.close()};
// site içi arama
var D=document.createElement('dialog');D.id='bul';D.innerHTML='<input type="text" enterkeyhint="search" autocomplete="off" id="bulk"><ul></ul><p></p>';document.body.append(D);
var I=D.querySelector('input'),U=D.querySelector('ul'),S=D.querySelector('p'),V=null,kc=function(s){return s.toLocaleLowerCase('tr').replace(/ı/g,'i').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u').replace(/ş/g,'s').replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ö/g,'o').replace(/ü/g,'u')};
I.placeholder=en?'Search projects, methods, places':'Proje, yöntem ya da yer ara';I.setAttribute('aria-label',I.placeholder);
function ac(){D.showModal();I.focus();if(!V)fetch(K+'assets/ara-'+(en?'en':'tr')+'.json').then(function(r){return r.json()}).then(function(v){V=v;ara()}).catch(function(){S.textContent=en?'Search could not load.':'Arama yüklenemedi.'})}
function ara(){if(!V)return;var a=kc(I.value.trim());U.replaceChildren();if(a.length<2){S.textContent=en?'Type at least two letters.':'En az iki harf yaz.';return}
var r=V.map(function(x){var n=kc(x.m),i=n.indexOf(a),c=n.split(a).length-1,t=kc(x.b).indexOf(a)>=0;return{x:x,i:i,p:c+(t?50:0)}}).filter(function(y){return y.p}).sort(function(p,q){return q.p-p.p});
r.forEach(function(y){var l=document.createElement('li'),h=document.createElement('a'),b=document.createElement('b'),s=document.createElement('span');h.href=K+y.x.u;b.textContent=y.x.b;if(y.i<0)s.textContent=y.x.m.slice(0,120);else{var m=document.createElement('mark');m.textContent=y.x.m.substr(y.i,a.length);s.append((y.i>45?'… ':'')+y.x.m.slice(Math.max(0,y.i-45),y.i),m,y.x.m.substr(y.i+a.length,85)+' …')}h.append(b,s);l.append(h);U.append(l)});
S.textContent=r.length?'':(en?'Nothing found.':'Sonuç yok.')}
q('#ara').onclick=ac;I.oninput=ara;D.onclick=function(e){if(e.target===D)D.close()};
addEventListener('keydown',function(e){if(e.key==='/'&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&!D.open){e.preventDefault();ac()}});
})();

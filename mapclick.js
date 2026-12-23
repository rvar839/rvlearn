/* Map Click: a timed game for finding every country on a world map. The game names a country; the first tap zooms the
   map in, the second picks the country. A wrong pick flashes the right country, which then has to be tapped. A stopwatch
   counts up until all are found. It fills the whole play area (the category rail is hidden while it is open), and offers
   open(rail, main) and close() like the other sections. The map shapes are in mapclick.json, already projected. */
(function(){
"use strict";
var $=function(i){return document.getElementById('mc-'+i)};
var svg=null,NS='http://www.w3.org/2000/svg';
var MODES=['World','Africa','Americas','Asia','Europe','Oceania'];
var C=[],homes={},els={},marks={};
var S={mode:'World',order:[],idx:0,misses:0,missed:{},done:{},running:false,elapsed:0};
var t0=0,zoomed=false,penalty=false,view=null,anim=null,toastT=0;
var MARK_PX=11,K=5,gap={};

function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function fmt(ms){var t=Math.floor(ms/100),m=Math.floor(t/600),s=Math.floor(t/10)%60;return m+':'+(s<10?'0':'')+s+'.'+(t%10)}

/* ---------- view / zoom ---------- */
function size(){var r=svg.getBoundingClientRect();return [Math.max(r.width,50),Math.max(r.height,50)]}
function fit(b,pad){ // box [x0,y0,x1,y1] -> viewBox matching the container aspect
  var s=size(),w=(b[2]-b[0])*(1+pad),h=(b[3]-b[1])*(1+pad),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2,a=s[0]/s[1];
  if(w/h>a)h=w/a;else w=h*a;
  return [cx-w/2,cy-h/2,w,h];
}
function home(){return fit(homes[S.mode]||homes.World,.04)}
function setView(v){
  view=v;svg.setAttribute('viewBox',v.map(function(n){return n.toFixed(2)}).join(' '));
  var ppu=size()[0]/v[2],big=zoomed||anim&&anim.z;
  for(var k in marks){var px=big?Math.max(3,Math.min(MARK_PX,.45*gap[k]*ppu)):3;marks[k].setAttribute('r',(px/ppu).toFixed(3))}
}
function go(v,z){
  var from=view||v,st=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?0:240;
  if(anim)cancelAnimationFrame(anim.id);
  anim={z:z};zoomed=z;
  (function step(now){
    var p=D?Math.max(0,Math.min(1,(now-st)/D)):1,e=1-Math.pow(1-p,3);
    setView(from.map(function(f,i){return f+(v[i]-f)*e}));
    if(p<1)anim.id=requestAnimationFrame(step);else{anim=null;setView(v)}
  })(st);
  $('out').hidden=!z||!S.running;
}
function radiusAt(x,y){
  var ids=S.order.length?S.order:C.map(function(c){return c.i});
  var d=ids.map(function(i){var c=C[i].c;return Math.hypot(c[0]-x,c[1]-y)}).sort(function(a,b){return a-b});
  return Math.min(170,Math.max(5,(d[Math.min(K,d.length)-1]||60)*1.15));
}
function zoomAt(x,y,minR){
  var R=Math.max(radiusAt(x,y),minR||0),s=size(),a=s[0]/s[1],w,h;
  if(a<1){w=2.4*R;h=w/a}else{h=2.4*R;w=h*a}
  go([x-w/2,y-h/2,w,h],true);
}
function inView(c){var b=c.b,v=view;return b[0]>=v[0]&&b[1]>=v[1]&&b[2]<=v[0]+v[2]&&b[3]<=v[1]+v[3]}

/* ---------- game ---------- */
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function cls(i,name,on){(els[i]||[]).forEach(function(e){e.classList.toggle(name,on)})}
function paint(){
  C.forEach(function(c){cls(c.i,'done',!!S.done[c.i]&&!S.missed[c.i]);cls(c.i,'missed',!!S.done[c.i]&&!!S.missed[c.i]);cls(c.i,'goal',false);cls(c.i,'bad',false)});
}
function hud(){
  var c=C[S.order[S.idx]];
  $('lbl').textContent=S.running?'Find':'Map Click';
  $('target').textContent=S.running&&c?c.n:'Ready?';
  $('count').textContent=Math.min(S.idx,S.order.length)+' / '+(S.order.length||C.filter(function(c){return S.mode=='World'||c.r==S.mode}).length);
  $('quit').hidden=!S.running;$('out').hidden=!zoomed||!S.running;
  $('hint').textContent=S.running?(penalty?'Tap the flashing country':zoomed?'Tap the country · tap sea to zoom closer':'Tap the map to zoom in'):'';
}
function toast(html,ms){var t=$('toast');t.innerHTML=html;t.classList.add('on');clearTimeout(toastT);if(ms)toastT=setTimeout(function(){t.classList.remove('on')},ms)}
function tick(){
  if(!S.running||!isOpen)return;
  S.elapsed=performance.now()-t0;$('timer').textContent=fmt(S.elapsed);requestAnimationFrame(tick);
}
function start(){
  S.order=shuffle(C.filter(function(c){return S.mode=='World'||c.r==S.mode}).map(function(c){return c.i}));
  S.idx=0;S.misses=0;S.missed={};S.done={};S.running=true;S.elapsed=0;penalty=false;
  t0=performance.now();$('sheet').hidden=true;$('toast').classList.remove('on');
  paint();go(home(),false);hud();tick();
}
function resume(){t0=performance.now()-S.elapsed;$('sheet').hidden=true;paint();go(home(),false);hud();tick()}
function next(){
  S.idx++;penalty=false;
  if(S.idx>=S.order.length)return finish();
  go(home(),false);hud();
}
function finish(){
  S.running=false;S.elapsed=performance.now()-t0;$('timer').textContent=fmt(S.elapsed);
  go(home(),false);hud();
  var n=S.order.length,first=n-Object.keys(S.missed).length,key='mc-best-'+S.mode,prev=+store(key)||0,rec=!prev||S.elapsed<prev;
  if(rec)store(key,String(Math.round(S.elapsed)));
  $('sTitle').textContent=rec&&prev?'New best!':'Done!';
  $('sSub').textContent=S.mode+' · '+n+' countries';
  $('rTime').textContent=fmt(S.elapsed);$('rMiss').textContent=S.misses;$('rAcc').textContent=Math.round(100*first/n)+'%';
  $('res').hidden=false;$('how').hidden=true;$('go').textContent='Play again';
  showBest();$('sheet').hidden=false;
}
function quit(){S.running=false;penalty=false;$('toast').classList.remove('on');paint();go(home(),false);hud();
  $('sTitle').textContent='Map Click';$('sSub').textContent='How fast can you find every country?';$('res').hidden=true;$('how').hidden=false;$('go').textContent='Start';showBest();$('sheet').hidden=false}
function showBest(){var b=+store('mc-best-'+S.mode)||0;$('best').textContent=b?'Best '+S.mode+' time: '+fmt(b):''}

function answer(id){
  var want=S.order[S.idx],c=C[want];
  if(id===want){
    S.done[want]=1;cls(want,'goal',false);
    cls(want,S.missed[want]?'missed':'done',true);
    if(!penalty)toast('✓ '+c.n,700);else $('toast').classList.remove('on');
    return next();
  }
  if(!penalty){S.misses++;S.missed[want]=1;penalty=true}
  cls(id,'bad',true);setTimeout(function(){cls(id,'bad',false)},600);
  cls(want,'goal',true);
  toast('That’s <b>'+C[id].n+'</b>. Tap <i>'+c.n+'</i>');
  if(c.m||!inView(c)){
    var b=c.b,half=Math.max(b[2]-b[0],b[3]-b[1])/2*1.25;
    zoomAt((b[0]+b[2])/2,(b[1]+b[3])/2,half);
  }
  hud();
}
function onResize(){if(view&&isOpen)go(zoomed?fit([view[0],view[1],view[0]+view[2],view[1]+view[3]],0):home(),zoomed)}
function bind(){
svg.addEventListener('click',function(ev){
  if(!S.running)return;
  var t=ev.target,id=t&&t.getAttribute&&t.getAttribute('data-i');
  if(!zoomed){
    var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;p=p.matrixTransform(svg.getScreenCTM().inverse());
    zoomAt(p.x,p.y);hud();return;
  }
  if(id!==null&&id!==undefined)return answer(+id);
  var q=svg.createSVGPoint();q.x=ev.clientX;q.y=ev.clientY;q=q.matrixTransform(svg.getScreenCTM().inverse());
  var s=size(),cur=Math.min(view[2],view[3])/2.4,R=Math.max(5,Math.min(radiusAt(q.x,q.y),cur*.55)),a=s[0]/s[1],w=a<1?2.4*R:2.4*R*a,h=w/a;
  go([q.x-w/2,q.y-h/2,w,h],true);hud();
});
$('out').addEventListener('click',function(){go(home(),false);hud()});
$('quit').addEventListener('click',quit);
$('go').addEventListener('click',start);


}
/* ---------- build ---------- */
function modeButtons(){
  var box=$('modes');box.innerHTML='';
  MODES.forEach(function(m){
    var n=C.filter(function(c){return m=='World'||c.r==m}).length,b=document.createElement('button');
    b.type='button';b.textContent=m+' '+n;b.setAttribute('aria-pressed',m==S.mode);
    b.addEventListener('click',function(){S.mode=m;S.order=[];modeButtons();showBest();go(home(),false);hud()});
    box.appendChild(b);
  });
}
function draw(rows){
  var gT=$('gT'),gC=$('gC'),gM=$('gM');
  rows.forEach(function(r){
    if(r.h){homes=r.h;return}
    var p;
    if(r.t){p=document.createElementNS(NS,'path');p.setAttribute('d',r.d);p.setAttribute('class','mc-terr');gT.appendChild(p);return}
    C[r.i]=r;els[r.i]=[];
    if(r.d){p=document.createElementNS(NS,'path');p.setAttribute('d',r.d);p.setAttribute('class','mc-c');p.setAttribute('data-i',r.i);gC.appendChild(p);els[r.i].push(p)}
    if(r.m){var c=document.createElementNS(NS,'circle');c.setAttribute('cx',r.c[0]);c.setAttribute('cy',r.c[1]);c.setAttribute('class','mc-c');c.setAttribute('data-i',r.i);gM.appendChild(c);els[r.i].push(c);marks[r.i]=c}
  });
  for(var k in marks){var m=C[k].c,best=1e9;for(var j in marks)if(j!==k){var o=C[j].c,d=Math.hypot(o[0]-m[0],o[1]-m[1]);if(d<best)best=d}gap[k]=best}
}

var HTML='<header class="mc-hud"><div class="mc-find"><div class="mc-lbl" id="mc-lbl">Map Click</div><div id="mc-target">Ready?</div></div><div class="mc-stats"><div id="mc-timer">0:00.0</div><div id="mc-count"></div></div></header>'
+'<div class="mc-stage"><svg id="mc-map" role="img" aria-label="World map"><g id="mc-gT"></g><g id="mc-gC"></g><g id="mc-gM"></g></svg>'
+'<div id="mc-toast" role="status" aria-live="polite"></div><div id="mc-hint"></div>'
+'<div id="mc-bar"><button id="mc-quit" type="button" hidden>Quit</button><button id="mc-out" type="button" hidden>Zoom out</button></div>'
+'<div id="mc-sheet"><div class="mc-card"><h2 id="mc-sTitle">Map Click</h2><p id="mc-sSub">How fast can you find every country?</p>'
+'<div class="mc-res" id="mc-res" hidden><div><b id="mc-rTime"></b><span>Time</span></div><div><b id="mc-rMiss"></b><span>Misses</span></div><div><b id="mc-rAcc"></b><span>First try</span></div></div>'
+'<ol id="mc-how"><li>Tap the map once to zoom in.</li><li>Tap the country you were asked for.</li><li>Wrong? The right one flashes. Tap it to move on.</li></ol>'
+'<div class="mc-modes" id="mc-modes"></div><button id="mc-go" type="button">Start</button><div id="mc-best"></div></div></div></div>';
var CSS='.mc{--mc-sea:#d6e6f2;--mc-land:#f4f0e6;--mc-edge:#8f9aa3;--mc-terr:#e3e3de;--mc-goal:#5b5bd6;--mc-miss:#e2a13a;flex:1;min-height:0;display:flex;flex-direction:column;border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--mc-sea)}'
+'@media (prefers-color-scheme:dark){.mc{--mc-sea:#0e1b28;--mc-land:#2b3640;--mc-edge:#5d6b77;--mc-terr:#1f2830;--mc-goal:#8a8aff;--mc-miss:#c98a2b}}'
+'.mc-hud{background:var(--surface);border-bottom:1px solid var(--line);padding:8px 12px;display:flex;align-items:center;gap:10px;min-height:58px}.mc-find{flex:1;min-width:0}'
+'.mc-lbl{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}#mc-target{font-family:var(--display);font-size:21px;font-weight:700;line-height:1.15;overflow-wrap:anywhere}'
+'.mc-stats{text-align:right;white-space:nowrap}#mc-timer{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}#mc-count{font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}'
+'.mc-stage{position:relative;flex:1;min-height:0}#mc-map{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:manipulation;user-select:none;-webkit-user-select:none}'
+'#mc-map path,#mc-map circle{vector-effect:non-scaling-stroke}.mc-terr{fill:var(--mc-terr);stroke:var(--mc-edge);stroke-width:.4;pointer-events:none}'
+'.mc-c{fill:var(--mc-land);stroke:var(--mc-edge);stroke-width:.7;cursor:pointer}circle.mc-c{stroke-width:1.2;fill-opacity:.85}'
+'.mc-c.done{fill:#3fa873}.mc-c.missed{fill:var(--mc-miss)}.mc-c.bad{fill:#d9483b}.mc-c.goal{fill:var(--mc-goal);animation:mcpulse .7s ease-in-out infinite alternate}@keyframes mcpulse{from{fill-opacity:1}to{fill-opacity:.45}}'
+'#mc-toast{position:absolute;left:50%;top:10px;transform:translateX(-50%);max-width:92%;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:14px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.18);opacity:0;pointer-events:none;transition:opacity .15s}#mc-toast.on{opacity:1}#mc-toast b{color:var(--bad)}#mc-toast i{font-style:normal;font-weight:700;color:var(--mc-goal)}'
+'#mc-bar{position:absolute;left:0;right:0;bottom:0;padding:10px 12px;display:flex;justify-content:space-between;gap:8px;pointer-events:none}#mc-bar button{pointer-events:auto;background:var(--surface);border:1px solid var(--line);border-radius:999px;padding:10px 16px;font-size:14px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)}#mc-bar button[hidden]{display:none}'
+'#mc-hint{position:absolute;left:0;right:0;bottom:62px;text-align:center;font-size:13px;color:var(--muted);pointer-events:none}'
+'#mc-sheet{position:absolute;inset:0;background:rgba(10,14,30,.35);display:flex;align-items:center;justify-content:center;padding:12px;z-index:5;overflow:auto}#mc-sheet[hidden]{display:none}'
+'.mc-card{background:var(--surface);border:1px solid var(--line);border-radius:16px;padding:18px;width:100%;max-width:380px;max-height:100%;overflow:auto;box-shadow:0 10px 30px rgba(0,0,0,.25)}.mc-card h2{margin:0 0 4px;font-family:var(--display);font-size:26px}.mc-card p{margin:0 0 12px;color:var(--muted);font-size:14px}.mc-card ol{margin:0 0 14px;padding-left:20px;font-size:14px}'
+'.mc-modes{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}.mc-modes button{background:transparent;border:1px solid var(--line);border-radius:999px;padding:7px 12px;font-size:13px;cursor:pointer}.mc-modes button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}'
+'#mc-go{width:100%;background:var(--accent);color:var(--accent-ink);border:0;border-radius:12px;padding:14px;font-size:17px;font-weight:700;cursor:pointer}#mc-go:disabled{opacity:.5}#mc-best{font-size:13px;color:var(--muted);text-align:center;margin-top:10px;min-height:18px}'
+'.mc-res{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:14px;text-align:center}.mc-res[hidden]{display:none}.mc-res div{border:1px solid var(--line);border-radius:10px;padding:8px 4px}.mc-res b{display:block;font-size:18px;font-variant-numeric:tabular-nums}.mc-res span{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.06em}'
+'@media (prefers-reduced-motion:reduce){.mc-c.goal{animation:none}#mc-toast{transition:none}}';
var isOpen=false,rows=null,navEl=null;
function takeOver(nav,on){
  nav.textContent="";nav.style.display=on?"none":"";
  var s=document.getElementById("shell");if(s)s.classList.toggle("wide",on);
  var tab=on&&document.querySelector('.app[aria-pressed="true"]');if(tab&&tab.scrollIntoView)tab.scrollIntoView({block:"nearest",inline:"nearest"});
}
function ready(){
  C=[];els={};marks={};gap={};draw(rows);modeButtons();showBest();
  if(S.running&&S.order.length){resume()}else{S.running=false;setView(home());hud()}
}
window.MapClick={
  open:function(nav,main){
    if(isOpen)return;isOpen=true;navEl=nav;takeOver(nav,true);
    if(!document.getElementById('mc-css')){var st=document.createElement('style');st.id='mc-css';st.textContent=CSS;document.head.appendChild(st)}
    main.textContent='';var root=document.createElement('div');root.className='mc';root.innerHTML=HTML;main.appendChild(root);
    svg=$('map');view=null;zoomed=false;anim=null;bind();window.addEventListener('resize',onResize);
    if(rows)return ready();
    fetch('mapclick.json?v=1').then(function(r){return r.json()}).then(function(d){rows=d;if(isOpen)ready()})
      .catch(function(){if(isOpen){$('sSub').textContent='The map could not be loaded. Reload the page to try again.';$('go').disabled=true}});
  },
  close:function(){
    if(!isOpen)return;isOpen=false;
    if(S.running)S.elapsed=performance.now()-t0;
    if(anim)cancelAnimationFrame(anim.id);anim=null;clearTimeout(toastT);
    window.removeEventListener('resize',onResize);takeOver(navEl,false);svg=null;
  }
};
})();

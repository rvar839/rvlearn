/* Alpha Runner and Letter Zoo: two capital-letter games for a young child, played with a grown-up who presses
   "Got it" when the child says the letter. Each fills the whole play area (the category rail is hidden while one is open).
   Everything is kept in this browser's local storage: ar-save (Alpha Runner), lz-save (Letter Zoo), ag-day (days in a
   row either was played) and ag-snd (Letter Zoo's sound on or off). */
(function(){
"use strict";
var ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/* The same pictures Vayu Learn uses as memory helpers: picture, word, which letter of the word to light up. */
var WORD={A:["🍎","Apple"],B:["🐻","Bear"],C:["🐱","Cat"],D:["🐶","Dog"],E:["🐘","Elephant"],F:["🐟","Fish"],G:["🦒","Giraffe"],H:["🏠","House"],
  I:["🍦","Ice cream"],J:["🧃","Juice"],K:["🪁","Kite"],L:["🦁","Lion"],M:["🌙","Moon"],N:["👃","Nose"],O:["🍊","Orange"],P:["🐧","Penguin"],
  Q:["👑","Queen"],R:["🚀","Rocket"],S:["🐍","Snake"],T:["🐢","Turtle"],U:["☂️","Umbrella"],V:["🎻","Violin"],W:["🐳","Whale"],X:["🦊","Fox",2],
  Y:["🪀","Yo-yo"],Z:["🦓","Zebra"]};
/* Letter Zoo: one animal to hatch per letter. */
var ZOO={A:["🐊","Alligator"],B:["🐻","Bear"],C:["🐱","Cat"],D:["🐶","Dog"],E:["🐘","Elephant"],F:["🦊","Fox"],G:["🦒","Giraffe"],H:["🦛","Hippo"],
  I:["🦎","Iguana"],J:["🐆","Jaguar"],K:["🐨","Koala"],L:["🦁","Lion"],M:["🐵","Monkey"],N:["🦉","Night owl"],O:["🐙","Octopus"],P:["🐧","Penguin"],
  Q:["🐝","Queen bee"],R:["🐰","Rabbit"],S:["🐍","Snake"],T:["🐢","Turtle"],U:["🦄","Unicorn"],V:["🦅","Vulture"],W:["🐳","Whale"],X:["🐟","X-ray fish"],
  Y:["🐃","Yak"],Z:["🦓","Zebra"]};

/* ---------- shared helpers ---------- */
function h(tag,attrs){
  var el=document.createElement(tag),i,k;
  if(attrs)for(k in attrs){
    if(k==="text")el.textContent=attrs[k];
    else if(k.slice(0,2)==="on")el.addEventListener(k.slice(2),attrs[k]);
    else if(attrs[k]!=null&&attrs[k]!==false)el.setAttribute(k,attrs[k]);
  }
  for(i=2;i<arguments.length;i++){var c=arguments[i];if(c==null||c===false)continue;el.appendChild(typeof c==="string"?document.createTextNode(c):c);}
  return el;
}
function load(k){try{var v=JSON.parse(localStorage.getItem(k));return v&&typeof v==="object"&&!Array.isArray(v)?v:{};}catch(e){return {};}}
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function counts(o,max){var out={};if(o&&typeof o==="object")ABC.forEach(function(L){var n=+o[L];if(isFinite(n)&&n>0)out[L]=Math.min(max,n);});return out;}
function calm(){return !document.body.animate||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);}
/* I, J and Q are drawn the same way as in Vayu Learn so they cannot be misread. */
var GLYPH={
  J:['<svg viewBox="-4 0 58 70" stroke-width="13"><path d="M12 6.5H54M34 6.5V44A15.5 15.5 0 0 1 3 44"/></svg>',".58em",".7em","0"],
  Q:['<svg viewBox="0 0 70 80" stroke-width="13"><circle cx="35" cy="35" r="28.5"/><path d="M38 42 62 76" stroke-width="12"/></svg>',".7em",".8em","-.1em"]
};
function glyph(L){
  if(L==="I")return h("span",{class:"gi"});
  var g=GLYPH[L];if(!g)return L;
  var sp=h("span",{class:"gs",style:"width:"+g[1]+";height:"+g[2]+";vertical-align:"+g[3]});sp.innerHTML=g[0];return sp;
}
/* Letter, picture and caption, as in Vayu Learn's memory helper. */
function pictureOf(L,d,lead){
  var i=d[2]||0,w=d[1];
  return [h("div",{class:"lmn"},h("div",{class:"lbig","aria-label":L},glyph(L)),h("div",{class:"lpic","aria-hidden":"true",text:d[0]})),
    h("div",{class:"lcap"},(lead||"")+L+(i?" is in ":" is for "),w.slice(0,i),h("b",{text:w.charAt(i)}),w.slice(i+1))];
}
/* Days in a row that either game was played. */
var day=load("ag-day");
function dayKey(d){return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();}
function yesterday(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);}
function dayTick(){
  var t=dayKey(new Date());if(day.d===t)return;
  day={d:t,n:day.d===dayKey(yesterday())?(+day.n||0)+1:1};store("ag-day",day);
}
function dayText(){
  var live=day.d===dayKey(new Date())||day.d===dayKey(yesterday());
  return live&&day.n>0?" · 🔥 "+day.n+(day.n===1?" day":" days"):"";
}
/* Sound (Letter Zoo only; Alpha Runner is silent): short beeps made on the spot, and the browser's voice to say the
   letter. One switch turns both off. */
var sndOn=true,AC=null;
try{sndOn=localStorage.getItem("ag-snd")!=="0";}catch(e){}
function ac(){
  if(!sndOn)return null;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();}catch(e){AC=null;}
  return AC;
}
function tone(f,at,dur,type,vol,f2){
  var a=ac();if(!a)return;
  try{
    var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+at;
    o.type=type||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
    g.gain.setValueAtTime(vol||.07,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
    o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.03);
  }catch(e){}
}
var sfx={
  coin:function(){tone(988,0,.08);tone(1319,.08,.28);},
  dash:function(){tone(300,0,.25,"triangle",.07,950);},
  smash:function(){tone(170,0,.2,"sawtooth",.1,60);},
  crash:function(){tone(240,0,.55,"sawtooth",.12,45);tone(90,.05,.3,"square",.08,50);},
  tick:function(at){tone(1700,at||0,.035,"square",.05);},
  pop:function(){tone(380,0,.18,"sine",.14,1000);tone(1047,.16,.1);tone(1319,.26,.25);},
  gold:function(){[784,988,1175,1568].forEach(function(f,i){tone(f,.16+i*.09,.2,"triangle",.09);});},
  nope:function(){tone(330,0,.18,"triangle",.09,220);},
  win:function(){[523,659,784,1047,784,1047,1319].forEach(function(f,i){tone(f,i*.13,i===6?.6:.16,"square",.07);});}
};
function say(text){
  if(!sndOn||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
  try{window.speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.rate=.85;u.pitch=1.15;window.speechSynthesis.speak(u);}catch(e){}
}
function hush(){try{if(window.speechSynthesis)window.speechSynthesis.cancel();}catch(e){}}
function soundButton(redraw){
  return h("button",{class:"quiet",type:"button",text:sndOn?"🔊 Sound on":"🔇 Sound off",onclick:function(){
    sndOn=!sndOn;try{localStorage.setItem("ag-snd",sndOn?"1":"0");}catch(e){}
    if(sndOn)sfx.coin();else hush();
    redraw();
  }});
}
/* Confetti over the page (used by Letter Zoo; Alpha Runner draws its own inside the canvas). */
var CONF=["#f5b301","#ff5e7a","#4a8df0","#35b56f","#b46bff","#ff8a3d"];
function burst(x,y,n,reach){
  if(calm())return;
  var f=document.getElementById("gfx");if(!f){f=document.createElement("div");f.id="gfx";document.body.appendChild(f);}
  for(var i=0;i<n;i++){(function(i){
    var p=document.createElement("i"),a=Math.random()*Math.PI*2,d=reach*(.35+Math.random()*.75),star=i%3===0;
    if(star){p.textContent="★";p.style.color=CONF[i%CONF.length];p.style.fontSize=(16+Math.random()*18)+"px";}
    else{p.style.width=p.style.height=(7+Math.random()*7)+"px";p.style.background=CONF[i%CONF.length];p.style.borderRadius=i%2?"50%":"2px";}
    f.appendChild(p);
    var ex=x+Math.cos(a)*d,ey=y+Math.sin(a)*d*.8-reach*.25;
    p.animate([{transform:"translate("+x+"px,"+y+"px) scale(.3) rotate(0deg)",opacity:1},
      {transform:"translate("+ex+"px,"+ey+"px) scale(1.1) rotate(200deg)",opacity:1,offset:.55},
      {transform:"translate("+ex+"px,"+(ey+reach*.7)+"px) scale(.7) rotate(420deg)",opacity:0}],
      {duration:900+Math.random()*500,easing:"cubic-bezier(.15,.7,.4,1)"}).onfinish=function(){p.remove();};
  })(i);}
}
function centre(el){var r=el.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];}
/* A full-size game: hide the category rail and use the wide layout. */
function takeOver(nav,on){
  nav.textContent="";nav.style.display=on?"none":"";
  var s=document.getElementById("shell");if(s)s.classList.toggle("wide",on);
  var tab=on&&document.querySelector('.app[aria-pressed="true"]');if(tab&&tab.scrollIntoView)tab.scrollIntoView({block:"nearest",inline:"nearest"});
}
function typing(ev){var t=ev.target;return ev.metaKey||ev.ctrlKey||ev.altKey||(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));}

/* =====================================================================================================================
   ALPHA RUNNER
   A boy runs to the right. A brick wall with a letter on it comes toward him; he has 8 seconds (or 6, 4, 3 or 2, picked
   under the game) to say the letter. "Got it" makes him sprint and smash through the wall. If nobody presses it in time
   (or "Not yet" is pressed) he hits the wall, the letter is shown with its picture, and the run starts again from zero
   with that letter coming back second. Smashing all 26 in one run wins: an animal (dragon, eagle or unicorn) flies in,
   he climbs on, they fight a villain (Space or a tap throws a fireball; they also fly on their own) and fly away.
   Pictures put in the folders runner/creatures and runner/villains replace the drawn animal and villain, a different one
   each win (see PICS below). The victory scene always plays, even when the device asks for reduced motion (only the confetti and shaking are dropped).
   This game is silent: no sound effects and no voice.
   ===================================================================================================================== */
var Runner=(function(){
  var nav,main,isOpen=false,cv,ctx,wrap,ov,statEl,tilesEl,actEl,optEl,W=0,H=0,dpr=1,raf=0,lastT=0,paused=false,g=null;
  var SECS=[2,3,4,6,8];
  var sv=load("ar-save");
  sv={best:Math.max(0,Math.min(26,+sv.best||0)),wins:Math.max(0,+sv.wins||0),miss:counts(sv.miss,9),T:SECS.indexOf(sv.T)>=0?sv.T:8,pet:typeof sv.pet==="string"?sv.pet:"",vil:typeof sv.vil==="string"?sv.vil:"",
    last:ABC.indexOf(sv.last)>=0?sv.last:null};
  function save(){store("ar-save",sv);}
  /* Letters in random order, ones he has hit before leaning earlier, and the one that ended the last run second. */
  function order(){
    var a=ABC.map(function(L){return [Math.random()-Math.min(3,sv.miss[L]||0)*.12,L];}).sort(function(x,y){return x[0]-y[0];}).map(function(x){return x[1];});
    if(sv.last){a.splice(a.indexOf(sv.last),1);a.splice(1,0,sv.last);}
    return a;
  }
  function fresh(mode){return {mode:mode,order:order(),i:0,brick:null,wait:1.2,scroll:0,t:0,run:0,parts:[],floats:[],jump:-1,ct:0,shake:0,got:{},hit:null,shown:false,sp:0,w:null};}

  /* sizes, all from the canvas size */
  function GY(){return Math.round(H*.8);}
  function RX(){return Math.max(56,W*.2);}
  function RS(){return Math.min(H*.3,150)/100;}
  function BH(){return Math.min(H*.44,220);}
  function BW(){return BH()*.82;}
  function gap(){return Math.min(1,sv.T*.25);}   /* the pause between walls; the rest of the time the wall is on its way */
  function baseSpeed(){return Math.max(50,(W+10-RX()-RS()*22)/(sv.T-gap()));}

  function smash(b){
    var x=b.x,y=GY()-BH(),bw=BW(),bh=BH(),i;
    for(i=0;i<18;i++)g.parts.push({x:x+Math.random()*bw,y:y+Math.random()*bh,vx:120+Math.random()*420,vy:-520*Math.random()-80,r:Math.random()*6,vr:(Math.random()-.5)*14,
      s:bh*(.07+Math.random()*.09),c:i%3?"#d9573b":"#b8432b",life:1.4,k:"b"});
    for(i=0;i<12;i++)g.parts.push({x:x+bw/2,y:y+bh/2,vx:(Math.random()-.5)*700,vy:-650*Math.random()-150,r:0,vr:(Math.random()-.5)*10,
      s:18+Math.random()*20,c:CONF[i%CONF.length],life:1.3,k:"s"});
    g.floats.push({t:b.L+"!",x:x+bw/2,y:y+bh*.3,life:1.3});
    g.got[b.L]=1;g.i++;g.jump=0;g.brick=null;g.wait=gap();
    if(sv.miss[b.L]){sv.miss[b.L]-=.5;if(sv.miss[b.L]<=0)delete sv.miss[b.L];}
    if(sv.last===b.L)sv.last=null;
    if(g.i>sv.best)sv.best=g.i;
    if(g.i%5===0&&g.i<26)g.floats.push({t:g.i+" in a row! 🔥",x:W/2,y:H*.32,life:1.8,big:1});
    if(g.i>=26){g.mode="win";g.ct=0;sv.wins++;sv.last=null;startWin();}
    save();hud();
  }
  function crash(b){
    g.mode="crash";g.ct=0;g.shown=false;g.hit=b.L;if(!calm())g.shake=.4;
    sv.miss[b.L]=Math.min(9,(sv.miss[b.L]||0)+1);sv.last=b.L;save();
    for(var i=0;i<6;i++)g.parts.push({x:RX()+RS()*20,y:GY()-RS()*80,vx:(Math.random()-.5)*400,vy:-400*Math.random()-100,r:0,vr:5,s:16+Math.random()*10,c:"#ffd84d",life:.9,k:"s"});
    hud();
  }
  /* ---------- the victory scene. Phases: 0 the animal flies in and lands, 1 he jumps on, 2 they take off, 3 the villain
     arrives and is hit by six fireballs, 4 the villain tumbles away, 5 they fly off and the trophy card appears. ---------- */
  var PETS=[{k:"dragon",n:"dragon",e:"🐉"},{k:"eagle",n:"eagle",e:"🦅"},{k:"unicorn",n:"unicorn",e:"🦄"}],VILS=[{k:"villain",n:"",e:"🦹‍♂️"}];
  /* PICS: picture files in runner/creatures and runner/villains (png, jpg, webp, gif or svg). The list of files is read
     from the site's GitHub repository each time the game opens (at most every five minutes) and remembered, so a picture
     added to a folder shows up by itself. When a folder has three or more pictures they are used instead of the drawn ones; with
     one or two, the drawn ones stay in the mix. A different one comes each win. A file name made of words ("ice-dragon.png") is used as the name on screen; other names are not shown. */
  var REPO="rvar839/rvlearn",pics={creatures:[],villains:[]};
  function picName(f){var n=f.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ").trim().toLowerCase();return /^[a-z]+( [a-z]+){0,3}$/.test(n)&&!/^(img|image|photo|pic|picture|download|untitled|screenshot|file|creature|villain)\b/.test(n)?n:"";}
  function usePics(paths){
    ["creatures","villains"].forEach(function(kind){
      var have={};pics[kind].forEach(function(o){have[o.k]=o;});
      pics[kind]=paths.filter(function(q){return q.indexOf("runner/"+kind+"/")===0;}).map(function(q){
        if(have[q])return have[q];
        var o={k:q,n:picName(q.split("/").pop()),img:new Image()};
        o.img.src=q.split("/").map(encodeURIComponent).join("/");return o;});
    });
  }
  function loadPics(){
    var c=load("ar-pics"),list=Array.isArray(c.list)?c.list.filter(function(q){return typeof q==="string";}):[];
    usePics(list);
    if(!window.fetch||Date.now()-(+c.at||0)<3e5)return;
    fetch("https://api.github.com/repos/"+REPO+"/git/trees/main?recursive=1").then(function(r){return r.ok?r.json():null;}).then(function(j){
      if(!j||!Array.isArray(j.tree))return;
      var l=j.tree.filter(function(e){return e.type==="blob"&&/^runner\/(creatures|villains)\/[^\/]+\.(png|jpe?g|webp|gif|svg)$/i.test(e.path);}).map(function(e){return e.path;});
      store("ar-pics",{at:Date.now(),list:l});usePics(l);
    }).catch(function(){});
  }
  function ready(o){return o.img&&o.img.complete&&o.img.naturalWidth>0;}
  function choose(kind,drawn,last){
    var a=pics[kind].filter(ready);if(a.length<3)a=a.concat(drawn);
    var c=a.filter(function(o){return o.k!==last;});if(!c.length)c=a;
    return c[Math.floor(Math.random()*c.length)];
  }
  function an(n){return (/^[aeiou]/.test(n)?"an ":"a ")+n;}
  function petSize(){return Math.min(BH()*.9,W*.36);}
  function ease(u){u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);}
  function startWin(){
    var p=choose("creatures",PETS,sv.pet),v=choose("villains",VILS,sv.vil);
    sv.pet=p.k;sv.vil=v.k;
    g.w={pet:p,vil:v,ph:0,t:0,ax:W+300,ay:H*.1,vx:W+300,vy:H*.36,vr:0,vs:1,hp:6,balls:[],auto:0,cool:0,flash:0};
    g.floats.push({t:"He found "+(p.n?an(p.n):"a new friend")+"!",x:W/2,y:H*.3,life:2.4,big:1});
  }
  function fire(){var w=g.w;if(w.hp-w.balls.length<=0)return;w.cool=.16;w.balls.push({x:w.ax+petSize()*.45,y:w.ay});}
  function shoot(){var w=g.w;if(!w||w.ph!==3||w.t<1||w.cool>0)return;fire();}
  function stepWin(dt){
    var w=g.w,S=petSize(),LX=RX()+S*.95,LY=GY()-S*.42,FX=W*.28,FY=H*.44,u,i;
    w.t+=dt;if(w.cool>0)w.cool-=dt;if(w.flash>0)w.flash-=dt;
    function nextPh(){w.ph++;w.t=0;hud();}
    if(w.ph===0){u=ease(w.t/1.4);w.ax=W+S+(LX-W-S)*u;w.ay=H*.1+(LY-H*.1)*u;if(w.t>2)nextPh();}
    else if(w.ph===1){w.ax=LX;w.ay=LY;if(w.t>.8)nextPh();}
    else if(w.ph===2){u=ease(w.t/1.2);w.ax=LX+(FX-LX)*u;w.ay=LY+(FY-LY)*u;g.scroll+=520*u*dt;
      if(w.t>1.2){nextPh();g.floats.push({t:w.vil.n?"Oh no, "+an(w.vil.n)+"!":"Oh no, a villain!",x:W/2,y:H*.2,life:2,big:1});}}
    else if(w.ph===3){
      w.ax=FX;w.ay=FY+Math.sin(g.t*5)*6;g.scroll+=520*dt;
      w.vx=W+S+(W*.78-W-S)*ease(w.t);w.vy=H*.36+Math.sin(g.t*3)*H*.04;
      if(w.t>1){w.auto-=dt;if(w.auto<=0){w.auto=.8;fire();}}
      for(i=w.balls.length-1;i>=0;i--){
        var b=w.balls[i];b.x+=Math.max(700,W*1.2)*dt;
        if(b.x>=w.vx-S*.3){
          w.balls.splice(i,1);w.hp--;w.flash=.25;g.shake=.15;
          for(var k=0;k<8;k++)g.parts.push({x:w.vx,y:w.vy,vx:(Math.random()-.5)*600,vy:-500*Math.random()-100,r:0,vr:8,s:14+Math.random()*16,c:CONF[k%CONF.length],life:1,k:"s"});
        }
      }
      if(w.hp<=0){nextPh();w.balls=[];g.floats.push({t:"He beat the "+(w.vil.n||"villain")+"!",x:W/2,y:H*.22,life:2.6,big:1});}
    }
    else if(w.ph===4){w.ay=FY+Math.sin(g.t*5)*6;g.scroll+=520*dt;w.vr+=14*dt;w.vx+=W*.12*dt;w.vy+=H*1.5*w.t*dt;w.vs=Math.max(.25,1-w.t*.45);if(w.t>1.8)nextPh();}
    else{g.scroll+=520*dt;w.ax+=W*(.15+w.t*.7)*dt;w.ay-=H*.22*dt;if(!g.shown&&w.t>1.9){g.shown=true;g.cardAt=g.ct;overlay();}}
  }
  function step(dt){
    g.t+=dt;
    var sp=0;
    if(g.mode==="run"){
      var b=g.brick;sp=baseSpeed();
      if(!b){g.wait-=dt;if(g.wait<=0){g.brick={L:g.order[g.i],x:W+10,state:"coming"};hud();}}
      else{
        if(b.state!=="coming")sp=Math.max(W*1.3,sp*7);
        b.x-=sp*dt;
        if(b.x<=RX()+RS()*22){if(b.state==="got")smash(b);else crash(b);}
      }
      g.scroll+=sp*dt;g.run+=dt*(sp>baseSpeed()*2?26:11);
    }else if(g.mode==="ready"){g.scroll+=40*dt;g.run+=dt*9;}
    else{
      g.ct+=dt;
      if(g.mode==="crash"&&!g.shown&&g.ct>.9){g.shown=true;overlay();}
      if(g.mode==="win"){
        if(g.w)stepWin(dt);else if(!g.shown&&g.ct>1.2){g.shown=true;g.cardAt=g.ct;overlay();}
        if(!calm()&&(!g.w||g.w.ph>=4)&&Math.random()<dt*40)g.parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*120,vy:60+Math.random()*120,r:0,vr:(Math.random()-.5)*10,s:10+Math.random()*14,c:CONF[Math.floor(Math.random()*CONF.length)],life:3,k:Math.random()<.3?"s":"b"});
      }
    }
    g.sp=sp;
    if(g.jump>=0){g.jump+=dt;if(g.jump>.5)g.jump=-1;}
    if(g.shake>0)g.shake-=dt;
    g.parts=g.parts.filter(function(p){p.life-=dt;p.vy+=1500*dt*(g.mode==="win"&&p.vy>0?.05:1);p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;return p.life>0&&p.y<H+40;});
    g.floats=g.floats.filter(function(f){f.life-=dt;f.y-=50*dt;return f.life>0;});
  }

  /* ---------- drawing ---------- */
  var THEMES=[
    {a:"#7cc8ff",b:"#dff3ff",h1:"#a9dd8f",h2:"#6dbb5c",g:"#e8c383",gt:"#58b04a",orb:"#ffd84d",night:0},
    {a:"#4aa8ff",b:"#c9ecff",h1:"#9bd8cb",h2:"#4fae9a",g:"#f0d9a0",gt:"#3fb5a0",orb:"#fff3a0",night:0},
    {a:"#ff9a6b",b:"#ffe3b0",h1:"#e0a07f",h2:"#b8604f",g:"#d9a066",gt:"#c9703f",orb:"#ff5e3a",night:0},
    {a:"#3a2a6e",b:"#b06aa8",h1:"#6a58a0",h2:"#3c2f6a",g:"#6b5a8e",gt:"#a98be0",orb:"#fff1c9",night:1},
    {a:"#0b1030",b:"#28306a",h1:"#2c3a78",h2:"#1a2450",g:"#3a4270",gt:"#6fd3e8",orb:"#f2f4ff",night:1}];
  function mod(a,n){return ((a%n)+n)%n;}
  function rr(x,y,w,hh,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+hh,r);ctx.arcTo(x+w,y+hh,x,y+hh,r);ctx.arcTo(x,y+hh,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  function letter(L,cx,cy,size,col){
    ctx.save();ctx.fillStyle=col;ctx.strokeStyle=col;
    if(L==="I"){
      var w=.46*size,hh=.7*size,x=cx-w/2,y=cy-hh/2;
      ctx.fillRect(x,y,w,hh*.17);ctx.fillRect(x,y+hh*.83,w,hh*.17);ctx.fillRect(cx-w*.15,y,w*.3,hh);
    }else if(L==="J"&&window.Path2D){
      var k=.7*size/70;ctx.translate(cx-.29*size+4*k,cy-.35*size);ctx.scale(k,k);ctx.lineWidth=13;ctx.stroke(new Path2D("M12 6.5H54M34 6.5V44A15.5 15.5 0 0 1 3 44"));
    }else if(L==="Q"&&window.Path2D){
      var q=.8*size/80;ctx.translate(cx-.35*size,cy-.35*size);ctx.scale(q,q);ctx.lineWidth=13;ctx.beginPath();ctx.arc(35,35,28.5,0,Math.PI*2);ctx.stroke();
      ctx.lineWidth=12;ctx.stroke(new Path2D("M38 42 62 76"));
    }else{
      ctx.font="700 "+size+'px "Bricolage Grotesque","Segoe UI",system-ui,sans-serif';ctx.textAlign="center";ctx.textBaseline="alphabetic";
      ctx.fillText(L,cx,cy+size*.35);
    }
    ctx.restore();
  }
  function star(x,y,s,col,rot){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=col;ctx.beginPath();
    for(var i=0;i<10;i++){var a=i*Math.PI/5-Math.PI/2,r=i%2?s*.22:s*.5;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
    ctx.closePath();ctx.fill();ctx.restore();
  }
  /* o places him somewhere other than the track: {x,y} are his feet, ride sits him on the animal. */
  function drawBoy(o){
    o=o||{};
    var s=RS()*(o.x!=null?.85:1),x=o.x!=null?o.x:RX(),y=o.y!=null?o.y:GY(),p=g.run,down=g.mode==="crash",won=g.mode==="win",jy=0,INK="#141b2d";
    if(g.jump>=0&&!won){var jt=g.jump/.5;jy=4*jt*(1-jt)*s*46;}
    if(won&&o.x==null)jy=Math.abs(Math.sin(g.t*6))*s*30;
    ctx.save();ctx.translate(x,y);
    if(o.x==null){ctx.fillStyle="rgba(0,0,0,.18)";ctx.beginPath();ctx.ellipse(0,3*s,(26-jy/(s*4))*s,5*s,0,0,Math.PI*2);ctx.fill();}
    ctx.translate(0,-jy);ctx.scale(s,s);
    if(down){var f=Math.min(1,g.ct/.35);ctx.translate(-26*f,0);ctx.rotate(-1.35*f);}
    else ctx.rotate(won?0:.13);
    ctx.lineCap="round";ctx.lineJoin="round";
    var sw=down?.2:o.ride?1.2:won?.25:Math.sin(p),sw2=down?-.3:o.ride?1:won?-.25:Math.sin(p+Math.PI);
    /* cape */
    var fl=Math.sin(g.t*14)*5;
    ctx.fillStyle="#ffc93c";ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-6,-76);ctx.quadraticCurveTo(-30,-70+fl,-46,-52+fl);ctx.lineTo(-38,-40-fl);ctx.quadraticCurveTo(-22,-50,-8,-48);ctx.closePath();ctx.fill();ctx.stroke();
    /* legs */
    function leg(a,col){
      var len=40-Math.max(0,a)*8,fx=Math.sin(a)*len,fy=-42+Math.cos(a)*len;
      ctx.strokeStyle=col;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(0,-42);ctx.lineTo(fx,fy);ctx.stroke();
      ctx.fillStyle="#f2f4fa";ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(fx+5,fy+1,9,5,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    leg(sw2*.9,"#22347a");leg(sw*.9,"#2f43c4");
    /* back arm */
    function arm(a){ctx.strokeStyle="#c98a5a";ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(1,-68);ctx.lineTo(1+Math.sin(a)*22,-68+Math.cos(a)*20);ctx.stroke();}
    arm(won?2.6:sw*1.1);
    /* body */
    ctx.fillStyle="#e23b3b";ctx.strokeStyle=INK;ctx.lineWidth=2.5;rr(-12,-78,25,40,9);ctx.fill();ctx.stroke();
    ctx.fillStyle="#ffc93c";star(1,-58,14,"#ffc93c",0);
    arm(o.ride?1.3:won?-2.6:sw2*1.1);
    /* head */
    ctx.fillStyle="#c98a5a";ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(3,-93,16,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle="#2a1b12";ctx.beginPath();ctx.arc(3,-93,16,Math.PI*1.02,Math.PI*1.95);ctx.quadraticCurveTo(6,-102,-13,-95);ctx.closePath();ctx.fill();
    ctx.strokeStyle=INK;ctx.fillStyle=INK;ctx.lineWidth=2.2;
    if(down){ctx.beginPath();ctx.moveTo(7,-97);ctx.lineTo(13,-91);ctx.moveTo(13,-97);ctx.lineTo(7,-91);ctx.stroke();ctx.beginPath();ctx.arc(9,-83,3,0,Math.PI*2);ctx.stroke();}
    else{ctx.beginPath();ctx.arc(10,-94,2.4,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(8,-88,5,.1,Math.PI*.8);ctx.stroke();}
    ctx.restore();
    if(down&&!calm()){for(var i=0;i<3;i++){var a=g.t*5+i*2.1;star(x-s*90+Math.cos(a)*s*26,y-s*42+Math.sin(a)*s*9,s*22,"#ffd84d",a);}}
  }
  function emoji(ch,x,y,size,flip,rot){
    ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(flip)ctx.scale(-1,1);
    ctx.font=size+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#141b2d";ctx.fillText(ch,0,0);
    ctx.restore();
  }
  /* An animal or villain: its picture, fitted inside a square of the given size, or the drawn emoji. */
  function figure(o,x,y,size,flip,rot){
    if(!ready(o)){emoji(o.e||"⭐",x,y,size,flip,rot);return;}
    var k=size/Math.max(o.img.naturalWidth,o.img.naturalHeight),iw=o.img.naturalWidth*k,ih=o.img.naturalHeight*k;
    ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);ctx.drawImage(o.img,-iw/2,-ih/2,iw,ih);ctx.restore();
  }
  function drawWin(){
    var w=g.w,S=petSize(),ax=w.ax,ay=w.ay,seatX=ax-S*.02,seatY=ay-S*.12,i;
    if(w.ph===3||w.ph===4){
      var hitx=w.flash>0?(Math.random()-.5)*16:0;
      if(w.ph===3){
        ctx.fillStyle="#3d4258";[[0,0,.62,.2],[-.3,-.08,.32,.2],[.32,-.06,.3,.18]].forEach(function(e){ctx.beginPath();ctx.ellipse(w.vx+S*e[0],w.vy+S*(.42+e[1]),S*e[2],S*e[3],0,0,Math.PI*2);ctx.fill();});
      }
      ctx.globalAlpha=w.flash>0&&Math.floor(g.t*30)%2?.35:1;
      figure(w.vil,w.vx+hitx,w.vy,S*(ready(w.vil)?.95:.8)*w.vs,false,w.vr);
      ctx.globalAlpha=1;
      if(w.ph===3&&w.t>.8){
        var bw=S*.7,bx=w.vx-bw/2,by=w.vy-S*.62;
        ctx.fillStyle="#141b2d";rr(bx-3,by-3,bw+6,16,8);ctx.fill();
        for(i=0;i<6;i++){ctx.fillStyle=i<w.hp?"#ff4d4d":"#4a4f66";rr(bx+i*bw/6+1.5,by,bw/6-3,10,4);ctx.fill();}
      }
    }
    figure(w.pet,ax,ay,S,true,w.ph>=2?-.08:0);
    if(w.ph===0)drawBoy();
    else if(w.ph===1){var u=ease(w.t/.6);drawBoy({x:RX()+(seatX-RX())*u,y:GY()+(seatY-GY())*u-Math.sin(Math.PI*u)*S*.45,ride:u>.95});}
    else drawBoy({x:seatX,y:seatY,ride:true});
    w.balls.forEach(function(b){
      for(i=3;i>=0;i--){ctx.globalAlpha=i?.25:1;ctx.fillStyle=i?"#ff8a3d":"#ff5a1f";ctx.beginPath();ctx.arc(b.x-i*S*.09,b.y,S*(.1-i*.018),0,Math.PI*2);ctx.fill();}
      ctx.fillStyle="#ffe27a";ctx.beginPath();ctx.arc(b.x,b.y,S*.05,0,Math.PI*2);ctx.fill();
    });
    ctx.globalAlpha=1;
    if(w.ph===3&&w.t>1){
      ctx.font="700 "+Math.min(Math.max(16,H*.045),W/18)+'px "Bricolage Grotesque","Segoe UI",system-ui,sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.lineWidth=5;ctx.lineJoin="round";ctx.strokeStyle="#141b2d";ctx.strokeText("Tap or press Space to blast him!",W/2,H*.92);ctx.fillStyle="#fff";ctx.fillText("Tap or press Space to blast him!",W/2,H*.92);
    }
  }
  function draw(){
    var th=THEMES[Math.floor(Math.min(25,g.i)/6)%THEMES.length],gy=GY(),k,x,i;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
    ctx.save();
    if(g.shake>0)ctx.translate((Math.random()-.5)*14,(Math.random()-.5)*10);
    var sky=ctx.createLinearGradient(0,0,0,gy);sky.addColorStop(0,th.a);sky.addColorStop(1,th.b);ctx.fillStyle=sky;ctx.fillRect(-20,-20,W+40,gy+20);
    if(th.night){ctx.fillStyle="rgba(255,255,255,.85)";for(k=0;k<40;k++){ctx.globalAlpha=.4+.6*Math.abs(Math.sin(g.t*1.5+k));ctx.fillRect(mod(k*197.3,W),mod(k*83.7,gy*.7),2,2);}ctx.globalAlpha=1;}
    ctx.fillStyle=th.orb;ctx.beginPath();ctx.arc(W*.82,H*.2,Math.max(18,H*.07),0,Math.PI*2);ctx.fill();
    ctx.fillStyle=th.night?"rgba(255,255,255,.18)":"rgba(255,255,255,.9)";
    for(k=0;k<5;k++){
      x=mod(k*(W+240)/5-g.scroll*.06,W+240)-120;var cy=H*(.1+.075*(k%3)),cs=H*.04*(1+(k%2)*.4);
      [[0,0,2.2,1],[1.3,-.6,1.4,1],[-1.2,-.3,1.2,.8]].forEach(function(e){ctx.beginPath();ctx.ellipse(x+cs*e[0],cy+cs*e[1],cs*e[2],cs*e[3],0,0,Math.PI*2);ctx.fill();});
    }
    function hills(col,par,amp,wl,ph){
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-20,gy+2);
      for(var hx=-20;hx<=W+20;hx+=16){var u=(hx+g.scroll*par)/wl+ph;ctx.lineTo(hx,gy-amp*(.55+.3*Math.sin(u)+.15*Math.sin(u*2.3+1)));}
      ctx.lineTo(W+20,gy+2);ctx.closePath();ctx.fill();
    }
    hills(th.h1,.15,H*.3,170,1);hills(th.h2,.35,H*.17,110,4);
    ctx.fillStyle=th.g;ctx.fillRect(-20,gy,W+40,H-gy+20);
    ctx.fillStyle=th.gt;ctx.fillRect(-20,gy,W+40,Math.max(8,H*.025));
    ctx.fillStyle="rgba(0,0,0,.12)";for(x=-mod(g.scroll,90);x<W+20;x+=90)ctx.fillRect(x,gy+(H-gy)*.5,38,Math.max(4,H*.012));
    /* speed lines while sprinting */
    if(g.mode==="run"&&g.sp>baseSpeed()*2&&!calm()){ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=3;ctx.lineCap="round";
      for(k=0;k<9;k++){var ly=gy-H*.05-mod(k*71,H*.4),lx=mod(k*233-g.scroll*1.4,W+200)-100;ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx+70+k*6,ly);ctx.stroke();}}
    /* the wall */
    var b=g.brick;if(!b&&g.mode==="crash")b=g.lastBrick;
    if(g.brick)g.lastBrick=g.brick;
    if(b){
      var bw=BW(),bh=BH(),bx=b.x,by=gy-bh,rows=5,rh=bh/rows;
      ctx.fillStyle="rgba(0,0,0,.18)";ctx.beginPath();ctx.ellipse(bx+bw/2,gy+3,bw*.62,6,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#d9573b";rr(bx,by,bw,bh,8);ctx.fill();
      ctx.save();rr(bx,by,bw,bh,8);ctx.clip();ctx.strokeStyle="#f3c9a9";ctx.lineWidth=3;ctx.beginPath();
      for(i=1;i<rows;i++){ctx.moveTo(bx,by+i*rh);ctx.lineTo(bx+bw,by+i*rh);}
      for(i=0;i<rows;i++){for(k=(i%2?.5:1);k<3;k++){ctx.moveTo(bx+k*bw/3,by+i*rh);ctx.lineTo(bx+k*bw/3,by+(i+1)*rh);}}
      ctx.stroke();ctx.restore();
      ctx.strokeStyle="#141b2d";ctx.lineWidth=4;rr(bx,by,bw,bh,8);ctx.stroke();
      var pw=bw*.78,ph=bh*.66;
      ctx.fillStyle=b.state==="got"?"#bff2cf":"#fff8e6";ctx.strokeStyle="#141b2d";ctx.lineWidth=4;rr(bx+(bw-pw)/2,by+(bh-ph)/2,pw,ph,14);ctx.fill();ctx.stroke();
      letter(b.L,bx+bw/2,gy-bh/2,ph*.86,b.state==="got"?"#1c7c4a":"#141b2d");
    }
    if(g.mode==="win"&&g.w)drawWin();else drawBoy();
    g.parts.forEach(function(p){
      ctx.globalAlpha=Math.min(1,p.life*2);
      if(p.k==="s")star(p.x,p.y,p.s,p.c,p.r);
      else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);ctx.restore();}
    });
    ctx.globalAlpha=1;
    g.floats.forEach(function(f){
      ctx.globalAlpha=Math.min(1,f.life*1.6);
      var fs=f.big?Math.min(Math.max(26,H*.09),W/11):Math.max(34,BH()*.4);
      ctx.font="700 "+fs+'px "Bricolage Grotesque","Segoe UI",system-ui,sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.lineWidth=6;ctx.strokeStyle="#141b2d";ctx.lineJoin="round";ctx.strokeText(f.t,f.x,f.y);ctx.fillStyle=f.big?"#ffd84d":"#ffffff";ctx.fillText(f.t,f.x,f.y);
    });
    ctx.globalAlpha=1;
    ctx.restore();
  }
  function frame(now){
    raf=requestAnimationFrame(frame);
    var dt=Math.min(.05,(now-lastT)/1000||0);lastT=now;
    if(!W||!H)return;
    if(!paused)step(dt);
    draw();
  }
  function resize(){
    if(!wrap)return;
    var r=wrap.getBoundingClientRect(),ow=W;
    dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,Math.round(r.width));H=Math.max(1,Math.round(r.height));
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    if(g&&g.brick&&ow>1)g.brick.x*=W/ow;
    if(g)draw();
  }

  /* ---------- the page around the canvas ---------- */
  function hud(){
    if(!isOpen)return;
    statEl.textContent=(g.mode==="ready"?"":g.i+" / 26 · ")+"Best "+sv.best+(sv.wins?" · 🏆 "+sv.wins:"")+dayText();
    Array.prototype.forEach.call(tilesEl.children,function(t,i){
      var L=ABC[i];t.className="gt"+(g.got[L]?" ok":g.mode==="crash"&&g.hit===L?" no":"");
    });
    var live=g.mode==="run"&&!paused&&g.brick&&g.brick.state==="coming",fight=g.mode==="win"&&g.w&&g.w.ph===3;
    var bs=actEl.querySelectorAll("button");bs[0].disabled=!live;bs[1].disabled=!(live||fight);bs[1].lastChild.textContent=fight?"Blast!":"Got it!";
  }
  function card(){var c=h("div",{class:"arcard"});for(var i=0;i<arguments.length;i++)if(arguments[i])c.appendChild(arguments[i]);return c;}
  function goButton(text){return h("button",{class:"big know",type:"button",onclick:go},h("kbd",{text:"Space"}),text);}
  function overlay(){
    if(!isOpen)return;
    ov.textContent="";
    var c=null;
    if(paused)c=card(h("div",{class:"artitle",text:"Paused"}),goButton("Keep running"));
    else if(g.mode==="ready")c=card(h("div",{class:"arpic","aria-hidden":"true",text:"🏃"}),h("div",{class:"artitle",text:"Alpha Runner"}),
      h("div",{class:"hint",text:"A wall with a letter is coming. He says the letter, you press Got it, and the runner smashes through. Miss one and the run starts over. Smash all 26 to win."}),
      goButton("Start running"));
    else if(g.mode==="crash"&&g.shown){
      var pc=pictureOf(g.hit,WORD[g.hit],"");
      c=card(h("div",{class:"hint",text:"Bonk! That one was"}),pc[0],pc[1],
        h("div",{class:"hint",text:(g.i?"Smashed "+g.i+" this run":"No walls yet this run")+" · best "+sv.best+". "+g.hit+" comes back early next run."}),goButton("Try again"));
    }else if(g.mode==="win"&&g.shown)c=card(h("div",{class:"arpic","aria-hidden":"true",text:"🏆"}),h("div",{class:"artitle",text:"All 26 letters!"}),
      h("div",{class:"hint",text:"Every wall smashed in one run"+(g.w?", the "+(g.w.vil.n||"villain")+" beaten, and away on "+(g.w.pet.n?an(g.w.pet.n):"a new friend"):"")+"."+(sv.wins>1?" That is "+sv.wins+" trophies.":"")}),goButton("Run again"));
    ov.hidden=!c;if(c)ov.appendChild(c);
    hud();
  }
  function options(){
    optEl.textContent="";
    var seg=h("div",{class:"gseg",role:"group","aria-label":"Seconds for each letter"},h("span",{text:"⏱ Seconds a letter"}));
    SECS.forEach(function(n){seg.appendChild(h("button",{type:"button","aria-pressed":sv.T===n?"true":"false",text:String(n),onclick:function(){sv.T=n;save();options();}}));});
    optEl.appendChild(seg);
    optEl.appendChild(h("button",{class:"quiet",type:"button",text:"⏸ Pause",onclick:pause}));
  }
  function got(){if(g.mode==="win"){shoot();return;}var b=g.brick;if(paused||g.mode!=="run"||!b||b.state!=="coming")return;b.state="got";hud();}
  function notYet(){var b=g.brick;if(paused||g.mode!=="run"||!b||b.state!=="coming")return;b.state="fail";hud();}
  function pause(){if(g.mode!=="run"||paused)return;paused=true;overlay();}
  function go(){
    if(paused){paused=false;overlay();return;}
    if(g.mode==="run")return;
    if((g.mode==="crash"&&(!g.shown||g.ct<1.6))||(g.mode==="win"&&(!g.shown||g.ct<g.cardAt+1.5)))return;   /* so mashing the key cannot skip the letter */
    g=fresh("run");dayTick();overlay();
  }
  function onKey(ev){
    if(!isOpen||typing(ev))return;
    var k=ev.key.toLowerCase();
    if(k===" "||k==="y"||k==="g"||k==="enter"||k==="n"||k==="p")ev.preventDefault();else return;
    if(ev.repeat)return;
    if(k==="p"){if(paused)go();else pause();return;}
    if(g.mode==="run"&&!paused){if(k==="n")notYet();else if(k!=="enter")got();}
    else if(g.mode==="win"&&!g.shown){if(k!=="n")shoot();}
    else if(k===" "||k==="enter")go();
  }
  function onHide(){if(document.hidden&&g&&g.mode==="run"&&!paused)pause();}
  return {
    open:function(n,m){
      nav=n;main=m;isOpen=true;paused=false;takeOver(nav,true);loadPics();
      main.textContent="";
      statEl=h("div",{class:"stat"});
      main.appendChild(h("div",{class:"bar"},h("div",{class:"name",text:"Alpha Runner"}),statEl));
      tilesEl=h("div",{class:"gtiles","aria-label":"Letters smashed this run"});
      ABC.forEach(function(L){tilesEl.appendChild(h("div",{class:"gt"},glyph(L)));});
      main.appendChild(tilesEl);
      cv=h("canvas",{role:"img","aria-label":"A boy running toward a wall with a letter on it",onpointerdown:function(){if(g.mode==="win")shoot();}});ov=h("div",{class:"arov"});
      wrap=h("div",{class:"arwrap"},cv,ov);main.appendChild(wrap);
      ctx=cv.getContext("2d");
      actEl=h("div",{class:"actions"},
        h("button",{class:"big",type:"button",onclick:notYet},h("kbd",{text:"N"}),"Not yet"),
        h("button",{class:"big know",type:"button",onclick:got},h("kbd",{text:"Space"}),"Got it!"));
      main.appendChild(actEl);
      optEl=h("div",{class:"gopts"});main.appendChild(optEl);options();
      g=fresh("ready");
      window.addEventListener("resize",resize);document.addEventListener("keydown",onKey);document.addEventListener("visibilitychange",onHide);
      resize();overlay();
      lastT=performance.now();raf=requestAnimationFrame(frame);
    },
    close:function(){
      if(!isOpen)return;
      isOpen=false;cancelAnimationFrame(raf);
      window.removeEventListener("resize",resize);document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onHide);
      takeOver(nav,false);wrap=cv=ctx=null;
    }
  };
})();

/* =====================================================================================================================
   LETTER ZOO
   Mystery eggs, each with a letter on it. He says the letter, "Got it" cracks the egg and the animal for that letter hops
   out and goes on the shelf with a star (up to three; a golden egg, about one in six, gives two). "Not yet" shows the
   letter with its animal and the egg comes back two eggs later. A basket is 10 eggs, chosen to favour letters with the
   fewest stars and the ones missed lately. No timer.
   ===================================================================================================================== */
var Zoo=(function(){
  var nav,main,isOpen=false,timer=0,z=null,resetArm=false;
  var raw=load("lz-save"),lv=counts(raw.lv,3),miss=counts(raw.miss,4);
  ABC.forEach(function(L){if(lv[L])lv[L]=Math.round(lv[L]);});
  function save(){store("lz-save",{lv:lv,miss:miss});}
  var EGGS=[["#ffd3e0","#ff8fb0"],["#cfe8ff","#7db8ff"],["#d9f5d0","#86d67a"],["#fff0c2","#ffc34d"],["#e6d9ff","#b08cff"],["#ffe0cc","#ff9d66"],["#c9f3ee","#5fd0c0"]];
  function basket(){
    var pool=ABC.map(function(L){return [L,(4-(lv[L]||0))+2*Math.min(2,miss[L]||0)];}),out=[];
    while(out.length<10){
      var tot=0,i;for(i=0;i<pool.length;i++)tot+=pool[i][1];
      var r=Math.random()*tot;for(i=0;i<pool.length-1;i++){r-=pool[i][1];if(r<0)break;}
      out.push(pool.splice(i,1)[0][0]);
    }
    return out;
  }
  function fresh(){return {queue:basket(),n:0,phase:"ask",gold:Math.random()<.18,hatched:[],add:0};}
  function found(){return ABC.filter(function(L){return lv[L]>0;}).length;}
  function golds(){return ABC.filter(function(L){return lv[L]>=3;}).length;}
  function stars(n){return "★★★".slice(0,n)+"☆☆☆".slice(0,3-n);}

  function got(){
    if(z.phase!=="ask")return;
    ac();z.phase="crack";render();
    sfx.tick(0);sfx.tick(.18);sfx.tick(.36);sfx.tick(.5);sfx.tick(.6);
    timer=setTimeout(hatch,calm()?50:750);
  }
  function hatch(){
    var L=z.queue[0],was=lv[L]||0;
    lv[L]=Math.min(3,was+(z.gold?2:1));z.add=lv[L]-was;z.isNew=!was;
    if(miss[L]){miss[L]--;if(miss[L]<=0)delete miss[L];}
    save();dayTick();
    z.hatched.push(L);z.n++;z.phase="hatch";render();
    var pic=main.querySelector(".lpic");if(pic){var c=centre(pic);burst(c[0],c[1],z.gold?46:26,z.gold?260:190);}
    sfx.pop();if(z.gold)sfx.gold();
    say(L+". "+ZOO[L][1]);
    timer=setTimeout(next,z.gold?3400:2800);
  }
  function notYet(){
    if(z.phase!=="ask")return;
    var L=z.queue[0];miss[L]=Math.min(4,(miss[L]||0)+1);save();
    z.phase="hint";render();sfx.nope();say(L+". "+L+" is for "+ZOO[L][1]);
  }
  function next(){
    clearTimeout(timer);
    if(z.phase==="hatch")z.queue.shift();
    else if(z.phase==="hint"){var L=z.queue.shift();z.queue.splice(Math.min(z.queue.length,2),0,L);}
    else return;
    hush();
    if(!z.queue.length){
      z.phase="done";render();sfx.win();
      var st=main.querySelector(".zstage");if(st){var c=centre(st);burst(c[0],c[1],60,Math.min(360,window.innerWidth*.45));}
    }else{z.phase="ask";z.gold=Math.random()<.18;render();}
  }
  function again(){if(z.phase!=="done")return;z=fresh();render();}
  function reset(){
    if(!resetArm){resetArm=true;render();return;}
    resetArm=false;lv={};miss={};save();clearTimeout(timer);z=fresh();render();
  }
  function render(){
    if(!isOpen)return;
    var L=z.queue[0],f=found(),total=z.n+z.queue.length-(z.phase==="hatch"?1:0);
    main.textContent="";
    main.appendChild(h("div",{class:"bar"},h("div",{class:"name",text:"Letter Zoo"}),
      h("div",{class:"stat",text:(z.phase==="done"?"Basket done":"Egg "+Math.min(total,z.n+(z.phase==="hatch"?0:1))+" of "+total)+" · "+f+" / 26 animals"+dayText()})));
    var mb=h("i");mb.style.width=(100*z.n/total)+"%";
    main.appendChild(h("div",{class:"smeter",role:"img","aria-label":z.n+" of "+total+" eggs hatched"},mb));
    var stage=h("div",{class:"zstage"}),pc;
    if(z.phase==="ask"||z.phase==="crack"){
      var e=EGGS[ABC.indexOf(L)%EGGS.length],c1=z.gold?"#ffd84d":e[0],c2=z.gold?"#ffb400":e[1];
      var egg=h("div",{class:"zegg"+(z.gold?" gold":"")+(z.phase==="crack"?" crack":""),"aria-label":"An egg with the letter "+L,
        style:"background:radial-gradient(circle at 28% 20%,rgba(255,255,255,.85) 0 7%,transparent 8%),radial-gradient(circle at 78% 22%,"+c2+" 0 6%,transparent 7%),radial-gradient(circle at 16% 62%,"+c2+" 0 7%,transparent 8%),radial-gradient(circle at 84% 66%,"+c2+" 0 8%,transparent 9%),radial-gradient(circle at 50% 92%,"+c2+" 0 7%,transparent 8%),"+c1},glyph(L));
      if(z.phase==="crack"){var ck=h("span",{class:"zcrk"});ck.innerHTML='<svg viewBox="0 0 100 128" preserveAspectRatio="none"><path d="M2 66 18 54 30 70 44 52 56 72 70 54 82 70 98 58" fill="none" stroke="#141b2d" stroke-width="3.5" stroke-linejoin="round"/></svg>';egg.appendChild(ck);}
      stage.appendChild(egg);
      stage.appendChild(h("div",{class:"hint",text:z.phase==="crack"?"It is hatching…":z.gold?"✨ A golden egg! What letter is on it?":"What letter is on the egg?"}));
    }else if(z.phase==="hatch"){
      pc=pictureOf(L,ZOO[L],"");stage.appendChild(pc[0]);stage.appendChild(pc[1]);
      stage.appendChild(h("div",{class:"zstars"+(lv[L]>=3?" full":""),"aria-label":lv[L]+" of 3 stars",text:stars(lv[L])}));
      stage.appendChild(h("div",{class:"hint",text:(z.gold&&z.add>1?"Golden egg: two stars! ":"")+(z.isNew?"New animal for the zoo!":lv[L]>=3?"Three stars: "+ZOO[L][1]+" is gold!":"Another star for "+ZOO[L][1]+".")}));
    }else if(z.phase==="hint"){
      pc=pictureOf(L,ZOO[L],"");stage.appendChild(pc[0]);stage.appendChild(pc[1]);
      stage.appendChild(h("div",{class:"hint",text:"The egg rolled away. It comes back in a moment."}));
    }else{
      stage.appendChild(h("div",{class:"prompt",text:"Basket done! 🧺"}));
      stage.appendChild(h("div",{class:"zrow","aria-hidden":"true",text:z.hatched.map(function(k){return ZOO[k][0];}).join(" ")}));
      stage.appendChild(h("div",{class:"answer",text:golds()===26?"Every animal has three stars. The zoo is complete! 🏆":f===26?"All 26 animals found · "+golds()+" gold":f+" of 26 animals found · "+golds()+" gold"}));
      stage.appendChild(h("div",{class:"hint",text:"Come back tomorrow for more eggs, or hatch another basket now."}));
    }
    var shelf=h("div",{class:"zshelf","aria-label":"Animals hatched so far"});
    ABC.forEach(function(k){
      var n=lv[k]||0,pop=z.phase==="hatch"&&k===L;
      shelf.appendChild(n?h("div",{class:"zt"+(n>=3?" gold":"")+(pop?" pop":""),"aria-label":k+", "+ZOO[k][1]+", "+n+" of 3 stars"},
          h("span",{class:"zl",text:k}),h("span",{"aria-hidden":"true",text:ZOO[k][0]}),h("span",{class:"zs","aria-hidden":"true",text:stars(n)})):
        h("div",{class:"zt none","aria-label":k+", not hatched yet"},glyph(k)));
    });
    main.appendChild(h("div",{class:"zwrap"},stage,shelf));
    if(z.phase==="ask"||z.phase==="crack"){
      var off=z.phase==="crack"?"":null;
      main.appendChild(h("div",{class:"actions"},
        h("button",{class:"big",type:"button",disabled:off,onclick:notYet},h("kbd",{text:"N"}),"Not yet"),
        h("button",{class:"big know",type:"button",disabled:off,onclick:got},h("kbd",{text:"Space"}),"Got it!")));
    }else if(z.phase==="done"){
      main.appendChild(h("div",{class:"actions one"},h("button",{class:"big know",type:"button",onclick:again},h("kbd",{text:"Space"}),"New basket")));
    }else{
      main.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",onclick:next},h("kbd",{text:"Space"}),"Next egg")));
    }
    main.appendChild(h("div",{class:"gopts"},soundButton(render),
      f||Object.keys(miss).length?h("button",{class:"quiet",type:"button",text:resetArm?"Tap again to empty the zoo":"Start the zoo over",onclick:reset}):null));
  }
  function onKey(ev){
    if(!isOpen||typing(ev))return;
    var k=ev.key.toLowerCase();
    if(k===" "||k==="y"||k==="g"||k==="enter"||k==="n"||k==="arrowright")ev.preventDefault();else return;
    if(ev.repeat)return;
    if(z.phase==="ask"){if(k==="n")notYet();else if(k===" "||k==="y"||k==="g")got();}
    else if(z.phase==="hatch"||z.phase==="hint"){if(k!=="y"&&k!=="g")next();}
    else if(z.phase==="done"){if(k===" "||k==="enter")again();}
  }
  return {
    open:function(n,m){
      nav=n;main=m;isOpen=true;resetArm=false;takeOver(nav,true);
      if(!z||z.phase==="crack")z=fresh();
      if(z.phase==="hatch"){z.queue.shift();z.phase=z.queue.length?"ask":"done";}
      document.addEventListener("keydown",onKey);render();
    },
    close:function(){
      if(!isOpen)return;
      isOpen=false;clearTimeout(timer);hush();document.removeEventListener("keydown",onKey);takeOver(nav,false);
    }
  };
})();

window.AlphaRunner=Runner;
window.LetterZoo=Zoo;
})();

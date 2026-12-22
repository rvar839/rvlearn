/* Alpha Runner: a capital-letter game for a young child, played with a grown-up who presses "Got it" when the child
   says the letter. It fills the whole play area (the category rail is hidden while it is open).
   Everything is kept in this browser's local storage: ar-save (the game), ar-pics (the list of picture files) and
   ag-day (days in a row it was played). */
(function(){
"use strict";
var ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
/* The same pictures Vayu Learn uses as memory helpers: picture, word, which letter of the word to light up. */
var WORD={A:["🍎","Apple"],B:["🐻","Bear"],C:["🐱","Cat"],D:["🐶","Dog"],E:["🐘","Elephant"],F:["🐟","Fish"],G:["🦒","Giraffe"],H:["🏠","House"],
  I:["🍦","Ice cream"],J:["🧃","Juice"],K:["🪁","Kite"],L:["🦁","Lion"],M:["🌙","Moon"],N:["👃","Nose"],O:["🍊","Orange"],P:["🐧","Penguin"],
  Q:["👑","Queen"],R:["🚀","Rocket"],S:["🐍","Snake"],T:["🐢","Turtle"],U:["☂️","Umbrella"],V:["🎻","Violin"],W:["🐳","Whale"],X:["🦊","Fox",2],
  Y:["🪀","Yo-yo"],Z:["🦓","Zebra"]};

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
/* Days in a row the game was played. */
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
/* Confetti colours for the pieces Alpha Runner draws inside its canvas. */
var CONF=["#f5b301","#ff5e7a","#4a8df0","#35b56f","#b46bff","#ff8a3d"];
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
   he climbs on and a villain arrives. To beat it he has to say two more letters, one at a time: the two he has missed
   most (random ones when he has not missed any). Each "Got it" throws three fireballs; "Not yet" shows the letter with
   its picture and asks it again. There is no timer in the fight. After the second letter the villain falls and the whole family dances (see "the family party" below).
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
     arrives and two letters are asked, each "Got it" throwing three fireballs at it, 4 the villain tumbles away, 5 the family dances for five seconds and then the trophy card appears over the party. ---------- */
  var PETS=[{k:"dragon",n:"dragon",e:"🐉"},{k:"eagle",n:"eagle",e:"🦅"},{k:"unicorn",n:"unicorn",e:"🦄"}],VILS=[{k:"villain",n:"",e:"🦹‍♂️"}];
  /* PICS: picture files in runner/creatures and runner/villains (png, jpg, webp, gif or svg). The list of files is read
     from the site's GitHub repository each time the game opens (at most every five minutes) and remembered, so a picture
     added to a folder shows up by itself. When a folder has three or more pictures they are used instead of the drawn ones; with
     one or two, the drawn ones stay in the mix. A different one comes each win. A file name made of words ("ice-dragon.png") is used as the name on screen; other names are not shown. */
  var REPO="rvar839/rvlearn",pics={creatures:[],villains:[]};
  function picName(f){var n=f.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ").trim().toLowerCase();return /^[a-z]+( [a-z]+){0,3}$/.test(n)&&!/^(img|image|photo|pic|picture|download|untitled|screenshot|file|creature|villain)\b/.test(n)?n.replace(/^t rex$/,"T. rex"):"";}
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
    g.w={pet:p,vil:v,ph:0,t:0,ax:W+300,ay:H*.1,vx:W+300,vy:H*.36,vr:0,vs:1,hp:6,balls:[],cool:0,flash:0,ask:hardest(),q:0,st:"in",at:0,toFire:0,rest:0};
    g.floats.push({t:"He found "+(p.n?an(p.n):"a new friend")+"!",x:W/2,y:H*.3,life:2.4,big:1});
  }
  /* The two letters for the fight: the ones missed most, ties and letters never missed picked at random. */
  function hardest(){
    return ABC.map(function(L){return [(sv.miss[L]||0)+Math.random()*.4,L];}).sort(function(x,y){return y[0]-x[0];}).slice(0,2).map(function(x){return x[1];});
  }
  function vilSize(){return Math.min(petSize()*(ready(g.w.vil)?1.27:1.07),W*.42);}
  function fire(){var w=g.w;if(w.hp-w.balls.length<=0)return;w.cool=.16;w.balls.push({x:w.ax+petSize()*.45,y:w.ay});}
  function asking(){return !paused&&g.mode==="win"&&g.w&&g.w.ph===3&&g.w.st==="ask";}
  function fightGot(){
    var w=g.w,L=w.ask[w.q];if(!asking())return;
    w.st="fire";w.toFire=3;w.rest=.45;
    if(sv.miss[L]){sv.miss[L]-=.5;if(sv.miss[L]<=0)delete sv.miss[L];}
    save();g.floats.push({t:L+"!",x:W/2,y:H*.5,life:1.2});hud();
  }
  function fightMiss(){
    var w=g.w,L=w.ask[w.q];if(!asking())return;
    w.st="hint";w.at=0;sv.miss[L]=Math.min(9,(sv.miss[L]||0)+1);save();hud();
  }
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
      w.at+=dt;
      if(w.st==="in"){if(w.t>1){w.st="ask";w.at=0;hud();}}
      else if(w.st==="hint"){if(w.at>3){w.st="ask";w.at=0;hud();}}
      else if(w.st==="fire"){
        if(w.toFire>0){if(w.cool<=0){fire();w.toFire--;}}
        else if(!w.balls.length){w.rest-=dt;if(w.rest<=0&&w.q===0){w.q=1;w.st="ask";w.at=0;hud();}}
      }
      for(i=w.balls.length-1;i>=0;i--){
        var b=w.balls[i];b.x+=Math.max(700,W*1.2)*dt;
        if(b.x>=w.vx-S*.3){
          w.balls.splice(i,1);w.hp--;w.flash=.25;g.shake=.15;
          for(var k=0;k<8;k++)g.parts.push({x:w.vx,y:w.vy,vx:(Math.random()-.5)*600,vy:-500*Math.random()-100,r:0,vr:8,s:14+Math.random()*16,c:CONF[k%CONF.length],life:1,k:"s"});
        }
      }
      if(w.hp<=0){w.st="done";nextPh();w.balls=[];g.floats.push({t:"He beat the "+(w.vil.n||"villain")+"!",x:W/2,y:H*.22,life:2.6,big:1});}
    }
    else if(w.ph===4){w.ay=FY+Math.sin(g.t*5)*6;g.scroll+=520*dt;w.vr+=14*dt;w.vx+=W*.12*dt;w.vy+=H*1.5*w.t*dt;w.vs=Math.max(.25,1-w.t*.45);if(w.t>1.8)nextPh();}
    else{if(!g.shown&&w.t>5){g.shown=true;g.cardAt=g.ct;overlay();}}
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
        if(!calm()&&(!g.w||g.w.ph>=4)&&Math.random()<dt*(g.w&&g.w.ph>=5&&!g.shown?(W<600?45:80):W<600?25:40))g.parts.push({x:Math.random()*W,y:-10,vx:(Math.random()-.5)*120,vy:60+Math.random()*120,r:0,vr:(Math.random()-.5)*10,s:10+Math.random()*14,c:CONF[Math.floor(Math.random()*CONF.length)],life:3,k:Math.random()<.3?"s":"b"});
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
  function figure(o,x,y,size,flip,rot,outline){
    if(!ready(o)){emoji(o.e||"⭐",x,y,size,flip,rot);return;}
    var k=size/Math.max(o.img.naturalWidth,o.img.naturalHeight),iw=o.img.naturalWidth*k,ih=o.img.naturalHeight*k;
    ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);
    if(outline){   /* a light edge so a dark picture stands out against the night sky: its white shape, drawn all round */
      if(!o.sil){
        o.sil=document.createElement("canvas");o.sil.width=o.img.naturalWidth;o.sil.height=o.img.naturalHeight;
        var c=o.sil.getContext("2d");c.drawImage(o.img,0,0);c.globalCompositeOperation="source-in";c.fillStyle="#eef2ff";c.fillRect(0,0,o.sil.width,o.sil.height);
      }
      var r=Math.max(2,size*.016),a=ctx.globalAlpha;ctx.globalAlpha=a*.9;
      for(var d=0;d<12;d++)ctx.drawImage(o.sil,-iw/2+Math.cos(d*Math.PI/6)*r,-ih/2+Math.sin(d*Math.PI/6)*r,iw,ih);
      ctx.globalAlpha=a;
    }
    ctx.drawImage(o.img,-iw/2,-ih/2,iw,ih);ctx.restore();
  }
  /* The letter being asked in the fight: a brick tile like the walls, or after "Not yet" a card with its picture. */
  function drawAsk(){
    var w=g.w,L=w.ask[w.q],pop=Math.min(1,w.at/.22),th=Math.min(BH()*.62,H*.27)*(w.st==="hint"?1:.6+.4*ease(pop)),cx=W/2,cy=H*.66,tw=th*.86,f='"Bricolage Grotesque","Segoe UI",system-ui,sans-serif';
    if(w.st==="hint"){
      var d=WORD[L],cw=Math.min(W*.92,th*2.5),ch=th*1.5,x=cx-cw/2,y=cy-ch/2-th*.1,cap=L+(d[2]?" is in ":" is for ")+d[1];
      ctx.fillStyle="#fff8e6";ctx.strokeStyle="#141b2d";ctx.lineWidth=4;rr(x,y,cw,ch,18);ctx.fill();ctx.stroke();
      letter(L,cx-cw*.2,y+ch*.4,th*.72,"#141b2d");emoji(d[0],cx+cw*.2,y+ch*.4,th*.62,false,0);
      ctx.font="700 "+Math.min(th*.24,cw/ (cap.length*.62))+"px "+f;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#141b2d";ctx.fillText(cap,cx,y+ch*.84);
      return;
    }
    var ok=w.st==="fire",x0=cx-tw/2,y0=cy-th/2,pw=tw*.78,ph=th*.68;
    ctx.fillStyle="rgba(0,0,0,.25)";rr(x0+4,y0+6,tw,th,10);ctx.fill();
    ctx.fillStyle="#d9573b";ctx.strokeStyle="#141b2d";ctx.lineWidth=4;rr(x0,y0,tw,th,10);ctx.fill();ctx.stroke();
    ctx.fillStyle=ok?"#bff2cf":"#fff8e6";rr(cx-pw/2,cy-ph/2,pw,ph,12);ctx.fill();ctx.stroke();
    letter(L,cx,cy,ph*.86,ok?"#1c7c4a":"#141b2d");
  }
  /* ---------- the family party (phase 5): mum, the two girls, the boy, and dad holding the baby up, all drawn here as
     simple cartoons (no photo is used). About five seconds of dancing: a groove, a jumping wave along the line, a spin,
     then big jumps together, with light beams, fireworks, confetti and the animal hopping across behind them. ---------- */
  var INK2="#141b2d";
  var FAM=[
    {at:.13,h:.95,head:12.5,skin:"#f2caa6",hair:"#3a2a22",top:"#fbfaf5",bot:"#1d1d26",kind:"long",shoe:"#1d1d26",cap:"part",back:"long"},
    {at:.31,h:.6,head:17,skin:"#e6b48c",hair:"#5a3a26",top:"#8c1f33",kind:"dress",legs:"#e6b48c",shoe:"#5b1422",cap:"fringe",back:"round",bun:1},
    {at:.5,h:.68,head:16,skin:"#e2ae84",hair:"#2a1d18",top:"#7d8566",bot:"#22232e",kind:"pants",shoe:"#f2f4fa",cap:"fringe",hood:1},
    {at:.68,h:.5,head:19,skin:"#e6b48c",hair:"#4a3024",top:"#8c1f33",kind:"dress",legs:"#fbfaf5",shoe:"#1d1d26",cap:"fringe",back:"round",sprout:1},
    {at:.87,h:1,head:12.5,skin:"#c48a5c",hair:"#17120f",top:"#8a8884",bot:"#232a45",kind:"pants",shoe:"#3a2a22",cap:"short",beard:1,chain:1,baby:1}];
  function limb(x1,y1,x2,y2,lw,col){
    ctx.lineCap="round";ctx.strokeStyle=INK2;ctx.lineWidth=lw+2.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  }
  function blob(col,lw){ctx.fillStyle=col;ctx.fill();ctx.strokeStyle=INK2;ctx.lineWidth=lw||2.2;ctx.lineJoin="round";ctx.stroke();}
  function disc(x,y,r,col,lw){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);blob(col,lw);}
  function moves(t,i){
    var b=t*2.3,T=t%5,m={j:0,tilt:0,aL:2.5,aR:2.5,spin:1,kick:Math.sin(Math.PI*b+i),split:0,joy:0};
    if(T<1.4){m.j=Math.abs(Math.sin(Math.PI*b+i*.5))*9;m.tilt=Math.sin(Math.PI*b+i)*.1;m.aL=2.5+Math.sin(2*Math.PI*b)*.45;m.aR=2.5-Math.sin(2*Math.PI*b)*.45;}
    else if(T<2.8){var q=Math.max(0,Math.sin(Math.PI*((T-1.4)*2.2-i*.3)));m.j=q*q*30;m.aL=m.aR=1.4+q*1.6;m.split=q*q;m.joy=q>.6;}
    else if(T<3.8){m.spin=Math.cos(2*Math.PI*(T-2.8));m.j=Math.abs(Math.sin(Math.PI*b))*6;m.aL=m.aR=1.7;m.tilt=Math.sin(Math.PI*b)*.05;}
    else{var z=Math.abs(Math.sin(Math.PI*(T-3.8)*2.5));m.j=z*32;m.aL=2.9+Math.sin(t*22)*.18;m.aR=2.9-Math.sin(t*22)*.18;m.split=z;m.joy=z>.4;}
    return m;
  }
  function hairCap(p,hy,r){
    ctx.save();ctx.beginPath();ctx.arc(0,hy,r,0,Math.PI*2);ctx.clip();ctx.fillStyle=p.hair;
    if(p.cap==="part"){ctx.beginPath();ctx.arc(-r*.78,hy-r*.72,r*.98,0,Math.PI*2);ctx.arc(r*.78,hy-r*.72,r*.98,0,Math.PI*2);ctx.fill();}
    else{ctx.beginPath();ctx.arc(0,hy-r*(p.cap==="short"?1.22:p.cap==="wisp"?1.5:1.12),r*1.25,0,Math.PI*2);ctx.fill();}
    if(p.beard){ctx.beginPath();ctx.arc(0,hy+r*1.02,r*.98,0,Math.PI*2);ctx.fill();ctx.fillRect(-r-1,hy-r*.25,r*.2,r);ctx.fillRect(r*.8+1,hy-r*.25,r*.2,r);}
    ctx.restore();
    ctx.beginPath();ctx.arc(0,hy,r,0,Math.PI*2);ctx.strokeStyle=INK2;ctx.lineWidth=2.2;ctx.stroke();
  }
  function faceOf(p,hy,r,joy){
    ctx.fillStyle=INK2;ctx.strokeStyle=INK2;ctx.lineWidth=Math.max(1.4,r*.11);ctx.lineCap="round";
    [-1,1].forEach(function(sd){
      ctx.beginPath();
      if(joy){ctx.arc(sd*r*.38,hy+r*.1,r*.17,Math.PI*1.1,Math.PI*1.9);ctx.stroke();}
      else{ctx.arc(sd*r*.38,hy+r*.02,r*.115,0,Math.PI*2);ctx.fill();}
    });
    if(!p.beard){ctx.fillStyle="rgba(255,110,120,.38)";[-1,1].forEach(function(sd){ctx.beginPath();ctx.arc(sd*r*.63,hy+r*.32,r*.17,0,Math.PI*2);ctx.fill();});}
    ctx.beginPath();ctx.arc(0,hy+r*.3,r*.4,0,Math.PI);ctx.closePath();ctx.fillStyle="#7a1f2b";ctx.fill();ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle="#fff";ctx.fillRect(-r*.3,hy+r*.3,r*.6,r*.11);
  }
  function drawBaby(t,y){
    var B={skin:"#e8bc98",hair:"#3a2a22",cap:"wisp"},suit="#56627f";
    ctx.save();ctx.translate(0,y+Math.sin(t*9)*1.5);ctx.rotate(Math.sin(t*7)*.2);
    limb(-4,8,-9-Math.sin(t*11)*3,15,4.5,suit);limb(4,8,9+Math.sin(t*11)*3,15,4.5,suit);
    limb(-7,-5,-15,-9+Math.sin(t*12)*5,4,suit);limb(7,-5,15,-9-Math.sin(t*12)*5,4,suit);
    disc(-15,-9+Math.sin(t*12)*5,2.6,B.skin,1.6);disc(15,-9-Math.sin(t*12)*5,2.6,B.skin,1.6);
    rr(-8.5,-10,17,21,7);blob(suit);
    ctx.fillStyle="#e39aa5";[[-4,-4],[3,-1],[-2,4],[4,6],[-5,8],[0,-7]].forEach(function(d){ctx.beginPath();ctx.arc(d[0],d[1],1.5,0,Math.PI*2);ctx.fill();});
    disc(0,-19,9.5,B.skin);hairCap(B,-19,9.5);faceOf(B,-19,9.5,true);
    ctx.restore();
  }
  function drawPerson(p,i,x,gy,H0,t){
    var u=H0*p.h/100,m=moves(t,i),hold=p.baby?(m.j*=.4):0,r=p.head,hy=-100+r,sy=hy+r+1,th=(100-2*r)*.46,hip=sy+th,w=20+r*.45,sx=p.baby?1:(Math.abs(m.spin)<.16?(m.spin<0?-.16:.16):m.spin);
    ctx.fillStyle="rgba(0,0,0,.22)";ctx.beginPath();ctx.ellipse(x,gy+3,w*u*.85*(1-m.j/90),5*u*(1-m.j/90)+2,0,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(x,gy-m.j*u);ctx.rotate(m.tilt);ctx.scale(u*sx,u);ctx.lineJoin="round";
    /* hair behind the head */
    if(p.back==="long"){rr(-r*1.14,hy-r*.95,r*2.28,r*2+17,r);blob(p.hair);}
    else if(p.back==="round")disc(0,hy+r*.1,r*1.14,p.hair);
    if(p.bun)disc(0,hy-r*1.1,r*.42,p.hair);
    if(p.sprout){ctx.beginPath();ctx.ellipse(-r*.22,hy-r*1.28,r*.15,r*.36,-.5,0,Math.PI*2);blob(p.hair,1.8);ctx.beginPath();ctx.ellipse(r*.22,hy-r*1.28,r*.15,r*.36,.5,0,Math.PI*2);blob(p.hair,1.8);disc(0,hy-r*1.0,r*.14,"#ff7aa5",1.4);}
    /* legs and shoes */
    var lf=m.split?4+m.split*5:Math.max(0,m.kick)*7,rf=m.split?4+m.split*5:Math.max(0,-m.kick)*7,fxL=-w*.24-m.split*7,fxR=w*.24+m.split*7,lw=p.kind==="pants"?8.5:5;
    limb(-w*.2,hip-2,fxL,-4-lf,lw,p.bot&&p.kind==="pants"?p.bot:p.legs||p.skin);limb(w*.2,hip-2,fxR,-4-rf,lw,p.bot&&p.kind==="pants"?p.bot:p.legs||p.skin);
    ctx.beginPath();ctx.ellipse(fxL-1.5,-2.5-lf,6.5,3.6,0,0,Math.PI*2);blob(p.shoe,1.8);ctx.beginPath();ctx.ellipse(fxR+1.5,-2.5-rf,6.5,3.6,0,0,Math.PI*2);blob(p.shoe,1.8);
    /* skirt */
    if(p.kind!=="pants"){
      var sb=p.kind==="long"?-7:hip-hip*.5,sw2=p.kind==="long"?w*.78:w*.95,swing=Math.sin(t*7+i)*2;
      ctx.beginPath();ctx.moveTo(-w/2,hip-th*.3);ctx.lineTo(w/2,hip-th*.3);ctx.lineTo(sw2+swing,sb);ctx.lineTo(-sw2+swing,sb);ctx.closePath();blob(p.kind==="long"?p.bot:p.top);
      if(p.kind==="dress"){ctx.strokeStyle="#b8435a";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-sw2*.8+swing*.6,sb-(sb-hip)*.45);ctx.lineTo(sw2*.8+swing*.6,sb-(sb-hip)*.45);ctx.stroke();}
    }
    /* body */
    rr(-w/2,sy,w,th+2,6);blob(p.top);
    if(p.hood){ctx.beginPath();ctx.ellipse(0,sy+2.5,w*.36,4,0,0,Math.PI*2);blob("#69704f",1.8);}
    if(p.chain){ctx.strokeStyle="#e9b93b";ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(0,sy+1,5.5,Math.PI*.12,Math.PI*.88);ctx.stroke();}
    /* arms */
    var L=th*1.05,ay=sy+4,ax=w/2-1.5,aL=p.baby?3.2:m.aL,aR=p.baby?3.2:m.aR,hxL=-ax-Math.sin(aL)*L,hyL=ay+Math.cos(aL)*L,hxR=ax+Math.sin(aR)*L,hyR=ay+Math.cos(aR)*L;
    limb(-ax,ay,hxL,hyL,6,p.top);limb(ax,ay,hxR,hyR,6,p.top);disc(hxL,hyL,3.7,p.skin,1.8);disc(hxR,hyR,3.7,p.skin,1.8);
    /* head */
    disc(0,hy,r,p.skin);hairCap(p,hy,r);faceOf(p,hy,r,m.joy);
    if(p.baby)drawBaby(t,Math.min(hyL,hyR)-9);
    ctx.restore();
  }
  function frac(v){return v-Math.floor(v);}
  function drawParty(){
    var w=g.w,t=w.t,gy=GY()+(H-GY())*.55,H0=Math.min(H*.5,W*.5),S=petSize(),i,k,still=calm(),f='"Bricolage Grotesque","Segoe UI",system-ui,sans-serif';
    ctx.fillStyle="rgba(8,10,40,.28)";ctx.fillRect(0,0,W,H);
    if(!still)for(i=0;i<5;i++){   /* light beams */
      var a=Math.PI/2+Math.sin(t*1.3+i*1.7)*.5,bx=W*(.1+.2*i),len=H*1.3;
      ctx.fillStyle=CONF[i%CONF.length];ctx.globalAlpha=.13;ctx.beginPath();ctx.moveTo(bx,-10);ctx.lineTo(bx+Math.cos(a-.11)*len,-10+Math.sin(a-.11)*len);ctx.lineTo(bx+Math.cos(a+.11)*len,-10+Math.sin(a+.11)*len);ctx.closePath();ctx.fill();
    }
    ctx.globalAlpha=1;
    for(k=Math.max(0,Math.floor(t/.5)-3);k<=Math.floor(t/.5);k++){   /* fireworks */
      var age=t-k*.5;if(age<0||age>1.4)continue;
      var cx=W*(.12+.76*frac(Math.sin(k*12.9898+1)*43758.5)),cy=H*(.1+.3*frac(Math.sin(k*78.233+2)*12345.6)),R=H*.2*(1-Math.pow(1-age/1.4,3));
      ctx.globalAlpha=1-age/1.4;ctx.fillStyle=CONF[k%CONF.length];
      for(i=0;i<16;i++){var an=i*Math.PI/8+k;ctx.beginPath();ctx.arc(cx+Math.cos(an)*R,cy+Math.sin(an)*R+age*age*26,Math.max(2.5,H*.008)*(i%2?1:.65),0,Math.PI*2);ctx.fill();}
      ctx.fillStyle="#fff";for(i=0;i<8;i++){an=i*Math.PI/4+k*.5;ctx.beginPath();ctx.arc(cx+Math.cos(an)*R*.55,cy+Math.sin(an)*R*.55+age*age*26,Math.max(2,H*.005),0,Math.PI*2);ctx.fill();}
    }
    ctx.globalAlpha=1;
    /* the animal hops across behind the family */
    figure(w.pet,W*(-.12+1.24*((t%5.6)/5.6)),GY()-S*.34-Math.abs(Math.sin(t*2.3*Math.PI))*S*.22,S*.72,true,Math.sin(t*2.3*Math.PI)*.12);
    FAM.forEach(function(p,n){drawPerson(p,n,W*p.at,gy,H0,t);});
    /* the title, each letter bouncing */
    var msg="YOU DID IT!",fs=Math.min(H*.125,W/8.2)*ease(Math.min(1,t/.3)),x0=W/2-msg.length*fs*.33;
    ctx.font="800 "+fs+"px "+f;ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
    for(i=0;i<msg.length;i++){
      var lx=x0+(i+.5)*fs*.66,ly=H*.15+Math.sin(t*6+i*.6)*fs*.14;
      ctx.lineWidth=fs*.16;ctx.strokeStyle=INK2;ctx.strokeText(msg.charAt(i),lx,ly);ctx.fillStyle=CONF[(i+Math.floor(t*4))%CONF.length];ctx.fillText(msg.charAt(i),lx,ly);
    }
    if(!still&&t<.35){ctx.fillStyle="rgba(255,255,255,"+(.85*(1-t/.35))+")";ctx.fillRect(0,0,W,H);}
  }
  function drawWin(){
    var w=g.w,S=petSize(),ax=w.ax,ay=w.ay,seatX=ax-S*.02,seatY=ay-S*.12,i;
    if(w.ph>=5){drawParty();return;}
    if(w.ph===3||w.ph===4){
      var hitx=w.flash>0?(Math.random()-.5)*16:0,VS=vilSize(),C=VS*.8;
      if(w.ph===3){
        ctx.fillStyle="#3d4258";[[0,0,.62,.2],[-.3,-.08,.32,.2],[.32,-.06,.3,.18]].forEach(function(e){ctx.beginPath();ctx.ellipse(w.vx+C*e[0],w.vy+VS*.46+C*e[1],C*e[2],C*e[3],0,0,Math.PI*2);ctx.fill();});
      }
      var dim=w.flash>0&&Math.floor(g.t*30)%2;ctx.globalAlpha=dim?.35:1;
      figure(w.vil,w.vx+hitx,w.vy,VS*w.vs,false,w.vr,!dim);
      ctx.globalAlpha=1;
      if(w.ph===3&&w.t>.8){
        var bw=S*.7,bx=w.vx-bw/2,by=Math.max(8,w.vy-VS/2-22);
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
    if(w.ph===3&&(w.st==="ask"||w.st==="hint"||(w.st==="fire"&&(w.toFire>0||w.balls.length))))drawAsk();
    if(w.ph===3&&w.t>1){
      var say=w.st==="hint"?"Let's try that one again":"Say the letter to blast him! ("+(w.q+1)+" of 2)";
      ctx.font="700 "+Math.min(Math.max(16,H*.045),W/18)+'px "Bricolage Grotesque","Segoe UI",system-ui,sans-serif';ctx.textAlign="center";ctx.textBaseline="middle";
      ctx.lineWidth=5;ctx.lineJoin="round";ctx.strokeStyle="#141b2d";ctx.strokeText(say,W/2,H*.92);ctx.fillStyle="#fff";ctx.fillText(say,W/2,H*.92);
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
    var live=g.mode==="run"&&!paused&&g.brick&&g.brick.state==="coming",fight=asking();
    var bs=actEl.querySelectorAll("button");bs[0].disabled=!(live||fight);bs[1].disabled=!(live||fight);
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
      h("div",{class:"hint",text:"Every wall smashed in one run"+(g.w?", and the "+(g.w.vil.n||"villain")+" beaten with "+(g.w.pet.n?an(g.w.pet.n):"a new friend"):"")+"."+(sv.wins>1?" That is "+sv.wins+" trophies.":"")}),goButton("Run again"));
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
  function got(){if(g.mode==="win"){fightGot();return;}var b=g.brick;if(paused||g.mode!=="run"||!b||b.state!=="coming")return;b.state="got";hud();}
  function notYet(){if(g.mode==="win"){fightMiss();return;}var b=g.brick;if(paused||g.mode!=="run"||!b||b.state!=="coming")return;b.state="fail";hud();}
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
    else if(g.mode==="win"&&!g.shown){if(k==="n")notYet();else if(k!=="enter")got();}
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
      cv=h("canvas",{role:"img","aria-label":"A boy running toward a wall with a letter on it"});ov=h("div",{class:"arov"});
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

window.AlphaRunner=Runner;
})();

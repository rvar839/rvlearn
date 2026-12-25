/* CDIPQB: 400 flip cards for the AHIMA CDIP exam (cdipqb-cards.js), answered Know or Don't know, with spaced repetition.
   The rail has two items: Smart Review and Analytics. The engine is the one UPR2 uses (upr2.js), with three differences:
   new cards come in yield order across the decks instead of deck by deck, Analytics leads with a confidence score, and
   the weak list is a drill offered from the end-of-queue screen and from Analytics, not a rail item.

   Scheduling. Each seen card has a stability in days: the gap after which recall is expected to have fallen to 90%.
   Estimated recall after t days is 0.9^(t / stability), and a card is due when t reaches its stability.
   - New card, Know: stability 2 days.
   - Don't know: the card comes back after 3 other cards, then after 8, and needs a Know both times. It then restarts at
     1 day (or a quarter of its old stability, up to 7 days, if it had been known before).
   - Review, Know: stability is multiplied by the card's ease (2.5 to start, down 0.2 per lapse to 1.3, up 0.05 per
     success to 2.8). A card reviewed early gets a proportionally smaller increase.
   Smart Review asks: learning cards whose gap has passed, then due reviews with the lowest estimated recall first, then
   new cards in yield order, up to the daily limit.

   Confidence (0 to 100). For each card, the chance of still recalling it 7 days from now: 0 if never seen, 0.15 or 0.4
   while in learning, otherwise 0.9^((days since last answer + 7) / stability). Averaged within each exam domain, then
   weighted by the domain's share of the exam. "Ready" is 80 or more overall with every domain at 70 or more.

   Saved in this browser's local storage: cq-cards (per-card history), cq-days (per day: answers, knowns, new cards,
   milliseconds, confidence at the last answer) and cq-new (the daily limit). */
(function(){
"use strict";
var DECKS=window.CDIPQB_DECKS||[];
var KIND={R:"Rule",T:"Term",D:"Drug",C:"Clinical",Q:"Query",N:"Number",F:"Formula",A:"Apply",X:"Exam tactic"};
/* Exam domains: short name, full name, AHIMA's published range, and the weight used in the confidence score (they add to 1). */
var DOMS=[
  {n:1,short:"Clinical Coding",name:"Clinical Coding Practice",share:"15–18%",w:.165},
  {n:2,short:"Education & Leadership",name:"Education & Leadership Development",share:"21–26%",w:.235},
  {n:3,short:"Record Review",name:"Record Review & Document Clarification",share:"27–33%",w:.30},
  {n:4,short:"Metrics & Statistics",name:"CDI Metrics & Statistics",share:"8–11%",w:.095},
  {n:5,short:"Compliance",name:"Compliance",share:"18–23%",w:.205}
];
var READY=80,READY_DOM=70,AHEAD=7;
var STAGE=["New","Learning","Young","Strong","Mastered"];
var DAY=864e5,MIN=6e4,FIRST=2,WEAK_N=30,WEAK_W=.3;
var LS_S="cq-cards",LS_D="cq-days",LS_N="cq-new";

function hash(s){var x=5381;for(var i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return (x>>>0).toString(36);}
var C={},ALL=[];
DECKS.forEach(function(d){
  d.list=[];
  d.cards.forEach(function(row,i){
    var f=row.split("|"),c={id:d.id+"."+hash(f[1]),deck:d,kind:f[0],q:f[1],a:f[2],why:f[3],n:i+1,key:(i+.5)/(d.cards.length*(d.y||1))};
    C[c.id]=c;d.list.push(c);ALL.push(c);
  });
});
/* The order new cards are taught in: every deck advances together, a high-yield deck faster than the rest. */
var ORDER=ALL.slice().sort(function(a,b){return a.key-b.key||ALL.indexOf(a)-ALL.indexOf(b);});
DOMS.forEach(function(D){D.decks=DECKS.filter(function(d){return d.dom===D.n;});D.cards=ALL.filter(function(c){return c.deck.dom===D.n;});});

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
function count(o){return Object.keys(o).length;}
function copy(o){var r={},k;for(k in o)r[k]=o[k];return r;}
function pad(n){return n<10?"0"+n:""+n;}
function pct(p){return Math.round(100*p)+"%";}
function plural(n,w){return n+" "+w+(n===1?"":"s");}

/* ---------- saved history ---------- */
var S={},DAYS={},newLimit=50,skew=0;
function now(){return Date.now()+skew;}
function num(v){return typeof v==="number"&&isFinite(v);}
try{
  var raw=JSON.parse(localStorage.getItem(LS_S)||"{}");
  Object.keys(raw||{}).forEach(function(id){
    var o=raw[id];
    if(!C[id]||!o||(o.p!==1&&o.p!==2)||!num(o.s)||!num(o.d)||!num(o.l)||!num(o.n)||!num(o.k)||!num(o.x)||!num(o.e)||typeof o.h!=="string"||!/^[01]{1,12}$/.test(o.h))return;
    S[id]={p:o.p,s:Math.max(.01,o.s),d:o.d,l:o.l,n:o.n,k:o.k,x:o.x,e:Math.max(1.3,Math.min(2.8,o.e)),h:o.h,t:num(o.t)?o.t:0,st:num(o.st)?o.st:0,g:num(o.g)?o.g:1};
  });
}catch(e){}
try{
  var rd=JSON.parse(localStorage.getItem(LS_D)||"{}");
  Object.keys(rd||{}).forEach(function(k){var v=rd[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(v)&&v.length===5&&v.every(num))DAYS[k]=v;});
}catch(e){}
try{var nl=localStorage.getItem(LS_N);if(nl!==null&&[25,50,100,0].indexOf(+nl)>=0)newLimit=+nl;}catch(e){}
function save(){
  try{
    localStorage.setItem(LS_S,JSON.stringify(S));
    var keys=Object.keys(DAYS).sort().slice(-400),o={};keys.forEach(function(k){o[k]=DAYS[k];});
    localStorage.setItem(LS_D,JSON.stringify(o));
  }catch(e){}
}
function dayKey(t){var d=new Date(t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function dayStart(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime();}
function dayRec(){var k=dayKey(now());return DAYS[k]||(DAYS[k]=[0,0,0,0,0]);}   /* answers, knowns, new cards, milliseconds, confidence */

/* ---------- the scheduler ---------- */
function sched(o,know,t){
  var a=o?copy(o):{p:0,s:0,d:0,l:0,n:0,k:0,x:0,e:2.5,h:"",t:0,st:0,g:1};
  a.n++;a.h=(a.h+(know?"1":"0")).slice(-12);
  if(know){
    a.k++;
    if(a.p===0){a.p=2;a.s=FIRST;a.d=t+a.s*DAY;}
    else if(a.p===1){a.st++;if(a.st>=2){a.p=2;a.s=a.g||1;a.d=t+a.s*DAY;}else a.d=t+10*MIN;}
    else{
      var f=Math.min(1.5,Math.max(0,t-a.l)/DAY/a.s);
      a.s=Math.min(365,a.s*(1+(a.e-1)*f));a.e=Math.min(2.8,a.e+.05);a.d=t+a.s*DAY;
    }
  }else{
    if(a.p===2){a.x++;a.e=Math.max(1.3,a.e-.2);a.g=Math.max(1,Math.min(7,a.s*.25));}
    else if(a.p===0)a.g=1;
    a.p=1;a.st=0;a.d=t+MIN;
  }
  a.l=t;return a;
}
/* Estimated chance of recalling the card right now. A card still in learning has no stability yet, so it gets a flat figure. */
function recall(o,t){
  if(!o)return null;
  if(o.p===1)return o.st>=1?.55:.25;
  return Math.pow(.9,Math.max(0,t-o.l)/DAY/o.s);
}
function stage(o){return !o?0:o.p===1?1:o.s<3?2:o.s<10?3:4;}
/* The chance of still knowing a card AHEAD days from now; see the note at the top of the file. */
function hold(o,t){
  if(!o)return 0;
  if(o.p===1)return o.st>=1?.4:.15;
  return Math.pow(.9,(Math.max(0,t-o.l)/DAY+AHEAD)/o.s);
}
function confidence(t){
  var total=0,doms=DOMS.map(function(D){
    var s=0,seen=0;D.cards.forEach(function(c){var o=S[c.id];if(o)seen++;s+=hold(o,t);});
    var p=D.cards.length?s/D.cards.length:0;total+=D.w*p;
    return {D:D,p:p,score:Math.round(100*p),seen:seen};
  });
  var score=Math.round(100*total),low=doms.slice().sort(function(a,b){return a.p-b.p;})[0];
  return {score:score,doms:doms,low:low,ready:score>=READY&&low.score>=READY_DOM};
}
function span(ms){
  if(ms<45*MIN)return Math.max(1,Math.round(ms/MIN))+" min";
  if(ms<20*36e5)return Math.max(1,Math.round(ms/36e5))+" h";
  var d=ms/DAY;
  if(d<10)return (Math.round(d*10)/10)+" d";
  if(d<60)return Math.round(d)+" d";
  return (Math.round(d/3)/10)+" mo";
}

/* ---------- what to ask ----------
   Smart Review and Analytics are on the rail. The weak drill is a third screen reached from the other two. */
var mode="smart",weak=null,cur=null,flipped=false,shownAt=0,flipMs=0,tick=0,at={},hist=[],last=null,bonus=0,bonusDay="",peek=null,clearArm=false;
function newLeft(){
  if(!newLimit)return 1e9;
  if(bonusDay!==dayKey(now())){bonus=0;bonusDay=dayKey(now());}
  return Math.max(0,newLimit+bonus-dayRec()[2]);
}
function tally(){
  var t=now(),r={due:0,learn:0,fresh:0,seen:0,next:0};
  ALL.forEach(function(c){
    var o=S[c.id];
    if(!o){r.fresh++;return;}
    r.seen++;
    if(o.p===1)r.learn++;else if(o.d<=t)r.due++;else if(!r.next||o.d<r.next)r.next=o.d;
  });
  return r;
}
function pick(){
  var t=now(),lc=null,due=null,dueR=2,nw=null,wait=null;
  ORDER.forEach(function(c){
    var o=S[c.id];
    if(!o){if(!nw)nw=c;return;}
    if(o.p===1){
      var a=at[c.id]||0;
      if(a<=tick){if(!lc||a<(at[lc.id]||0))lc=c;}
      else if(!wait||a<at[wait.id])wait=c;
      return;
    }
    if(o.d<=t){var r=recall(o,t);if(r<dueR){dueR=r;due=c;}}
  });
  return lc||due||(nw&&newLeft()>0?nw:null)||wait;
}
/* Weak review: the seen cards most likely to be forgotten, weighted up for lapses and recent misses. A card counts as
   weak above WEAK_W; the list is the worst 30, and never fewer than 8 once that many cards have been seen. */
function weakRows(){
  var t=now(),rows=[];
  ALL.forEach(function(c){
    var o=S[c.id];if(!o)return;
    var r=recall(o,t),recent=o.h.slice(-4).split("0").length-1;
    rows.push({c:c,o:o,r:r,w:(1-r)+.12*Math.min(5,o.x)+.08*recent+(o.p===1?.3:0)});
  });
  rows.sort(function(a,b){return b.w-a.w||a.c.n-b.c.n;});
  return rows;
}
function weakCount(){return weakRows().filter(function(x){return x.w>WEAK_W;}).length;}
function startWeak(){
  var ids=weakRows().filter(function(x,i){return x.w>WEAK_W||i<8;}).slice(0,WEAK_N).map(function(x){return x.c.id;});
  weak={queue:ids,total:ids.length,done:{},missed:{}};
  cur=null;flipped=false;last=null;render();
}
function current(){
  if(cur)return cur;
  cur=mode==="weak"?(weak&&weak.queue.length?C[weak.queue[0]]:null):pick();
  if(cur){shownAt=performance.now();flipMs=0;}
  return cur;
}
function flip(){if(!cur||flipped)return;flipped=true;flipMs=Math.min(6e4,Math.round(performance.now()-shownAt));render();}
function grade(know){
  if(!cur||!flipped)return;
  var t=now(),id=cur.id,prev=S[id]||null,dk=dayKey(t),dr=dayRec(),fx=mode==="weak"?weak:null;
  hist.push({id:id,prev:prev?copy(prev):null,dk:dk,day:dr.slice(),mode:mode,tick:tick,at:copy(at),last:last,
    fx:fx?{queue:fx.queue.slice(),done:copy(fx.done),missed:copy(fx.missed)}:null});
  if(hist.length>60)hist.shift();
  var a=sched(prev,know,t);
  a.t=prev&&prev.t?Math.round(prev.t*.7+flipMs*.3):flipMs;
  S[id]=a;
  dr[0]++;if(know)dr[1]++;if(!prev)dr[2]++;dr[3]+=Math.min(9e4,Math.round(performance.now()-shownAt));
  tick++;
  if(a.p===1)at[id]=tick+(a.st>=1?8:3);else delete at[id];
  if(fx){
    fx.queue.shift();
    if(know)fx.done[id]=1;
    else{fx.missed[id]=1;fx.queue.splice(Math.min(fx.queue.length,3),0,id);}
  }
  last={know:know,text:know?(a.p===2?"Known. Back in "+span(a.d-t)+".":"Known. Once more later this session."):"Not yet. Back in 3 cards."};
  dr[4]=confidence(t).score;
  save();cur=null;flipped=false;render();
}
function undo(){
  var u=hist.pop();if(!u)return;
  if(u.prev)S[u.id]=u.prev;else delete S[u.id];
  DAYS[u.dk]=u.day;tick=u.tick;at=u.at;last=u.last;mode=u.mode;
  if(u.fx&&weak){weak.queue=u.fx.queue;weak.done=u.fx.done;weak.missed=u.fx.missed;}
  if(DAYS[u.dk])DAYS[u.dk][4]=confidence(now()).score;
  save();cur=C[u.id];flipped=false;shownAt=performance.now();render();
}
function setMode(m){
  var ae=document.activeElement;if(ae&&ae.blur&&navEl&&navEl.contains(ae))ae.blur();   /* so Space turns the card, not the rail button */
  if(m===mode)return;
  mode=m;cur=null;flipped=false;last=null;clearArm=false;
  if(stale()){startWeak();return;}
  render();
}
/* A weak list that is finished or empty is rebuilt each time you come back to it. */
function stale(){return mode==="weak"&&(!weak||!weak.queue.length);}
function setLimit(){
  var opts=[25,50,100,0];newLimit=opts[(opts.indexOf(newLimit)+1)%opts.length];
  try{localStorage.setItem(LS_N,String(newLimit));}catch(e){}
  if(!cur||!S[cur.id]&&!flipped)cur=null;
  render();
}
function clearAll(){
  if(!clearArm){clearArm=true;render();return;}
  clearArm=false;S={};DAYS={};weak=null;hist=[];at={};tick=0;bonus=0;peek=null;save();render();
}

/* ---------- screens ---------- */
var navEl=null,mainEl=null,isOpen=false;
function bar(name,stat){return h("div",{class:"bar"},h("div",{class:"name",text:name}),h("div",{class:"stat",text:stat}));}
function meter(p,label){var i=h("i");i.style.width=(100*Math.max(0,Math.min(1,p)))+"%";return h("div",{class:"smeter",role:"img","aria-label":label},i);}
function renderNav(){
  var all=tally();
  navEl.textContent="";
  function btn(id,ic,nm,pr,cls){
    navEl.appendChild(h("button",{class:"cat"+(cls||""),type:"button","aria-label":id==="stats"?null:ic+" "+nm+", "+pr,"aria-pressed":(mode===id||(id==="smart"&&mode==="weak"))?"true":"false",onclick:function(){setMode(id);}},
      typeof ic==="string"?h("span",{class:"ic",text:ic}):ic,h("span",{class:"nm",text:nm}),pr==null?null:h("span",{class:"pr",text:pr})));
  }
  btn("smart","Smart","Review",(all.due+all.learn)+" due");
  btn("stats",h("span",{class:"hm","aria-hidden":"true"}),"Analytics",null," an");
}
function stateLine(o,t){
  if(!o)return "New card";
  var seen="known "+o.k+" of "+o.n;
  if(o.p===1)return "Learning · "+seen;
  return "Review · last seen "+span(t-o.l)+" ago · "+seen;
}
function limitLabel(){return "New cards a day: "+(newLimit||"no limit");}
function render(){
  if(!isOpen)return;
  var shell=document.getElementById("shell");if(shell)shell.classList.toggle("wide",mode==="stats");
  renderNav();
  var m=mainEl;m.textContent="";
  if(mode==="stats"){renderStats(m);return;}
  var t=now(),fx=mode==="weak"?weak:null,c=current(),tl=tally(),dr=dayRec();
  if(fx){
    var gone=count(fx.done);
    m.appendChild(bar("CDIPQB · Weak drill",gone+" / "+fx.total+(count(fx.missed)?" · "+count(fx.missed)+" missed":"")));
    m.appendChild(meter(fx.total?gone/fx.total:0,gone+" of "+fx.total+" done"));
  }else{
    var nw=Math.min(tl.fresh,newLeft()),left=tl.due+tl.learn+nw;
    m.appendChild(bar("CDIPQB · Smart Review",tl.due+" due · "+tl.learn+" learning · "+nw+" new"));
    m.appendChild(meter(dr[0]+left?dr[0]/(dr[0]+left):0,dr[0]+" answered today, "+left+" left"));
  }
  if(!c){renderDone(m,fx,tl,t);return;}
  var o=S[c.id];
  m.appendChild(h("div",{class:"wfb",role:"status"},
    last?h("span",{class:last.know?"wok":"wsub",text:(last.know?"✓ ":"")+last.text}):h("span",{class:"wsub",text:"Say the answer out loud, then turn the card."})));
  var card=h("div",{class:"ucard"+(flipped?" open":""),onclick:function(){if(!flipped)flip();}},
    h("div",{class:"umeta"},
      h("span",{class:"uchip",text:"D"+c.deck.dom+" · "+c.deck.name}),
      h("span",{class:"uchip k",text:KIND[c.kind]}),
      h("span",{class:"ustate",text:stateLine(o,t)})),
    h("div",{class:"uq"},c.q,c.kind==="D"&&!flipped?h("small",{class:"cqask",text:"What is it, and what does it treat or point to?"}):null));
  if(flipped){
    card.appendChild(h("div",{class:"ua",text:c.a}));
    card.appendChild(h("div",{class:"uwhy"},h("b",{text:"Why"}),c.why));
    card.appendChild(h("div",{class:"usrc",text:"Domain "+c.deck.dom+" · "+DOMS[c.deck.dom-1].name+" · "+c.deck.name+" "+c.n+" of "+c.deck.list.length}));
  }
  m.appendChild(card);
  if(!flipped){
    m.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",onclick:flip},h("kbd",{text:"Space"}),"Show the answer")));
  }else{
    var yes=sched(o||null,true,t);
    m.appendChild(h("div",{class:"actions"},
      h("button",{class:"big",type:"button",onclick:function(){grade(false);}},h("kbd",{text:"N"}),"Don't know",h("small",{text:"back in 3 cards"})),
      h("button",{class:"big know",type:"button",onclick:function(){grade(true);}},h("kbd",{text:"Y"}),"Know",h("small",{text:yes.p===2?"back in "+span(yes.d-t):"once more this session"}))));
  }
  m.appendChild(h("div",{class:"under"},
    hist.length?h("button",{class:"quiet",type:"button",text:"Undo last",onclick:undo}):null,
    mode==="smart"?h("button",{class:"quiet",type:"button",text:limitLabel(),title:"Switch between 25, 50, 100 and no limit",onclick:setLimit}):null));
}
function renderDone(m,fx,tl,t){
  var box=h("div",{class:"wdone"}),acts=[],dr=dayRec();
  function act(text,fn,main){acts.push(h("button",{class:"big"+(main?" yes":""),type:"button",text:text,onclick:fn}));}
  if(fx&&fx.total){
    var again=Object.keys(fx.missed);
    box.appendChild(h("div",{class:"prompt",text:"Weak drill done"}));
    box.appendChild(h("div",{class:"answer",text:(fx.total-again.length)+" of "+fx.total+" known first time"}));
    if(again.length)box.appendChild(h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.map(function(id){return C[id].q;}).join(" · ")));
    act("Smart Review",function(){setMode("smart");},true);
    act("Next weak list",startWeak);
  }else if(fx){
    box.appendChild(h("div",{class:"prompt",text:"Nothing weak yet"}));
    box.appendChild(h("div",{class:"hint",text:"This list is built from cards you have already answered. Start with Smart Review."}));
    act("Smart Review",function(){setMode("smart");},true);
  }else{
    var more=Math.min(25,tl.fresh);
    box.appendChild(h("div",{class:"prompt",text:tl.fresh?"Done for now":"Nothing due"}));
    box.appendChild(h("div",{class:"answer",text:dr[0]?plural(dr[0],"card")+" answered today · "+pct(dr[1]/dr[0])+" known":"Nothing answered yet today"}));
    box.appendChild(h("div",{class:"hint",text:(tl.next?"Next review in "+span(Math.max(MIN,tl.next-t))+". ":"")+(tl.fresh?tl.fresh+" cards not started, and today's new cards are used up.":"")}));
    if(more)act("Learn "+more+" more new cards",function(){bonus+=25;cur=null;render();},true);
    if(tl.seen)act("Drill my weakest "+Math.min(WEAK_N,tl.seen),function(){setMode("weak");},!acts.length);
  }
  m.appendChild(box);
  m.appendChild(h("div",{class:"actions"+(acts.length===1?" one":"")},acts[0],acts[1]));
  m.appendChild(h("div",{class:"under"},hist.length?h("button",{class:"quiet",type:"button",text:"Undo last",onclick:undo}):null,
    mode==="smart"?h("button",{class:"quiet",type:"button",text:limitLabel(),onclick:setLimit}):null));
}

/* ---------- analytics ---------- */
var HEAT=[[239,107,110],[242,154,74],[242,210,75],[165,214,92],[47,178,106]];
function heat(p){
  var x=Math.max(0,Math.min(1,p))*4,i=Math.min(3,Math.floor(x)),f=x-i,a=HEAT[i],b=HEAT[i+1];
  return "rgb("+[0,1,2].map(function(n){return Math.round(a[n]+(b[n]-a[n])*f);}).join(",")+")";
}
function stack(cnt,total){
  var el=h("div",{class:"ustack",role:"img","aria-label":STAGE.map(function(s,i){return cnt[i]+" "+s.toLowerCase();}).join(", ")});
  [4,3,2,1,0].forEach(function(i){if(!cnt[i])return;var s=h("i",{class:"s"+i,title:cnt[i]+" "+STAGE[i].toLowerCase()});s.style.flexGrow=cnt[i];el.appendChild(s);});
  return el;
}
function bars(vals,labels,tips,mark){
  var top=Math.max.apply(null,vals.concat([1])),wrap=h("div",{class:"uchart"}),plot=h("div",{class:"ubars"}),axis=h("div",{class:"uaxis","aria-hidden":"true"});
  var peak=vals.indexOf(Math.max.apply(null,vals));
  vals.forEach(function(v,i){
    var b=h("i");b.style.height=(v?Math.max(3,100*v/top):0)+"%";
    plot.appendChild(h("div",{class:"ubar"+(i<3?" tl":i>vals.length-4?" tr":""),tabindex:"0","data-tip":tips[i],"aria-label":tips[i]},
      (v&&(i===peak||i===mark))?h("span",{class:"v",text:String(v)}):null,b));
    axis.appendChild(h("span",{class:i===mark?"on":null,text:labels[i]}));
  });
  wrap.appendChild(plot);wrap.appendChild(axis);return wrap;
}
function streak(){
  var t=dayStart(now()),n=0;
  if(!(DAYS[dayKey(t)]&&DAYS[dayKey(t)][0]))t-=DAY;
  while(DAYS[dayKey(t+DAY/2)]&&DAYS[dayKey(t+DAY/2)][0]){n++;t-=DAY;}
  return n;
}
function renderStats(m){
  var t=now(),page=h("div",{class:"lhpage"}),all=tally(),cf=confidence(t),ans=0,kn=0,ms=0;
  m.appendChild(bar("CDIPQB · Analytics",all.seen+" / "+ALL.length+" seen"));
  Object.keys(DAYS).forEach(function(k){ans+=DAYS[k][0];kn+=DAYS[k][1];ms+=DAYS[k][3];});

  /* Confidence: the one number to watch, with the line it has to cross. */
  var keys=Object.keys(DAYS).filter(function(k){return DAYS[k][0];}).sort(),today=dayKey(t),before=keys.filter(function(k){return k<today;});
  var prev=before.length?DAYS[before[before.length-1]][4]:null,first=keys.length?keys[0]:null;
  var status,sub;
  if(!all.seen){status="Not started";sub="Answer cards in Smart Review and this number starts to move. It reaches "+READY+" when you are ready to sit the exam.";}
  else if(cf.ready){status="Ready to take the test";sub="You are at "+READY+" or more overall and every domain is at "+READY_DOM+" or more. Keep doing the due cards each day until the exam so it stays there.";}
  else if(cf.score>=READY){status="Almost: one domain is holding you back";sub=cf.low.D.name+" is at "+cf.low.score+". Every domain needs "+READY_DOM+" or more.";}
  else{
    status=cf.score>=65?"Close":cf.score>=40?"Getting there":"Building";
    sub=(READY-cf.score)+" points to go. Weakest domain: "+cf.low.D.name+" at "+cf.low.score+"."+(all.fresh?" "+all.fresh+" cards not started yet count as zero.":"");
  }
  var fill=h("i");fill.style.width=Math.max(1,Math.min(100,cf.score))+"%";fill.style.background=heat(Math.min(1,cf.score/READY*.85+(cf.ready?.15:0)));
  var delta=prev===null?null:cf.score-prev;
  page.appendChild(h("div",{class:"cqconf"+(cf.ready?" ok":"")},
    h("div",{class:"cqnum","aria-label":"Confidence "+cf.score+" out of 100"},String(cf.score),h("small",{text:" / 100"})),
    h("div",{class:"cqbody"},
      h("div",{class:"cqstat"},(cf.ready?"✓ ":"")+"Confidence · "+status,
        delta===null?null:h("span",{class:"cqdelta"+(delta>0?" up":delta<0?" down":""),text:(delta>0?"▲ +":delta<0?"▼ ":"± ")+delta+" since your last study day"})),
      h("div",{class:"cqtrack",role:"img","aria-label":cf.score+" of 100, ready at "+READY},fill,h("b",{title:"Ready at "+READY}),h("span",{class:"cqmark",text:"Ready "+READY})),
      h("div",{class:"cqsub",text:sub}))));

  /* What to do next, worked out from the same numbers. */
  var nweak=weakCount(),advice=[];
  var recent=keys.slice(-7),rn=0;recent.forEach(function(k){rn+=DAYS[k][2];});
  var pace=recent.length>=2&&rn/recent.length>=1?Math.round(rn/recent.length):newLimit;
  if(!all.seen)advice.push("Start Smart Review. It teaches the highest-yield cards first and brings each one back just before you would forget it.");
  else{
    if(all.due+all.learn)advice.push(plural(all.due+all.learn,"card")+" due now.");
    if(all.fresh)advice.push(all.fresh+" not started"+(pace?" (about "+plural(Math.ceil(all.fresh/pace),"day")+" at "+pace+" new a day)":"")+".");
    if(nweak)advice.push(plural(nweak,"weak card")+".");
    if(!(all.due+all.learn)&&!all.fresh)advice.push("Everything has been seen and nothing is due right now.");
  }
  page.appendChild(h("div",{class:"unext"},h("p",null,h("b",{text:"Do next. "}),advice.join(" ")),
    h("button",{class:"big yes",type:"button",text:"Smart Review",onclick:function(){setMode("smart");}}),
    nweak?h("button",{class:"big",type:"button",text:"Drill weakest",onclick:function(){setMode("weak");}}):null));

  var sk=streak(),mins=Math.round(ms/MIN);
  function tile(v,label,sub){return h("div",{class:"wtile"},h("b",{text:v}),label,sub?h("small",{text:sub}):null);}
  page.appendChild(h("div",{class:"wtiles cqtiles"},
    tile(all.seen+" / "+ALL.length,"cards seen",all.fresh+" not started"),
    tile(String(all.due+all.learn),"due now",all.next?"next in "+span(Math.max(MIN,all.next-t)):""),
    tile(ans?pct(kn/ans):"–","known when asked",plural(ans,"answer")),
    tile(sk+(sk===1?" day":" days"),"in a row",mins>=60?(Math.round(mins/6)/10)+" h studied":mins+" min studied")));

  /* Domains, weakest first. Each row is the domain's confidence against the same line; under it, a tile per card. */
  page.appendChild(h("h2",{class:"lhh",text:"By exam domain, weakest first"}));
  page.appendChild(h("div",{class:"ulegend"},h("span",null,h("i",{class:"lhbar"}),"Tile colour: how likely you are to recall the card today, red (low) to green (high). Tap a tile to read the card.")));
  cf.doms.slice().sort(function(a,b){return a.p-b.p||a.D.n-b.D.n;}).forEach(function(x){
    var D=x.D,bi=h("i");bi.style.width=Math.max(1,x.score)+"%";bi.style.background=heat(Math.min(1,x.score/READY*.85+(x.score>=READY?.15:0)));
    var sec=h("section",{class:"usec"},
      h("div",{class:"ushead"},h("span",{class:"n",text:"Domain "+D.n+" · "+D.name}),
        h("span",{class:"v",text:x.score+" / 100 · "+x.seen+" of "+D.cards.length+" seen · "+D.share+" of the exam"})),
      h("div",{class:"cqtrack sm",role:"img","aria-label":"Confidence "+x.score+" of 100"},bi,h("b")));
    D.decks.forEach(function(d){
      var grid=h("div",{class:"ugrid"});
      d.list.forEach(function(c){
        var o=S[c.id],r=recall(o,t);
        grid.appendChild(h("button",{class:"ut"+(o?"":" none"),type:"button",style:o?"background:"+heat(r):null,title:c.q+(o?" · "+pct(r):" · not started"),
          "aria-label":c.q+(o?": estimated recall "+pct(r):": not started"),"aria-pressed":peek===c.id?"true":"false",text:String(c.n),
          onclick:function(){peek=peek===c.id?null:c.id;render();}}));
      });
      if(D.decks.length>1)sec.appendChild(h("div",{class:"cqdeck",text:d.name}));
      sec.appendChild(grid);
      if(peek&&C[peek]&&C[peek].deck===d){
        var c=C[peek],o=S[peek];
        sec.appendChild(h("div",{class:"upeek"},h("span",{class:"q",text:c.q}),h("span",{class:"a",text:c.a}),h("span",{text:c.why}),
          h("span",{class:"s",text:o?STAGE[stage(o)]+" · known "+o.k+" of "+o.n+" · "+plural(o.x,"lapse")+" · "+(o.p===2?(o.d<=t?"due now":"due in "+span(o.d-t)):"in learning"):"Not started"})));
      }
    });
    page.appendChild(sec);
  });

  /* Weakest cards with their answers, for a quick read. */
  page.appendChild(h("h2",{class:"lhh",text:"Glance review: your weakest cards"}));
  var wr=weakRows().filter(function(x){return x.w>WEAK_W;});
  if(!wr.length)page.appendChild(h("div",{class:"lhnote",text:all.seen?"Nothing weak right now.":"Nothing yet. Answer some cards and the weak ones show up here with their answers."}));
  else{
    var list=h("ol",{class:"cqweak"});
    wr.slice(0,12).forEach(function(x){
      list.appendChild(h("li",null,h("span",{class:"q",text:x.c.q}),h("span",{class:"a",text:x.c.a}),
        h("span",{class:"s",text:"D"+x.c.deck.dom+" · "+x.c.deck.name+" · missed "+(x.o.n-x.o.k)+" of "+x.o.n})));
    });
    page.appendChild(list);
    if(wr.length>12)page.appendChild(h("div",{class:"lhnote",text:"And "+(wr.length-12)+" more. Drill weakest takes the worst "+WEAK_N+"."}));
  }

  /* Confidence at the end of each of the last 14 days. */
  var d0=dayStart(t),cv=[],cl=[],ct=[],i,WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],carry=0;
  var older=keys.filter(function(k){return k<dayKey(d0-13*DAY+DAY/2);});if(older.length)carry=DAYS[older[older.length-1]][4];
  for(i=13;i>=0;i--){
    var dt=new Date(d0-i*DAY+DAY/2),r=DAYS[dayKey(dt.getTime())],v=i===0?cf.score:(r&&r[0]?r[4]:null);
    cv.push(v===null?0:v);if(v!==null)carry=v;
    cl.push(i===0?"Today":i%2?"":WD[dt.getDay()]);
    ct.push((i===0?"Today":WD[dt.getDay()]+" "+dt.getDate())+": "+(v===null?"no study":"confidence "+v+(r&&r[0]?", "+plural(r[0],"answer"):"")));
  }
  if(first){
    page.appendChild(h("h2",{class:"lhh",text:"Confidence, last 14 days"}));
    page.appendChild(bars(cv,cl,ct,13));
  }

  page.appendChild(h("div",{class:"lhnote",text:"Confidence is the chance you would still recall each card a week from now, averaged within each exam domain and weighted by the domain's share of the exam. Cards not started count as zero. It measures how well you know this deck; it is not a predicted exam score. Ready means "+READY+" or more overall with every domain at "+READY_DOM+" or more."}));
  if(all.seen||ans)page.appendChild(h("div",{class:"under"},h("button",{class:"quiet",type:"button",text:clearArm?"Tap again to erase all CDIPQB history":"Clear history",onclick:clearAll})));
  m.appendChild(page);
}

function onKey(ev){
  if(!isOpen||ev.metaKey||ev.ctrlKey||ev.altKey)return;
  var k=ev.key.toLowerCase(),onBtn=ev.target&&ev.target.tagName==="BUTTON";
  if(mode==="stats"){if(k==="escape"){ev.preventDefault();setMode("smart");}return;}
  if(onBtn&&(k===" "||k==="enter"))return;
  if(ev.repeat)return;
  if(k==="u"||k==="backspace"){if(hist.length){ev.preventDefault();undo();}return;}
  if(!cur)return;
  if(!flipped){if(k===" "||k==="enter"||k==="arrowdown"||k==="f"){ev.preventDefault();flip();}return;}
  if(k==="y"||k==="k"||k==="2"||k==="arrowright"){ev.preventDefault();grade(true);}
  else if(k==="n"||k==="d"||k==="1"||k==="arrowleft"){ev.preventDefault();grade(false);}
}
window.CDIPQB={
  open:function(nav,main){
    navEl=nav;mainEl=main;
    if(!isOpen){isOpen=true;document.addEventListener("keydown",onKey);}
    /* The side-menu button that was just clicked keeps the focus, and Space would press it again instead of turning the card. */
    var ae=document.activeElement;if(ae&&ae.classList&&ae.classList.contains("app"))ae.blur();
    if(stale()){startWeak();return;}
    render();
  },
  close:function(){
    if(!isOpen)return;
    isOpen=false;document.removeEventListener("keydown",onKey);
    var shell=document.getElementById("shell");if(shell)shell.classList.remove("wide");
  },
  /* For checking by hand in the console. CDIPQB.list() gives every card; CDIPQB.shift(3) moves this page's clock 3 days on. */
  list:function(){return ALL.map(function(c){return {id:c.id,domain:c.deck.dom,deck:c.deck.name,kind:KIND[c.kind],front:c.q,back:c.a,why:c.why,state:S[c.id]||null};});},
  confidence:function(){return confidence(now());},
  shift:function(days){skew+=days*DAY;cur=null;flipped=false;render();return new Date(now()).toString();}
};
})();

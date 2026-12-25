/* UPR2: 400 flip cards on underpayment recovery (upr2-cards.js), answered Know or Don't know, with spaced repetition.

   How a card is scheduled. Each seen card has a stability in days: the gap after which recall is expected to have fallen
   to 90%. Estimated recall after t days is 0.9^(t / stability), and a card is due when t reaches its stability.
   - New card, Know: stability 2 days.
   - Any card, Don't know: it goes into learning. It comes back after 3 other cards, then after 8, and needs a Know both
     times. It then starts again at 1 day (or a quarter of its old stability, up to 7 days, if it had been known before).
   - Review, Know: stability is multiplied by the card's ease (2.5 to start, down 0.2 for each lapse to a floor of 1.3,
     up 0.05 for each success to 2.8). A card reviewed early gets a proportionally smaller increase.
   What Smart review asks next: learning cards whose gap has passed, then due reviews with the lowest estimated recall
   first, then new cards in the order of the guide, up to the daily limit.

   Saved in this browser's local storage: u2-cards (per-card history) and u2-days (answers per day). */
(function(){
"use strict";
var DECKS=window.UPR2_DECKS||[];
var KIND={T:"Term",C:"Code",F:"Formula",W:"Workflow",R:"Rule",X:"Compare",N:"Number",A:"Apply"},KORD=["T","C","F","W","R","X","N","A"];
var KNOTE={T:"what a word means",C:"codes and file segments",F:"how a number is worked out",W:"steps in order and who does them",R:"what the software or the contract always does",X:"telling two things apart",N:"figures to quote",A:"worked cases"};
var STAGE=["New","Learning","Young","Strong","Mastered"];
var DAY=864e5,MIN=6e4,FIRST=2,WEAK_N=30,WEAK_W=.3;
var LS_S="u2-cards",LS_D="u2-days",LS_N="u2-new";

function hash(s){var x=5381;for(var i=0;i<s.length;i++)x=((x<<5)+x+s.charCodeAt(i))|0;return (x>>>0).toString(36);}
var C={},ALL=[];
DECKS.forEach(function(d){
  d.list=[];
  d.cards.forEach(function(row,i){
    var f=row.split("|"),c={id:d.id+"."+hash(f[1]),deck:d,kind:f[0],q:f[1],a:f[2],why:f[3],n:i+1};
    C[c.id]=c;d.list.push(c);ALL.push(c);
  });
});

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
  Object.keys(rd||{}).forEach(function(k){var v=rd[k];if(/^\d{4}-\d\d-\d\d$/.test(k)&&Array.isArray(v)&&v.length===4&&v.every(num))DAYS[k]=v;});
}catch(e){}
try{localStorage.removeItem("u2-tests");localStorage.removeItem("u2-mode");}catch(e){}   /* left by the first version */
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
function dayRec(){var k=dayKey(now());return DAYS[k]||(DAYS[k]=[0,0,0,0]);}   /* answers, knowns, new cards, milliseconds */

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
function span(ms){
  if(ms<45*MIN)return Math.max(1,Math.round(ms/MIN))+" min";
  if(ms<20*36e5)return Math.max(1,Math.round(ms/36e5))+" h";
  var d=ms/DAY;
  if(d<10)return (Math.round(d*10)/10)+" d";
  if(d<60)return Math.round(d)+" d";
  return (Math.round(d/3)/10)+" mo";
}

/* ---------- what to ask ----------
   Three screens only: Smart review, Weak review and Analytics. The page always opens on Smart review. */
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
  ALL.forEach(function(c){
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
  save();cur=null;flipped=false;render();
}
function undo(){
  var u=hist.pop();if(!u)return;
  if(u.prev)S[u.id]=u.prev;else delete S[u.id];
  DAYS[u.dk]=u.day;tick=u.tick;at=u.at;last=u.last;mode=u.mode;
  if(u.fx&&weak){weak.queue=u.fx.queue;weak.done=u.fx.done;weak.missed=u.fx.missed;}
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
    navEl.appendChild(h("button",{class:"cat"+(cls||""),type:"button","aria-label":id==="stats"?null:ic+" "+nm+", "+pr,"aria-pressed":mode===id?"true":"false",onclick:function(){setMode(id);}},
      typeof ic==="string"?h("span",{class:"ic",text:ic}):ic,h("span",{class:"nm",text:nm}),pr==null?null:h("span",{class:"pr",text:pr})));
  }
  btn("smart","Smart","Review",(all.due+all.learn)+" due");
  btn("weak","Weak","Review",plural(weakCount(),"card"));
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
    m.appendChild(bar("UPR2 · Weak review",gone+" / "+fx.total+(count(fx.missed)?" · "+count(fx.missed)+" missed":"")));
    m.appendChild(meter(fx.total?gone/fx.total:0,gone+" of "+fx.total+" done"));
  }else{
    var nw=Math.min(tl.fresh,newLeft()),left=tl.due+tl.learn+nw;
    m.appendChild(bar("UPR2 · Smart review",tl.due+" due · "+tl.learn+" learning · "+nw+" new"));
    m.appendChild(meter(dr[0]+left?dr[0]/(dr[0]+left):0,dr[0]+" answered today, "+left+" left"));
  }
  if(!c){renderDone(m,fx,tl,t);return;}
  var o=S[c.id];
  m.appendChild(h("div",{class:"wfb",role:"status"},
    last?h("span",{class:last.know?"wok":"wsub",text:(last.know?"✓ ":"")+last.text}):h("span",{class:"wsub",text:"Say the answer out loud, then turn the card."})));
  var card=h("div",{class:"ucard"+(flipped?" open":""),onclick:function(){if(!flipped)flip();}},
    h("div",{class:"umeta"},
      h("span",{class:"uchip",text:c.deck.ic+" · "+c.deck.name}),
      h("span",{class:"uchip k",text:KIND[c.kind]}),
      h("span",{class:"ustate",text:stateLine(o,t)})),
    h("div",{class:"uq",text:c.q}));
  if(flipped){
    card.appendChild(h("div",{class:"ua",text:c.a}));
    card.appendChild(h("div",{class:"uwhy"},h("b",{text:"Why"}),c.why));
    card.appendChild(h("div",{class:"usrc",text:"Guide p. "+c.deck.page+" · "+c.deck.group+" · card "+c.n+" of "+c.deck.list.length}));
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
    box.appendChild(h("div",{class:"prompt",text:"Weak review done"}));
    box.appendChild(h("div",{class:"answer",text:(fx.total-again.length)+" of "+fx.total+" known first time"}));
    if(again.length)box.appendChild(h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.map(function(id){return C[id].q;}).join(" · ")));
    act("Smart review",function(){setMode("smart");},true);
    act("Next weak list",startWeak);
  }else if(fx){
    box.appendChild(h("div",{class:"prompt",text:"Nothing weak yet"}));
    box.appendChild(h("div",{class:"hint",text:"This list is built from cards you have already answered. Start with Smart review."}));
    act("Smart review",function(){setMode("smart");},true);
  }else{
    var more=Math.min(25,tl.fresh);
    box.appendChild(h("div",{class:"prompt",text:tl.fresh?"Done for now":"Nothing due"}));
    box.appendChild(h("div",{class:"answer",text:dr[0]?plural(dr[0],"card")+" answered today · "+pct(dr[1]/dr[0])+" known":"Nothing answered yet today"}));
    box.appendChild(h("div",{class:"hint",text:(tl.next?"Next review in "+span(Math.max(MIN,tl.next-t))+". ":"")+(tl.fresh?tl.fresh+" cards not started, and today's new cards are used up.":"")}));
    if(more)act("Learn "+more+" more new cards",function(){bonus+=25;cur=null;render();},true);
    if(tl.seen)act("Weak review",function(){setMode("weak");},!acts.length);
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
  var t=now(),page=h("div",{class:"lhpage"}),all=tally(),cnt=[0,0,0,0,0],sum=0,sumSeen=0,ans=0,kn=0,ms=0;
  m.appendChild(bar("UPR2 · Analytics",all.seen+" / "+ALL.length+" seen"));
  ALL.forEach(function(c){var o=S[c.id];cnt[stage(o)]++;if(o){var r=recall(o,t);sum+=r;sumSeen+=r;}});
  Object.keys(DAYS).forEach(function(k){ans+=DAYS[k][0];kn+=DAYS[k][1];ms+=DAYS[k][3];});
  var sk=streak(),mins=Math.round(ms/MIN);
  function tile(v,label,sub){return h("div",{class:"wtile"},h("b",{text:v}),label,sub?h("small",{text:sub}):null);}
  page.appendChild(h("div",{class:"wtiles utiles"},
    tile(pct(sum/ALL.length),"estimated recall of all "+ALL.length+" today",all.seen?pct(sumSeen/all.seen)+" of the cards you have seen":"no cards seen yet"),
    tile(all.seen+" / "+ALL.length,"cards seen",all.fresh+" not started"),
    tile(String(cnt[4]),"mastered",cnt[3]+" strong · "+cnt[2]+" young · "+cnt[1]+" learning"),
    tile(String(all.due+all.learn),"due now",all.next?"next in "+span(Math.max(MIN,all.next-t)):""),
    tile(ans?pct(kn/ans):"–","known when asked",plural(ans,"answer")+" in all"),
    tile(sk+(sk===1?" day":" days"),"in a row",mins>=60?(Math.round(mins/6)/10)+" h studied":mins+" min studied")));

  /* What to do next: worked out from the same numbers. */
  var secs=DECKS.map(function(d){
    var n=0,s=0,c5=[0,0,0,0,0];d.list.forEach(function(c){var o=S[c.id];c5[stage(o)]++;if(o){n++;s+=recall(o,t);}});
    return {d:d,seen:n,p:n?s/n:null,all:s/d.list.length,cnt:c5};
  });
  var worst=secs.filter(function(x){return x.seen>=5;}).sort(function(a,b){return a.p-b.p;})[0],nweak=weakCount();
  var recent=Object.keys(DAYS).sort().slice(-7),rn=0;recent.forEach(function(k){rn+=DAYS[k][2];});
  var pace=recent.length?rn/recent.length:0,advice=[];
  if(!all.seen)advice.push("Start with Smart review. It teaches the cards in the order of the guide and brings each one back just before you would forget it.");
  else{
    if(all.due+all.learn)advice.push("Start with the "+plural(all.due+all.learn,"card")+" due now: these are the closest to being forgotten.");
    if(worst&&worst.p<.85)advice.push("Weakest section: "+worst.d.ic+" · "+worst.d.name+" at "+pct(worst.p)+" recall on the cards you have seen.");
    if(nweak)advice.push(plural(nweak,"card")+" on the weak list.");
    var rate=recent.length>=2&&pace>=1?Math.round(pace):newLimit;   /* your own pace once there are two days to go on, the daily limit until then */
    if(all.fresh)advice.push(all.fresh+" cards not started."+(rate?" At "+rate+" new cards a day that is about "+plural(Math.ceil(all.fresh/rate),"more day")+".":""));
    else if(!(all.due+all.learn))advice.push("Every card has been seen and nothing is due.");
  }
  page.appendChild(h("div",{class:"unext"},h("p",null,h("b",{text:"Do next. "}),advice.join(" ")),
    h("button",{class:"big yes",type:"button",text:"Smart review",onclick:function(){setMode("smart");}}),
    nweak?h("button",{class:"big",type:"button",text:"Weak review",onclick:function(){setMode("weak");}}):null));

  /* Sections: weakest first among those started; sections not started yet go last, in guide order. */
  page.appendChild(h("h2",{class:"lhh",text:"By section"}));
  page.appendChild(h("div",{class:"ulegend"},
    h("span",null,h("i",{class:"lhbar"}),"Tile colour: estimated recall today, red (low) to green (high)"),
    [4,3,2,1,0].map(function(i){return h("span",null,h("i",{class:"s"+i}),STAGE[i]);}).reduce(function(f,el){f.appendChild(el);return f;},h("span",{class:"ustages"}))));
  secs.slice().sort(function(a,b){return (a.p===null?2:a.p)-(b.p===null?2:b.p)||DECKS.indexOf(a.d)-DECKS.indexOf(b.d);}).forEach(function(x){
    var d=x.d,grid=h("div",{class:"ugrid"});
    d.list.forEach(function(c){
      var o=S[c.id],r=recall(o,t);
      grid.appendChild(h("button",{class:"ut"+(o?"":" none"),type:"button",style:o?"background:"+heat(r):null,title:c.q+(o?" · "+pct(r):" · not started"),
        "aria-label":c.q+(o?": estimated recall "+pct(r):": not started"),"aria-pressed":peek===c.id?"true":"false",text:String(c.n),
        onclick:function(){peek=peek===c.id?null:c.id;render();}}));
    });
    var sec=h("section",{class:"usec"},
      h("div",{class:"ushead"},h("span",{class:"n",text:d.ic+" · "+d.name}),
        h("span",{class:"v",text:x.p===null?"not started":pct(x.p)+" recall · "+x.seen+" of "+d.list.length+" seen · "+x.cnt[4]+" mastered"})),
      stack(x.cnt,d.list.length),grid);
    if(peek&&C[peek]&&C[peek].deck===d){
      var c=C[peek],o=S[peek];
      sec.appendChild(h("div",{class:"upeek"},h("span",{class:"q",text:c.n+". "+c.q}),h("span",{class:"a",text:c.a}),h("span",{text:c.why}),
        h("span",{class:"s",text:o?STAGE[stage(o)]+" · known "+o.k+" of "+o.n+" · "+plural(o.x,"lapse")+" · "+(o.p===2?"stability "+span(o.s*DAY)+" · "+(o.d<=t?"due now":"due in "+span(o.d-t)):"in learning")+(o.t?" · "+(Math.round(o.t/100)/10)+" s to answer":""):"Not started"})));
    }
    page.appendChild(sec);
  });

  /* The kind of knowledge: is it the vocabulary, the codes, the formulas or the worked cases that are weak? */
  page.appendChild(h("h2",{class:"lhh",text:"By kind of card"}));
  var kinds=KORD.map(function(k){
    var n=0,sn=0,s=0,a=0,kk=0;
    ALL.forEach(function(c){if(c.kind!==k)return;n++;var o=S[c.id];if(o){sn++;s+=recall(o,t);a+=o.n;kk+=o.k;}});
    return {k:k,n:n,seen:sn,p:sn?s/sn:null,a:a,kk:kk};
  }).sort(function(a,b){return (a.p===null?2:a.p)-(b.p===null?2:b.p);});
  var kr=h("div",{class:"wreg ufix"});
  kinds.forEach(function(x){
    var bi=h("i");bi.style.width=(x.p===null?0:100*x.p)+"%";if(x.p!==null)bi.style.background=heat(x.p);
    kr.appendChild(h("div",{class:"wrr"},h("span",{class:"wmn"},KIND[x.k],h("small",{text:" "+KNOTE[x.k]})),h("span",{class:"wmb","aria-hidden":"true"},bi),
      h("span",{class:"wmc",text:x.p===null?"not started":pct(x.p)+" · "+x.seen+" of "+x.n+" seen"})));
  });
  page.appendChild(kr);

  page.appendChild(h("h2",{class:"lhh",text:"Weakest cards"}));
  var wr=weakRows().filter(function(x){return x.w>WEAK_W;});
  if(!wr.length)page.appendChild(h("div",{class:"lhnote",text:all.seen?"Nothing weak right now.":"Nothing yet. Answer some cards and the weak ones show up here."}));
  else{
    var list=h("ol",{class:"wmiss ufix"});
    wr.slice(0,15).forEach(function(x){
      var bi=h("i");bi.style.width=Math.max(4,100*x.r)+"%";bi.style.background=heat(x.r);
      list.appendChild(h("li",null,h("span",{class:"wmn"},x.c.q,h("small",{text:" "+x.c.deck.ic+" · "+KIND[x.c.kind]})),h("span",{class:"wmb","aria-hidden":"true"},bi),
        h("span",{class:"wmc",text:pct(x.r)+" · missed "+(x.o.n-x.o.k)+" of "+x.o.n})));
    });
    page.appendChild(list);
    if(wr.length>15)page.appendChild(h("div",{class:"lhnote",text:"And "+(wr.length-15)+" more. Weak review takes the worst "+WEAK_N+"."}));
  }

  /* Reviews coming up: today's bar includes everything already overdue. */
  var d0=dayStart(t),fc=[],fl=[],ft=[],i;
  for(i=0;i<14;i++)fc.push(0);
  ALL.forEach(function(c){var o=S[c.id];if(!o)return;var k=o.p===1?0:Math.max(0,Math.floor((dayStart(o.d)-d0)/DAY+.5));if(k<14)fc[k]++;});
  var WD=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  for(i=0;i<14;i++){var dd=new Date(d0+i*DAY+DAY/2);fl.push(i===0?"Today":i%2?"":WD[dd.getDay()]);ft.push((i===0?"Today":WD[dd.getDay()]+" "+dd.getDate())+": "+plural(fc[i],"review")+" due");}
  page.appendChild(h("h2",{class:"lhh",text:"Reviews due, next 14 days"}));
  page.appendChild(bars(fc,fl,ft,0));

  var ac=[],al=[],atip=[];
  for(i=13;i>=0;i--){
    var dt=new Date(d0-i*DAY+DAY/2),r=DAYS[dayKey(dt.getTime())]||[0,0,0,0];
    ac.push(r[0]);al.push(i===0?"Today":i%2?"":WD[dt.getDay()]);
    atip.push((i===0?"Today":WD[dt.getDay()]+" "+dt.getDate())+": "+(r[0]?plural(r[0],"answer")+", "+pct(r[1]/r[0])+" known, "+r[2]+" new":"nothing"));
  }
  page.appendChild(h("h2",{class:"lhh",text:"Cards answered, last 14 days"}));
  page.appendChild(bars(ac,al,atip,13));

  page.appendChild(h("div",{class:"lhnote",text:"Estimated recall is worked out from each card's history: it starts at 100% when you answer Know and falls as days pass, more slowly each time you get the card right. Cards not started count as 0% in the figure for all "+ALL.length+". Young is a memory good for under 3 days, strong for 3 to 10, mastered for 10 or more. Tap a numbered tile to see its card."}));
  if(all.seen||ans)page.appendChild(h("div",{class:"under"},h("button",{class:"quiet",type:"button",text:clearArm?"Tap again to erase all UPR2 history":"Clear history",onclick:clearAll})));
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
window.UPR2={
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
  /* For checking by hand in the console. UPR2.list() gives every card; UPR2.shift(3) moves this page's clock 3 days on. */
  list:function(){return ALL.map(function(c){return {id:c.id,section:c.deck.name,kind:KIND[c.kind],front:c.q,back:c.a,why:c.why,state:S[c.id]||null};});},
  shift:function(days){skew+=days*DAY;cur=null;flipped=false;render();return new Date(now()).toString();}
};
})();

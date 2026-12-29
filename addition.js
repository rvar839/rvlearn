/* Addition: a sum is shown with an empty box. The answer is typed into the box and Enter is pressed.
   For now there is one set, +1: 1 + 1 up to 9 + 1.
   Nothing counts until Enter is pressed. A wrong answer shows the right one with dots to count, which then has to be
   typed (and Enter pressed) to carry on; that sum comes back two cards later until it is answered right. The round ends
   when every tile is green. It offers open(rail, main) and close() like the other sections.
   History is kept in this browser's local storage (ad-stats). */
(function(){
"use strict";

/* Sets: one number added to a run of numbers. To add +2 later: {id:"p2",name:"Plus 2",ic:"+2",add:2,from:1,to:9}. */
var SETS=[
  {id:"p1",name:"Plus 1",ic:"+1",add:1,from:1,to:9}
];
/* A sum is keyed "3+1". P holds each one once, even if two sets share it. */
var P={},ALL=[];
SETS.forEach(function(st){
  st.keys=[];
  for(var a=st.from;a<=st.to;a++){
    var k=a+"+"+st.add;st.keys.push(k);
    if(!P[k]){P[k]={key:k,a:a,b:st.add,ans:a+st.add};ALL.push(k);}
  }
});
function say(k){var p=P[k];return p.a+" + "+p.b;}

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
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function count(o){return Object.keys(o).length;}

/* History, per sum: h is the first answer of each round it came up in, newest last, as 1s and 0s (the last 12 are kept);
   t is how many rounds it was asked in, m how many of those were missed, w the last wrong answer typed. */
var LS="ad-stats",LS_SET="ad-set",LS_ORD="ad-order",stats={};
function clean(o){
  var out={};if(!o||typeof o!=="object")return out;
  Object.keys(o).forEach(function(k){
    var e=o[k];
    if(P[k]&&e&&typeof e.h==="string"&&/^[01]{1,12}$/.test(e.h)&&typeof e.t==="number"&&isFinite(e.t)&&e.t>0)
      out[k]={h:e.h,t:e.t,m:typeof e.m==="number"&&isFinite(e.m)?Math.max(0,Math.min(e.t,e.m)):0,w:/^\d{1,2}$/.test(e.w)?e.w:""};
  });
  return out;
}
try{stats=clean(JSON.parse(localStorage.getItem(LS)||"{}"));}catch(e){}
function saveStats(){try{localStorage.setItem(LS,JSON.stringify(stats));}catch(e){}}
function record(k,ok,val){
  var e=stats[k]||{h:"",t:0,m:0,w:""};
  stats[k]={h:(e.h+(ok?"1":"0")).slice(-12),t:e.t+1,m:e.m+(ok?0:1),w:ok?e.w:(/^\d{1,2}$/.test(val)?val:"")};
  saveStats();
}

/* A round: every sum of the set once, in order (1 + 1 first) or mixed up. A sum answered right first time goes green and
   is finished. A missed one goes red and comes back after NEAR other sums until it is answered right. */
var NEAR=2;
var set=SETS[0],runs={},view="play",phase="ask",typed="",mixed=false,clearArm=false,doneAt=0;
try{var sv=localStorage.getItem(LS_SET);SETS.forEach(function(st){if(st.id===sv)set=st;});mixed=localStorage.getItem(LS_ORD)==="mixed";}catch(e){}
function fresh(){return {queue:mixed?shuffle(set.keys):set.keys.slice(),done:{},missed:{},start:0,end:0};}
function run(){return runs[set.id]||(runs[set.id]=fresh());}

/* Enter was pressed. In the "ask" phase a right answer finishes the sum and a wrong one opens the "fix" phase, where the
   answer is on show and only the right number is taken. Returns false when a fix answer is not right yet. */
function submit(val){
  var r=run(),k=r.queue[0];if(!k||beat)return;
  var v=String(val==null?"":val).trim(),ok=/^\d{1,2}$/.test(v)&&Number(v)===P[k].ans;
  if(!r.start)r.start=Date.now();
  if(phase==="fix"){
    if(!ok)return false;
    r.queue.shift();r.queue.splice(Math.min(r.queue.length,NEAR),0,k);
    phase="ask";typed="";render();return true;
  }
  var first=!r.missed[k];
  if(ok){
    if(first)record(k,true);
    r.done[k]=1;r.queue.shift();
    if(!r.queue.length){r.end=Date.now();}
    celebrate(k);
  }else{
    if(first)record(k,false,v);
    r.missed[k]=1;phase="fix";typed=v;render();
  }
  return true;
}
function restart(){stopBeat();runs[set.id]=fresh();phase="ask";typed="";render();}
function setSet(st){if(st===set&&view==="play")return;stopBeat();set=st;view="play";phase="ask";typed="";clearArm=false;try{localStorage.setItem(LS_SET,st.id);}catch(e){}render();}
function showStats(){stopBeat();view="stats";clearArm=false;render();}
function clearStats(){if(!clearArm){clearArm=true;render();return;}clearArm=false;stats={};saveStats();render();}
/* In order or mixed. Switching re-orders what is left of the round; a sum being corrected stays where it is. */
function toggleOrder(){
  stopBeat();
  mixed=!mixed;try{localStorage.setItem(LS_ORD,mixed?"mixed":"order");}catch(e){}
  var r=run(),head=phase==="fix"?r.queue.slice(0,1):[],rest=r.queue.slice(head.length),pos={};
  set.keys.forEach(function(k,i){pos[k]=i;});
  r.queue=head.concat(mixed?shuffle(rest):rest.sort(function(a,b){return pos[a]-pos[b];}));
  render();
}

/* ---------- the reward for a right answer: the sum turns green, its tile pops and stars fly out of the box. The next
   sum appears after a short beat, and keys are ignored until then. ---------- */
var beat=0,STARS=["#f5b301","#ffd84d","#ff8a3d","#4a8df0","#35b56f"];
function stopBeat(){if(beat){clearTimeout(beat);beat=0;}}
function calm(){return !document.body.animate||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);}
function fxLayer(){var f=document.getElementById("lfx");if(!f){f=document.createElement("div");f.id="lfx";document.body.appendChild(f);}return f;}
function stars(x,y,n,reach){
  var f=fxLayer();
  for(var i=0;i<n;i++){(function(i){
    var st=document.createElement("div"),a=(i/n)*Math.PI*2+Math.random()*.5,d=reach*(.55+Math.random()*.6);
    st.className="st";st.textContent="★";st.style.color=STARS[i%STARS.length];st.style.fontSize=(16+Math.random()*18)+"px";
    f.appendChild(st);
    var from="translate("+x+"px,"+y+"px) ",to="translate("+(x+Math.cos(a)*d)+"px,"+(y+Math.sin(a)*d)+"px) ";
    st.animate([{transform:from+"scale(.2) rotate(0deg)",opacity:1},{transform:to+"scale(1.2) rotate(140deg)",opacity:1,offset:.6},{transform:to+"scale(.3) rotate(220deg)",opacity:0}],
      {duration:650+Math.random()*250,easing:"cubic-bezier(.15,.8,.3,1)"}).onfinish=function(){st.remove();};
  })(i);}
}
function celebrate(k){
  var inp=document.getElementById("adin"),still=calm(),r=run(),total=set.keys.length,done=count(r.done);
  if(!inp||!mainEl){render();return;}
  inp.readOnly=true;inp.classList.remove("off","shake");inp.classList.add("on");
  inp.parentNode.classList.add("yay");
  var tile=mainEl.querySelector('.lt[data-k="'+k+'"]');
  if(tile){tile.classList.remove("no","cur");tile.classList.add("ok");if(!still)tile.classList.add("pop");}
  var stat=mainEl.querySelector(".bar .stat"),mb=mainEl.querySelector(".smeter i"),tip=mainEl.querySelector(".adhint");
  if(stat)stat.textContent=done+" / "+total+" green";
  if(mb)mb.style.width=(100*done/total)+"%";
  if(tip)tip.textContent="Yes! "+say(k)+" = "+P[k].ans;
  if(!still){var b=inp.getBoundingClientRect();stars(b.left+b.width/2,b.top+b.height/2,12,Math.max(90,b.height*1.3));}
  beat=setTimeout(function(){beat=0;render();},still?600:900);
}

/* ---------- screens ---------- */
var navEl=null,mainEl=null,isOpen=false;
function bar(name,stat){return h("div",{class:"bar"},h("div",{class:"name",text:name}),h("div",{class:"stat",text:stat}));}
function renderNav(){
  navEl.textContent="";
  SETS.forEach(function(st){
    var r=runs[st.id],d=r?count(r.done):0;
    navEl.appendChild(h("button",{class:"cat",type:"button","aria-pressed":st===set&&view==="play"?"true":"false",onclick:function(){setSet(st);}},
      h("span",{class:"ic",text:st.ic}),h("span",{class:"nm",text:st.name}),h("span",{class:"pr",text:d+" / "+st.keys.length})));
  });
  navEl.appendChild(h("button",{class:"cat an",type:"button","aria-pressed":view==="stats"?"true":"false",onclick:showStats},
    h("span",{class:"hm","aria-hidden":"true"}),h("span",{class:"nm",text:"Analytics"})));
}
/* The helper after a miss: one numbered dot for each thing being added, popping in one at a time to count together.
   The dots that were added on are a different colour. */
function dots(p){
  var box=h("div",{class:"addots",role:"img","aria-label":p.a+" and "+p.b+" more makes "+p.ans}),n=0,i;
  for(i=0;i<p.a;i++){n++;box.appendChild(h("i",{style:"animation-delay:"+(.1+.22*n)+"s",text:String(n)}));}
  for(i=0;i<p.b;i++){n++;box.appendChild(h("i",{class:i?"b":"b gap",style:"animation-delay:"+(.1+.22*n)+"s",text:String(n)}));}
  return box;
}
function shake(inp){inp.classList.remove("shake");void inp.offsetWidth;inp.classList.add("shake");}
function focusIn(inp){try{inp.focus({preventScroll:true});}catch(err){inp.focus();}}
/* Colour the box while correcting: red once the digits cannot become the answer, green when they are the answer. */
function sync(inp){
  inp.classList.remove("shake");
  if(phase!=="fix"||inp.readOnly)return;
  var k=run().queue[0];if(!k)return;
  var v=inp.value,a=String(P[k].ans);
  inp.classList.toggle("off",a.indexOf(v)!==0);inp.classList.toggle("on",v===a);
}
/* Enter: nothing typed is not an answer, so the box just shakes. In the fix phase a wrong number is cleared to try again. */
function go(){
  var inp=document.getElementById("adin");if(!inp||beat||inp.readOnly)return;
  if(!inp.value){shake(inp);focusIn(inp);return;}
  if(submit(inp.value)===false){inp.value="";sync(inp);shake(inp);focusIn(inp);}
}
function render(){
  if(!isOpen)return;
  stopBeat();
  renderNav();
  var m=mainEl;m.textContent="";
  if(view==="stats"){renderStats(m);return;}
  var r=run(),total=set.keys.length,done=count(r.done),miss=count(r.missed),k=r.queue[0];
  m.appendChild(bar("Addition · "+set.name,done+" / "+total+" green"));
  var mb=h("i");mb.style.width=(100*done/total)+"%";
  m.appendChild(h("div",{class:"smeter",role:"img","aria-label":done+" of "+total+" done"},mb));
  var tiles=h("div",{class:"adtiles","aria-label":"Sums done so far"});
  set.keys.forEach(function(x){
    tiles.appendChild(h("div",{"data-k":x,class:"lt"+(r.done[x]?" ok":r.missed[x]?" no":"")+(x===k?" cur":""),
      "aria-label":say(x)+(r.done[x]?", done":r.missed[x]?", not yet":""),text:x}));
  });
  m.appendChild(tiles);
  if(!k){
    var again=set.keys.filter(function(x){return r.missed[x];}),secs=Math.max(1,Math.round((r.end-r.start)/1000));
    doneAt=Date.now();
    m.appendChild(h("div",{class:"wdone"},
      h("div",{class:"prompt",text:"All "+total+" green!"}),
      h("div",{class:"answer",text:(total-again.length)+" on the first try"}),
      r.start?h("div",{class:"hint",text:secs>=60?Math.floor(secs/60)+" min "+(secs%60)+" s":secs+" s"}):null,
      again.length?h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.map(say).join(" · ")):null));
    m.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",onclick:restart},h("kbd",{text:"Enter"}),"Go again")));
    return;
  }
  var p=P[k],fix=phase==="fix";
  var inp=h("input",{class:"adin",id:"adin",type:"text",inputmode:"numeric",maxlength:"2",autocomplete:"off",autocorrect:"off",spellcheck:"false",enterkeyhint:"go",
    "aria-label":fix?"Type "+p.ans:"Answer to "+p.a+" plus "+p.b});
  inp.addEventListener("input",function(){
    var v=inp.value.replace(/\D/g,"").slice(0,2);if(v!==inp.value)inp.value=v;
    sync(inp);
  });
  inp.addEventListener("keydown",function(ev){
    if(ev.key!=="Enter"||ev.isComposing)return;
    ev.preventDefault();if(!ev.repeat)go();
  });
  var eq=h("form",{class:"adeq",novalidate:"",onsubmit:function(ev){ev.preventDefault();go();}},
    h("span",{text:String(p.a)}),h("span",{class:"op",text:"+"}),h("span",{text:String(p.b)}),h("span",{class:"op",text:"="}),inp);
  var stage=h("div",{class:"lstage adstage"});
  if(fix){
    stage.appendChild(dots(p));
    stage.appendChild(eq);
    stage.appendChild(h("div",{class:"adcap",role:"status"},say(k)+" = ",h("b",{text:String(p.ans)})));
    stage.appendChild(h("div",{class:"adhint"},(typed?"You typed "+typed+". ":"")+"Type ",h("b",{text:String(p.ans)}),", then press ",h("kbd",{text:"Enter"})));
  }else{
    stage.appendChild(eq);
    stage.appendChild(h("div",{class:"adhint"},(r.missed[k]?"Back again. ":"")+"Type the answer, then press ",h("kbd",{text:"Enter"})));
  }
  m.appendChild(h("div",{class:"lwrap"},stage));
  /* A touch screen's number pad may have no Enter key, so it gets a button. With a real keyboard there is only the key. */
  m.appendChild(h("div",{class:"actions one adgo"},h("button",{class:"big yes",type:"button",text:"Enter",onclick:go})));
  m.appendChild(h("div",{class:"under"},
    fix?null:h("button",{class:"quiet",type:"button",text:"Show the answer",onclick:function(){submit("");}}),
    h("button",{class:"quiet",type:"button",text:mixed?"Order: mixed":"Order: 1 to "+set.to,title:"Switch between counting order and mixed order",onclick:toggleOrder}),
    (done||miss)?h("button",{class:"quiet",type:"button",text:"Restart round",onclick:restart}):null));
  focusIn(inp);
}

/* ---------- analytics: a tile for each sum, coloured red to green by how often the first answer was right ---------- */
var HEAT=[[239,107,110],[242,154,74],[242,210,75],[165,214,92],[47,178,106]];
function heat(p){
  var x=Math.max(0,Math.min(1,p))*4,i=Math.min(3,Math.floor(x)),f=x-i,a=HEAT[i],b=HEAT[i+1];
  return "rgb("+[0,1,2].map(function(n){return Math.round(a[n]+(b[n]-a[n])*f);}).join(",")+")";
}
function known(k){var s=stats[k];return s?(s.h.split("1").length-1)/s.h.length:null;}
function renderStats(m){
  m.appendChild(bar("Addition · Analytics","How well he knows each sum"));
  var page=h("div",{class:"lhpage"}),tried=0,asked=0,missed=0,rows=[];
  ALL.forEach(function(k){var s=stats[k];if(!s)return;tried++;asked+=s.t;missed+=s.m;if(s.m)rows.push([k,s]);});
  page.appendChild(h("div",{class:"wtiles"},
    h("div",{class:"wtile"},h("b",{text:tried+" / "+ALL.length}),"sums tried"),
    h("div",{class:"wtile"},h("b",{text:asked?Math.round(100*(asked-missed)/asked)+"%":"–"}),"right first time"),
    h("div",{class:"wtile"},h("b",{text:String(missed)}),"misses in all")));
  page.appendChild(h("div",{class:"lhscale"},
    h("div",{class:"lhbar",role:"img","aria-label":"Colour scale: red is rarely right, yellow about half the time, green well known"}),
    h("div",{class:"lhends"},h("span",{text:"Rarely right"}),h("span",{text:"About half"}),h("span",{text:"Knows it well"})),
    h("div",{class:"lhnone"},h("i"),"Not tried yet")));
  SETS.forEach(function(st){
    var g=h("div",{class:"lhgrid"});
    st.keys.forEach(function(k){
      var s=stats[k],p=known(k),hits=s?s.h.split("1").length-1:0;
      g.appendChild(s?h("div",{class:"lhc ad",style:"background:"+heat(p),title:Math.round(p*100)+"%","aria-label":say(k)+": right "+hits+" of "+s.h.length+" times"},
          h("span",{class:"g",text:k}),h("span",{class:"p",text:hits+" / "+s.h.length})):
        h("div",{class:"lhc ad none","aria-label":say(k)+": not tried yet"},h("span",{class:"g",text:k}),h("span",{class:"p",text:"–"})));
    });
    page.appendChild(h("h2",{class:"lhh",text:st.name}));page.appendChild(g);
  });
  page.appendChild(h("h2",{class:"lhh",text:"Most often missed"}));
  rows.sort(function(a,b){return b[1].m-a[1].m||b[1].m/b[1].t-a[1].m/a[1].t||ALL.indexOf(a[0])-ALL.indexOf(b[0]);});
  if(!rows.length)page.appendChild(h("div",{class:"lhnote",text:tried?"No misses so far.":"Nothing yet. Play a round and the tiles fill in with colour."}));
  else{
    var list=h("ol",{class:"wmiss"}),top=rows[0][1].m;
    rows.forEach(function(rw){
      var s=rw[1],bi=h("i");bi.style.width=Math.max(4,100*s.m/top)+"%";bi.style.background=heat(known(rw[0]));
      list.appendChild(h("li",null,
        h("span",{class:"wmn"},say(rw[0])+" = "+P[rw[0]].ans,s.w?h("small",{text:" · last typed "+s.w}):null),
        h("span",{class:"wmb","aria-hidden":"true"},bi),
        h("span",{class:"wmc",text:"missed "+s.m+" of "+s.t})));
    });
    page.appendChild(list);
  }
  page.appendChild(h("div",{class:"lhnote",text:"Only the first answer to a sum in a round is counted. Tile colour uses the last 12 rounds the sum came up in."}));
  if(count(stats))page.appendChild(h("div",{class:"under"},h("button",{class:"quiet",type:"button",text:clearArm?"Tap again to erase all history":"Clear history",onclick:clearStats})));
  m.appendChild(page);
}

/* Keys pressed while the box has lost focus (after a click elsewhere, say) still go to the box, so a child never has
   to click back into it. */
function onKey(ev){
  if(!isOpen||ev.metaKey||ev.ctrlKey||ev.altKey)return;
  var k=ev.key,onButton=ev.target&&ev.target.tagName==="BUTTON";
  if(view==="stats"){if(k==="Escape"){ev.preventDefault();view="play";render();}return;}
  if(!run().queue.length&&!beat){
    /* The finished screen: Enter starts again, but not within a moment of arriving, so a held or mashed key does not skip it. */
    if(k==="Enter"&&!onButton){ev.preventDefault();if(!ev.repeat&&Date.now()-doneAt>1200)restart();}
    return;
  }
  var inp=document.getElementById("adin");if(!inp||ev.target===inp)return;
  if(onButton&&(k==="Enter"||k===" "))return;
  if(/^[0-9]$/.test(k)){ev.preventDefault();if(!beat&&!inp.readOnly&&inp.value.length<2){inp.value+=k;sync(inp);}focusIn(inp);}
  else if(k==="Backspace"){ev.preventDefault();if(!beat&&!inp.readOnly){inp.value=inp.value.slice(0,-1);sync(inp);}focusIn(inp);}
  else if(k==="Enter"){ev.preventDefault();if(!ev.repeat)go();}
}
/* A phone with its keyboard up: shrink the page to what is visible so the sum stays in view. */
function onViewport(){
  var vv=window.visualViewport,shell=document.querySelector(".shell");if(!vv||!shell)return;
  var kb=isOpen&&vv.height<window.innerHeight-90;
  shell.style.height=kb?Math.round(vv.height)+"px":"";
  if(kb)window.scrollTo(0,0);
}
window.Addition={
  open:function(nav,main){
    navEl=nav;mainEl=main;
    if(!isOpen){
      isOpen=true;document.addEventListener("keydown",onKey);
      if(window.visualViewport)window.visualViewport.addEventListener("resize",onViewport);
    }
    render();
  },
  close:function(){
    if(!isOpen)return;
    stopBeat();
    isOpen=false;document.removeEventListener("keydown",onKey);
    if(window.visualViewport)window.visualViewport.removeEventListener("resize",onViewport);
    var shell=document.querySelector(".shell");if(shell)shell.style.height="";
  },
  /* For checking by hand in the console: Addition.list() gives every sum and its answer. */
  list:function(){return ALL.map(function(k){return {sum:say(k),answer:P[k].ans};});}
};
})();

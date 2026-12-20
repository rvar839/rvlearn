/* World Countries: name the highlighted country by typing it.
   The map is drawn from countries-50m.json (world-atlas, Natural Earth 1:50m), fetched the first time this section opens.
   Everything is kept in this browser's local storage: wc-stats (history per country) and wc-run (the round in progress). */
(function(){
"use strict";

/* ---------- the 197 countries: map-file name | name shown | region | other accepted spellings | short map label ---------- */
var RAW=[
"Algeria||AF","Angola||AF","Benin||AF","Botswana||AF","Burkina Faso||AF|Burkina","Burundi||AF","Cabo Verde||AF|Cape Verde","Cameroon||AF",
"Central African Rep.|Central African Republic|AF|CAR","Chad||AF","Comoros||AF","Congo|Republic of the Congo|AF|Congo;Congo Republic;Republic of Congo;Congo-Brazzaville;Rep of the Congo|Congo",
"Dem. Rep. Congo|Democratic Republic of the Congo|AF|DR Congo;DRC;Democratic Republic of Congo;Congo-Kinshasa;Dem Rep Congo;Dem Rep of the Congo|DR Congo",
"Côte d'Ivoire|Ivory Coast|AF|Côte d'Ivoire;Cote d Ivoire","Djibouti||AF","Egypt||AF","Eq. Guinea|Equatorial Guinea|AF","Eritrea||AF","eSwatini|Eswatini|AF|Swaziland","Ethiopia||AF",
"Gabon||AF","Gambia||AF|The Gambia","Ghana||AF","Guinea||AF","Guinea-Bissau||AF|Guinea Bissau","Kenya||AF","Lesotho||AF","Liberia||AF","Libya||AF","Madagascar||AF",
"Malawi||AF","Mali||AF","Mauritania||AF","Mauritius||AF","Morocco||AF","Mozambique||AF","Namibia||AF","Niger||AF","Nigeria||AF","Rwanda||AF",
"São Tomé and Principe|São Tomé and Príncipe|AF|Sao Tome","Senegal||AF","Seychelles||AF","Sierra Leone||AF","Somalia||AF","South Africa||AF","S. Sudan|South Sudan|AF","Sudan||AF",
"Tanzania||AF","Togo||AF","Tunisia||AF","Uganda||AF","Zambia||AF","Zimbabwe||AF",

"Afghanistan||AS","Armenia||AS","Azerbaijan||AS","Bahrain||AS","Bangladesh||AS","Bhutan||AS","Brunei||AS|Brunei Darussalam","Cambodia||AS","China||AS|PRC;Peoples Republic of China",
"Georgia||AS","India||AS","Indonesia||AS","Iran||AS","Iraq||AS","Israel||AS","Japan||AS","Jordan||AS","Kazakhstan||AS","Kuwait||AS","Kyrgyzstan||AS","Laos||AS","Lebanon||AS",
"Malaysia||AS","Maldives||AS","Mongolia||AS","Myanmar||AS|Burma","Nepal||AS","North Korea||AS|DPRK;Korea North","Oman||AS","Pakistan||AS","Palestine||AS|State of Palestine;Palestinian Territories",
"Philippines||AS|The Philippines","Qatar||AS","Saudi Arabia||AS","Singapore||AS","South Korea||AS|Republic of Korea;Korea South","Sri Lanka||AS","Syria||AS","Taiwan||AS","Tajikistan||AS",
"Thailand||AS","Timor-Leste||AS|East Timor","Turkey||AS|Türkiye","Turkmenistan||AS","United Arab Emirates||AS|UAE;Emirates","Uzbekistan||AS","Vietnam||AS|Viet Nam","Yemen||AS",

"Albania||EU","Andorra||EU","Austria||EU","Belarus||EU","Belgium||EU","Bosnia and Herz.|Bosnia and Herzegovina|EU|Bosnia;Bosnia Herzegovina","Bulgaria||EU","Croatia||EU","Cyprus||EU",
"Czechia||EU|Czech Republic","Denmark||EU","Estonia||EU","Finland||EU","France||EU","Germany||EU","Greece||EU","Hungary||EU","Iceland||EU","Ireland||EU|Republic of Ireland;Eire","Italy||EU",
"Kosovo||EU","Latvia||EU","Liechtenstein||EU","Lithuania||EU","Luxembourg||EU","Malta||EU","Moldova||EU","Monaco||EU","Montenegro||EU","Netherlands||EU|Holland;The Netherlands",
"Macedonia|North Macedonia|EU|Macedonia","Norway||EU","Poland||EU","Portugal||EU","Romania||EU","Russia||EU|Russian Federation","San Marino||EU","Serbia||EU","Slovakia||EU","Slovenia||EU",
"Spain||EU","Sweden||EU","Switzerland||EU","Ukraine||EU","United Kingdom||EU|UK;Great Britain;Britain","Vatican|Vatican City|EU|Vatican;Holy See",

"Antigua and Barb.|Antigua and Barbuda|NA|Antigua","Bahamas||NA|The Bahamas","Barbados||NA","Belize||NA","Canada||NA","Costa Rica||NA","Cuba||NA","Dominica||NA",
"Dominican Rep.|Dominican Republic|NA","El Salvador||NA","Grenada||NA","Guatemala||NA","Haiti||NA","Honduras||NA","Jamaica||NA","Mexico||NA","Nicaragua||NA","Panama||NA",
"St. Kitts and Nevis|Saint Kitts and Nevis|NA|St Kitts","Saint Lucia||NA","St. Vin. and Gren.|Saint Vincent and the Grenadines|NA|St Vincent;St Vincent and Grenadines|St Vincent and the Grenadines",
"Trinidad and Tobago||NA|Trinidad","United States of America|United States|NA|USA;US;United States of America;America",

"Argentina||SA","Bolivia||SA","Brazil||SA","Chile||SA","Colombia||SA","Ecuador||SA","Guyana||SA","Paraguay||SA","Peru||SA","Suriname||SA","Uruguay||SA","Venezuela||SA",

"Australia||OC","Fiji||OC","Kiribati||OC","Marshall Is.|Marshall Islands|OC","Micronesia||OC|Federated States of Micronesia;FSM","Nauru||OC","New Zealand||OC","Palau||OC",
"Papua New Guinea||OC|PNG","Samoa||OC","Solomon Is.|Solomon Islands|OC","Tonga||OC","Tuvalu||OC","Vanuatu||OC"
];
/* Places on the map that are not in the quiz: the label to show (empty for none). */
var TERR={"N. Mariana Is.":"Northern Mariana Islands","U.S. Virgin Is.":"US Virgin Islands","S. Geo. and the Is.":"South Georgia","Br. Indian Ocean Ter.":"British Indian Ocean Territory",
  "Pitcairn Is.":"Pitcairn Islands","Falkland Is.":"Falkland Islands","Cayman Is.":"Cayman Islands","British Virgin Is.":"British Virgin Islands","Turks and Caicos Is.":"Turks and Caicos",
  "Cook Is.":"Cook Islands","W. Sahara":"Western Sahara","St. Pierre and Miquelon":"Saint Pierre and Miquelon","Wallis and Futuna Is.":"Wallis and Futuna","St-Martin":"Saint Martin",
  "St-Barthélemy":"Saint Barthélemy","Fr. Polynesia":"French Polynesia","Fr. S. Antarctic Lands":"French Southern Lands","Faeroe Is.":"Faroe Islands","Indian Ocean Ter.":"Christmas Island",
  "Heard I. and McDonald Is.":"Heard Island","Ashmore and Cartier Is.":"","Siachen Glacier":""};
/* Shapes the map file keeps apart that belong with a quiz country; places the file leaves out; shapes that are not borders. */
var MERGE={"N. Cyprus":"Cyprus","Somaliland":"Somalia"},POINTS={"Tuvalu":[179.2,-8.52]},NOADJ={"Siachen Glacier":1};
var SETS=[{id:"all",ic:"All",name:"All countries"},{id:"AF",ic:"Afr",name:"Africa"},{id:"AS",ic:"Asia",name:"Asia"},{id:"EU",ic:"Eur",name:"Europe"},
  {id:"NA",ic:"N.Am",name:"North America"},{id:"SA",ic:"S.Am",name:"South America"},{id:"OC",ic:"Oce",name:"Oceania"}];
var LS_STATS="wc-stats",LS_RUN="wc-run",LS_SET="wc-set",RAD=Math.PI/180,AGAIN=4;

function norm(v){
  v=String(v==null?"":v).toLowerCase();
  if(v.normalize)v=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  v=v.replace(/&/g," and ").replace(/[.'’`"]/g,"").replace(/[-–—,\/()]/g," ").replace(/\s+/g," ").trim();
  return v.replace(/^the /,"").replace(/\bsaint\b/g,"st");
}
var C={},QUIZ=[];
RAW.forEach(function(row){
  var f=row.split("|"),name=f[1]||f[0],c={key:f[0],name:name,rg:f[2],label:f[4]||name,acc:{}};
  c.acc[norm(name)]=1;c.acc[norm(f[0])]=1;c.acc[norm(c.label)]=1;
  (f[3]?f[3].split(";"):[]).forEach(function(a){c.acc[norm(a)]=1;});
  C[c.key]=c;QUIZ.push(c.key);
});
SETS.forEach(function(st){st.keys=QUIZ.filter(function(k){return st.id==="all"||C[k].rg===st.id;});});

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
function esc(v){return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;}return a;}
function count(o){return Object.keys(o).length;}
function wrap(d){return ((d+180)%360+360)%360-180;}

/* ---------- map data ---------- */
var ENT={},ORDER=[],READY=false,loading=null,loadErr=false;
function ent(key){
  if(!ENT[key]){var c=C[key];ENT[key]={key:key,polys:[],adj:{},quiz:!!c,name:c?c.name:key,label:c?c.label:(TERR[key]!==undefined?TERR[key]:key)};ORDER.push(key);}
  return ENT[key];
}
function mkPoly(rings){
  var e=rings[0],n=e.length,a=0,cx=0,cy=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i;
  for(i=0;i<n;i++){
    var p=e[i],q=e[(i+1)%n],f=p[0]*q[1]-q[0]*p[1];a+=f;cx+=(p[0]+q[0])*f;cy+=(p[1]+q[1])*f;
    if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];
  }
  if(Math.abs(a)<1e-9){cx=(x0+x1)/2;cy=(y0+y1)/2;}else{cx/=3*a;cy/=3*a;}
  return {rings:rings,x0:x0,x1:x1,y0:y0,y1:y1,cx:cx,cy:cy,area:Math.abs(a)/2*Math.cos(cy*RAD)};
}
function build(t){
  var tr=t.transform,sx=tr.scale[0],sy=tr.scale[1],tx=tr.translate[0],ty=tr.translate[1],owners={};
  var arcs=t.arcs.map(function(a){var x=0,y=0;return a.map(function(p){x+=p[0];y+=p[1];return [x*sx+tx,y*sy+ty];});});
  t.objects.countries.geometries.forEach(function(g){
    var nm=g.properties&&g.properties.name;if(!nm||!g.arcs)return;
    var key=MERGE[nm]||nm,e=ent(key),polys=g.type==="Polygon"?[g.arcs]:g.type==="MultiPolygon"?g.arcs:[];
    polys.forEach(function(rings){
      var out=[];
      rings.forEach(function(ring){
        var pts=[];
        ring.forEach(function(ai){
          var idx=ai<0?~ai:ai,a=arcs[idx],n=a.length,i;
          (owners[idx]||(owners[idx]=[])).push(key);
          if(ai<0){for(i=n-1-(pts.length?1:0);i>=0;i--)pts.push(a[i]);}
          else{for(i=pts.length?1:0;i<n;i++)pts.push(a[i]);}
        });
        if(pts.length>=3)out.push(pts);
      });
      if(out.length)e.polys.push(mkPoly(out));
    });
  });
  Object.keys(owners).forEach(function(i){
    var o=owners[i].filter(function(k,j,a){return a.indexOf(k)===j&&!NOADJ[k];});
    for(var a=0;a<o.length;a++)for(var b=a+1;b<o.length;b++){ENT[o[a]].adj[o[b]]=1;ENT[o[b]].adj[o[a]]=1;}
  });
  Object.keys(POINTS).forEach(function(k){ent(k).pt=POINTS[k];});
  ORDER.forEach(function(k){
    var e=ENT[k];e.big=null;e.polys.forEach(function(p){if(!e.big||p.area>e.big.area)e.big=p;});
    e.c=e.big?[e.big.cx,e.big.cy]:e.pt;
  });
  READY=true;
}
function load(){
  if(!loading){
    loadErr=false;
    loading=fetch("countries-50m.json").then(function(r){if(!r.ok)throw new Error("map "+r.status);return r.json();}).then(build)
      .catch(function(){loadErr=true;loading=null;});
  }
  return loading;
}

/* ---------- the view for one country ----------
   Plain latitude and longitude, turned so the country sits in the middle and squeezed east-west by the cosine of its
   latitude so shapes look right. The view is about twice the country's size so its neighbours show; a tiny country gets a
   view six degrees tall, widened until at least two other places are in sight (so a Pacific island is not shown alone in
   open sea). Far-off pieces (Alaska, French Guiana) are drawn but do not widen the view. */
function mainPolys(e){
  var big=e.big,R=Math.sqrt(Math.pow((big.x1-big.x0)*Math.cos(big.cy*RAD),2)+Math.pow(big.y1-big.y0,2))/2;
  return e.polys.filter(function(p){
    if(p===big)return true;
    var dx=wrap(p.cx-big.cx)*Math.cos(big.cy*RAD),dy=p.cy-big.cy,d=Math.sqrt(dx*dx+dy*dy);
    return p.area>=big.area*0.05?d<=35:d<=Math.max(R*1.6,1.2);
  });
}
function mkView(lon0,latC,vh,W,H){
  var k=Math.cos(latC*RAD),asp=W/H;
  vh=Math.min(vh,170,340*k/asp);
  if(latC+vh/2>88)latC=88-vh/2;
  if(latC-vh/2<-88)latC=-88+vh/2;
  var vw=vh*asp;
  return {lon0:lon0,k:k,vw:vw,vh:vh,S:W/vw,latTop:latC+vh/2,latBot:latC-vh/2,W:W,H:H};
}
function seen(p,P){
  if(p.y0>P.latTop||p.y1<P.latBot)return false;
  var a=wrap(p.x0-P.lon0),b=wrap(p.x1-P.lon0);
  return !(a<=b&&(b*P.k<-P.vw/2||a*P.k>P.vw/2));
}
function viewFor(e,W,H){
  var lon0,latC,w=0,hh=0;
  if(e.big){
    var ps=mainPolys(e),l0=e.big.cx,a0=1e9,a1=-1e9,y0=1e9,y1=-1e9;
    ps.forEach(function(p){
      var a=wrap(p.x0-l0),b=wrap(p.x1-l0);if(a>b)return;
      if(a<a0)a0=a;if(b>a1)a1=b;if(p.y0<y0)y0=p.y0;if(p.y1>y1)y1=p.y1;
    });
    lon0=wrap(l0+(a0+a1)/2);latC=(y0+y1)/2;w=(a1-a0)*Math.cos(latC*RAD);hh=y1-y0;
  }else{lon0=e.pt[0];latC=e.pt[1];}
  var vh=Math.max(hh*1.9,w*1.9/(W/H),6),P,n,tries=0;
  for(;;){
    P=mkView(lon0,latC,vh,W,H);n=0;
    for(var i=0;i<ORDER.length&&n<2;i++){
      var x=ENT[ORDER[i]];if(x===e||!x.label)continue;
      var c=pt(x.c,P);
      if((c[0]>=0&&c[0]<=W&&c[1]>=0&&c[1]<=H)||x.polys.some(function(p){return p.area>=.5&&seen(p,P);}))n++;
    }
    if(n>=2||vh>=50||++tries>6)break;
    vh*=1.7;
  }
  return P;
}
function pt(c,P){return [(wrap(c[0]-P.lon0)*P.k+P.vw/2)*P.S,(P.latTop-c[1])*P.S];}
function pathFor(e,P){
  var d="",i,j,r;
  for(i=0;i<e.polys.length;i++){
    var p=e.polys[i];if(!seen(p,P))continue;
    var pd="",bad=false;
    for(j=0;j<p.rings.length&&!bad;j++){
      var ring=p.rings[j],s="",px=0,py=0,prx=null,n=0;
      for(r=0;r<ring.length;r++){
        var rx=wrap(ring[r][0]-P.lon0);
        if(prx!==null&&Math.abs(rx-prx)>180){bad=true;break;}
        prx=rx;
        var x=(rx*P.k+P.vw/2)*P.S,y=(P.latTop-ring[r][1])*P.S;
        if(n&&Math.abs(x-px)<.4&&Math.abs(y-py)<.4)continue;
        s+=(n?"L":"M")+x.toFixed(1)+" "+y.toFixed(1);px=x;py=y;n++;
      }
      if(!bad&&n>=3)pd+=s+"Z";
    }
    if(!bad)d+=pd;
  }
  return d;
}

/* ---------- labels ----------
   Each country in view is painted in its own colour on a small hidden canvas. For every country the spot deepest inside its
   visible part is where its name goes, so a neighbour that is mostly off the map is still labelled on the part you can see.
   The canvas is squeezed east-west because names are wider than they are tall. Bordering countries are always labelled; other
   countries are labelled where there is room. A country too small to hold its name gets a dot with the name beside it. */
var mctx=null;
function textW(t,fs,wt){
  if(!mctx)mctx=document.createElement("canvas").getContext("2d");
  mctx.font=wt+" "+fs+'px "IBM Plex Sans","Segoe UI",system-ui,sans-serif';
  return mctx.measureText(t).width;
}
function wrapText(t,fs,wt,maxW){
  if(textW(t,fs,wt)<=maxW||t.indexOf(" ")<0)return [t];
  var best=-1,mid=t.length/2,i;
  for(i=0;i<t.length;i++)if(t.charAt(i)===" "&&(best<0||Math.abs(i-mid)<Math.abs(best-mid)))best=i;
  return [t.slice(0,best),t.slice(best+1)];
}
function drawMap(box,key,reveal){
  var W=Math.max(240,Math.round(box.clientWidth)),H=Math.max(120,Math.round(box.clientHeight));
  var e=ENT[key],P=viewFor(e,W,H),vis=[],ti=-1,i;
  ORDER.forEach(function(k){
    var x=ENT[k],d=pathFor(x,P),c=pt(x.c,P),inside=c[0]>=0&&c[0]<=W&&c[1]>=0&&c[1]<=H;
    if(d||(x===e)||(x.pt&&inside)){if(x===e)ti=vis.length;vis.push({e:x,d:d,c:c,inside:inside});}
  });
  var cell=3,AX=2.2,gw=Math.ceil(W/(cell*AX)),gh=Math.ceil(H/cell),N=gw*gh,id=new Int16Array(N),dist=new Float32Array(N);
  var cv=document.createElement("canvas");cv.width=gw;cv.height=gh;
  var cx=cv.getContext("2d",{willReadFrequently:true}),code={};
  cx.setTransform(1/(cell*AX),0,0,1/cell,0,0);
  vis.forEach(function(v,n){
    if(!v.d)return;
    var m=n+1,r=(m*53+17)&255,g=(m*97+101)&255,b=(m*193+7)&255;
    code[(r<<16)|(g<<8)|b]=n;cx.fillStyle="rgb("+r+","+g+","+b+")";cx.fill(new Path2D(v.d),"evenodd");
  });
  var img=cx.getImageData(0,0,gw,gh).data,x,y,v;
  for(i=0;i<N;i++){var o=i*4,cc=img[o+3]===255?code[(img[o]<<16)|(img[o+1]<<8)|img[o+2]]:undefined;id[i]=cc===undefined?-1:cc;}
  for(y=0;y<gh;y++)for(x=0;x<gw;x++){
    i=y*gw+x;v=id[i];
    dist[i]=v<0?0:(x===0||y===0||x===gw-1||y===gh-1||id[i-1]!==v||id[i+1]!==v||id[i-gw]!==v||id[i+gw]!==v)?1:1e6;
  }
  for(y=1;y<gh-1;y++)for(x=1;x<gw-1;x++){i=y*gw+x;if(dist[i]>1)dist[i]=Math.min(dist[i],dist[i-1]+1,dist[i-gw]+1,dist[i-gw-1]+1.4,dist[i-gw+1]+1.4);}
  for(y=gh-2;y>0;y--)for(x=gw-2;x>0;x--){i=y*gw+x;if(dist[i]>1)dist[i]=Math.min(dist[i],dist[i+1]+1,dist[i+gw]+1,dist[i+gw+1]+1.4,dist[i+gw-1]+1.4);}
  var mx=[],cnt=[],sx=[],sy=[],bx=[],by=[],bd=[];
  for(i=0;i<vis.length;i++){mx[i]=0;cnt[i]=0;sx[i]=0;sy[i]=0;bd[i]=1e18;}
  for(y=0;y<gh;y++)for(x=0;x<gw;x++){v=id[y*gw+x];if(v<0)continue;cnt[v]++;sx[v]+=x;sy[v]+=y;if(dist[y*gw+x]>mx[v])mx[v]=dist[y*gw+x];}
  for(y=0;y<gh;y++)for(x=0;x<gw;x++){
    i=y*gw+x;v=id[i];if(v<0||dist[i]<mx[v]*.85)continue;
    var ddx=(x-sx[v]/cnt[v])*AX,ddy=y-sy[v]/cnt[v],dd=ddx*ddx+ddy*ddy;
    if(dd<bd[v]){bd[v]=dd;bx[v]=(x+.5)*cell*AX;by[v]=(y+.5)*cell;}
  }
  var small=W<520,low=H<210,fN=low?11.5:small?12:13.5,fO=small?10.5:11.5,placed=[],labels=[],dots=[];
  function onTarget(b){
    if(ti<0||!cnt[ti])return false;
    for(var a=0;a<=2;a++)for(var c=0;c<=2;c++){
      var gx=Math.floor((b.x0+(b.x1-b.x0)*a/2)/(cell*AX)),gy=Math.floor((b.y0+(b.y1-b.y0)*c/2)/cell);
      if(gx>=0&&gy>=0&&gx<gw&&gy<gh&&id[gy*gw+gx]===ti)return true;
    }
    return false;
  }
  function overlap(b){
    var s=0;placed.forEach(function(q){var ox=Math.min(b.x1,q.x1)-Math.max(b.x0,q.x0),oy=Math.min(b.y1,q.y1)-Math.max(b.y0,q.y0);if(ox>0&&oy>0)s+=ox*oy;});
    return s;
  }
  function place(text,cls,fs,wt,ax,ay,must,dot,roomW,own){
    var lines=wrapText(text,fs,wt,Math.max(dot?90:104,roomW||0)),w=6,lh=fs*1.16,bh=lines.length*lh+4,r=dot||0;
    lines.forEach(function(l){w=Math.max(w,textW(l,fs,wt)+8);});
    var cands=r?[[ax+r+4+w/2,ay],[ax-r-4-w/2,ay],[ax,ay-r-4-bh/2],[ax,ay+r+4+bh/2],[ax+r+4+w/2,ay-bh],[ax-r-4-w/2,ay+bh]]:
      [[ax,ay],[ax,ay-bh*.8],[ax,ay+bh*.8],[ax-w*.4,ay],[ax+w*.4,ay],[ax,ay-bh*1.7],[ax,ay+bh*1.7]];
    var best=null,bo=1e18;
    for(var n=0;n<cands.length;n++){
      var px=Math.min(W-4-w/2,Math.max(4+w/2,cands[n][0])),py=Math.min(H-4-bh/2,Math.max(4+bh/2,cands[n][1]));
      var b={x0:px-w/2,y0:py-bh/2,x1:px+w/2,y1:py+bh/2},o=overlap(b)+(!own&&onTarget(b)?1e7:0)+n;
      if(o<bo){bo=o;best={x:px,y:py,b:b};}
      if(o<1+n)break;
    }
    if(bo>=cands.length&&!must)return false;
    placed.push(best.b);labels.push({lines:lines,cls:cls,fs:fs,lh:lh,x:best.x,y:best.y});
    return true;
  }
  function roomOf(n){return cnt[n]>=6&&mx[n]>=1.5;}
  var tv=vis[ti],tiny=!tv.d||cnt[ti]<14,tlabel=reveal?e.label:"?";
  if(tiny){
    place(tlabel,"t",reveal?fN+1.5:fN+6,700,tv.c[0],tv.c[1],true,15,0,true);
  }else{
    place(tlabel,"t",reveal?fN+1.5:fN+8,700,bx[ti],by[ti],true,0,2*mx[ti]*cell*AX,true);
  }
  var nbs=[],others=[];
  vis.forEach(function(v2,n){
    if(n===ti||!v2.e.label)return;
    (e.adj[v2.e.key]?nbs:others).push(n);
  });
  nbs.sort(function(a,b){return mx[b]-mx[a];});
  nbs.forEach(function(n){
    var v2=vis[n];
    if(roomOf(n))place(v2.e.label,"n",fN,600,bx[n],by[n],true,0,2*mx[n]*cell*AX);
    else if(v2.inside){dots.push([v2.c[0],v2.c[1],"n"]);place(v2.e.label,"n",fN,600,v2.c[0],v2.c[1],true,3.5,0);}
    else if(cnt[n])place(v2.e.label,"n",fN,600,sx[n]/cnt[n]*cell*AX,sy[n]/cnt[n]*cell,true,0,0);
  });
  others.forEach(function(n){var v2=vis[n],ax=roomOf(n)?bx[n]:v2.c[0],ay=roomOf(n)?by[n]:v2.c[1];v2.far=Math.pow(ax-W/2,2)+Math.pow(ay-H/2,2);});
  others.sort(function(a,b){return vis[a].far-vis[b].far;});
  var shown=0,most=low?0:24;
  others.forEach(function(n){
    if(shown>=most)return;
    var v2=vis[n],lw=textW(v2.e.label,fO,500);
    if(roomOf(n)){
      if(lw>2*mx[n]*cell*AX*1.5+10&&lw>70)return;
      if(place(v2.e.label,"o",fO,500,bx[n],by[n],false,0,2*mx[n]*cell*AX))shown++;
    }else if(v2.inside&&cnt[n]<40){
      if(place(v2.e.label,"o",fO,500,v2.c[0],v2.c[1],false,3,0)){dots.push([v2.c[0],v2.c[1],"o"]);shown++;}
    }else if(cnt[n]&&cnt[n]<40){
      var qx=(sx[n]/cnt[n]+.5)*cell*AX,qy=(sy[n]/cnt[n]+.5)*cell;
      if(place(v2.e.label,"o",fO,500,qx,qy,false,3,0)){dots.push([qx,qy,"o"]);shown++;}
    }
  });
  var s='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Map with one country highlighted"><g class="wl">';
  vis.forEach(function(v2,n){if(v2.d&&n!==ti&&!e.adj[v2.e.key])s+='<path d="'+v2.d+'"/>';});
  s+='</g><g class="wn">';
  vis.forEach(function(v2,n){if(v2.d&&n!==ti&&e.adj[v2.e.key])s+='<path d="'+v2.d+'"/>';});
  s+='</g>';
  if(tv.d)s+='<path class="wt" fill-rule="evenodd" d="'+tv.d+'"/>';
  if(tiny)s+='<circle class="wring" cx="'+tv.c[0].toFixed(1)+'" cy="'+tv.c[1].toFixed(1)+'" r="13"/>'+(tv.d?'':'<circle class="wtd" cx="'+tv.c[0].toFixed(1)+'" cy="'+tv.c[1].toFixed(1)+'" r="3.5"/>');
  dots.forEach(function(dt){s+='<circle class="wd '+dt[2]+'" cx="'+dt[0].toFixed(1)+'" cy="'+dt[1].toFixed(1)+'" r="'+(dt[2]==="n"?3.5:2.5)+'"/>';});
  labels.forEach(function(l){
    var y0=l.y-(l.lines.length-1)*l.lh/2+l.fs*.35;
    s+='<text class="wlb '+l.cls+'" text-anchor="middle" font-size="'+l.fs+'" x="'+l.x.toFixed(1)+'">';
    l.lines.forEach(function(t,n){s+='<tspan x="'+l.x.toFixed(1)+'" y="'+(y0+n*l.lh).toFixed(1)+'">'+esc(t)+'</tspan>';});
    s+='</text>';
  });
  box.innerHTML=s+'</svg>';
}

/* ---------- history and rounds ---------- */
var stats={},runs={},set=SETS[0],view="play",phase="ask",typed="",last=null,clearArm=false;
try{
  var raw=JSON.parse(localStorage.getItem(LS_STATS)||"{}");
  Object.keys(raw||{}).forEach(function(k){
    var s=raw[k];
    if(C[k]&&s&&typeof s.h==="string"&&/^[01]{1,12}$/.test(s.h)&&isFinite(s.t)&&isFinite(s.m))stats[k]={h:s.h,t:+s.t,m:+s.m,w:typeof s.w==="string"?s.w.slice(0,40):""};
  });
}catch(e){}
try{
  var rr=JSON.parse(localStorage.getItem(LS_RUN)||"{}");
  SETS.forEach(function(st){
    var r=rr&&rr[st.id];if(!r||!Array.isArray(r.q)||!Array.isArray(r.d)||!Array.isArray(r.m))return;
    var ok={},out={queue:[],done:{},missed:{},start:+r.s||0,end:+r.e||0};
    st.keys.forEach(function(k){ok[k]=1;});
    r.d.forEach(function(k){if(ok[k]===1){out.done[k]=1;ok[k]=2;}});
    r.q.forEach(function(k){if(ok[k]===1){out.queue.push(k);ok[k]=2;}});
    r.m.forEach(function(k){if(ok[k])out.missed[k]=1;});
    st.keys.forEach(function(k){if(ok[k]===1)out.queue.push(k);});
    if(!out.queue.length&&!out.end)out.end=Date.now();
    runs[st.id]=out;
  });
}catch(e){}
try{var sv=localStorage.getItem(LS_SET);SETS.forEach(function(st){if(st.id===sv)set=st;});}catch(e){}
function saveStats(){try{localStorage.setItem(LS_STATS,JSON.stringify(stats));}catch(e){}}
function saveRuns(){
  var o={};
  Object.keys(runs).forEach(function(k){var r=runs[k];o[k]={q:r.queue,d:Object.keys(r.done),m:Object.keys(r.missed),s:r.start,e:r.end};});
  try{localStorage.setItem(LS_RUN,JSON.stringify(o));}catch(e){}
}
function fresh(){return {queue:shuffle(set.keys),done:{},missed:{},start:0,end:0};}
function run(){return runs[set.id]||(runs[set.id]=fresh());}
/* Only the first answer to a country in a round counts towards its history, the same rule as Vayu Learn. */
function record(k,ok,wrong){
  var s=stats[k]||{h:"",t:0,m:0,w:""};
  stats[k]={h:(s.h+(ok?"1":"0")).slice(-12),t:s.t+1,m:s.m+(ok?0:1),w:ok?s.w:(wrong||"").slice(0,40)};
  saveStats();
}
function submit(val){
  var r=run(),k=r.queue[0];if(!k)return;
  var ok=!!C[k].acc[norm(val)];
  if(!r.start)r.start=Date.now();
  if(phase==="fix"){
    if(!ok)return false;
    r.queue.shift();r.queue.splice(Math.min(r.queue.length,AGAIN),0,k);
    phase="ask";typed="";last=null;saveRuns();render();return true;
  }
  var first=!r.missed[k];
  if(ok){
    if(first)record(k,true);
    r.done[k]=1;r.queue.shift();last={key:k};
    if(!r.queue.length)r.end=Date.now();
  }else{
    if(first)record(k,false,val);
    r.missed[k]=1;phase="fix";typed=String(val||"").trim().slice(0,60);last=null;
  }
  saveRuns();render();return true;
}
function restart(){runs[set.id]=fresh();phase="ask";typed="";last=null;saveRuns();render();}
function setSet(st){if(st===set&&view==="play")return;set=st;view="play";phase="ask";typed="";last=null;clearArm=false;try{localStorage.setItem(LS_SET,st.id);}catch(e){}render();}
function showStats(){view="stats";clearArm=false;render();}
function clearStats(){if(!clearArm){clearArm=true;render();return;}clearArm=false;stats={};saveStats();render();}

/* ---------- screens ---------- */
var navEl=null,mainEl=null,isOpen=false,mapBox=null,mapKey=null,mapReveal=false,rsTimer=0;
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
  var on=navEl.querySelector('[aria-pressed="true"]');if(on&&on.scrollIntoView)on.scrollIntoView({block:"nearest",inline:"nearest"});
}
function render(){
  if(!isOpen)return;
  renderNav();
  var m=mainEl;m.textContent="";mapBox=null;
  if(!READY){
    m.appendChild(bar("World Countries",""));
    m.appendChild(h("div",{class:"wmsg"},loadErr?"The map could not be loaded. ":"Loading the map…",loadErr?h("button",{class:"quiet",type:"button",text:"Try again",onclick:function(){load().then(render);render();}}):null));
    return;
  }
  if(view==="stats"){renderStats(m);return;}
  var r=run(),total=set.keys.length,done=count(r.done),miss=count(r.missed),k=r.queue[0];
  m.appendChild(bar("World Countries · "+set.name,done+" / "+total+" done"+(miss?" · "+miss+" missed":"")));
  var mb=h("i");mb.style.width=(100*done/total)+"%";
  m.appendChild(h("div",{class:"smeter",role:"img","aria-label":done+" of "+total+" countries done"},mb));
  if(!k){
    var again=set.keys.filter(function(x){return r.missed[x];}).map(function(x){return C[x].name;}).sort(),secs=Math.max(1,Math.round((r.end-r.start)/1000));
    m.appendChild(h("div",{class:"wdone"},
      h("div",{class:"prompt",text:"All "+total+" done!"}),
      h("div",{class:"answer",text:(total-again.length)+" on the first try"}),
      r.start?h("div",{class:"hint",text:secs>=60?Math.floor(secs/60)+" min "+(secs%60)+" s":secs+" s"}):null,
      again.length?h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.join(" · ")):null));
    m.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",text:"Go again",onclick:restart})));
    return;
  }
  var c=C[k],e=ENT[k],fix=phase==="fix";
  m.appendChild(fix?h("div",{class:"wfb bad",role:"status"},h("span",{class:"wans",text:c.name}),
      h("span",{class:"wsub",text:(typed?"You typed “"+typed+"”. ":"")+"Type the name to carry on."})):
    h("div",{class:"wfb"+(last?" ok":""),role:"status"},last?h("span",{class:"wok",text:"✓ "+C[last.key].name}):null,
      h("span",{class:"wsub",text:r.missed[k]?"Back again: which country is highlighted?":"Which country is highlighted?"})));
  mapBox=h("div",{class:"wmap"});mapKey=k;mapReveal=fix;
  m.appendChild(mapBox);
  var nb=Object.keys(e.adj).map(function(x){return ENT[x].label;}).filter(Boolean).sort();
  m.appendChild(h("div",{class:"wnb"},h("b",{text:nb.length?"Borders: ":"No land borders"}),nb.join(" · ")));
  var inp=h("input",{class:"win",id:"wcin",type:"text",autocomplete:"off",autocorrect:"off",autocapitalize:"words",spellcheck:"false",enterkeyhint:"go",
    "aria-label":fix?"Type "+c.name:"Country name",placeholder:fix?"Type "+c.name:"Type the country"});
  inp.addEventListener("input",function(){
    inp.classList.remove("shake");
    if(!fix)return;
    var v=norm(inp.value),good=!v||Object.keys(c.acc).some(function(a){return a.indexOf(v)===0;});
    inp.classList.toggle("off",!good);inp.classList.toggle("on",!!c.acc[v]);
  });
  var form=h("form",{class:"wform",onsubmit:function(ev){
    ev.preventDefault();
    if(!inp.value.trim())return;
    if(submit(inp.value)===false){inp.classList.remove("shake");void inp.offsetWidth;inp.classList.add("shake");}
  }},inp,h("button",{class:"big yes wgo",type:"submit",text:fix?"Continue":"Check"}));
  m.appendChild(form);
  m.appendChild(h("div",{class:"under"},
    fix?null:h("button",{class:"quiet",type:"button",text:"Show the answer",onclick:function(){submit("");}}),
    (done||miss)?h("button",{class:"quiet",type:"button",text:"Restart round",onclick:restart}):null));
  drawMap(mapBox,k,fix);
  try{inp.focus({preventScroll:true});}catch(err){inp.focus();}
}

/* ---------- analytics ---------- */
var HEAT=[[239,107,110],[242,154,74],[242,210,75],[165,214,92],[47,178,106]];
function heat(p){
  var x=Math.max(0,Math.min(1,p))*4,i=Math.min(3,Math.floor(x)),f=x-i,a=HEAT[i],b=HEAT[i+1];
  return "rgb("+[0,1,2].map(function(n){return Math.round(a[n]+(b[n]-a[n])*f);}).join(",")+")";
}
function known(k){var s=stats[k];return s?(s.h.split("1").length-1)/s.h.length:null;}
function worldMap(box){
  var W=Math.max(260,Math.round(box.clientWidth)),top=84,bot=-58,H=Math.round(W*(top-bot)/360);
  var P={lon0:11,k:1,vw:360,vh:top-bot,S:W/360,latTop:top,latBot:bot,W:W,H:H},s='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="World map coloured by how well each country is known">',dots="";
  ORDER.forEach(function(k){
    var e=ENT[k];if(k==="Antarctica")return;
    var p=e.quiz?known(k):null,fill=e.quiz?(p===null?"":' style="fill:'+heat(p)+'"'):"",cls=e.quiz?(p===null?"wh0":"wh1"):"whx";
    var tip=e.quiz?'<title>'+esc(e.name)+(stats[k]?": missed "+stats[k].m+" of "+stats[k].t:": not tried yet")+'</title>':"";
    var d=pathFor(e,P);
    if(d)s+='<path class="'+cls+'"'+fill+' d="'+d+'">'+tip+'</path>';
    if(e.quiz&&p!==null&&(!e.big||Math.max(e.big.x1-e.big.x0,e.big.y1-e.big.y0)<1.6)){var c=pt(e.c,P);dots+='<circle class="wh1" r="3" cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" style="fill:'+heat(p)+'">'+tip+'</circle>';}
  });
  box.innerHTML=s+dots+'</svg>';
}
function renderStats(m){
  m.appendChild(bar("World Countries · Analytics","How well you know each one"));
  var page=h("div",{class:"lhpage"}),tried=0,asked=0,missed=0,rows=[];
  QUIZ.forEach(function(k){var s=stats[k];if(!s)return;tried++;asked+=s.t;missed+=s.m;if(s.m)rows.push([k,s]);});
  page.appendChild(h("div",{class:"wtiles"},
    h("div",{class:"wtile"},h("b",{text:tried+" / "+QUIZ.length}),"countries tried"),
    h("div",{class:"wtile"},h("b",{text:asked?Math.round(100*(asked-missed)/asked)+"%":"–"}),"right first time"),
    h("div",{class:"wtile"},h("b",{text:String(missed)}),"misses in all")));
  var mapEl=h("div",{class:"wworld"});page.appendChild(mapEl);
  page.appendChild(h("div",{class:"lhscale"},
    h("div",{class:"lhbar",role:"img","aria-label":"Colour scale: red is rarely known, yellow about half the time, green well known"}),
    h("div",{class:"lhends"},h("span",{text:"Rarely right"}),h("span",{text:"About half"}),h("span",{text:"Known well"})),
    h("div",{class:"lhnone"},h("i"),"Not tried yet")));
  page.appendChild(h("h2",{class:"lhh",text:"Most often missed"}));
  rows.sort(function(a,b){return b[1].m-a[1].m||b[1].m/b[1].t-a[1].m/a[1].t||(C[a[0]].name<C[b[0]].name?-1:1);});
  if(!rows.length)page.appendChild(h("div",{class:"lhnote",text:tried?"No misses so far.":"Nothing yet. Answer a few countries and they show up here."}));
  else{
    var list=h("ol",{class:"wmiss"}),top=rows[0][1].m;
    rows.slice(0,25).forEach(function(rw){
      var s=rw[1],bi=h("i");bi.style.width=Math.max(4,100*s.m/top)+"%";bi.style.background=heat(known(rw[0]));
      list.appendChild(h("li",null,
        h("span",{class:"wmn"},C[rw[0]].name,s.w?h("small",{text:" you typed “"+s.w+"”"}):null),
        h("span",{class:"wmb","aria-hidden":"true"},bi),
        h("span",{class:"wmc",text:"missed "+s.m+" of "+s.t})));
    });
    page.appendChild(list);
    if(rows.length>25)page.appendChild(h("div",{class:"lhnote",text:"And "+(rows.length-25)+" more with at least one miss."}));
  }
  page.appendChild(h("h2",{class:"lhh",text:"By region"}));
  var reg=h("div",{class:"wreg"});
  SETS.slice(1).forEach(function(st){
    var t=0,a=0,ms=0;
    st.keys.forEach(function(k){var s=stats[k];if(s){t++;a+=s.t;ms+=s.m;}});
    var p=a?(a-ms)/a:null,bi=h("i");bi.style.width=(p===null?0:100*p)+"%";if(p!==null)bi.style.background=heat(p);
    reg.appendChild(h("div",{class:"wrr"},h("span",{class:"wrn",text:st.name}),h("span",{class:"wmb","aria-hidden":"true"},bi),
      h("span",{class:"wmc",text:p===null?"not tried":Math.round(100*p)+"% right · "+t+" of "+st.keys.length+" tried"})));
  });
  page.appendChild(reg);
  page.appendChild(h("div",{class:"lhnote",text:"Only the first answer to a country in a round is counted. The map colour uses the last 12 rounds each country came up in."}));
  if(count(stats))page.appendChild(h("div",{class:"under"},h("button",{class:"quiet",type:"button",text:clearArm?"Tap again to erase all history":"Clear history",onclick:clearStats})));
  m.appendChild(page);
  mapBox=mapEl;mapKey=null;
  worldMap(mapEl);
}

/* ---------- opening, closing, and keeping the map the right size ---------- */
function redraw(){
  if(!isOpen||!READY||!mapBox||!mapBox.isConnected)return;
  if(mapKey)drawMap(mapBox,mapKey,mapReveal);else worldMap(mapBox);
}
function onResize(){clearTimeout(rsTimer);rsTimer=setTimeout(redraw,120);}
/* On a phone the keyboard covers the bottom of the page; shrink the page to the part still showing so the map and the
   box you type in stay above it. */
function onViewport(){
  var vv=window.visualViewport,shell=document.querySelector(".shell");if(!vv||!shell)return;
  var kb=isOpen&&vv.height<window.innerHeight-90;
  shell.style.height=kb?Math.round(vv.height)+"px":"";
  if(kb)window.scrollTo(0,0);
  onResize();
}
function onKey(ev){
  if(!isOpen||ev.metaKey||ev.ctrlKey||ev.altKey)return;
  if(ev.key==="Escape"&&view==="stats"){ev.preventDefault();view="play";render();}
}
window.WorldCountries={
  open:function(nav,main){
    navEl=nav;mainEl=main;
    if(!isOpen){
      isOpen=true;
      window.addEventListener("resize",onResize);document.addEventListener("keydown",onKey);
      if(window.visualViewport)window.visualViewport.addEventListener("resize",onViewport);
    }
    render();
    if(!READY)load().then(render);
  },
  close:function(){
    if(!isOpen)return;
    isOpen=false;mapBox=null;
    window.removeEventListener("resize",onResize);document.removeEventListener("keydown",onKey);
    if(window.visualViewport)window.visualViewport.removeEventListener("resize",onViewport);
    var shell=document.querySelector(".shell");if(shell)shell.style.height="";
  },
  /* For checking the map by hand in the console: WorldCountries.show("Chad") */
  show:function(name){
    var k=null,n=norm(name);QUIZ.forEach(function(q){if(C[q].acc[n])k=q;});
    if(!k||!READY||!isOpen)return false;
    var r=run();r.queue=[k].concat(r.queue.filter(function(q){return q!==k;}));delete r.done[k];
    view="play";phase="ask";typed="";last=null;render();return true;
  },
  neighbours:function(name){var n=norm(name),k=null;QUIZ.forEach(function(q){if(C[q].acc[n])k=q;});return k&&READY?Object.keys(ENT[k].adj).sort():null;}
};
})();

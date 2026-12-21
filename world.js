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
/* The map file has no Antarctic mainland, so here is a rough coastline, west to east. */
var ANTARCTICA=[[-180,-78],[-165,-78],[-150,-77],[-135,-74.5],[-120,-74],[-105,-74.5],[-90,-73],[-78,-73],[-70,-70],[-66,-66.5],[-61,-64],[-57,-63.3],[-59,-65.5],[-61,-69],[-61,-73],[-58,-76],[-45,-78],[-33,-77],[-25,-74.5],[-15,-72.5],[0,-70],[15,-70],[30,-69],[45,-67.5],[60,-67.5],[72,-69.5],[80,-67.5],[90,-66.5],[105,-66],[120,-66.5],[135,-66],[150,-68.5],[163,-70.5],[170,-72],[168,-77.5],[180,-78]];
var MERGE={"N. Cyprus":"Cyprus","Somaliland":"Somalia"},POINTS={"Tuvalu":[179.2,-8.52]},NOADJ={"Siachen Glacier":1};
var SETS=[{id:"all",ic:"All",name:"All countries"},{id:"AF",ic:"Afr",name:"Africa"},{id:"AS",ic:"Asia",name:"Asia"},{id:"EU",ic:"Eur",name:"Europe"},
  {id:"NA",ic:"N.Am",name:"North America"},{id:"SA",ic:"S.Am",name:"South America"},{id:"OC",ic:"Oce",name:"Oceania"},
  {id:"WK",ic:"Weak",name:"Weakest 50",dyn:true}];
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
SETS.forEach(function(st){st.keys=st.dyn?[]:QUIZ.filter(function(k){return st.id==="all"||C[k].rg===st.id;});});

/* ---------- Top 40 landmarks: seas, rivers, mountains and so on, in the order they are asked (most worth knowing first).
   Each has: name | what it is | other accepted names, then how to draw it, then optionally the view as [lon, lat, height in degrees].
   Shapes, all in longitude and latitude and all approximate:
     w  water: an ellipse [lon, lat, half-width, half-height, tilt] painted under the land, so only the sea inside it shows
     b  water: everything between two latitudes [south, north], also under the land
     a  land area: an ellipse painted over the land only          k  lake: an ellipse painted over the land
     r  river and m  mountain range: a line through the points    p  a single point, ringed ---------- */
var LAND=[
["Pacific Ocean|ocean|Pacific",[["w",-160,0,60,50]],[-160,5,120]],
["Atlantic Ocean|ocean|Atlantic",[["w",-42,33,26,24],["w",-28,5,14,12],["w",-14,-22,22,30]],[-30,8,125]],
["Indian Ocean|ocean",[["w",78,-22,34,30]],[78,-15,95]],
["Mediterranean Sea|sea|Mediterranean;The Med",[["w",15,36.5,21.5,6.3]],[15,38,26]],
["Nile River|river|Nile;River Nile",[["r",[[33.2,.4],[31.3,2.2],[31.6,4.85],[31.6,9.5],[32.7,13.2],[32.5,15.6],[34,17.7],[33.3,19.5],[31.8,18.5],[30.95,18.05],[30.5,19.2],[31.3,21.8],[32.9,24.1],[32.7,26.2],[31.2,27.2],[31.2,30],[31.2,31.4]]]]],
["Amazon River|river|Amazon;River Amazon",[["r",[[-75.5,-8.5],[-74.5,-5.5],[-73.25,-3.75],[-69.9,-4.2],[-64.7,-3.4],[-60,-3.1],[-54.7,-2.4],[-50.5,-.3],[-49.5,.3]]]]],
["Himalayas|mountain range|Himalaya;Himalayan Mountains;Himalaya Mountains;The Himalayas",[["m",[[74,35.2],[77,33],[80,30.5],[83,28.8],[86.9,27.9],[89,27.8],[92,27.8],[95,28.6]]]]],
["Sahara Desert|desert|Sahara;The Sahara",[["a",12,23,28,7.5]],[12,22,38]],
["Mississippi River|river|Mississippi",[["r",[[-95.2,47.2],[-93.3,44.98],[-91.25,43.8],[-90.6,41.5],[-90.2,38.6],[-89.2,37],[-90.05,35.15],[-90.9,32.35],[-91.2,30.45],[-90.07,29.95],[-89.25,29.15]]]]],
["Andes|mountain range|Andes Mountains;The Andes",[["m",[[-72.5,10.5],[-74.5,6],[-76.5,1.5],[-78.5,-2],[-78,-7],[-75.5,-12],[-71,-16],[-68.5,-20],[-68.5,-25],[-70,-30],[-70.3,-35],[-71.5,-40],[-72.8,-46],[-73.2,-50],[-70.5,-54]]]]],
["Rocky Mountains|mountain range|Rockies;The Rockies;Rocky Mountain",[["m",[[-128,58],[-123,54],[-118,51],[-114,48],[-111,45],[-109,42.5],[-106.5,40],[-106,37.5],[-105.5,35.5]]]]],
["Alps|mountain range|The Alps;Alps Mountains",[["m",[[6.3,44.2],[7,45.6],[8.3,46.3],[10.3,46.6],[12.2,47],[14,47.3],[15.8,47.6]]]],[11,46.5,13]],
["Arctic Ocean|ocean|Arctic",[["b",68,90]],[10,74,32]],
["Caribbean Sea|sea|Caribbean;The Caribbean",[["w",-74,15,13,5.5]],[-74,16,24]],
["Yangtze River|river|Yangtze;Yangzi;Chang Jiang;Yangtse",[["r",[[92,34.3],[95.5,33.6],[97.5,32.5],[99,30],[99.9,26.9],[101.7,26.6],[104.6,28.8],[106.55,29.56],[111.3,30.7],[114.3,30.6],[116,29.7],[118.8,32.05],[121.8,31.4]]]]],
["Ganges River|river|Ganges;Ganga;River Ganges",[["r",[[79.1,30.9],[78.15,29.95],[80.35,26.45],[81.85,25.45],[83,25.3],[85.15,25.6],[87.9,24.8],[89.8,23.8],[90.6,22.8]]]]],
["Red Sea|sea",[["w",37.9,21.2,10.7,1.7,-60]],[38,21,26]],
["Persian Gulf|gulf|Arabian Gulf;The Gulf",[["w",52,27,4.8,1.6,-27]],[52,27,13]],
["Black Sea|sea",[["w",34.8,43.4,7.6,3.3]],[34.5,43.5,13]],
["Caspian Sea|sea|Caspian",[["w",50.6,42,3.1,5.6]],[51,42,19]],
["South China Sea|sea",[["w",114,13,7.5,9.5]],[114,13,34]],
["Danube River|river|Danube;River Danube",[["r",[[8.5,47.95],[10,48.4],[12.1,49],[13.45,48.57],[16.37,48.2],[17.1,48.14],[19.05,47.5],[18.9,45.9],[19.85,45.25],[20.45,44.82],[22.5,44.65],[22.9,44],[25.95,43.85],[27.25,44.1],[28,44.35],[28.05,45.43],[29.65,45.2]]]]],
["Gulf of Mexico|gulf|Gulf of America",[["w",-90,25,7.6,4.6]],[-90,25,22]],
["Great Lakes|group of lakes|The Great Lakes",[["k",-87.8,47.6,3.6,.9],["k",-87,44,.9,2.2],["k",-82.3,44.7,1.3,1.5],["k",-81.2,42.2,2,.45,20],["k",-77.8,43.65,1.5,.4,5]],[-84,45,15]],
["Congo River|river|Congo;River Congo;Zaire River",[["r",[[25.85,-9.2],[27,-5.4],[25.9,-2.95],[25.2,.5],[22.5,2.2],[18.25,.05],[16.2,-2.15],[15.3,-4.3],[13.45,-5.82],[12.4,-6.05]]]]],
["Southern Ocean|ocean|Antarctic Ocean",[["b",-90,-60]],[20,-66,46]],
["Ural Mountains|mountain range|Urals;The Urals;Ural",[["m",[[60,51.5],[58.8,54],[59.5,57],[59.2,60],[60,63],[63.5,66.5],[66,68]]]]],
["Gobi Desert|desert|Gobi;The Gobi",[["a",104,43,9,3.2]],[104,43,20]],
["Arabian Sea|sea",[["w",64,16,9,8]],[64,17,30]],
["Bay of Bengal|bay",[["w",88.5,14.5,7,7.5]],[88.5,15,28]],
["Suez Canal|canal|Suez",[["r",[[32.31,31.26],[32.3,30.6],[32.56,29.93]]],["p",32.35,30.6]],[32.4,30.4,8]],
["Panama Canal|canal",[["r",[[-79.92,9.38],[-79.7,9.1],[-79.55,8.93]]],["p",-79.72,9.12]],[-79.7,9,7]],
["Strait of Hormuz|strait|Hormuz;Hormuz Strait",[["p",56.4,26.6]],[56,26.5,10]],
["Strait of Gibraltar|strait|Gibraltar Strait;Straits of Gibraltar",[["p",-5.6,35.95]],[-5.6,36,8]],
["Strait of Malacca|strait|Malacca Strait;Straits of Malacca;Malacca",[["w",100.9,3.4,3.6,.9,-40]],[101,3.5,13]],
["Indus River|river|Indus;River Indus",[["r",[[81.3,31.2],[79.5,32.7],[77.6,34.15],[75.6,35.3],[74.6,35.75],[72.9,34.7],[72.25,33.9],[71.5,32.9],[70.9,31.8],[70.5,29.5],[69.7,28.4],[68.85,27.7],[68,26.4],[68.37,25.4],[67.5,24]]]]],
["Mekong River|river|Mekong;River Mekong",[["r",[[94.6,33.2],[97.2,31.1],[99.1,27.5],[100.8,22],[100.1,20.3],[102.15,19.9],[102.6,17.97],[104.75,17.4],[104.75,16.55],[105.8,15.1],[106,13.5],[104.93,11.56],[106.6,9.8]]]]],
["Rhine River|river|Rhine;River Rhine",[["r",[[9.5,46.85],[9.5,47.6],[7.6,47.56],[7.8,48.6],[8.45,49.5],[8.27,50],[7.6,50.36],[6.96,50.94],[6.75,51.43],[6,51.87],[4.48,51.92],[4.05,51.98]]]],[7,49.5,11]],
["Lake Victoria|lake|Victoria",[["k",33,-1,1.4,1.4]],[33,-1,12]],
["Mount Everest|mountain|Everest;Mt Everest",[["p",86.925,27.988]],[86.9,28,11]]
];
var FEAT={},LKEYS=[];
LAND.forEach(function(row,i){
  var f=row[0].split("|"),key="f:"+f[0],c={key:key,name:f[0],kind:f[1],label:f[0],acc:{},feat:true,rank:i+1};
  c.acc[norm(f[0])]=1;(f[2]?f[2].split(";"):[]).forEach(function(a){c.acc[norm(a)]=1;});
  C[key]=c;FEAT[key]={shapes:row[1],v:row[2]||null};LKEYS.push(key);
});
SETS.push({id:"LM",ic:"Top 40",name:"Landmarks",keys:LKEYS,ranked:true});
var ALLKEYS=QUIZ.concat(LKEYS);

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
/* Measurements of one shape. A few shapes in the map file (the Russian mainland, a Fijian island) run across the date
   line, where longitude flips from 180 to -180; they are measured with the western half moved 360 degrees east. */
function mkPoly(rings){
  var e=rings[0],n=e.length,a=0,cx=0,cy=0,x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,i,cross=false,polar=false;
  for(i=0;i<n;i++){if(e[i][1]<-85)polar=true;if(Math.abs(e[i][0]-e[(i+1)%n][0])>180)cross=true;}
  if(cross&&!polar)e=e.map(function(p){return p[0]<0?[p[0]+360,p[1]]:p;});
  for(i=0;i<n;i++){
    var p=e[i],q=e[(i+1)%n],f=p[0]*q[1]-q[0]*p[1];a+=f;cx+=(p[0]+q[0])*f;cy+=(p[1]+q[1])*f;
    if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];
  }
  if(Math.abs(a)<1e-9){cx=(x0+x1)/2;cy=(y0+y1)/2;}else{cx/=3*a;cy/=3*a;}
  return {rings:rings,x0:x0,x1:x1,y0:y0,y1:y1,cx:cross&&!polar?wrap(cx):cx,cy:cy,area:Math.abs(a)/2*Math.cos(cy*RAD)};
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
  if(ENT.Antarctica){
    ENT.Antarctica.polys=ENT.Antarctica.polys.filter(function(p){return p.y1>-89;});
    ENT.Antarctica.polys.push(mkPoly([ANTARCTICA.concat([[180,-89.9],[-180,-89.9]])]));
  }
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
  if(p.x1-p.x0>=359)return true;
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
        if(prx!==null&&Math.abs(rx-prx)>180){
          /* A shape that jumps across the back of the globe is left out, except Antarctica, which is closed off along the pole. */
          if(p.y0>-85){bad=true;break;}
          var yb=((P.latTop+90)*P.S).toFixed(1),sg=prx>0?1:-1;
          s+="L"+((sg*180*P.k+P.vw/2)*P.S).toFixed(1)+" "+yb+"L"+((-sg*180*P.k+P.vw/2)*P.S).toFixed(1)+" "+yb;
        }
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

/* ---------- landmarks ---------- */
function ellipse(sh,P){
  var cx=sh[1],cy=sh[2],k=Math.cos(cy*RAD),a=(sh[5]||0)*RAD,d="",i;
  for(i=0;i<48;i++){
    var t=i/48*2*Math.PI,X=sh[3]*k*Math.cos(t),Y=sh[4]*Math.sin(t),q=pt([cx+(X*Math.cos(a)-Y*Math.sin(a))/k,cy+X*Math.sin(a)+Y*Math.cos(a)],P);
    d+=(i?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);
  }
  return d+"Z";
}
function featView(F,W,H){
  if(F.v)return mkView(F.v[0],F.v[1],F.v[2],W,H);
  var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  F.shapes.forEach(function(sh){
    (sh[0]==="r"||sh[0]==="m"?sh[1]:[[sh[1]-(sh[3]||0),sh[2]-(sh[4]||0)],[sh[1]+(sh[3]||0),sh[2]+(sh[4]||0)]]).forEach(function(q){
      if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];
    });
  });
  var latC=(y0+y1)/2;
  return mkView((x0+x1)/2,latC,Math.max((y1-y0)*1.5,(x1-x0)*Math.cos(latC*RAD)*1.5/(W/H),6),W,H);
}
/* Returns the drawing in two layers (under the land, over the land), where the "?" goes, and spots for labels to keep off. */
function featDraw(F,P){
  var under="",over="",anchor=null,r=0,avoid=[];
  F.shapes.forEach(function(sh){
    var t=sh[0],q,i;
    if(t==="w"){under+='<path class="fw" d="'+ellipse(sh,P)+'"/>';if(!anchor)anchor=pt([sh[1],sh[2]],P);}
    else if(t==="b"){
      var ya=Math.max(0,(P.latTop-sh[2])*P.S),yb=Math.min(P.H,(P.latTop-sh[1])*P.S);
      under+='<rect class="fw" x="0" width="'+P.W+'" y="'+ya.toFixed(1)+'" height="'+Math.max(0,yb-ya).toFixed(1)+'"/>';
      if(!anchor)anchor=[P.W/2,Math.min(P.H-30,Math.max(30,(ya+yb)/2))];
    }
    else if(t==="a"||t==="k"){over+='<path class="'+(t==="a"?"fa":"fk")+'"'+(t==="a"?' clip-path="url(#wclip)"':'')+' d="'+ellipse(sh,P)+'"/>';if(!anchor)anchor=pt([sh[1],sh[2]],P);}
    else if(t==="r"||t==="m"){
      var ps=sh[1].map(function(c){return pt(c,P);}),d="M"+ps[0][0].toFixed(1)+" "+ps[0][1].toFixed(1);
      for(i=1;i<ps.length-1;i++)d+="Q"+ps[i][0].toFixed(1)+" "+ps[i][1].toFixed(1)+" "+((ps[i][0]+ps[i+1][0])/2).toFixed(1)+" "+((ps[i][1]+ps[i+1][1])/2).toFixed(1);
      q=ps[ps.length-1];d+="L"+q[0].toFixed(1)+" "+q[1].toFixed(1);
      over+=t==="r"?'<path class="frh" d="'+d+'"/><path class="fr" d="'+d+'"/>':'<path class="fm" d="'+d+'"/><path class="fmc" d="'+d+'"/>';
      ps.forEach(function(c,n){
        avoid.push({x0:c[0]-7,y0:c[1]-7,x1:c[0]+7,y1:c[1]+7});
        if(n){var o=ps[n-1];avoid.push({x0:(c[0]+o[0])/2-7,y0:(c[1]+o[1])/2-7,x1:(c[0]+o[0])/2+7,y1:(c[1]+o[1])/2+7});}
      });
      if(!anchor){anchor=ps[Math.floor(ps.length/2)];r=t==="m"?9:6;}
    }
    else if(t==="p"){q=pt([sh[1],sh[2]],P);over+='<circle class="wring" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="13"/><circle class="wtd" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="3"/>';anchor=q;r=15;avoid.push({x0:q[0]-14,y0:q[1]-14,x1:q[0]+14,y1:q[1]+14});}
  });
  return {under:under,over:over,anchor:anchor,r:r,avoid:avoid};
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
  var F=FEAT[key]||null,e=F?null:ENT[key],adj=e?e.adj:{},P=F?featView(F,W,H):viewFor(e,W,H),vis=[],ti=-1,i;
  ORDER.forEach(function(k){
    var x=ENT[k],d=pathFor(x,P),c=pt(x.c,P),inside=c[0]>=0&&c[0]<=W&&c[1]>=0&&c[1]<=H;
    if(d||x===e||(x.pt&&inside)){if(x===e)ti=vis.length;vis.push({e:x,d:d,c:c,inside:inside});}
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
  var tv=F?null:vis[ti],tiny=!F&&(!tv.d||cnt[ti]<14),tlabel=reveal?C[key].label:"?",fd=F?featDraw(F,P):null;
  if(F){
    fd.avoid.forEach(function(b){placed.push(b);});
    place(tlabel,"t",reveal?fN+1.5:fN+8,700,fd.anchor[0],fd.anchor[1],true,fd.r,0,true);
  }else if(tiny){
    place(tlabel,"t",reveal?fN+1.5:fN+6,700,tv.c[0],tv.c[1],true,15,0,true);
  }else{
    place(tlabel,"t",reveal?fN+1.5:fN+8,700,bx[ti],by[ti],true,0,2*mx[ti]*cell*AX,true);
  }
  var nbs=[],others=[];
  vis.forEach(function(v2,n){
    if(n===ti||!v2.e.label)return;
    (adj[v2.e.key]?nbs:others).push(n);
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
  var shown=0,most=low?(F?8:0):F?40:24;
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
  var s='<svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" role="img" aria-label="Map with one '+(F?"feature":"country")+' highlighted">';
  if(F){
    var all="";vis.forEach(function(v2){all+=v2.d;});
    s+='<clipPath id="wclip"><path d="'+all+'"/></clipPath><g class="fwg">'+fd.under+'</g>';
  }
  s+='<g class="wl">';
  vis.forEach(function(v2,n){if(v2.d&&n!==ti&&!adj[v2.e.key])s+='<path d="'+v2.d+'"/>';});
  s+='</g><g class="wn">';
  vis.forEach(function(v2,n){if(v2.d&&n!==ti&&adj[v2.e.key])s+='<path d="'+v2.d+'"/>';});
  s+='</g>';
  if(F)s+=fd.over;
  if(tv&&tv.d)s+='<path class="wt" fill-rule="evenodd" d="'+tv.d+'"/>';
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
    (st.dyn?(Array.isArray(r.k)?r.k.filter(function(k){return C[k]&&!C[k].feat;}):[]):st.keys).forEach(function(k){ok[k]=1;});
    r.d.forEach(function(k){if(ok[k]===1){out.done[k]=1;ok[k]=2;}});
    r.q.forEach(function(k){if(ok[k]===1){out.queue.push(k);ok[k]=2;}});
    r.m.forEach(function(k){if(ok[k])out.missed[k]=1;});
    if(st.dyn){out.keys=Object.keys(ok).filter(function(k){return ok[k]===2;});if(!out.keys.length)return;}
    else st.keys.forEach(function(k){if(ok[k]===1)out.queue.push(k);});
    if(!out.queue.length&&!out.end)out.end=Date.now();
    runs[st.id]=out;
  });
}catch(e){}
try{var sv=localStorage.getItem(LS_SET);SETS.forEach(function(st){if(st.id===sv)set=st;});}catch(e){}
function saveStats(){try{localStorage.setItem(LS_STATS,JSON.stringify(stats));}catch(e){}}
function saveRuns(){
  var o={};
  Object.keys(runs).forEach(function(k){var r=runs[k];o[k]={q:r.queue,d:Object.keys(r.done),m:Object.keys(r.missed),s:r.start,e:r.end};if(r.keys)o[k].k=r.keys;});
  try{localStorage.setItem(LS_RUN,JSON.stringify(o));}catch(e){}
}
/* The Weakest set: up to 50 countries with at least one miss in their last six first answers, worst first (highest share
   missed, then most misses in all). It is worked out afresh each time a round starts, so a country drops out once it has
   been right six rounds running and newly missed ones come in. */
var WEAK_N=50,WEAK_SPAN=6;
function weakest(){
  var rows=[];
  QUIZ.forEach(function(k){
    var s=stats[k];if(!s)return;
    var h6=s.h.slice(-WEAK_SPAN),z=h6.length-h6.split("1").length+1;
    if(z>0)rows.push([k,z/h6.length,s.m]);
  });
  rows.sort(function(a,b){return b[1]-a[1]||b[2]-a[2]||(C[a[0]].name<C[b[0]].name?-1:1);});
  return rows.slice(0,WEAK_N).map(function(r){return r[0];});
}
function fresh(){
  if(set.dyn){var w=weakest();return {queue:w.slice(),keys:w,done:{},missed:{},start:0,end:0};}
  return {queue:set.ranked?set.keys.slice():shuffle(set.keys),done:{},missed:{},start:0,end:0};
}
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
function setSet(st){
  if(st===set&&view==="play")return;
  /* A Weakest round that has not been started is rebuilt on the way in, so it reflects the latest history. */
  if(st.dyn&&runs[st.id]&&!runs[st.id].start)delete runs[st.id];
  set=st;view="play";phase="ask";typed="";last=null;clearArm=false;try{localStorage.setItem(LS_SET,st.id);}catch(e){}render();}
function showStats(){view="stats";clearArm=false;render();}
function clearStats(){if(!clearArm){clearArm=true;render();return;}clearArm=false;stats={};saveStats();render();}

/* ---------- screens ---------- */
var navEl=null,mainEl=null,isOpen=false,mapBox=null,mapKey=null,mapReveal=false,rsTimer=0;
function bar(name,stat){return h("div",{class:"bar"},h("div",{class:"name",text:name}),h("div",{class:"stat",text:stat}));}
function renderNav(){
  navEl.textContent="";
  SETS.forEach(function(st){
    var r=runs[st.id],d=r?count(r.done):0,tot=st.dyn?(r&&r.start?r.keys.length:weakest().length):st.keys.length;
    navEl.appendChild(h("button",{class:"cat",type:"button","aria-pressed":st===set&&view==="play"?"true":"false",onclick:function(){setSet(st);}},
      h("span",{class:"ic",text:st.ic}),h("span",{class:"nm",text:st.name}),h("span",{class:"pr",text:(r&&r.start?d:0)+" / "+tot})));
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
  if(set.dyn&&runs[set.id]&&!runs[set.id].start)delete runs[set.id];
  var r=run(),keys=r.keys||set.keys,total=keys.length,done=count(r.done),miss=count(r.missed),k=r.queue[0];
  if(set.dyn&&!total){
    m.appendChild(bar("World Countries · "+set.name,""));
    m.appendChild(h("div",{class:"wdone"},h("div",{class:"prompt",text:"Nothing to practise yet"}),
      h("div",{class:"wagain",text:"This set collects the countries you miss, up to 50, weakest first. Play a round in any other category; each country you get wrong appears here and stays until you have it right six rounds running."})));
    delete runs[set.id];return;
  }
  m.appendChild(bar("World Countries · "+set.name,done+" / "+total+" done"+(miss?" · "+miss+" missed":"")));
  var mb=h("i");mb.style.width=(100*done/total)+"%";
  m.appendChild(h("div",{class:"smeter",role:"img","aria-label":done+" of "+total+" done"},mb));
  if(!k){
    var again=keys.filter(function(x){return r.missed[x];}).map(function(x){return C[x].name;}).sort(),secs=Math.max(1,Math.round((r.end-r.start)/1000));
    m.appendChild(h("div",{class:"wdone"},
      h("div",{class:"prompt",text:"All "+total+" done!"}),
      h("div",{class:"answer",text:(total-again.length)+" on the first try"}),
      r.start?h("div",{class:"hint",text:secs>=60?Math.floor(secs/60)+" min "+(secs%60)+" s":secs+" s"}):null,
      again.length?h("div",{class:"wagain"},h("b",{text:"Needed another go: "}),again.join(" · ")):null));
    m.appendChild(h("div",{class:"actions one"},h("button",{class:"big yes",type:"button",text:"Go again",onclick:restart})));
    return;
  }
  var c=C[k],e=c.feat?null:ENT[k],fix=phase==="fix",ask=c.feat?"What is highlighted?":"Which country is highlighted?";
  m.appendChild(fix?h("div",{class:"wfb bad",role:"status"},h("span",{class:"wans",text:c.name}),
      h("span",{class:"wsub",text:(typed?"You typed “"+typed+"”. ":"")+"Type the name to carry on."})):
    h("div",{class:"wfb"+(last?" ok":""),role:"status"},last?h("span",{class:"wok",text:"✓ "+C[last.key].name}):null,
      h("span",{class:"wsub",text:(r.missed[k]?"Back again. ":"")+ask+(c.feat?" (number "+c.rank+" of "+total+")":"")})));
  mapBox=h("div",{class:"wmap"});mapKey=k;mapReveal=fix;
  m.appendChild(mapBox);
  if(c.feat)m.appendChild(h("div",{class:"wnb"},h("b",{text:"Hint: "}),"it is "+(/^[aeiou]/.test(c.kind)?"an ":"a ")+c.kind+"."));
  else{
    var nb=Object.keys(e.adj).map(function(x){return ENT[x].label;}).filter(Boolean).sort();
    m.appendChild(h("div",{class:"wnb"},h("b",{text:nb.length?"Borders: ":"No land borders"}),nb.join(" · ")));
  }
  var inp=h("input",{class:"win",id:"wcin",type:"text",autocomplete:"off",autocorrect:"off",autocapitalize:"words",spellcheck:"false",enterkeyhint:"go",
    "aria-label":fix?"Type "+c.name:"Your answer",placeholder:fix?"Type "+c.name:c.feat?"Type the name":"Type the country"});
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
  ALLKEYS.forEach(function(k){var s=stats[k];if(!s)return;tried++;asked+=s.t;missed+=s.m;if(s.m)rows.push([k,s]);});
  page.appendChild(h("div",{class:"wtiles"},
    h("div",{class:"wtile"},h("b",{text:tried+" / "+ALLKEYS.length}),"tried (countries and landmarks)"),
    h("div",{class:"wtile"},h("b",{text:asked?Math.round(100*(asked-missed)/asked)+"%":"–"}),"right first time"),
    h("div",{class:"wtile"},h("b",{text:String(missed)}),"misses in all")));
  var mapEl=h("div",{class:"wworld"});page.appendChild(mapEl);
  page.appendChild(h("div",{class:"lhscale"},
    h("div",{class:"lhbar",role:"img","aria-label":"Colour scale: red is rarely known, yellow about half the time, green well known"}),
    h("div",{class:"lhends"},h("span",{text:"Rarely right"}),h("span",{text:"About half"}),h("span",{text:"Known well"})),
    h("div",{class:"lhnone"},h("i"),"Not tried yet")));
  page.appendChild(h("h2",{class:"lhh",text:"Most often missed"}));
  rows.sort(function(a,b){return b[1].m-a[1].m||b[1].m/b[1].t-a[1].m/a[1].t||(C[a[0]].name<C[b[0]].name?-1:1);});
  if(!rows.length)page.appendChild(h("div",{class:"lhnote",text:tried?"No misses so far.":"Nothing yet. Answer a few and they show up here."}));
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
  page.appendChild(h("h2",{class:"lhh",text:"By category"}));
  var reg=h("div",{class:"wreg"});
  SETS.slice(1).forEach(function(st){
    if(st.dyn)return;
    var t=0,a=0,ms=0;
    st.keys.forEach(function(k){var s=stats[k];if(s){t++;a+=s.t;ms+=s.m;}});
    var p=a?(a-ms)/a:null,bi=h("i");bi.style.width=(p===null?0:100*p)+"%";if(p!==null)bi.style.background=heat(p);
    reg.appendChild(h("div",{class:"wrr"},h("span",{class:"wrn",text:st.name}),h("span",{class:"wmb","aria-hidden":"true"},bi),
      h("span",{class:"wmc",text:p===null?"not tried":Math.round(100*p)+"% right · "+t+" of "+st.keys.length+" tried"})));
  });
  page.appendChild(reg);
  page.appendChild(h("div",{class:"lhnote",text:"Only the first answer in a round is counted. The map shows countries only, coloured by the last 12 rounds each came up in."}));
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
    var k=null,n=norm(name);ALLKEYS.forEach(function(q){if(!k&&C[q].acc[n]&&(C[q].feat||C[q].name===name||!C["f:"+name]))k=q;});
    if(C["f:"+name])k="f:"+name;
    if(!k||!READY||!isOpen)return false;
    if(C[k].feat)set=SETS[SETS.length-1];else if(set.ranked||set.dyn)set=SETS[0];
    var r=run();r.queue=[k].concat(r.queue.filter(function(q){return q!==k;}));delete r.done[k];
    view="play";phase="ask";typed="";last=null;render();return true;
  },
  neighbours:function(name){var n=norm(name),k=null;QUIZ.forEach(function(q){if(C[q].acc[n])k=q;});return k&&READY?Object.keys(ENT[k].adj).sort():null;}
};
})();

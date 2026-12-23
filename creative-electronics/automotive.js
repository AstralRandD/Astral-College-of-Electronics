'use strict';
(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=a=>a*Math.PI/180,round=(n,d=0)=>+n.toFixed(d),clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Math.random().toString(36).slice(2,10);
const THEMES={
 smiths:{name:'Smiths-inspired British',face:'#15191a',mark:'#eee7d1',needleColor:'#e7e7d1',bezel:'chrome',font:'sans',fontSize:100,needle:'spear',glow:'#78c798',kind:'dial'},
 jaeger:{name:'Jaeger-inspired vintage',face:'#e5d8ae',mark:'#302e26',needleColor:'#693a28',bezel:'brass',font:'serif',fontSize:115,needle:'spear',glow:'#d5af63',kind:'dial'},
 veglia:{name:'Veglia-inspired Italian',face:'#181617',mark:'#f2efe3',needleColor:'#e74c39',bezel:'matte',font:'condensed',fontSize:108,needle:'baton',glow:'#e27b4b',kind:'dial'},
 vdo:{name:'VDO-inspired precision',face:'#141b20',mark:'#f2f0e8',needleColor:'#e9b842',bezel:'matte',font:'sans',fontSize:95,needle:'baton',glow:'#88d8bd',kind:'dial'},
 stewart:{name:'Stewart-Warner-inspired',face:'#20201d',mark:'#f1dda7',needleColor:'#ea7353',bezel:'chrome',font:'serif',fontSize:105,needle:'arrow',glow:'#deac63',kind:'dial'},
 competition:{name:'Auto Meter-inspired competition',face:'#111419',mark:'#ffffff',needleColor:'#ff4a35',bezel:'matte',font:'condensed',fontSize:125,needle:'arrow',glow:'#e77362',kind:'dial'},
 deco:{name:'Art Deco',face:'#ece1bf',mark:'#443a2b',needleColor:'#a24935',bezel:'brass',font:'serif',fontSize:120,needle:'spear',glow:'#eec17b',kind:'dial'},
 aircraft:{name:'Aircraft',face:'#172226',mark:'#d4e8c9',needleColor:'#e3f0d7',bezel:'matte',font:'mono',fontSize:95,needle:'baton',glow:'#a6e888',kind:'dial'},
 digital:{name:'1980s digital',face:'#09211b',mark:'#93eac3',needleColor:'#a8f2b9',bezel:'matte',font:'mono',fontSize:105,needle:'baton',glow:'#68fab5',kind:'digital'},
 scanner:{name:'Futuristic scanner',face:'#220d11',mark:'#ff9b73',needleColor:'#ff4237',bezel:'none',font:'mono',fontSize:110,needle:'arrow',glow:'#ff614d',kind:'bar'},
 astral:{name:'Astral laboratory',face:'#153b3e',mark:'#f0d69b',needleColor:'#ffd17c',bezel:'chrome',font:'sans',fontSize:100,needle:'spear',glow:'#6dddc0',kind:'dial'}
};
const SOURCES={
 speed:{label:'SPEED',unit:'mph',min:0,max:140,major:7,minor:4,initial:48,warnMode:'high',warnAt:110,decimals:0},
 rpm:{label:'ENGINE SPEED',unit:'×1000 rpm',min:0,max:8,major:8,minor:5,initial:3.2,warnMode:'high',warnAt:6.5,decimals:1},
 fuel:{label:'FUEL',unit:'%',min:0,max:100,major:4,minor:4,initial:72,warnMode:'low',warnAt:15,decimals:0},
 temp:{label:'COOLANT',unit:'°C',min:40,max:120,major:4,minor:4,initial:86,warnMode:'high',warnAt:105,decimals:0},
 oil:{label:'OIL PRESSURE',unit:'psi',min:0,max:80,major:4,minor:4,initial:48,warnMode:'low',warnAt:15,decimals:0},
 volts:{label:'BATTERY',unit:'V',min:8,max:16,major:4,minor:4,initial:13.8,warnMode:'low',warnAt:11.5,decimals:1},
 gear:{label:'GEAR',unit:'',min:0,max:6,major:6,minor:1,initial:3,warnMode:'off',warnAt:6,decimals:0},
 trip:{label:'TRIP',unit:'miles',min:0,max:999,major:5,minor:2,initial:12.4,warnMode:'off',warnAt:999,decimals:1},
 odo:{label:'ODOMETER',unit:'miles',min:0,max:99999,major:5,minor:2,initial:24816,warnMode:'off',warnAt:99999,decimals:0},
 info:{label:'SYSTEM INFORMATION',unit:'',min:0,max:100,major:5,minor:4,initial:0,warnMode:'off',warnAt:100,decimals:0},
 custom:{label:'CUSTOM',unit:'units',min:0,max:100,major:5,minor:4,initial:50,warnMode:'off',warnAt:80,decimals:0}
};
const sourceLabels={speed:'Vehicle speed (mph)',rpm:'Engine speed (×1000 rpm)',fuel:'Fuel level (%)',temp:'Coolant temperature (°C)',oil:'Oil pressure (psi)',volts:'Battery voltage (V)',gear:'Selected gear',trip:'Trip distance (mi)',odo:'Odometer (mi)',info:'Vehicle information & warnings',custom:'Custom test input'};
function applyStyle(g,key,setKind=true){let t=THEMES[key];if(!t)return;const keep=g.kind;Object.assign(g,{style:key,face:t.face,mark:t.mark,needleColor:t.needleColor,bezel:t.bezel,font:t.font,fontSize:t.fontSize,needle:t.needle,glow:t.glow});if(setKind&&g.source!=='info')g.kind=t.kind;else g.kind=keep;}
function gauge(source='speed',theme='smiths'){
 const d=SOURCES[source]||SOURCES.custom;
 let g={id:uid(),source,label:d.label,unit:d.unit,min:d.min,max:d.max,major:d.major,minor:d.minor,warnMode:d.warnMode,warnAt:d.warnAt,decimals:d.decimals,x:.02,y:.02,w:.96,h:.96,kind:source==='info'?'info':'dial',style:theme,startAngle:135,sweepAngle:270,fontSize:100,font:'sans',orientation:'upright',bezel:'chrome',face:'#12191b',mark:'#eee4cf',warnColor:'#df4b3f',needle:'spear',needleColor:'#f2ead7',needleLength:92,counter:true,response:2.4,damping:.85,glow:'#78c798',valueWindow:true};
 applyStyle(g,theme);if(['gear','trip','odo'].includes(source))g.kind='digital';if(source==='info')g.kind='info';return g;
}
function positions(n){if(n===1)return [[.02,.02,.96,.96]];if(n===2)return [[.015,.035,.48,.93],[.505,.035,.48,.93]];return [[.015,.015,.48,.48],[.505,.015,.48,.48],[.015,.505,.48,.48],[.505,.505,.48,.48]]}
function layoutScreen(s,layout){s.layout=layout;if(layout==='free')return;s.gauges??=[];let n=layout==='twin'?2:layout==='quad'?4:1;
 if(layout==='info'){if(!s.gauges.some(g=>g.kind==='info'))s.gauges=[gauge('info','digital')];else s.gauges=[s.gauges.find(g=>g.kind==='info')]}
 else {s.gauges=s.gauges.slice(0,n);let defaults=['speed','rpm','fuel','temp'];while(s.gauges.length<n)s.gauges.push(gauge(defaults[s.gauges.length],s.gauges[0]?.style||'smiths'))}
 s.gauges.forEach((g,i)=>{let [x,y,w,h]=positions(s.gauges.length)[i];Object.assign(g,{x,y,w,h})});
}
function screen(name,addr,sources,theme,x,y){let s={id:uid(),name,address:addr,diagonal:7,width:1024,height:600,bg:'#090e10',layout:sources.length===2?'twin':sources[0]==='info'?'info':'single',boardX:x,boardY:y,gauges:sources.map(q=>gauge(q,theme))};layoutScreen(s,s.layout);return s}
function defaults(){return {version:1,name:'Astral five-display cluster',screens:[
 screen('Speedometer',0x30,['speed'],'smiths',.023,.045),
 screen('Rev counter',0x31,['rpm'],'smiths',.355,.045),
 screen('Fuel & temperature',0x32,['fuel','temp'],'jaeger',.687,.045),
 screen('Oil & voltage',0x33,['oil','volts'],'vdo',.19,.535),
 screen('Information & warnings',0x34,['info'],'digital',.522,.535)
 ]}}
function freshCar(){return {ign:false,engine:false,starter:0,gear:0,throttle:0,brake:0,speed:0,rpm:0,fuel:72,temp:22,oil:0,volts:12.5,trip:0,odo:24816,left:false,right:false,hazard:false,faults:{oil:false,charge:false,hot:false,fuel:false},warnings:{oil:false,charge:false,hot:false,fuel:false},clock:0}}
function simulate(c,dt){
 c.clock+=dt;let running=c.engine&&c.ign;
 if(!c.ign){c.engine=false;c.starter=0;running=false}
 if(c.starter>0){c.starter-=dt;if(c.starter<=0&&c.ign){c.engine=true;running=true}}
 const gas=c.throttle/100,brake=c.brake/100,gear=c.gear;
 // Deliberately simplified model, mph per second; no drivetrain calibration.
 let acc=running&&gear>0?gas*(12/(.9+gear*.23))-c.speed*.023-gas*c.speed*.019:-.85-c.speed*.014;
 c.speed=clamp(c.speed+(acc-brake*26)*dt,0,140);
 const ratio=[0,150,103,72,54,44,37][gear]||0;
 let desired=running?(gear===0?850+gas*5850:clamp(850+c.speed*ratio+gas*850,850,7450)):c.starter>0?230:0;
 c.rpm+=(desired/1000-c.rpm)*(1-Math.exp(-dt*(running?3.1:5)));
 let tempTarget=running?(c.faults.hot?120:87+gas*6):22;
 c.temp+=(tempTarget-c.temp)*(1-Math.exp(-dt*(running?(c.faults.hot?.30:.095):.035)));
 c.fuel=clamp(c.fuel-(running?(.009+gas*.045)*dt:0),0,100);
 c.oil+=( (running?(c.faults.oil?6:clamp(25+c.rpm*7,0,75)):0)-c.oil)*(1-Math.exp(-dt*4));
 c.volts+=((running?(c.faults.charge?10.5:14.1):(c.starter>0?10.0:12.5))-c.volts)*(1-Math.exp(-dt*2.7));
 c.trip+=c.speed*dt/3600;c.odo+=c.speed*dt/3600;
 c.warnings={oil:c.ign&&(c.oil<15),charge:c.ign&&(!running||c.volts<12),hot:c.ign&&c.temp>105,fuel:c.ign&&(c.faults.fuel||c.fuel<15)};
 return c;
}
function carValue(c,source){if(source==='fuel'&&c.faults.fuel)return 8;if(source in c&&typeof c[source]==='number')return c[source];return SOURCES[source]?.initial||0}
function stepNeedle(m,target,dt,g){const omega=2*Math.PI*clamp(g.response,.3,8),z=clamp(g.damping,.15,2);
 for(let rem=Math.min(.12,dt);rem>0;){const h=Math.min(rem,.004);m.velocity+=(omega*omega*(target-m.value)-2*z*omega*m.velocity)*h;m.value+=m.velocity*h;rem-=h}
 if(m.value<g.min){m.value=g.min;if(m.velocity<0)m.velocity=0}if(m.value>g.max){m.value=g.max;if(m.velocity>0)m.velocity=0}return m.value
}
const num=(x,def,a,b)=>Number.isFinite(+x)?clamp(+x,a,b):def;
const hex=(v,def)=>/^#[0-9a-f]{6}$/i.test(String(v))?v:def;
function validate(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.screens)||raw.screens.length<1||raw.screens.length>8)throw Error('Expected a version 1 design containing one to eight displays.');
 let used=new Set(),ids=new Set();
 let screens=raw.screens.map((r,i)=>{
  if(!r||!Array.isArray(r.gauges)||r.gauges.length<1||r.gauges.length>8)throw Error('Each display must have between one and eight instruments.');
  let address=Math.round(num(r.address,48+i,8,119));if(used.has(address))throw Error('Duplicate I²C address: '+address.toString(16));used.add(address);
  const s={id:uid(),name:String(r.name||'Display '+(i+1)).slice(0,40),address,diagonal:num(r.diagonal,7,3,15),width:Math.round(num(r.width,1024,320,1920)),height:Math.round(num(r.height,600,240,1080)),bg:hex(r.bg,'#090e10'),layout:['single','twin','quad','info','free'].includes(r.layout)?r.layout:'free',boardX:num(r.boardX,.02,0,.96),boardY:num(r.boardY,.02,0,.96),gauges:[]};
  for(const v of r.gauges){if(!v||typeof v!=='object')throw Error('Invalid instrument');let g=gauge(SOURCES[v.source]?v.source:'custom',THEMES[v.style]?v.style:'smiths');g.id=uid();
   for(const k of ['label','unit'])g[k]=String(v[k]??g[k]).slice(0,k==='label'?28:14);
   let ranges={min:[-1e6,1e6],max:[-1e6,1e6],startAngle:[-360,360],sweepAngle:[30,350],major:[2,16],minor:[1,10],fontSize:[55,145],warnAt:[-1e6,1e6],decimals:[0,3],needleLength:[45,100],response:[.3,8],damping:[.15,2],x:[0,.92],y:[0,.92],w:[.08,1],h:[.08,1]};
   for(const [k,[a,b]] of Object.entries(ranges))g[k]=num(v[k],g[k],a,b);
   if(g.max<=g.min)g.max=g.min+1;g.major=Math.round(g.major);g.minor=Math.round(g.minor);g.decimals=Math.round(g.decimals);g.w=Math.min(g.w,1-g.x);g.h=Math.min(g.h,1-g.y);
   for(const k of ['face','mark','needleColor','warnColor','glow'])g[k]=hex(v[k],g[k]);
   let choices={kind:['dial','digital','bar','info'],font:['sans','serif','mono','condensed'],orientation:['upright','radial'],bezel:['chrome','brass','matte','none'],warnMode:['off','high','low'],needle:['spear','baton','arrow']};
   for(const [k,arr] of Object.entries(choices))if(arr.includes(v[k]))g[k]=v[k];
   for(const k of ['counter','valueWindow'])g[k]=typeof v[k]==='boolean'?v[k]:g[k];
   if(g.source==='info')g.kind='info';s.gauges.push(g)
  }return s;
 });
 return {version:1,name:String(raw.name||'Astral dashboard').slice(0,100),screens};
}
if(typeof module!=='undefined'&&module.exports){module.exports={THEMES,SOURCES,defaults,gauge,layoutScreen,freshCar,simulate,carValue,stepNeedle,validate};return}
/* Original vector-rendered faces. Canvas coordinates are screen pixels, not a framebuffer export. */
const $=id=>document.getElementById(id);
let project=defaults(),screenId=project.screens[0].id,gaugeId=project.screens[0].gauges[0].id,mode='design',night=false,sweep=false,demoTime=null,sound=false,car=freshCar(),tests={},lampTest=false,bench=true,models=new Map(),last=performance.now(),viewModules=new Map(),drag=null,selectedStyle='smiths',lastUi=0;
const benchCar={...freshCar(),ign:true,engine:true,gear:3,speed:48,rpm:3.2,fuel:72,temp:86,oil:48,volts:13.8,trip:12.4,odo:24816,warnings:{oil:false,charge:false,hot:false,fuel:false}};
const currentScreen=()=>project.screens.find(s=>s.id===screenId)||project.screens[0];
const currentGauge=()=>currentScreen().gauges.find(g=>g.id===gaugeId)||currentScreen().gauges[0];
const activeCar=()=>bench?benchCar:car;
const hexAddr=a=>'0x'+a.toString(16).toUpperCase().padStart(2,'0');
function circle(c,x,y,r,fill,stroke,width=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,x1,y1,x2,y2,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function font(g,size,bold=false){let f={sans:'Arial,sans-serif',serif:'Georgia,serif',mono:'ui-monospace,monospace',condensed:'Arial Narrow,Arial,sans-serif'}[g.font]||'sans-serif';return (bold?'700 ':'')+size+'px '+f}
function text(c,s,x,y,color,ft,align='center',maxWidth){c.fillStyle=color;c.font=ft;c.textAlign=align;c.textBaseline='middle';if(maxWidth)c.fillText(s,x,y,maxWidth);else c.fillText(s,x,y)}
function fmt(g,v){if(g.source==='gear')return v<.5?'N':String(Math.round(v));return Number(v).toFixed(g.decimals)}
function dial(c,g,x,y,w,h,v,isNight){
 const cx=x+w/2,cy=y+h/2,R=Math.min(w,h)*.478;if(R<3)return;c.save();c.translate(cx,cy);c.lineCap='round';
 let face=g.face,mark=isNight?g.glow:g.mark,needle=g.needleColor;
 const grad=c.createLinearGradient(-R,-R,R,R);
 if(g.bezel==='chrome'){['#373c3d','#f9f7e6','#7c8585','#242c2d','#e6e3d8','#646d6c'].forEach((col,i)=>grad.addColorStop([0,.16,.35,.6,.83,1][i],col))}
 else if(g.bezel==='brass'){['#422e16','#e4bd6f','#8d6231','#f4d699','#73502a'].forEach((col,i)=>grad.addColorStop(i/4,col))}
 else {grad.addColorStop(0,'#424a4c');grad.addColorStop(1,'#101415')}
 if(g.bezel!=='none'){circle(c,0,0,R,grad,'#080c0d',R*.015);circle(c,0,0,R*.92,'#101314','#7b7a6a',R*.012)}else circle(c,0,0,R,'#0c1418');
 const fr=R*(g.bezel==='none'?.99:.89);
 const bg=c.createRadialGradient(-R*.23,-R*.3,R*.02,0,0,fr);
 if(isNight){bg.addColorStop(0,'#12292b');bg.addColorStop(1,'#060d10')}else{bg.addColorStop(0,face);bg.addColorStop(1,face)}
 circle(c,0,0,fr,bg,'#090e10',R*.015);
 c.globalAlpha=isNight?.25:.13;circle(c,0,0,fr*.965,null,mark,R*.009);c.globalAlpha=1;
 if(isNight){c.shadowColor=g.glow;c.shadowBlur=R*.026}
 const angle=f=>rad(g.startAngle+g.sweepAngle*f),major=Math.max(2,g.major),minor=Math.max(1,g.minor),N=major*minor;
 if(g.warnMode!=='off'){
 const p=clamp((g.warnAt-g.min)/(g.max-g.min),0,1),a=g.warnMode==='low'?0:p,b=g.warnMode==='low'?p:1;
 c.beginPath();c.arc(0,0,fr*.89,angle(a),angle(b));c.strokeStyle=g.warnColor;c.lineWidth=fr*.055;c.stroke()
 }
 for(let i=0;i<=N;i++){let a=angle(i/N),maj=i%minor===0,rr=fr*(maj?.79:.85),out=fr*.97;
 line(c,Math.cos(a)*rr,Math.sin(a)*rr,Math.cos(a)*out,Math.sin(a)*out,mark,fr*(maj?.018:.007));
 if(maj){let val=g.min+(g.max-g.min)*i/N;let s=Math.abs(val)>=1000?String(round(val,0)):String(round(val,Math.abs(g.max-g.min)<20?1:0));let xx=Math.cos(a)*fr*.66,yy=Math.sin(a)*fr*.66;
 c.save();c.translate(xx,yy);if(g.orientation==='radial'){let rot=a+Math.PI/2;if(Math.cos(rot)<0)rot+=Math.PI;c.rotate(rot)}text(c,s,0,0,mark,font(g,fr*.135*g.fontSize/100,true),'center',fr*.38);c.restore()
 }}
 if(g.source==='rpm'&&g.warnMode==='high'&&v>=g.warnAt){text(c,'SHIFT',0,fr*.27,g.warnColor,font(g,fr*.10,true),'center',fr*.7)}
 text(c,g.label,0,-fr*.34,mark,font(g,fr*.10,true),'center',fr*1.22);text(c,g.unit,0,-fr*.19,mark,font(g,fr*.088,false),'center',fr*1.08);
 if(g.valueWindow){let bw=fr*.73,bh=fr*.23;c.fillStyle=isNight?'#092024':'#080d10';c.fillRect(-bw/2,fr*.43,bw,bh);c.strokeStyle=isNight?g.glow:'#687273';c.lineWidth=fr*.01;c.strokeRect(-bw/2,fr*.43,bw,bh);text(c,fmt(g,v),0,fr*.545,isNight?g.glow:'#e9e5d5','600 '+fr*.165+'px ui-monospace,monospace','center',bw*.9)}
 const a=angle(clamp((v-g.min)/(g.max-g.min),0,1)),L=fr*g.needleLength/100*.83,tail=g.counter?fr*.25:fr*.08;
 c.shadowColor=isNight?g.glow:'#000';c.shadowBlur=isNight?R*.045:R*.025;c.save();c.rotate(a);c.fillStyle=needle;c.strokeStyle='#0005';c.lineWidth=fr*.008;
 c.beginPath();if(g.needle==='baton'){c.rect(-tail,-fr*.025,L+tail,fr*.05)}else if(g.needle==='arrow'){c.moveTo(-tail,-fr*.025);c.lineTo(L-fr*.14,-fr*.025);c.lineTo(L-fr*.14,-fr*.065);c.lineTo(L,0);c.lineTo(L-fr*.14,fr*.065);c.lineTo(L-fr*.14,fr*.025);c.lineTo(-tail,fr*.025);c.closePath()}else{c.moveTo(-tail,-fr*.055);c.lineTo(L,0);c.lineTo(-tail,fr*.055);c.closePath()}c.fill();c.stroke();c.restore();c.shadowBlur=0;circle(c,0,0,fr*.085,'#242b2b',mark,fr*.014);circle(c,0,0,fr*.038,needle);
 c.restore()
}
const SEGMENTS={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgecd',7:'abc',8:'abcdefg',9:'abfgcd','-':'g'};
function seven(c,s,x,y,w,h,col){let digits=[...String(s)],dw=Math.min(w/(digits.length+.15),h*.58),dh=Math.min(h,dw*1.75),start=x+(w-digits.length*dw)/2,yy=y+(h-dh)/2,th=dw*.10;
 digits.forEach((d,i)=>{let xx=start+i*dw;if(d==='.'){circle(c,xx+dw*.26,yy+dh*.89,th*.85,col);return}let a=SEGMENTS[d];if(!a){text(c,d,xx+dw*.5,yy+dh*.5,col,'bold '+dh*.72+'px monospace');return}
 let p={a:[.20,.07,.79,.07],b:[.81,.10,.81,.48],c:[.81,.53,.81,.91],d:[.20,.94,.79,.94],e:[.17,.53,.17,.91],f:[.17,.10,.17,.48],g:[.20,.50,.79,.50]};
 for(const k of 'abcdefg'){c.globalAlpha=a.includes(k)?1:.09;c.lineCap='round';let q=p[k];line(c,xx+q[0]*dw,yy+q[1]*dh,xx+q[2]*dw,yy+q[3]*dh,col,th)}c.globalAlpha=1
 })
}
function rectangle(c,x,y,w,h,fill,stroke,lw=1){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(x,y,w,h)}}
function digital(c,g,x,y,w,h,v,isNight){
 let pad=Math.min(w,h)*.045;rectangle(c,x+pad,y+pad,w-2*pad,h-2*pad,isNight?'#041718':g.face,g.bezel==='none'?null:'#78817a',pad*.18);
 const m=isNight?g.glow:g.mark,sz=Math.min(w,h);text(c,g.label,x+w*.5,y+h*.17,m,font(g,sz*.105,true),'center',w*.88);
 const danger=g.warnMode==='high'&&v>=g.warnAt||g.warnMode==='low'&&v<=g.warnAt;let color=danger?g.warnColor:m;
 seven(c,fmt(g,v),x+w*.10,y+h*.27,w*.8,h*.47,color);text(c,g.unit,x+w*.5,y+h*.86,m,font(g,sz*.10,true),'center',w*.9);
}
function barGraph(c,g,x,y,w,h,v,isNight){
 let pad=Math.min(w,h)*.045;rectangle(c,x+pad,y+pad,w-pad*2,h-pad*2,isNight?'#10080b':g.face,g.bezel==='none'?null:'#656e68',pad*.2);
 let color=isNight?g.glow:g.mark;let n=28,f=clamp((v-g.min)/(g.max-g.min),0,1);
 text(c,g.label,x+w*.5,y+h*.15,color,font(g,Math.min(w,h)*.11,true),'center',w*.9);
 const left=x+w*.1,width=w*.8,space=width/n,bh=h*.28;
 for(let i=0;i<n;i++){let level=g.min+(g.max-g.min)*(i+.5)/n,warning=g.warnMode==='high'&&level>=g.warnAt||g.warnMode==='low'&&level<=g.warnAt,lit=i/n<f; c.globalAlpha=lit?1:.14;c.fillStyle=warning?g.warnColor:g.needleColor;c.fillRect(left+i*space,y+h*.35+(n-i)*bh/n*.17,space*.76,bh-(n-i)*bh/n*.17);c.globalAlpha=1}
 text(c,fmt(g,v)+' '+g.unit,x+w*.5,y+h*.80,color,font(g,Math.min(w,h)*.145,true),'center',w*.83)
}
function lamp(c,label,on,x,y,w,h,color){rectangle(c,x,y,w,h,on?color:'#16252a',on?color:'#3d5352',Math.max(1,h*.018));text(c,label,x+w/2,y+h/2,on?'#101719':'#72827c','bold '+Math.min(h*.32,w*.17)+'px system-ui','center',w*.94)}
function information(c,g,x,y,w,h,data,isNight,now){
 const p=Math.min(w,h)*.035,color=isNight?g.glow:g.mark,bg=isNight?'#061415':g.face;rectangle(c,x+p,y+p,w-2*p,h-2*p,bg,'#617b70',p*.16);
 const sz=Math.min(w,h);text(c,'INFORMATION',x+w*.5,y+h*.115,color,font(g,sz*.09,true),'center',w*.9);
 const time=new Date(),clock=time.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
 text(c,'GEAR',x+w*.20,y+h*.22,color,font(g,sz*.055,true));text(c,data.gear?String(data.gear):'N',x+w*.20,y+h*.41,color,font(g,sz*.23,true));
 text(c,'TRIP  '+data.trip.toFixed(1)+' mi',x+w*.63,y+h*.28,color,font(g,sz*.09,true),'center',w*.60);
 text(c,'ODO  '+Math.floor(data.odo).toString().padStart(6,'0'),x+w*.63,y+h*.41,color,font(g,sz*.083,true),'center',w*.60);
 text(c,clock,x+w*.5,y+h*.56,color,font(g,sz*.10,true));
 let flash=Math.floor(now/480)%2===0,all=lampTest||(demoTime!==null&&demoTime>=2&&demoTime<5);
 let states=[['←',all||(flash&&(data.left||data.hazard)),'#71d49a'],['OIL',all||data.warnings.oil,'#f46a4e'],['CHG',all||data.warnings.charge,'#f5ac57'],['TEMP',all||data.warnings.hot,'#f46a4e'],['FUEL',all||data.warnings.fuel,'#edc271'],['→',all||(flash&&(data.right||data.hazard)),'#71d49a']];
 let lw=w*.137,gap=w*.013,lx=x+w*.055;
 states.forEach(([l,on,col],i)=>lamp(c,l,on,lx+i*(lw+gap),y+h*.70,lw,h*.19,col))
}
function renderGauge(c,g,x,y,w,h,v,d,n,now){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 if(g.kind==='info')information(c,g,x,y,w,h,d,n,now);else if(g.kind==='digital')digital(c,g,x,y,w,h,v,n);else if(g.kind==='bar')barGraph(c,g,x,y,w,h,v,n);else dial(c,g,x,y,w,h,v,n);
 c.restore()
}
function rawTarget(g,now){
 if(sweep||demoTime!==null&&demoTime>=2&&demoTime<5){let phase=demoTime!==null&&demoTime>=2&&demoTime<5?(demoTime-2)/3:now/2800;return g.min+(g.max-g.min)*(.5-.5*Math.cos(phase*Math.PI*2))}
 if(mode==='test'&&Number.isFinite(tests[g.id]))return tests[g.id];
 let v=carValue(activeCar(),g.source);if(g.source==='speed'&&g.unit.toLowerCase()==='km/h')v*=1.609344;if(g.source==='rpm'&&g.unit.toLowerCase()==='rpm')v*=1000;
 return clamp(v,g.min,g.max)
}
function valueOf(g){return models.get(g.id)?.value??rawTarget(g,performance.now())}
function drawScreen(canvas,s,now,edit=false,thumbnail=false){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 c.clearRect(0,0,W,H);c.fillStyle=s.bg;c.fillRect(0,0,W,H);
 for(const g of s.gauges){let x=g.x*W,y=g.y*H,w=g.w*W,h=g.h*H;renderGauge(c,g,x,y,w,h,valueOf(g),activeCar(),night,now);
 if(edit&&mode==='design'&&g.id===gaugeId&&!document.fullscreenElement){c.save();c.setLineDash([W*.007,W*.004]);c.strokeStyle='#ffc967';c.lineWidth=Math.max(1,W*.002);c.strokeRect(x+2,y+2,w-4,h-4);c.setLineDash([]);c.fillStyle='#ffc967';let z=Math.max(8,W*.017);c.fillRect(x+w-z,y+h-z,z,z);c.restore()}
 }
}
/* Workshop state and display assembly. */
const status=s=>{$('projectStatus').textContent=s};
function setSelection(s,g){screenId=s.id;gaugeId=(g||s.gauges[0]).id;selectedStyle=currentGauge().style;syncUI()}
function boardSize(s){const a=s.width/s.height,physicalW=s.diagonal*a/Math.sqrt(a*a+1),physicalH=s.diagonal/Math.sqrt(a*a+1),scale=project.screens.length>6?.039:.048;
 return {w:clamp(physicalW*scale,.095,.58),h:clamp(physicalH*scale*2.44+.045,.125,.88)}
}
function setBoardPosition(s){const m=viewModules.get(s.id);if(!m)return;const {w,h}=boardSize(s);s.boardX=clamp(s.boardX,0,1-w);s.boardY=clamp(s.boardY,0,1-h);m.el.style.left=100*s.boardX+'%';m.el.style.top=100*s.boardY+'%';m.el.style.width=100*w+'%';m.el.style.height=100*h+'%'}
function arrangeBoard(){
 let n=project.screens.length,cols=n<=2?n:n<=6?3:4,rows=Math.ceil(n/cols);
 project.screens.forEach((s,i)=>{let {w,h}=boardSize(s),col=i%cols,row=Math.floor(i/cols),count=Math.min(cols,n-row*cols);
 s.boardX=(1-count/cols)/2+(col+.5)/cols-w/2;s.boardY=(row+.5)/rows-h/2;setBoardPosition(s)}
 )}
function rebuildBoard(){
 const box=$('dashboard');box.replaceChildren();viewModules.clear();
 project.screens.forEach(s=>{
  const el=document.createElement('div');el.className='module';el.dataset.screen=s.id;
  const head=document.createElement('div');head.className='module-head';head.tabIndex=0;head.setAttribute('role','button');head.setAttribute('aria-label','Select or move '+s.name);
  const label=document.createElement('span'),address=document.createElement('span');label.textContent=s.name;address.textContent=hexAddr(s.address);head.append(label,address);
  const cv=document.createElement('canvas');cv.width=420;cv.height=Math.round(420*s.height/s.width);cv.setAttribute('aria-label',s.name+' display');cv.setAttribute('role','img');
  el.append(head,cv);box.appendChild(el);viewModules.set(s.id,{el,head,label,address,cv});
  head.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();let rect=box.getBoundingClientRect();setSelection(s);drag={type:'screen',s:s,startX:e.clientX,startY:e.clientY,x:s.boardX,y:s.boardY,rect,pointer:e.pointerId};head.setPointerCapture(e.pointerId)});
  head.addEventListener('pointermove',e=>{if(drag?.type!=='screen'||drag.s!==s||drag.pointer!==e.pointerId)return;s.boardX=drag.x+(e.clientX-drag.startX)/drag.rect.width;s.boardY=drag.y+(e.clientY-drag.startY)/drag.rect.height;setBoardPosition(s)});
  head.addEventListener('pointerup',()=>{if(drag?.type==='screen')drag=null});head.addEventListener('pointercancel',()=>{drag=null});
  head.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelection(s)}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();s.boardX+=e.key==='ArrowLeft'?-.015:e.key==='ArrowRight'?.015:0;s.boardY+=e.key==='ArrowUp'?-.015:e.key==='ArrowDown'?.015:0;setBoardPosition(s)}});
  cv.addEventListener('click',()=>setSelection(s));setBoardPosition(s)
 });
 updateModules();
}
function updateModules(){
 for(const s of project.screens){const m=viewModules.get(s.id);if(!m)continue;m.el.classList.toggle('active',s.id===screenId);m.label.textContent=s.name;m.head.setAttribute('aria-label','Select or move '+s.name);m.address.textContent=hexAddr(s.address);const h=Math.round(420*s.height/s.width);if(m.cv.height!==h)m.cv.height=h;setBoardPosition(s)}
 $('screenStats').textContent=project.screens.length+' display'+(project.screens.length===1?'':'s')+' · '+project.screens.reduce((a,s)=>a+s.gauges.length,0)+' instrument(s)';
}
function buildOptions(select,items,value){select.replaceChildren();for(const [v,l] of items){let o=document.createElement('option');o.value=v;o.textContent=l;select.appendChild(o)}select.value=value}
const gaugeFields=['label','unit','kind','min','max','style','startAngle','sweepAngle','major','minor','fontSize','font','orientation','bezel','face','mark','warnMode','warnAt','warnColor','decimals','needle','needleColor','needleLength','counter','response','damping','glow','valueWindow'];
const screenFields=['name','diagonal','width','height','bg','address'];const sidMap={name:'screenName',bg:'screenBg'};
const numeric={min:[-1e6,1e6],max:[-1e6,1e6],startAngle:[-360,360],sweepAngle:[30,350],major:[2,16],minor:[1,10],fontSize:[55,145],warnAt:[-1e6,1e6],decimals:[0,3],needleLength:[45,100],response:[.3,8],damping:[.15,2]};
const bool=['counter','valueWindow'];
function syncUI(){
 const s=currentScreen(),g=currentGauge();screenId=s.id;gaugeId=g.id;
 buildOptions($('screenSelect'),project.screens.map(v=>[v.id,v.name+' · '+hexAddr(v.address)]),s.id);
 buildOptions($('gaugeSelect'),s.gauges.map(v=>[v.id,v.label+' · '+sourceLabels[v.source]]),g.id);
 for(const k of screenFields)$(sidMap[k]||k).value=s[k];
 $('addressText').textContent=hexAddr(s.address);let res=s.width+'x'+s.height;$('resolution').value=[...$('resolution').options].some(o=>o.value===res)?res:'custom';$('layout').value=s.layout;
 $('source').value=g.source;for(const k of gaugeFields){if(bool.includes(k))$(k).checked=g[k];else $(k).value=g[k]}
 $('kind').disabled=g.source==='info';$('kind').value=g.kind;
 for(const [id,k] of [['gx','x'],['gy','y'],['gw','w'],['gh','h']])$(id).value=round(g[k]*100,1);
 $('selectionIndicator').textContent=s.name+' · '+g.label;
 $('selectedCaption').textContent='Editing '+s.name+' · drag the selected instrument or adjust its properties.';
 const a=s.width/s.height,physW=s.diagonal*a/Math.sqrt(a*a+1),physH=s.diagonal/Math.sqrt(a*a+1);
 $('dimension').textContent=s.diagonal.toFixed(1)+'″ · '+s.width+' × '+s.height+' · active area ≈ '+(physW*25.4).toFixed(0)+' × '+(physH*25.4).toFixed(0)+' mm';
 $('preview').width=s.width;$('preview').height=s.height;
 $('removeScreen').disabled=project.screens.length===1;$('addScreen').disabled=project.screens.length>=8;$('cloneScreen').disabled=project.screens.length>=8;
 $('removeGauge').disabled=s.gauges.length===1;$('addGauge').disabled=s.gauges.length>=8;$('duplicateGauge').disabled=s.gauges.length>=8;
 $('testValue').min=g.min;$('testValue').max=g.max;$('testValue').step=(g.max-g.min)/200;$('testValue').value=Number.isFinite(tests[g.id])?tests[g.id]:rawTarget(g,performance.now());
 $('testOutput').textContent=fmt(g,+$('testValue').value)+' '+g.unit;
 updateModules();document.querySelectorAll('.style-choice').forEach(v=>v.classList.toggle('selected',v.dataset.style===g.style));selectedStyle=g.style;
}
function changeSource(g,source){const d=SOURCES[source];if(!d)return;g.source=source;Object.assign(g,{label:d.label,unit:d.unit,min:d.min,max:d.max,major:d.major,minor:d.minor,warnMode:d.warnMode,warnAt:d.warnAt,decimals:d.decimals});g.kind=source==='info'?'info':['gear','trip','odo'].includes(source)?'digital':THEMES[g.style].kind;models.delete(g.id);delete tests[g.id]}
function updateGaugeField(k){
 let g=currentGauge(),el=$(k),old=g[k],v=el.value;
 if(bool.includes(k))v=el.checked;
 else if(numeric[k]){if(v.trim()===''||!Number.isFinite(+v)){el.value=old;return}v=clamp(+v,...numeric[k]);if(['major','minor','decimals'].includes(k))v=Math.round(v)}
 if(k==='min'&&v>=g.max){status('Minimum must be less than maximum.');el.value=old;return}
 if(k==='max'&&v<=g.min){status('Maximum must be greater than minimum.');el.value=old;return}
 if(k==='style'){applyStyle(g,v);syncUI();return}
 g[k]=v;if(k==='unit'){
 let a=String(old).toLowerCase(),b=String(v).toLowerCase(),factor=g.source==='speed'?(a==='mph'&&b==='km/h'?1.609344:a==='km/h'&&b==='mph'?1/1.609344:1):g.source==='rpm'?(a==='×1000 rpm'&&b==='rpm'?1000:a==='rpm'&&b==='×1000 rpm'?.001:1):1;
 if(factor!==1){g.min*=factor;g.max*=factor;g.warnAt*=factor;models.delete(g.id)}
 }
 if(k==='min'||k==='max'){models.delete(g.id);if(Number.isFinite(tests[g.id]))tests[g.id]=clamp(tests[g.id],g.min,g.max)}
 // Preserve focus while typing; sync on committed change.
 syncUI()
}
for(const k of gaugeFields){$(k).addEventListener('change',()=>updateGaugeField(k));if(['face','mark','needleColor','warnColor','glow'].includes(k))$(k).addEventListener('input',()=>{currentGauge()[k]=$(k).value})}
$('source').onchange=()=>{changeSource(currentGauge(),$('source').value);syncUI()};
function freeAddress(){for(let a=48;a<=119;a++)if(!project.screens.some(s=>s.address===a))return a;for(let a=8;a<48;a++)if(!project.screens.some(s=>s.address===a))return a;throw Error('No free address')}
for(const k of screenFields)$(sidMap[k]||k).addEventListener('change',()=>{
 const s=currentScreen(),el=$(sidMap[k]||k);let v=el.value;if(k==='name')v=v.trim().slice(0,40)||s.name;
 else if(k!=='bg'){let limits={diagonal:[3,15],width:[320,1920],height:[240,1080],address:[8,119]}[k];if(v.trim()===''||!Number.isFinite(+v)){el.value=s[k];return}v=clamp(+v,...limits);if(k!=='diagonal')v=Math.round(v)}
 if(k==='address'&&project.screens.some(q=>q!==s&&q.address===v)){status('Each display needs a unique I²C address.');el.value=s.address;return}s[k]=v;syncUI()
});
$('screenBg').oninput=()=>{currentScreen().bg=$('screenBg').value};
$('resolution').onchange=()=>{let v=$('resolution').value;if(v!=='custom'){let [w,h]=v.split('x').map(Number);Object.assign(currentScreen(),{width:w,height:h});syncUI()}};
$('screenSelect').onchange=()=>{let s=project.screens.find(v=>v.id===$('screenSelect').value);if(s)setSelection(s)};
$('gaugeSelect').onchange=()=>{gaugeId=$('gaugeSelect').value;syncUI()};
$('applyLayout').onclick=()=>{let s=currentScreen(),old=s.gauges.length,layout=$('layout').value,target=layout==='quad'?4:layout==='twin'?2:1;if(layout!=='free'&&old>target&&!confirm('This template removes surplus instruments from this display. Apply it?'))return;layoutScreen(s,layout);setSelection(s);status('Applied '+layout+' layout.')};
function addScreen(){if(project.screens.length>=8)return;let s=screen('Display '+(project.screens.length+1),freeAddress(),['speed'],'astral',0,0);project.screens.push(s);setSelection(s);rebuildBoard();arrangeBoard();syncUI()}
$('addScreen').onclick=addScreen;$('arrange').onclick=()=>{arrangeBoard();status('Displays arranged automatically.')};
$('cloneScreen').onclick=()=>{if(project.screens.length>=8)return;let s=clone(currentScreen());s.id=uid();s.name=s.name+' copy';s.address=freeAddress();s.gauges.forEach(g=>g.id=uid());project.screens.push(s);screenId=s.id;gaugeId=s.gauges[0].id;rebuildBoard();arrangeBoard();syncUI()};
$('removeScreen').onclick=()=>{if(project.screens.length===1||!confirm('Remove '+currentScreen().name+' from the design?'))return;project.screens=project.screens.filter(s=>s.id!==screenId);screenId=project.screens[0].id;gaugeId=project.screens[0].gauges[0].id;rebuildBoard();syncUI()};
function addGauge(duplicate=false){let s=currentScreen();if(s.gauges.length>=8)return;let g=duplicate?clone(currentGauge()):gauge('custom',currentGauge().style);g.id=uid();Object.assign(g,{x:duplicate?clamp(g.x+.06,0,1-g.w):.3,y:duplicate?clamp(g.y+.06,0,1-g.h):.3,w:duplicate?g.w:.4,h:duplicate?g.h:.4});s.layout='free';s.gauges.push(g);setSelection(s,g)}
$('addGauge').onclick=()=>addGauge();$('duplicateGauge').onclick=()=>addGauge(true);
$('removeGauge').onclick=()=>{let s=currentScreen();if(s.gauges.length<2)return;s.gauges=s.gauges.filter(g=>g.id!==gaugeId);s.layout='free';setSelection(s)};
$('front').onclick=()=>{let s=currentScreen(),g=currentGauge();s.gauges=s.gauges.filter(q=>q!==g);s.gauges.push(g);syncUI()};
function constrain(g){g.x=clamp(g.x,0,.92);g.y=clamp(g.y,0,.92);g.w=clamp(g.w,.08,1-g.x);g.h=clamp(g.h,.08,1-g.y)}
for(const [id,k] of [['gx','x'],['gy','y'],['gw','w'],['gh','h']])$(id).onchange=()=>{let g=currentGauge();if(Number.isFinite(+$(id).value)&&$(id).value!=='')g[k]=+$(id).value/100;constrain(g);currentScreen().layout='free';syncUI()};
const preview=$('preview');
function point(e){let r=preview.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}}
preview.addEventListener('pointerdown',e=>{
 if(e.button!==0||mode!=='design')return;e.preventDefault();const p=point(e),s=currentScreen(),current=currentGauge(),hit=[...s.gauges].reverse().find(g=>p.x>=g.x&&p.x<=g.x+g.w&&p.y>=g.y&&p.y<=g.y+g.h);
 if(!hit)return;
 const handle=hit===current&&p.x>=hit.x+hit.w-.035&&p.y>=hit.y+hit.h-.055;
 gaugeId=hit.id;syncUI();drag={type:handle?'resize':'gauge',g:hit,start:p,x:hit.x,y:hit.y,w:hit.w,h:hit.h,pointer:e.pointerId};preview.setPointerCapture(e.pointerId)
});
preview.addEventListener('pointermove',e=>{if(!drag||!['resize','gauge'].includes(drag.type)||drag.pointer!==e.pointerId)return;const p=point(e),g=drag.g,dx=p.x-drag.start.x,dy=p.y-drag.start.y;
 if(drag.type==='resize'){g.w=clamp(drag.w+dx,.08,1-g.x);g.h=clamp(drag.h+dy,.08,1-g.y)}else{g.x=clamp(drag.x+dx,0,1-g.w);g.y=clamp(drag.y+dy,0,1-g.h)}
 currentScreen().layout='free';for(const [id,k] of [['gx','x'],['gy','y'],['gw','w'],['gh','h']])$(id).value=round(g[k]*100,1)
});
preview.addEventListener('pointerup',()=>{if(drag&&['resize','gauge'].includes(drag.type)){drag=null;syncUI()}});
preview.addEventListener('pointercancel',()=>{drag=null;syncUI()});
function styleGallery(){
 let grid=$('styleGrid');grid.replaceChildren();for(const [name,t] of Object.entries(THEMES)){let b=document.createElement('button'),cv=document.createElement('canvas'),label=document.createElement('span');b.className='style-choice';b.dataset.style=name;b.setAttribute('aria-label','Apply '+t.name+' to selected instrument');cv.width=280;cv.height=155;label.textContent=t.name;
 let c=cv.getContext('2d'),g=gauge('speed',name);c.fillStyle='#101b1f';c.fillRect(0,0,280,155);renderGauge(c,g,0,0,280,155,72,benchCar,false,0);
 b.append(cv,label);b.onclick=()=>{applyStyle(currentGauge(),name);selectedStyle=name;syncUI()};grid.appendChild(b)}
}
$('applyAll').onclick=()=>{let s=currentScreen(),style=currentGauge().style;s.gauges.forEach(g=>applyStyle(g,style,g.kind!=='info'));syncUI();status('Applied '+THEMES[style].name+' throughout '+s.name+'.')};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('displayFrame').requestFullscreen)await $('displayFrame').requestFullscreen();else status('Full-screen preview is unavailable in this browser.')}catch(e){status('Full-screen preview unavailable: '+e.message)}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Exit full screen':'Full-screen preview'});
function download(blob,name){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500)}
$('snapshot').onclick=()=>{let s=currentScreen(),c=document.createElement('canvas');c.width=s.width;c.height=s.height;drawScreen(c,s,performance.now(),false);c.toBlob(blob=>{if(blob)download(blob,s.name.replace(/[^a-z0-9]+/gi,'-')+'.png')},'image/png')};
const LOCAL='astral-automotive-designer-v1';
function install(p){project=validate(p);screenId=project.screens[0].id;gaugeId=project.screens[0].gauges[0].id;models.clear();tests={};rebuildBoard();syncUI()}
$('save').onclick=()=>{try{localStorage.setItem(LOCAL,JSON.stringify(project));status('Saved '+project.screens.length+' displays in this browser.')}catch(e){status('Unable to save locally — use Export JSON instead.')}};
$('load').onclick=()=>{try{let raw=localStorage.getItem(LOCAL);if(!raw){status('No saved design in this browser.');return}if(!confirm('Load your saved design, replacing the current workshop design?'))return;install(JSON.parse(raw));status('Saved design loaded.')}catch(e){status(e.message)}};
$('export').onclick=()=>{download(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}),'Astral-Dashboard-Design.json');status('Design exported as JSON.')};
$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>1000000)throw Error('Design file is too large.');let p=validate(JSON.parse(await f.text()));if(!confirm('Import this design, replacing the current workshop design?'))return;install(p);status('Imported '+f.name+'.')}catch(err){status('Import rejected: '+err.message)}finally{e.target.value=''}};
$('resetDesign').onclick=()=>{if(confirm('Restore the original five-display dashboard? Export your current design first if you want to keep it.')){install(defaults());status('Demonstration dashboard restored.')}};
$('exportHardware').onclick=()=>{
 const config={schema:'astral-instrument-prototype-v1',status:'Proposed renderer parameters only; not Verilog, timing constraints or a tested bitstream.',transport:{i2cAddress:'7-bit',updateHz:20,registerMap:'See the FPGA implementation plan',units:{speed:'0.1 mph',rpm:'rpm',fuel:'0.1 percent',temp:'0.1 °C signed',oil:'0.1 psi',volts:'0.01 V',trip:'0.01 miles',odo:'0.1 miles'}},screens:project.screens.map(s=>({name:s.name,address:s.address,addressHex:hexAddr(s.address),width:s.width,height:s.height,diagonalInches:s.diagonal,background:s.bg,layout:s.layout,gauges:s.gauges.map(g=>({...g,pixels:{x:Math.round(g.x*s.width),y:Math.round(g.y*s.height),width:Math.round(g.w*s.width),height:Math.round(g.h*s.height)},angleUnits:'degrees',sweepAngle:g.sweepAngle}))}))};
 download(new Blob([JSON.stringify(config,null,2)],{type:'application/json'}),'Astral-FPGA-instrument-configuration.json');status('Hardware parameter file exported; renderer and timing must be implemented and tested on the FPGA.')
};
/* Operating modes, controls, demo and sound. */
function modeSet(m,{fromDemo=false}={}){
 if(!fromDemo&&demoTime!==null){demoTime=null;$('demoline').hidden=true;$('demo').textContent='▶ Automatic demonstration'}
 if(m!=='test'){lampTest=false;$('lampTest').checked=false}if(m==='drive'){if(bench){car=freshCar();bench=false}tests={}}else if(m==='test'){for(const s of project.screens)for(const g of s.gauges)if(!Number.isFinite(tests[g.id]))tests[g.id]=valueOf(g)}else {lampTest=false}
 mode=m;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));
 $('drivePanel').hidden=m!=='drive';$('testPanel').hidden=m!=='test';$('vehicleSummary').textContent=m==='drive'?'VEHICLE SIMULATION':m==='test'?'TEST SIGNALS':'DESIGN PREVIEW';if(m==='drive')syncDrive();syncUI()
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>modeSet(b.dataset.mode));
$('sweep').onclick=()=>{sweep=!sweep;$('sweep').setAttribute('aria-pressed',String(sweep));$('sweep').textContent=sweep?'Stop sweep':'Needle sweep'};
function setNight(n){night=n;$('night').setAttribute('aria-pressed',String(n));$('night').textContent=n?'☀ Day':'☾ Night'}
$('night').onclick=()=>setNight(!night);
function testValue(v){const g=currentGauge();tests[g.id]=clamp(v,g.min,g.max);$('testValue').value=tests[g.id];$('testOutput').textContent=fmt(g,tests[g.id])+' '+g.unit}
$('testValue').oninput=()=>testValue(+$('testValue').value);$('testMin').onclick=()=>testValue(currentGauge().min);$('testMax').onclick=()=>testValue(currentGauge().max);$('testMid').onclick=()=>testValue((currentGauge().min+currentGauge().max)/2);$('clearTests').onclick=()=>{tests={};syncUI()};$('lampTest').onchange=()=>{lampTest=$('lampTest').checked};
function syncDrive(){
 $('ignition').textContent=car.ign?'Ignition on':'Ignition off';$('ignition').setAttribute('aria-pressed',String(car.ign));$('starter').disabled=!car.ign||car.engine||car.starter>0;$('starter').textContent=car.engine?'Engine running':car.starter>0?'Cranking…':'Start engine';
 $('gear').value=car.gear;$('throttle').value=car.throttle;$('brake').value=car.brake;$('throttleValue').textContent=Math.round(car.throttle)+'%';$('brakeValue').textContent=Math.round(car.brake)+'%';
 for(let id of ['left','right','hazard'])$(id).setAttribute('aria-pressed',String(car[id]));document.querySelectorAll('[data-fault]').forEach(e=>e.checked=car.faults[e.dataset.fault]);
 $('driveHint').textContent=!car.ign?'Switch on ignition first.':!car.engine?'Start the engine, then choose a gear.':car.gear===0?'Engine running in neutral. Select a gear to move.':'Drive with accelerator and brake; change gear to vary RPM. Fault switches affect every relevant gauge.';
}
function stopDemo(){if(demoTime!==null){demoTime=null;$('demoline').hidden=true;$('demo').textContent='▶ Automatic demonstration';syncDrive()}}
function manual(fn){return (...args)=>{stopDemo();fn(...args);syncDrive()}}
$('ignition').onclick=manual(()=>{car.ign=!car.ign;if(!car.ign){car.engine=false;car.starter=0;car.throttle=0}});
$('starter').onclick=manual(()=>{if(car.ign&&!car.engine&&car.starter<=0)car.starter=1.2});
$('gear').onchange=manual(()=>{car.gear=+$('gear').value});$('throttle').oninput=manual(()=>{car.throttle=+$('throttle').value});$('brake').oninput=manual(()=>{car.brake=+$('brake').value});
for(const id of ['left','right','hazard'])$(id).onclick=manual(()=>{car[id]=!car[id];if(id==='left'&&car.left)car.right=false;if(id==='right'&&car.right)car.left=false});
document.querySelectorAll('[data-fault]').forEach(e=>e.onchange=manual(()=>{car.faults[e.dataset.fault]=e.checked}));
$('resetCar').onclick=manual(()=>{car=freshCar();bench=false;sweep=false;models.clear();$('sweep').textContent='Needle sweep';$('sweep').setAttribute('aria-pressed','false')});
function doDemo(){
 if(demoTime!==null){stopDemo();return}
 car=freshCar();bench=false;models.clear();tests={};sweep=false;lampTest=false;$('lampTest').checked=false;$('sweep').setAttribute('aria-pressed','false');$('sweep').textContent='Needle sweep';modeSet('drive',{fromDemo:true});demoTime=0;setNight(false);$('demoline').hidden=false;$('demo').textContent='■ Stop demonstration';$('demoProgress').value=0;lastDemoStage=-1
}
$('demo').onclick=doDemo;$('stopDemo').onclick=stopDemo;let lastDemoStage=-1;
function demoStep(t){
 const stages=[
 [0,'Ignition off',()=>{car.ign=false;car.gear=0}],
 [1,'Ignition on · warning lamps',()=>{car.ign=true}],
 [2,'Needle self-test',()=>{}],
 [5,'Cranking engine',()=>{car.starter=1.2}],
 [7,'Idle · instruments settle',()=>{car.throttle=0;car.gear=0}],
 [10,'Pull away in first gear',()=>{car.gear=1;car.throttle=68}],
 [16,'Second gear',()=>{car.gear=2;car.throttle=74}],
 [22,'Third gear · warming up',()=>{car.gear=3;car.throttle=62}],
 [30,'Night illumination',()=>{setNight(true);car.gear=4;car.throttle=38;car.left=true}],
 [37,'Charging & oil pressure faults',()=>{car.faults.oil=true;car.faults.charge=true;car.left=false;car.throttle=24}],
 [44,'Coolant fault · hazard lamps',()=>{car.faults.hot=true;car.hazard=true;car.throttle=0;car.brake=35}],
 [52,'Pull over & stop',()=>{car.gear=0;car.throttle=0;car.brake=75}],
 [57,'Engine shutdown',()=>{car.engine=false;car.ign=false;car.brake=100;car.hazard=false}],
 [60,'Demonstration complete',()=>{car.brake=0;car.throttle=0}]
 ];
 for(let i=lastDemoStage+1;i<stages.length&&t>=stages[i][0];i++){stages[i][2]();lastDemoStage=i;$('demoPhase').textContent=stages[i][1];syncDrive()}
 $('demoProgress').value=t;if(t>=60){stopDemo();status('Demonstration complete. Switch to Design or continue driving manually.')}
}
let audioCtx,engineOsc=[],engineGain,engineFilter,indicatorGain,indicatorOsc,lastTick=-1;
async function toggleSound(){
 if(sound){sound=false;updateSound(performance.now());$('audio').setAttribute('aria-pressed','false');$('audio').textContent='Sound off';return}
 try{if(!audioCtx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio unavailable');audioCtx=new AC();engineGain=audioCtx.createGain();engineGain.gain.value=0;engineFilter=audioCtx.createBiquadFilter();engineFilter.type='lowpass';engineFilter.frequency.value=230;engineFilter.Q.value=.9;engineFilter.connect(engineGain);engineGain.connect(audioCtx.destination);
 for(const [type,ratio,amp] of [['sawtooth',1,.32],['triangle',.5,.6]]){let o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.value=35;g.gain.value=amp;o.connect(g);g.connect(engineFilter);o.start();engineOsc.push({o,ratio})}
 indicatorOsc=audioCtx.createOscillator();indicatorGain=audioCtx.createGain();indicatorGain.gain.value=0;indicatorOsc.type='triangle';indicatorOsc.frequency.value=850;indicatorOsc.connect(indicatorGain);indicatorGain.connect(audioCtx.destination);indicatorOsc.start()
 }await audioCtx.resume();sound=true;$('audio').setAttribute('aria-pressed','true');$('audio').textContent='Sound on'
 }catch(e){status('Sound could not start: '+e.message)}
}
$('audio').onclick=toggleSound;
function updateSound(now){if(!audioCtx)return;let t=audioCtx.currentTime,c=activeCar(),running=!bench&&mode==='drive'&&(c.engine||c.starter>0),freq=clamp(c.rpm*1000/30,8,255);
 engineOsc.forEach(o=>o.o.frequency.setTargetAtTime(freq*o.ratio,t,.07));engineFilter.frequency.setTargetAtTime(100+freq*2.8+c.throttle*3,t,.08);engineGain.gain.setTargetAtTime(sound&&running?.026+c.throttle*.00045:0,t,.06);
 let tick=Math.floor(now/480);if(sound&&!bench&&mode==='drive'&&(c.left||c.right||c.hazard)&&tick!==lastTick){lastTick=tick;indicatorGain.gain.cancelScheduledValues(t);indicatorGain.gain.setValueAtTime(.027,t);indicatorGain.gain.exponentialRampToValueAtTime(.0001,t+.065)}
}
window.addEventListener('pagehide',()=>{if(audioCtx)audioCtx.suspend()});document.addEventListener('visibilitychange',()=>{if(document.hidden&&audioCtx){sound=false;engineGain.gain.setTargetAtTime(0,audioCtx.currentTime,.03);$('audio').textContent='Sound off';$('audio').setAttribute('aria-pressed','false')}});
function telemetry(){
 const c=activeCar();$('driveTelemetry').replaceChildren();for(const [label,val] of [['Speed',c.speed.toFixed(0)+' mph'],['RPM',Math.round(c.rpm*1000)],['Fuel',(c.faults.fuel?8:c.fuel).toFixed(0)+'%'],['Coolant',c.temp.toFixed(0)+'°C'],['Oil',c.oil.toFixed(0)+' psi'],['Battery',c.volts.toFixed(1)+' V']]){let div=document.createElement('div'),b=document.createElement('b'),s=document.createElement('span');b.textContent=val;s.textContent=label;div.append(b,s);$('driveTelemetry').appendChild(div)}
}
function animate(now){
 let dt=clamp((now-last)/1000,0,.12);last=now;if(demoTime!==null){demoTime+=dt;demoStep(demoTime)}
 if(mode==='drive'&&!bench)simulate(car,dt);
 for(const s of project.screens)for(const g of s.gauges){let target=rawTarget(g,now),m=models.get(g.id);if(!m){m={value:target,velocity:0};models.set(g.id,m)}stepNeedle(m,target,dt,g)}
 for(const s of project.screens){let m=viewModules.get(s.id);if(m)drawScreen(m.cv,s,now)}
 drawScreen(preview,currentScreen(),now,true);updateSound(now);
 if(now-lastUi>180){lastUi=now;let g=currentGauge();$('displayReadout').textContent=g.kind==='info'?'Live vehicle information':g.label+' · '+fmt(g,valueOf(g))+' '+g.unit;if(mode==='drive'){telemetry();if(demoTime===null){$('starter').disabled=!car.ign||car.engine||car.starter>0;$('starter').textContent=car.engine?'Engine running':car.starter>0?'Cranking…':'Start engine'}}}
 requestAnimationFrame(animate)
}
buildOptions($('source'),Object.entries(sourceLabels),'speed');buildOptions($('style'),Object.entries(THEMES).map(([k,v])=>[k,v.name]),'smiths');rebuildBoard();styleGallery();syncUI();requestAnimationFrame(animate);
})();

/* Astral diode laboratory, V0.1. Educational models, no external libraries. */
"use strict";
const main=document.querySelector("[data-experiment]"),n=Number(main.dataset.experiment);
const $=id=>document.getElementById(id),inputs=[...main.querySelectorAll("input,select")];
const defaults=inputs.map(e=>e.value);
const navy="#142b42",wine="#783041",blue="#17618a",gold="#a2844c",grey="#79828a";
const v=id=>Number($(id)?.value||0),fmt=(x,k=2)=>Number(x).toFixed(k),clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const shock=x=>1e-6*Math.expm1(x/.052); // mA
const half=(x,d=.7)=>Math.max(0,x-d);
const bridge=x=>half(Math.abs(x),1.4);
const series=(x,r,pol)=>1000*(pol?-half(-x):half(x))/r;
const zener=(x,r,l)=>Math.min(5.1,x*l/(r+l));
function reservoir(A,R,C,full){
 const dt=2e-5,steps=1000,Cf=C*1e-6;
 let u=Math.max(0,A-(full?1.4:.7)),data=[];
 for(let i=0;i<102*steps;i++){
  const x=A*Math.sin(2*Math.PI*(i%steps)/steps),rect=full?bridge(x):half(x);
  const ic=Math.max(0,(rect-u)/22);
  u=Math.max(0,u+dt*(ic-u/R)/Cf);
  if(i>=100*steps && i%5===0)data.push([1000*(i-100*steps)*dt,rect,u]);
 }
 return data;
}
const line=(x1,y1,x2,y2,c=navy,w=2)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const wire=(pts,c=navy,w=2)=>'<polyline points="'+pts.map(p=>p.join(",")).join(" ")+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const label=(x,y,s,size=15,c=navy,anchor="middle")=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="system-ui,Arial,sans-serif" font-size="'+size+'" text-anchor="'+anchor+'">'+s+'</text>';
const dot=(x,y,c=navy)=>'<circle cx="'+x+'" cy="'+y+'" r="3.7" fill="'+c+'"/>';
function component(x1,y1,x2,y2,shape,c=navy){
 const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI,L=Math.hypot(x2-x1,y2-y1);
 return '<g transform="translate('+((x1+x2)/2)+' '+((y1+y2)/2)+') rotate('+a+')">'+line(-L/2,0,-22,0,c)+shape(c)+line(22,0,L/2,0,c)+'</g>';
}
const diodeShape=c=>'<path d="M -14 -13 L 12 0 L -14 13 Z" fill="#fffdf7" stroke="'+c+'" stroke-width="2.3"/>'+line(12,-15,12,15,c,2.5)+line(-22,0,-14,0,c)+line(12,0,22,0,c);
const zShape=c=>diodeShape(c)+line(12,-15,5,-15,c)+line(12,15,19,15,c);
const resistorShape=c=>'<rect x="-22" y="-9" width="44" height="18" fill="#fffdf7" stroke="'+c+'" stroke-width="2"/>';
const capShape=c=>line(-22,0,-5,0,c)+line(-5,-18,-5,18,c,3)+line(5,-18,5,18,c,3)+line(5,0,22,0,c);
const d=(a,b,c,e,col=navy,z=false)=>component(a,b,c,e,z?zShape:diodeShape,col);
const r=(a,b,c,e,col=navy)=>component(a,b,c,e,resistorShape,col);
const cap=(a,b,c,e)=>component(a,b,c,e,capShape);
function source(x,y,ac=true){
 return '<circle cx="'+x+'" cy="'+y+'" r="22" fill="#fffdf7" stroke="'+navy+'" stroke-width="2"/>'+(ac?'<path d="M '+(x-14)+' '+y+' q 7 -17 14 0 t 14 0" stroke="'+navy+'" stroke-width="2" fill="none"/>':label(x,y-4,"+",17)+label(x,y+15,"−",17));
}
const ground=(x,y)=>line(x,y,x,y+9)+line(x-15,y+9,x+15,y+9)+line(x-10,y+14,x+10,y+14)+line(x-5,y+19,x+5,y+19);
function circuit(A,R,pol,phase,mode,BI,L){
 let s=label(320,24,"SCHEMATIC · simplified circuit",13,grey);
 if(n===1||n===2||n===3){
  const forward=n!==2||!pol,active=n===2?series(A,R,pol)!==0:n===1?A>0.55:false,col=active?blue:navy;
  s+=wire([[70,103],[70,65],[145,65]])+source(70,125,n===3)+wire([[70,147],[70,230],[550,230],[550,190]]);
  if(n===1){
   s+=wire([[145,65],[550,65],[550,95]])+d(550,95,550,190,col)+label(470,136,"D",16)+label(310,258,"Ideal imposed diode voltage; not a bench circuit",14,grey)+label(70,178,"Vᴅ",17);
  }else if(n===2){
   s+=r(145,65,300,65)+label(220,49,"R = "+R+" Ω",15)+wire([[300,65],[550,65],[550,95]])+(forward?d(550,95,550,190,col):d(550,190,550,95,col))+label(484,143,"D",16)+label(70,178,"Vₛ",17);
  }else{
   s+=d(145,65,350,65)+wire([[350,65],[550,65],[550,95]])+r(550,95,550,190)+label(245,49,"D1",16)+label(484,143,"Rᴸ = "+R+" Ω",15)+dot(550,65)+label(550,49,"Vout",16)+label(70,178,"AC",16);
  }
  s+=ground(310,230);
 }else if(n===4){
  const x=A*Math.sin(phase*Math.PI/180),pos=x>1.4,neg=x< -1.4;
  const P=[300,52],N=[300,238],AA=[125,145],B=[475,145],c1=pos?blue:navy,c2=neg?blue:navy,cl=pos||neg?blue:navy;
  s+=d(...AA,...P,c1)+d(...B,...P,c2)+d(...N,...AA,c2)+d(...N,...B,c1);
  s+=label(193,83,"D1",14)+label(407,83,"D2",14)+label(192,215,"D3",14)+label(408,215,"D4",14);
  s+=line(125,145,278,145,cl)+source(300,145,true)+line(322,145,475,145,cl);
  s+=wire([P,[580,52],[580,110]],cl)+r(580,110,580,180,cl)+wire([[580,180],[580,238],N],cl);
  s+=dot(...P)+dot(...N)+dot(...AA)+dot(...B)+label(300,44,"P (+)",14)+label(300,259,"N (−)",14)+label(106,138,"A",14)+label(495,138,"B",14)+label(580,102,"Load",13)+label(580,199,"↓ I",14,cl);
  s+=label(320,282,"Highlighted diode pair conducts at the selected phase",13,grey);
 }else if(n===5){
  s+='<rect x="20" y="80" width="145" height="100" fill="#fffdf7" stroke="'+navy+'" stroke-width="2"/>'+label(92,114,mode?"Bridge":"Half-wave",15)+label(92,138,"rectifier",15)+label(92,160,"equivalent",13,grey);
  s+=wire([[165,100],[195,100]])+r(195,100,335,100)+label(265,83,"22 Ω",15)+wire([[335,100],[560,100],[560,125]])+r(560,125,560,205)+wire([[560,205],[560,235],[92,235],[92,180]])+line(400,100,400,125)+cap(400,125,400,205)+line(400,205,400,235)+dot(400,100)+dot(400,235)+label(422,148,"+",17)+label(450,180,"C",15)+label(600,168,"Rᴸ",15)+label(560,86,"Vout",15)+label(320,270,"Capacitor and load are in parallel",14,grey);
 }else if(n===6){
  s+=source(60,135,true)+wire([[60,113],[60,65],[135,65]])+r(135,65,310,65)+label(222,48,"1 kΩ",15)+wire([[310,65],[550,65]])+dot(365,65)+dot(490,65)+line(365,65,365,95)+d(365,95,365,180)+line(365,180,365,210)+line(490,65,490,95)+d(490,180,490,95)+line(490,180,490,210)+label(365,230,"+"+fmt(BI,1)+" V",16)+label(490,230,"−"+fmt(BI,1)+" V",16)+label(550,48,"Vout",16)+label(335,134,"D1",14)+label(520,134,"D2",14)+wire([[60,157],[60,230],[150,230]])+ground(150,230)+label(320,270,"Bias references share source ground; high-Z output",13,grey);
 }else{
  s+=source(60,130,false)+wire([[60,108],[60,65],[140,65]])+r(140,65,330,65)+label(230,48,"Rₛ = "+R+" Ω",15)+wire([[330,65],[555,65],[555,95]])+r(555,95,555,190)+wire([[555,190],[555,230],[60,230],[60,152]])+line(400,65,400,95)+d(400,190,400,95,navy,true)+line(400,190,400,230)+dot(400,65)+dot(400,230)+label(355,140,"5.1 V",15)+label(555,48,"Vout",15)+label(600,143,"Rᴸ",15)+ground(310,230);
 }
 $("circuit").innerHTML=s;
}
function graph(rows,domain,range,xunit,yunit,names,marker){
 const [xmin,xmax]=domain,[ymin,ymax]=range, left=72,right=615,top=25,bottom=270;
 const X=x=>left+(right-left)*(x-xmin)/(xmax-xmin),Y=y=>bottom-(bottom-top)*(y-ymin)/(ymax-ymin);
 let s='<rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="#fffdf7" stroke="#d6c9ae"/>';
 for(let i=0;i<=5;i++){let x=xmin+(xmax-xmin)*i/5,y=ymin+(ymax-ymin)*i/5;s+=line(X(x),top,X(x),bottom,"#ded8c9",1)+label(X(x),bottom+22,fmt(x,Math.abs(xmax-xmin)<3?2:1),12)+line(left,Y(y),right,Y(y),"#ded8c9",1)+label(left-8,Y(y)+4,fmt(y,Math.abs(ymax-ymin)<3?2:1),12,navy,"end");}
 if(ymin<0&&ymax>0)s+=line(left,Y(0),right,Y(0),grey,1.4);
 if(xmin<0&&xmax>0)s+=line(X(0),top,X(0),bottom,grey,1.4);
 const colors=[blue,wine,gold];
 for(let j=1;j<rows[0].length;j++){
  s+='<polyline fill="none" stroke="'+colors[j-1]+'" stroke-width="2.5" '+(j===2?'stroke-dasharray="7 3" ':'')+'points="'+rows.map(p=>X(p[0]).toFixed(2)+","+Y(clamp(p[j],ymin,ymax)).toFixed(2)).join(" ")+'"/>';
 }
 if(marker){s+=line(X(marker[0]),top,X(marker[0]),bottom,grey,1.5)+'<circle cx="'+X(marker[0])+'" cy="'+Y(clamp(marker[1],ymin,ymax))+'" r="5.5" fill="'+wine+'" stroke="white" stroke-width="1.5"/>';}
 s+=label((left+right)/2,321,xunit,14)+label(12,16,yunit,13,navy,"start");
 $("graph").innerHTML=s;$("graph").setAttribute("aria-label",names.join(" and ")+" versus "+xunit);
 $("legend").textContent=names.map((name,i)=>(i===0?"Blue solid: ":"Burgundy dashed: ")+name).join(" · ");
}
const sample=(min,max,fn)=>Array.from({length:401},(_,i)=>{let x=min+(max-min)*i/400;return [x,...fn(x)]});
function render(){
 for(const e of inputs){const out=$(e.id+"-val");if(out)out.textContent=e.value+" "+e.dataset.unit;}
 const A=v("v"),R=v("r"),pol=v("pol"),phase=v("phase"),mode=v("mode"),C=v("c"),BI=v("b"),L=v("l");
 let rows,rd=[],msg="";
 circuit(A,R,pol,phase,mode,BI,L);
 if(n===1){
  rows=sample(-.8,.95,x=>[shock(x)]);graph(rows,[-.8,.95],[-5,100],"Diode voltage (V)","Current (mA)",["Diode current"],[A,shock(A)]);
  rd=[["Diode voltage",fmt(A)+" V"],["Current",Math.abs(shock(A))<.001?fmt(shock(A)*1000,4)+" µA":fmt(shock(A),3)+" mA"]];msg="Reverse leakage is deliberately tiny compared with forward current. The curve is not a safe operating-area plot.";
 }else if(n===2){
  rows=sample(-6,6,x=>[series(x,R,pol)]);let m=Math.max(1,6000/R);graph(rows,[-6,6],[-m,m],"Supply voltage (V)","Current (mA)",["Series current"],[A,series(A,R,pol)]);
  let I=series(A,R,pol);rd=[["Current",fmt(I)+" mA"],["Resistor voltage",fmt(I*R/1000)+" V"],["Diode",I===0?"Blocking":"Conducting"]];
 }else if(n===3||n===4){
  const f=n===3?half:bridge,peak=f(A);
  rows=sample(0,40,t=>{let x=A*Math.sin(2*Math.PI*50*t/1000);return [x,f(x)]});
  graph(rows,[0,40],[-Math.max(A,1)*1.1,Math.max(A,1)*1.1],"Time (ms)","Voltage (V)",["AC input","Rectifier output"],n===4?[phase/18,f(A*Math.sin(phase*Math.PI/180))]:null);
  rd=[["Output peak",fmt(peak)+" V"],["Peak load current",fmt(1000*peak/R)+" mA"],["Pulse frequency",n===3?"50 Hz":"100 Hz"]];
  if(n===4){let x=A*Math.sin(phase*Math.PI/180);msg=x>1.4?"D1 and D4 conduct. A is positive relative to B.":x< -1.4?"D2 and D3 conduct. B is positive relative to A.":"Neither pair conducts at this phase in the threshold model.";}
 }else if(n===5){
  rows=reservoir(A,R,C,mode);const volt=rows.map(p=>p[2]),mx=Math.max(...volt),mn=Math.min(...volt),mean=volt.reduce((a,b)=>a+b,0)/volt.length;
  graph(rows,[0,40],[0,Math.max(1,A)*1.1],"Time (ms)","Voltage (V)",["Rectified source","Capacitor voltage"]);
  rd=[["Mean output",fmt(mean)+" V"],["Ripple peak-to-peak",fmt(mx-mn,3)+" V"],["Mean load current",fmt(1000*mean/R)+" mA"]];
  msg="Recharge frequency "+(mode?100:50)+" Hz. The simple ΔV ≈ I/(fC) approximation gives "+fmt(mean/R/((mode?100:50)*C*1e-6),3)+" V; most useful for small ripple.";
 }else if(n===6){
  let limit=BI+.7;rows=sample(0,40,t=>{let x=A*Math.sin(2*Math.PI*50*t/1000);return [x,clamp(x,-limit,limit)]});
  graph(rows,[0,40],[-Math.max(A,1)*1.1,Math.max(A,1)*1.1],"Time (ms)","Voltage (V)",["Input","Clipped output"]);
  rd=[["Upper limit",fmt(limit)+" V"],["Lower limit",fmt(-limit)+" V"],["Peak diode current",fmt(Math.max(0,A-limit))+" mA"]];msg=A>limit?"Clipping occurs on both peaks.":"Input never reaches the assumed conduction threshold.";
 }else{
  let o=zener(A,R,L),is=(A-o)/R,il=o/L,iz=Math.max(0,is-il);
  rows=sample(0,12,x=>[x,zener(x,R,L)]);graph(rows,[0,12],[0,13],"Input voltage (V)","Voltage (V)",["Input","Regulator output"],[A,o]);
  rd=[["Output",fmt(o)+" V"],["Series current",fmt(is*1000)+" mA"],["Load current",fmt(il*1000)+" mA"],["Zener current",fmt(iz*1000)+" mA"],["Zener power",fmt(o*iz*1000)+" mW"]];msg=iz>1e-9?"Ideal model: regulating. A real Zener needs sufficient knee current.":"Not regulating: the load and series resistor determine output.";
 }
 $("readouts").innerHTML=rd.map(p=>"<div>"+p[0]+"<strong>"+p[1]+"</strong></div>").join("");$("message").textContent=msg;
}
let timer=null;
function stop(){if(timer!==null){clearInterval(timer);timer=null;}if($("play")){$("play").textContent="Play phase";$("play").setAttribute("aria-pressed","false");}}
if($("play"))$("play").addEventListener("click",()=>{if(timer!==null){stop();return;}$("play").textContent="Pause phase";$("play").setAttribute("aria-pressed","true");timer=setInterval(()=>{$("phase").value=(v("phase")+4)%360;render();},90);});
inputs.forEach(e=>e.addEventListener("input",render));
$("reset").addEventListener("click",()=>{stop();inputs.forEach((e,i)=>e.value=defaults[i]);render();});
window.addEventListener("pagehide",stop);render();

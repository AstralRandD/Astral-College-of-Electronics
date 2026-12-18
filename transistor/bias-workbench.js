/* EE1-03 bias laboratory — first-pass piecewise DC models.
   All values in volts, ohms, amperes; beta is forward-active gain.
   Saturation model uses VCE=.2 V and the selected VBE, and enforces KCL. */
"use strict";
function bias(type,V,RC,RB,R1,R2,RE,beta,VBE){
 let th=type===3||type===4?V*R2/(R1+R2):V;
 let rt=type===3||type===4?R1*R2/(R1+R2):RB;
 let ib=0,ic=0,ve=0,vc=V,vb=th,region="Cut-off";
 if(th>VBE){
  ib=(th-VBE)/(rt+(type===2?(beta+1)*RC:(beta+1)*RE));
  ic=beta*ib;ve=(ib+ic)*RE;vc=V-RC*(ic+(type===2?ib:0));vb=ve+VBE;region="Active model";
  if(vc-ve<.2){
   region="Saturation model";
   if(type===2){ // collector feeds base; at VCE=.2, no positive base current for VBE>.2
    // impossible under normal VBE: self-feedback cannot sustain hard saturation.
    region="Outside model"; 
   }else{
    const a=(th-VBE)/rt,c=(V-.2)/RC;
    ve=RE*(a+c)/(1+RE*(1/rt+1/RC));
    ib=Math.max(0,(th-VBE-ve)/rt);ic=Math.max(0,(V-.2-ve)/RC);
    vb=ve+VBE;vc=ve+.2;
   }
  }else if(vc<=vb+.05){region="Near saturation · model approximate";}
 }
 return {ib,ic,ie:ib+ic,ve,vc,vb,vce:vc-ve,p:(vc-ve)*ic+Math.max(0,vb-ve)*ib,region,th,rt};
}
if(typeof document!=="undefined"){
const main=document.querySelector("[data-bias]"),type=Number(main.dataset.bias),$=id=>document.getElementById(id);
const controls=[...main.querySelectorAll("input[type=range]")],defaults=controls.map(x=>x.value);
const v=(id,def)=>$(id)?Number($(id).value):def;
const fmt=(x,n=2)=>x.toFixed(n),ink="#21435e",red="#bc4544",blue="#17618a",wine="#783041";
function params(betaOverride,tempOverride){
 let V=v("vcc",12),RC=v("rc",4.7)*1000,RB=v("rb",470)*1000,R1=v("r1",47)*1000,R2=v("r2",10)*1000,RE=type>=3?v("re",1)*1000:0,beta=betaOverride??v("beta",100),temp=tempOverride??v("temp",25),VBE=type===4?.7-.002*(temp-25):.7;
 return {V,RC,RB,R1,R2,RE,beta,temp,VBE};
}
const solve=p=>bias(type,p.V,p.RC,p.RB,p.R1,p.R2,p.RE,p.beta,p.VBE);
const line=(x,y,X,Y,c=ink,w=3)=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round"/>';
const path=(d,c=ink,w=3)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const text=(x,y,s,size=16,anchor="middle",c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-family="system-ui,Arial,sans-serif" font-size="'+size+'" text-anchor="'+anchor+'">'+s+'</text>';
const node=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+red+'"/>';
function res(x,y,vertical=true){return '<g transform="translate('+x+' '+y+') rotate('+(vertical?90:0)+')">'+line(-42,0,-24,0)+'<rect x="-24" y="-12" width="48" height="24" rx="4" fill="#fff0bd" stroke="'+ink+'" stroke-width="3"/>'+line(24,0,42,0)+'</g>';}
function schematic(p,z){
 let s='<rect width="720" height="340" fill="#fff"/>'+path("M65 46H545")+path("M65 46V126 M65 176V298H545")+ '<circle cx="65" cy="151" r="25" fill="white" stroke="'+ink+'" stroke-width="3"/>'+text(65,145,"+",18)+text(65,168,"−",18)+text(77,113,fmt(p.V,1)+" V",14,"start")+text(545,31,"+VCC",15)+node(545,46);
 s+=path("M545 46V54")+res(545,96)+path("M545 138V155")+node(545,155)+text(590,96,"RC "+fmt(p.RC/1000,1)+"k",15,"start")+text(590,151,"VC "+fmt(z.vc)+"V",14,"start");
 s+='<circle cx="518" cy="199" r="44" fill="#e4f1fa" stroke="'+ink+'" stroke-width="3"/>'+path("M460 199H498 M498 173V225 M498 184L545 155 M498 214L545 244")+ '<path d="M545 244L528 239L537 227Z" fill="'+ink+'"/>'+text(575,200,"Q1 NPN",15,"start")+node(460,199)+node(545,244);
 if(type>=3){s+=path("M545 244V256")+res(545,277)+path("M545 319V326 M545 326H65V298")+text(595,279,"RE "+fmt(p.RE/1000,1)+"k",14,"start")+text(590,245,"VE "+fmt(z.ve)+"V",14,"start"); // rail is redrawn below the emitter resistor
 // remove the common rail at y298, which would intersect the resistor
 s=s.replace(path("M65 46V126 M65 176V298H545"),path("M65 46V126 M65 176V326"));
 s=s.replace(path("M545 244V256")+res(545,277)+path("M545 319V326 M545 326H65V298"),path("M545 244V249")+res(545,277)+path("M545 319V326 M545 326H65"));
 // resistor lead from y235 overlaps the emitter; redraw with a compact resistor
 s=s.replace(res(545,277),'<rect x="533" y="253" width="24" height="48" rx="4" fill="#fff0bd" stroke="'+ink+'" stroke-width="3"/>'+path("M545 249V253 M545 301V319"));
 s+=path("M260 46V60")+res(260,102)+path("M260 144V199H460 M260 199V222")+res(260,264)+path("M260 306V326")+node(260,46)+node(260,199)+node(260,326)+text(276,104,"R1 "+fmt(p.R1/1000,0)+"k",15,"start")+text(276,264,"R2 "+fmt(p.R2/1000,0)+"k",15,"start");
 }else{
 s+=path("M545 244V298")+node(545,298);
 if(type===1)s+=path("M260 46V199H285")+node(260,46);
 else s+=path("M545 155H380V199")+node(380,155);
 if(type===1){s+=res(327,199,false)+path("M369 199H460")+text(327,179,"RB "+fmt(p.RB/1000,0)+"k",15);}
 else { // collector feedback resistor between collector node and base node, route above the base
 s=s.replace(path("M545 155H380V199"),path("M545 155H380V199H285"));
 // use vertical resistor from collector level to base network at left; avoid direct short
 s=s.replace(path("M545 155H380V199H285")+node(380,155),path("M545 155H260V157")+res(260,199)+path("M260 241V252H410V199H460")+text(278,200,"RB "+fmt(p.RB/1000,0)+"k",14,"start"));
 }
 }
 s+=text(448,183,"VB "+fmt(z.vb)+"V",14,"end");
 const gy=type>=3?326:298;s+=path("M545 "+gy+"v5 m-14 0h28 m-24 5h20 m-15 5h10")+text(575,gy+4,"0 V",14,"start");
 $("circuit").innerHTML=s;
}
function graph(p,z){
 let xLabel=type===4?"Temperature (°C)":"Assumed β",xmin=type===4?-20:50,xmax=type===4?85:400;
 let data=Array.from({length:101},(_,i)=>{let x=xmin+(xmax-xmin)*i/100,pp=type===4?params(p.beta,x):params(x,p.temp);return [x,solve(pp)]});
 let X=x=>66+(x-xmin)*590/(xmax-xmin),Y=y=>248-y*210/(p.V*1.05);
 let s='<rect x="66" y="38" width="590" height="210" fill="#fff" stroke="#d6c9ae"/>';
 for(let i=0;i<=5;i++){let a=xmin+(xmax-xmin)*i/5,b=p.V*1.05*i/5;s+=line(X(a),38,X(a),248,"#e3ded1",1)+line(66,Y(b),656,Y(b),"#e3ded1",1)+text(X(a),268,fmt(a,0),12)+text(58,Y(b)+4,fmt(b,1),12,"end");}
 for(let [key,c] of [["vc",blue],["ve",wine]])s+='<polyline fill="none" stroke="'+c+'" stroke-width="2.7" '+(key==="ve"?'stroke-dasharray="7 4" ':'')+'points="'+data.map(([x,b])=>X(x)+","+Y(b[key])).join(" ")+'"/>';
 const x=type===4?p.temp:p.beta;s+=line(X(x),38,X(x),248,"#999",1.5)+'<circle cx="'+X(x)+'" cy="'+Y(z.vc)+'" r="5" fill="'+blue+'"/><circle cx="'+X(x)+'" cy="'+Y(z.ve)+'" r="5" fill="'+wine+'"/>'+text(360,295,xLabel,15)+text(65,20,"Voltage (V) · blue VC, dashed burgundy VE",14,"start");
 $("graph").innerHTML=s;
}
function update(){
 controls.forEach(c=>{$(c.id+"-val").textContent=c.value+" "+c.dataset.unit});
 const p=params(),z=solve(p);schematic(p,z);graph(p,z);
 const rd=[["Base current",fmt(z.ib*1e6,1)+" µA"],["Collector current",fmt(z.ic*1000,3)+" mA"],["Base voltage",fmt(z.vb)+" V"],["Emitter voltage",fmt(z.ve)+" V"],["Collector voltage",fmt(z.vc)+" V"],["VCE",fmt(z.vce)+" V"],["Device power",fmt(z.p*1000)+" mW"],["Region",z.region]];
 $("readouts").innerHTML=rd.map(([k,v])=>"<div>"+k+"<strong>"+v+"</strong></div>").join("");
 $("explain").textContent=(type>=3?"Divider unloaded VTH = "+fmt(z.th)+" V, RTH = "+fmt(z.rt/1000)+" kΩ. ":"")+(z.region==="Active model"?"The forward-active equations apply within the assumptions.":z.region.startsWith("Near")?"VC is close to or below VB: the real device is approaching saturation; the piecewise estimate is not quantitatively reliable.":"The simplified model limits current in saturation or cut-off. Check the device model in SPICE.");
 if(type===4){const cold=solve(params(p.beta,-20)),hot=solve(params(p.beta,85));$("compare").textContent="With β held fixed, IC at −20 °C: "+fmt(cold.ic*1000,3)+" mA; at +85 °C: "+fmt(hot.ic*1000,3)+" mA. This isolates the assumed VBE coefficient only.";}
}
controls.forEach(c=>c.addEventListener("input",update));$("reset").addEventListener("click",()=>{controls.forEach((c,i)=>c.value=defaults[i]);update()});update();
}

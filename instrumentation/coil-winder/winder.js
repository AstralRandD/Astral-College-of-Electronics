'use strict';
const el=id=>document.getElementById(id),num=id=>Number(el(id).value),put=(id,v)=>el(id).textContent=v;
const pi=Math.PI,fmt=(x,d=2)=>Number(x.toFixed(d)).toString();
function coil(n,D,bare,coat,gap,k){
 const od=bare+coat,p=od+gap,l=od+(n-1)*p,r=(D+od)/2;
 const air=r*r*n*n/(25.4*(9*r+10*l)),L=air*k;
 const wire=n*Math.hypot(2*pi*r,p)/1000+.2,R=.01724*wire/(pi*bare*bare/4);
 return {n,D,bare,coat,gap,k,od,p,l,r,air,L,wire,R}
}
const freq=(L,C)=>1e6/(2*pi*Math.sqrt(L*C)),needed=(L,f)=>1e12/(4*pi*pi*f*f*L);
const rod=()=>el('core').value==='rod';
function calc(n=num('n')){return coil(n,num('dia'),num('bare'),num('coat'),num('gap'),rod()?num('factor'):1)}
function draw(m){
 const scale=Math.min(600/m.l,143/m.D),width=m.l*scale,h=m.D*scale,x=420-width/2,y=141-h/2,edge=Math.max(34,x-88),end=840-edge,ry=Math.max(2,h*.49),rx=Math.min(15,h*.13);
 const stroke=m.od*scale,delta=m.p*scale;
 let turns='';
 for(let i=0;i<m.n;i++){
  const ax=x+stroke/2+i*delta;
  turns+='<path d="M'+ax+' '+(y-stroke*.48)+' q'+(-2*rx)+' '+(h*.5+stroke*.48)+' 0 '+(h+stroke*.96)+'"/>'
 }
 const lead=(ax,sign)=>'<path d="M'+ax+' '+(y+h)+' Q'+ax+' 236 '+(ax+sign*30)+' 236 h'+sign*34+'" stroke="#e58a51" fill="none" stroke-width="3"/>';
 const body='<rect x="'+edge+'" y="'+y+'" width="'+(end-edge)+'" height="'+h+'" fill="url(#paperTube)"/><ellipse cx="'+edge+'" cy="141" rx="'+rx+'" ry="'+h/2+'" fill="#caa473"/><ellipse cx="'+end+'" cy="141" rx="'+rx+'" ry="'+h/2+'" fill="#49382e" stroke="#daba8c" stroke-width="3"/>';
 const core=rod()?'<rect x="'+(edge-28)+'" width="34" y="'+(141-h*.35)+'" height="'+h*.7+'" fill="url(#graphite)"/><rect x="'+(end-2)+'" width="31" y="'+(141-h*.35)+'" height="'+h*.7+'" fill="url(#graphite)"/>':'';
 const close=Math.max(.07,stroke*.92);
 el('picture').innerHTML=body+core+lead(x+stroke/2,-1)+lead(x+width-stroke/2,1)+'<g fill="none" stroke="url(#cu)" stroke-width="'+close+'">'+turns+'</g>'+
 '<path stroke="#8fd5c8" stroke-width="2" d="M'+x+' 39v19m0 -10h'+width+'m0 -9v19"/>'+
 '<g text-anchor="middle" font-family="system-ui" font-size="23" fill="#fff0c9"><text x="420" y="29">'+fmt(m.l)+' mm</text><text x="420" y="271">'+m.n+' turns · Ø '+fmt(m.D)+' mm former</text></g>';
 el('winding').setAttribute('aria-label',m.n+' turns on a '+m.D+' millimetre former, winding length '+fmt(m.l)+' millimetres');
}
const settings=['n','dia','bare','coat','gap','factor','cap','stray'];
let locked=null,animation=null;
function record(m){
 return ['Former Ø '+m.D+' mm  ·  '+m.n+' turns  ·  Length '+fmt(m.l,3)+' mm',
 'Copper Ø '+fmt(m.bare)+' mm  ·  Finished Ø '+fmt(m.od,3)+' mm  ·  Pitch '+fmt(m.p,3)+' mm  ·  Gap '+fmt(m.gap,3)+' mm',
 'Wire '+fmt(m.wire)+' m including two 100 mm tails  ·  DC estimate '+fmt(m.R)+' Ω at 20 °C',
 'Air-core estimate '+fmt(m.air)+' µH'+(m.l<.8*m.r?' (short winding, low confidence)':'')+(rod()?'  ·  Assumed ferrite ratio ×'+m.k+' gives '+fmt(m.L)+' µH (illustration only)':''),
 'Variable '+num('cap')+' pF + stray '+num('stray')+' pF  ·  Predicted '+fmt(freq(m.L,num('cap')+num('stray')),1)+' kHz'].join('\n')
}
function update(){
 const m=calc(),C=num('cap'),s=num('stray'),f=freq(m.L,C+s),low=freq(m.L,365+s),high=freq(m.L,10+s);
 for(const id of settings)put(id+'Read',num(id)+(id==='n'||id==='factor'?'':id==='cap'||id==='stray'?' pF':' mm'));
 el('factorBox').hidden=!rod();
 put('indLabel',rod()?'Assumed with rod':'Air-core estimate');
 put('ind',fmt(m.L,m.L<10?3:1)+' µH');put('len',fmt(m.l,3)+' mm');put('wire',fmt(m.wire)+' m');put('dc',fmt(m.R,m.R<1?3:2)+' Ω');
 put('dimensions','Finished wire Ø '+fmt(m.od,3)+' mm · Pitch '+fmt(m.p,3)+' mm · Mean radius '+fmt(m.r,4)+' mm');
 draw(m);
 put('limits',(rod()?'Illustration only. The assumed ratio is for the whole winding, not the material permeability. The reference air coil gives '+fmt(m.air)+' µH. ':'')+(m.l<.8*m.r?'Short coil. Length is below 0.8 times the radius. Treat this figure as a rough indication only.':m.p>2*m.od?'Widely spaced turns. Verify the estimate by measurement.':'Wheeler estimate for a single layer. Measure the finished coil before relying on it.'));
 put('sums','Lair = '+fmt(m.r,4)+'² × '+m.n+'² / [25.4 × (9 × '+fmt(m.r,4)+' + 10 × '+fmt(m.l,3)+')] ≈ '+fmt(m.air,3)+' µH. Copper area = π × '+fmt(m.bare)+'² / 4 ≈ '+fmt(pi*m.bare*m.bare/4,5)+' mm². R ≈ 0.01724 × '+fmt(m.wire,3)+' / '+fmt(pi*m.bare*m.bare/4,5)+' ≈ '+fmt(m.R,3)+' Ω.');
 put('freq',fmt(f,1)+' kHz');el('needle').style.left=((f-500)/12)+'%';el('needle').hidden=f<500||f>1700;
 put('offScale',(f<500?'Below dial · ':f>1700?'Above dial · ':'')+fmt(C+s,1)+' pF total');
 put('coverage','With 10–365 pF variable and '+s+' pF stray, the predicted range is '+fmt(low,1)+'–'+fmt(high,1)+' kHz. '+(low<=540&&high>=1600?'This covers our 540–1,600 kHz target.':'Outside our reach: '+[low>540?'540 kHz':'',high<1600?'1,600 kHz':''].filter(Boolean).join(' and ')+'.'));
 put('design',locked??record(m));
 el('plus').disabled=m.n>=240;el('minus').disabled=m.n<=5;
}
function clearRun(){
 clearInterval(animation);animation=null;put('wind','Wind to target');
 put('result','');put('tuneMsg','')
}
function turnTo(n){el('n').value=Math.max(5,Math.min(240,n));update()}
for(const id of [...settings,'core'])el(id).oninput=()=>{clearRun();update()};
el('plus').onclick=()=>{clearRun();turnTo(num('n')+1)};
el('minus').onclick=()=>{clearRun();turnTo(num('n')-1)};
el('starter').onclick=()=>{
 clearRun();for(const id of [...settings,'goal'])el(id).value=el(id).defaultValue;
 el('core').value='air';el('wantLen').value='';update()
};
function nearest(run){
 const was=animation!==null;clearRun();if(was&&run)return;
 const goal=num('goal');if(!Number.isFinite(goal)||goal<.01){put('result','Enter a target of at least 0.01 µH.');return}
 let best=5;
 for(let n=6;n<=240;n++)if(Math.abs(calc(n).L-goal)<Math.abs(calc(best).L-goal))best=n;
 function done(){clearRun();turnTo(best);put('result',(goal<calc(5).L||goal>calc(240).L?'Outside the 5–240 turn range. ':'')+'Closest at this pitch: '+best+' turns, '+fmt(calc().L,3)+' µH. The target is '+goal+' µH.')}
 if(!run||matchMedia('(prefers-reduced-motion: reduce)').matches||best===5){done();return}
 turnTo(5);put('wind','Stop winding');animation=setInterval(()=>{if(num('n')+1>=best)done();else turnTo(num('n')+1)},Math.max(20,3300/best))
}
el('findN').onclick=()=>nearest(false);el('wind').onclick=()=>nearest(true);
el('goal').oninput=clearRun;
el('applyLen').onclick=()=>{
 clearRun();const m=calc(),l=num('wantLen'),min=m.n*m.od,max=min+2*(m.n-1);
 if(!el('wantLen').value||l<min-1e-8||l>max+1e-8){put('result','Choose '+fmt(min,3)+' to '+fmt(max,3)+' mm. A shorter winding would overlap the turns.');return}
 el('gap').value=(l-min)/(m.n-1);update();put('result','Nearest available spacing gives '+fmt(calc().l,3)+' mm. The control steps in 0.005 mm increments.')
};
el('compare').onclick=()=>{
 clearRun();const a=calc(),b=calc(a.n*2);put('result','At the same pitch, '+b.n+' turns occupy '+fmt(b.l,3)+' mm and give about '+fmt(b.L,3)+' µH, or '+fmt(b.L/a.L)+' times the original. This comparison leaves the machine unchanged.'+(rod()?' Assumes the same ferrite ratio.':''))
};
document.querySelectorAll('[data-station]').forEach(b=>b.onclick=()=>{
 clearRun();const target=+b.dataset.station,c=needed(calc().L,target)-num('stray');
 if(c<10||c>365){put('tuneMsg',target+' kHz needs '+fmt(needed(calc().L,target),2)+' pF total. '+(c<10?'Reduce stray capacitance or inductance.':'Increase the inductance or add capacitance.')+' The dial has not moved.');return}
 el('cap').value=c.toFixed(1);update();put('tuneMsg','For '+target+' kHz set the variable capacitor to approximately '+fmt(c,1)+' pF.')
});
el('lock').onclick=()=>{
 clearRun();locked=locked===null?record(calc()):null;
 put('lock',locked?'Follow live design':'Lock this design');put('lockStatus',locked?'Locked. Changes to the machine will not alter this record.':'Following the machine.');update()
};
const fields=[...el('record').querySelectorAll('input,textarea')];
function fieldLine(f){return f.parentElement.firstChild.textContent+': '+(f.value.trim()||'________________________________')}
function snapshot(){
 clearRun();put('hardcopy',fields.map(fieldLine).join('\n'))
}
el('saveCard').onclick=()=>{
 snapshot();const a=document.createElement('a');
 a.download=(el('ref').value.replace(/[^a-z0-9_-]/gi,'_')||'Coil')+'-winding.txt';
 a.href=URL.createObjectURL(new Blob(['Astral College · Coil winding record\n\n',el('design').textContent,'\n\n',el('hardcopy').textContent],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
};
window.addEventListener('beforeprint',snapshot);window.addEventListener('afterprint',()=>document.body.classList.remove('cardPrint'));
el('card').onclick=()=>{snapshot();document.body.classList.add('cardPrint');window.print()};
if(el('printLesson'))el('printLesson').onclick=()=>{document.body.classList.remove('cardPrint');window.print()};
update();
'use strict';
const lessons=[
 ['What is a pole?',-1,0,0,1,'Start with one × at −1. The probe is at 1 kHz. Move the × towards the origin, then back to −2. Watch the corner move and the step rise faster or slower.','Which pole gives the faster rise?',['−0.5','−2'],1,'Moving the pole further left makes the natural response die away faster. At −1 the model behaves like an RC low-pass filter with a 1 kHz corner. The gain there is −3.01 dB and the phase is −45°.'],
 ['The 20 dB slope',-1,0,0,10,'Read the gain at 10 kHz, then press × 10. The frequency has increased by one decade. How far did the gain fall?','Far above the corner, what happens per decade?',['About −3 dB','About −20 dB','About −40 dB'],1,'Above the corner, doubling frequency nearly halves the output voltage. Multiplying frequency by ten gives about one tenth the voltage. The slope approaches −20 dB per decade. The first decade starting at the corner is less steep.'],
 ['What is a zero?',-.5,0,2,2,'The circle is a zero. Select it and slide it from −2 to −1. Compare the high-frequency shelf with the low-frequency gain. Remove the zero to see what it contributed.','What does this real zero contribute at high frequencies?',['A +20 dB/decade slope','A second falling slope'],0,'The numerator grows with frequency and eventually offsets the pole’s falling slope. With the pole at −0.5 and the zero at −2, the final voltage ratio is 0.5/2 = 0.25, about −12 dB.'],
 ['Pole-zero cancellation',-1,0,2,1,'Press Match pole. Look at all three graphs. Then move the zero just one small step away. You can select either symbol even when they coincide.','What does exact cancellation leave in this model?',['No output','Unity gain at every frequency'],1,'The numerator and denominator are identical. The output immediately follows the input. Real component tolerances spoil perfect cancellation. Cancelling a factor in the input-output formula does not guarantee that hidden internal modes are safe.'],
 ['Conjugate poles and resonance',-.35,1.5,0,1.5,'Drag either × upwards or downwards. The other follows as its mirror. Move the pair closer to the vertical axis and watch the gain develop a peak.','Why do the two crosses move together?',['The circuit has real coefficients','To keep the gain at zero'],0,'A real-coefficient circuit has complex roots in conjugate pairs. A lightly damped pair near the imaginary axis can give a large response to a nearby sine frequency. The peak need not occur exactly at the pole height.'],
 ['Damping and ringing',-.2,1,0,1,'Keep the imaginary coordinate at 1. Move the real part from −0.2 to −1.5. Compare the first overshoot and the number of visible oscillations.','What happens as the pair moves further left?',['Ringing lasts longer','Ringing dies away faster'],1,'The horizontal coordinate sets the exponential envelope. Keeping the height fixed keeps the ringing frequency fixed. The damping ratio increases as you move left. A pair can still be complex even after the frequency peak has disappeared.'],
 ['Crossing the stability boundary',-.25,1,0,1,'Try Move left, On the axis and Move right. Watch the step response each time. Compare the gain curves for equal distances on either side of the axis.','Can the magnitude plot alone prove stability?',['Yes','No'],1,'Mirroring this pair across the imaginary axis leaves its magnitude curve unchanged. The left-hand pair decays, the pair on the axis sustains oscillations, and the right-hand pair grows. The linear model has no supply limits.'],
 ['W&F 35 · Feedback and ringing',-1,1,0,1,'Our illustrative amplifier has a gain of 25. A 40 mV step therefore aims for 1 V. Move the real coordinate towards zero. Does the first peak stay below 1.1 V?','Does a gain of 25 guarantee a well-damped step?',['Yes','No'],1,'The resistor ratio sets the nominal low-frequency gain. Pole locations determine the shape of the response. Compare the first peak with 1 V. This example cannot certify the actual amplifier or choose its compensation capacitor.']
];
const tau=2*Math.PI, clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),fmt=(n,k=2)=>Number(n.toFixed(k)).toString();
function response(m,x){
 if(!m.b){
  const pole=x/(-m.r), zero=m.z?x/m.z:0;
  return [10*Math.log10((1+zero*zero)/(1+pole*pole)),(Math.atan(zero)-Math.atan(pole))*180/Math.PI];
 }
 const n=m.r*m.r+m.b*m.b, re=n-x*x, im=-2*m.r*x;
 if(!m.r&&Math.abs(re)<1e-12)return [Infinity,NaN];
 return [20*Math.log10(m.g*n/Math.hypot(re,im)),m.r===0?(re<0?-180:0):-Math.atan2(im,re)*180/Math.PI];
}
function step(m,t){
 if(!m.b)return 1+((m.z?-m.r/m.z:0)-1)*Math.exp(m.r*t);
 return 1+Math.exp(m.r*t)*(m.r/m.b*Math.sin(m.b*t)-Math.cos(m.b*t));
}
function start(){
 const $=id=>document.getElementById(id),put=(id,s)=>$(id).textContent=s;
 const amber='#ffaf68',mint='#6be5c2',white='#f1f7fa',grid='#355262',gold='#ffe195';
 const line=(x,y,X,Y,c=grid,w=1,d='none')=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
 const txt=(x,y,s,c=white,a='middle',size=15)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${a}" font-family="Arial,sans-serif" font-size="${size}">${s}</text>`;
 const circ=(x,y,r,c,fill='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="${fill}" stroke-width="${w}"/>`;
 const path=(s,c)=>`<path fill="none" stroke="${c}" stroke-linejoin="round" stroke-width="2.8" d="${s}"/>`;
 let k=0,m,selected,drag=null;
 const hz=x=>{const v=x*m.unit;return v>=1?fmt(v,2)+' kHz':fmt(v*1000,1)+' Hz'};
 const time=t=>{const ms=t/(tau*m.unit);return ms<.1?fmt(ms*1000,2)+' µs':fmt(ms,3)+' ms'};
 function choose(j){
  k=j;document.querySelector('.bench').classList.remove('tight');put('compact','Compact');$('compact').setAttribute('aria-pressed','false');const [title,r,b,z,x,task,q,choices,correct,why]=lessons[k];
  m={r,b,z,x,g:k===7?25:1,unit:k===7?20:1};selected=z?'zero':'pole';
  $('lesson').value=k;$('back').disabled=!k;$('next').disabled=k===7;
  put('advance',k===7?'Return to experiment 1':'Next experiment →');
  put('task',task);put('question',q);put('explain',why);put('reply','');$('why').open=false;
  $('choices').innerHTML='';
  choices.forEach((t,i)=>{const a=document.createElement('button');a.textContent=t;a.onclick=()=>{put('reply',i===correct?'Correct. '+why:'Try the suggested settings again or open the explanation below.');};$('choices').append(a)});
  draw();
 }
 function plane(){
  const X=r=>230+r*49,Y=b=>143-b*49;
  let s=`<rect x="230" y="0" width="230" height="286" fill="#382f38"/>`;
  for(let i=-4;i<=4;i++){
   s+=line(X(i),25,X(i),251,i?grid:'#ccdfe7',i?1:1.6)+txt(X(i),274,i);
  }
  for(let i=-2;i<=2;i++)s+=line(27,Y(i),442,Y(i),i?grid:'#ccdfe7',i?1:1.6)+txt(21,Y(i)+5,i,white,'end',14);
  s+=txt(35,18,'Decay',mint,'start')+txt(230,18,'Imaginary ↑')+txt(438,18,'Growth',amber,'end')+txt(438,249,'Real →',white,'end',13);
  if(m.x<=2.4)s+=circ(X(0),Y(m.x),4,white,white);
  function point(name,r,b){
   const a=X(r),v=Y(b),z=name==='zero',c=z?mint:amber;
   s+='<g data-point="'+name+'">'+circ(a,v,20,'none','transparent');
   if(name===selected)s+=circ(a,v,17,c,'none',1);
   s+=z?circ(a,v,12,c,'none',3):line(a-8,v-8,a+8,v+8,c,4)+line(a-8,v+8,a+8,v-8,c,4);
   s+='</g>';
  }
  point('pole',m.r,m.b);if(m.b)point('pole',m.r,-m.b);if(m.z)point('zero',-m.z,0);
  $('plane').innerHTML=s;
 }
 function plot(id,title,read,low,high,ticks,points,color,marker,labels,guide){
  const X=x=>62+412*x,Y=y=>132-93*(y-low)/(high-low);
  let s=txt(14,24,title,white,'start',18)+txt(484,24,read,color,'end',18);
  for(const t of ticks)s+=line(62,Y(t),474,Y(t),t===0?'#8da2ab':grid)+txt(55,Y(t)+5,fmt(t,3),white,'end',14);
  labels.forEach((l,i)=>{const x=X(i/4);s+=line(x,39,x,132)+txt(x,154,l,white,'middle',14)});
  if(guide!==undefined)s+=line(62,Y(guide),474,Y(guide),gold,1,'4 4');
  let curve='',pen=false;
  points.forEach(([x,y])=>{if(!Number.isFinite(y)){pen=false;return}curve+=(pen?'L':'M')+X(x).toFixed(2)+' '+Y(y).toFixed(2);pen=true});
  s+=`<defs><clipPath id="clip${id}"><rect x="61" y="37" width="415" height="97"/></clipPath></defs><g clip-path="url(#clip${id})">`+path(curve,color)+'</g>';
  if(marker){const [x,y]=marker;s+=line(X(x),37,X(x),134,white,1,'4 3');if(Number.isFinite(y))s+=circ(X(x),Y(clamp(y,low,high)),4,white,color)}
  $(id).innerHTML=s;
 }
 function curves(){
  const [db,ph]=response(m,m.x),xp=(Math.log10(m.x)+2)/4;
  let pts=Array.from({length:401},(_,i)=>i/400);
  if(m.b)pts.push((Math.log10(m.b)+2)/4);
  pts.sort((a,b)=>a-b);
  const vals=pts.map(x=>response(m,10**(4*x-2))),labels=m.g===25?['200 Hz','2k','20k','200k','2M']:['10 Hz','100','1k','10k','100k'];
  let top=Math.max(20,20*Math.ceil(Math.max(...vals.map(a=>Number.isFinite(a[0])?a[0]:0))/20));
  const bottom=m.b?-120:-60;
  const ticks=[bottom,0,top];if(m.b)ticks.splice(1,0,-60);
  plot('gain','Gain · dB',Number.isFinite(db)?db.toFixed(2)+' dB':'Unbounded',bottom,top,ticks,pts.map((x,i)=>[x,vals[i][0]]),mint,[xp,db],labels);
  const positive=m.b?m.r>0:m.z&&m.z<-m.r,range=m.b?180:90;
  plot('phase','Phase · degrees',Number.isFinite(ph)?fmt(ph,1)+'°':'Undefined',positive?-5:-range-5,positive?range+5:5,[0,positive?range/2:-range/2,positive?range:-range],pts.map((x,i)=>[x,vals[i][1]]),gold,[xp,ph],labels);
  const end=!m.b?6:m.r>0?Math.min(4*tau/m.b,4/m.r):Math.min(4*tau/m.b,Math.max(tau/m.b,7/(-m.r||.001)));
  const samples=Array.from({length:501},(_,i)=>[i/500,step(m,end*i/500)]);
  const ys=samples.map(d=>d[1]),max=Math.max(...ys),min=Math.min(...ys),hi=Math.max(1.25,max*1.09),lo=Math.min(0,min*1.1);
  const ts=end/(tau*m.unit),unit=ts<.2?'µs':'ms',len=ts*(unit==='µs'?1000:1);
  const reading=m.r>=0?'No settling':m.b?'Peak '+fmt(1+Math.exp(Math.PI*m.r/m.b),3)+' V':'τ = '+time(-1/m.r);
  plot('step','Step · V vs '+unit,reading,lo,hi,[lo,(lo+hi)/2,hi],samples,amber,null,[0,1,2,3,4].map(i=>fmt(len*i/4,3)),1);
  put('stepHint',(m.g===25?'40 mV input × 25':'1 V input × 1')+' · Dashed line at 1 V. Check the time and voltage scales as you change models.'+(m.r>=0?' Gain and phase show formal H(jω) only. No settled sine response exists.':''));
 }
 function draw(){
  const pair=!!m.b,z=selected==='zero',a=-m.r,n=Math.hypot(m.r,m.b);
  $('stability').className=m.r>=0?'warn':'';
  put('stability',m.r<0?'Stable':m.r===0?'On the boundary':'Unstable');
  put('coords',pair?'× '+fmt(m.r*m.unit)+' ± j'+fmt(m.b*m.unit)+' kHz':'× '+fmt(m.r*m.unit)+' kHz'+(m.z?'     ○ −'+fmt(m.z*m.unit)+' kHz':''));
  put('drag','One division = '+m.unit+' kHz. '+(pair?'Drag either pole. Its partner follows.':'Drag along the real axis or use the slider.'));
  for(const id of ['pole','zero','match'])$(id).hidden=pair||!m.z;
  $('toggle').hidden=pair;put('toggle',m.z?'Remove zero':'Add zero');
  for(const id of ['axis','stable','unstable'])$(id).hidden=k!==6;
  $('imagBox').hidden=!pair;
  for(const id of ['pole','zero'])$(id).setAttribute('aria-pressed',String(id===selected));
  $('real').max=k===6?2:-.05;$('real').value=z?-m.z:m.r;
  put('realLabel',z?'Zero · real':'Pole · real');put('rv',fmt(+$('real').value*m.unit)+' kHz');
  $('imag').value=m.b||1;put('iv',fmt(m.b*m.unit)+' kHz');
  $('probe').value=Math.log10(m.x);put('freq',hz(m.x));put('corner',pair?'At pole height':'At corner');
  const read=pair?(m.r>0?'The envelope grows exponentially. The output has no final value.':m.r===0?'The oscillation continues indefinitely. A sine at the pole frequency would excite resonance without bound.':'Damping ratio ζ = '+fmt(a/n,3)+' · Overshoot '+fmt(100*Math.exp(-Math.PI*a/m.b),1)+'%. '+(a<m.b?'Gain peaks near '+hz(Math.sqrt(m.b*m.b-a*a))+'.':'No resonant gain peak.')):m.z?(a===m.z?'Exact cancellation. The output follows the input immediately.':'The step jumps to '+fmt(a/m.z,3)+' V and settles at 1 V. The high-frequency shelf is '+fmt(20*Math.log10(a/m.z))+' dB.'):'Corner '+hz(a)+' · The output reaches 0.632 V after '+time(1/a)+'.';
  put('reading',read);
  put('units','Let u = s / (2π × '+m.unit*1000+'). The slider coordinates in the equation are measured in map divisions.');
  put('formula',pair?'H(u) = '+fmt(m.g*n*n,5)+' / [(u '+(m.r>0?'− ':'+ ')+fmt(Math.abs(m.r))+')² + '+fmt(m.b)+'²]':'H(u) = '+(m.z?'(1 + u / '+fmt(m.z)+')':'1')+' / (1 + u / '+fmt(a)+')');
  put('derivation',pair?'The roots of the denominator are '+fmt(m.r)+' ± j'+fmt(m.b)+'. The numerator sets the DC gain to '+m.g+'.':'The denominator is zero at u = '+fmt(m.r)+'. '+(m.z?'The numerator is zero at u = −'+fmt(m.z)+'.':'At the corner, |1 + j| = √2. So the voltage ratio is 1/√2, or −3.01 dB.'));
  put('timeMath',pair?'With horizontal coordinate r and height b, the envelope is proportional to exp(rT), where T = 2π × '+m.unit*1000+' × time in seconds. The damping ratio is −r / √(r² + b²).':'Here τ = 1 / (2π × '+fmt(a*m.unit*1000)+' Hz). The output in volts is 1 + ('+fmt(m.z?a/m.z:0,4)+' − 1) × exp(−t/τ).');
  plane();curves();
 }
 lessons.forEach((l,i)=>$('lesson').add(new Option((i+1)+' · '+l[0],i)));
 const bench=document.querySelector('.bench');
 $('compact').onclick=()=>{
  const tight=bench.classList.toggle('tight');
  $('compact').setAttribute('aria-pressed',String(tight));put('compact',tight?'Expand':'Compact');
  bench.scrollIntoView({block:'start'});
 };
 function open(j){location.hash='experiment-'+(j+1);choose(j)}
 $('lesson').onchange=()=>open(+$('lesson').value);
 $('back').onclick=()=>open(k-1);$('next').onclick=()=>open(k+1);$('reset').onclick=()=>choose(k);
 $('advance').onclick=()=>{open((k+1)%8);$('lesson').scrollIntoView({block:'center'})};
 $('help').onclick=()=>{$('maths').open=true};
 $('real').oninput=()=>{if(selected==='zero')m.z=-Number($('real').value);else m.r=Number($('real').value);draw()};
 $('imag').oninput=()=>{m.b=Number($('imag').value);draw()};
 $('probe').oninput=()=>{m.x=10**Number($('probe').value);draw()};
 $('down').onclick=()=>{m.x=Math.max(.01,m.x/10);draw()};$('up').onclick=()=>{m.x=Math.min(100,m.x*10);draw()};
 $('corner').onclick=()=>{m.x=m.b||-m.r;draw()};
 $('toggle').onclick=()=>{m.z=m.z?0:Math.min(4,-2*m.r);selected=m.z?'zero':'pole';draw()};
 $('match').onclick=()=>{m.z=-m.r;selected='zero';draw()};
 for(const id of ['pole','zero'])$(id).onclick=()=>{selected=id;draw()};
 for(const [id,v] of [['stable',-.25],['axis',0],['unstable',.25]])$(id).onclick=()=>{m.r=v;draw()};
 function pos(svg,e){
  const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
 }
 function move(e){
  if(drag!==e.pointerId)return;
  const p=pos($('plane'),e);
  const r=clamp(Math.round((p.x-230)*20/49)/20,-4,k===6?2:-.05);
  if(selected==='zero')m.z=-r;
  else{m.r=r;if(m.b)m.b=clamp(Math.round(Math.abs(p.y-143)*20/49)/20,.2,2.4)}
  draw();
 }
 $('plane').onpointerdown=e=>{
  if(drag!==null)return;
  const p=pos($('plane'),e);
  if(m.z&&m.z!==-m.r&&Math.abs(p.y-143)<26){
   const dz=Math.abs(p.x-230+49*m.z),dp=Math.abs(p.x-230-49*m.r);
   if(Math.min(dz,dp)<25)selected=dz<dp?'zero':'pole';
  }
  drag=e.pointerId;$('plane').setPointerCapture(drag);move(e);
 };
 $('plane').onpointermove=move;
 for(const name of ['pointerup','pointercancel','lostpointercapture'])$('plane').addEventListener(name,e=>{if(e.pointerId===drag)drag=null});
 for(const id of ['gain','phase'])$(id).onclick=e=>{m.x=10**(4*clamp((pos($(id),e).x-62)/412,0,1)-2);draw()};
 function fromHash(){const match=location.hash.match(/^#experiment-([1-8])$/);if(match&&+match[1]-1!==k)choose(+match[1]-1)}
 window.addEventListener('hashchange',fromHash);choose(0);fromHash();
}
if(typeof module!=='undefined'&&module.exports)module.exports={response,step,lessons};else start();

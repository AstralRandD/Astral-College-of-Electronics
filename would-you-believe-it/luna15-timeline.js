/* Astral College · Would You Believe It? · Luna 15. UTC chronology plus an illustrative orbital display. */
(()=>{'use strict';
const EVENTS=[["1969-07-13T02:54:42Z","13 July · 02:54:42","Luna 15 launches","Luna 15","The Soviet Union sends an uncrewed spacecraft towards the Moon. Its intended task is to land, collect lunar material and bring a small sample back to Earth.","Outbound to the Moon","Awaiting launch","transfer","luna","NASA’s Beyond Earth, Luna 15 entry"],["1969-07-16T13:32:00Z","16 July · 13:32","Apollo 11 launches","Apollo 11","Armstrong, Aldrin and Collins lift off from Florida aboard Saturn V. Luna 15 is already well on its way to the Moon.","Outbound to the Moon","Outbound to the Moon","transfer","both","NASA Apollo 11 mission timeline"],["1969-07-17T10:00:00Z","17 July · 10:00","Luna 15 reaches lunar orbit","Luna 15","The robotic probe enters an elliptical orbit. Its controllers begin evaluating the terrain in the intended landing area.","In lunar orbit","Outbound to the Moon","orbit","luna","NASA’s Beyond Earth, Luna 15 entry"],["1969-07-19T17:21:50Z","19 July · 17:21:50","Apollo 11 begins lunar orbit insertion","Apollo 11","Columbia and Eagle fire their engine to enter lunar orbit. Once this manoeuvre is complete, the rival spacecraft are orbiting the Moon at the same time.","In lunar orbit","Entering lunar orbit","orbit","both","NASA Apollo 11 mission report"],["1969-07-20T14:16:00Z","20 July · 14:16","Luna 15 adjusts its orbit","Luna 15","The final planned orbit correction brings Luna 15 closer to its landing geometry. Uncertainty about the terrain leads to a further delay in the attempted landing.","Preparing to land","In lunar orbit","orbit","both","NASA’s Beyond Earth, Luna 15 entry"],["1969-07-20T20:17:40Z","20 July · 20:17:40","Eagle lands","Apollo 11","Armstrong and Aldrin land in the Sea of Tranquillity. Michael Collins remains with Columbia in lunar orbit. Luna 15 is still circling the Moon.","In lunar orbit","Eagle on surface · Columbia in orbit","land","both","NASA Apollo 11 mission report"],["1969-07-21T02:56:00Z","21 July · 02:56","The first human footsteps","Apollo 11","Armstrong steps onto the Moon, followed by Aldrin. During the celebrated moonwalk, Luna 15 has not yet attempted its landing.","In lunar orbit","Astronauts on surface","land","both","NASA Apollo 11 mission timeline (minute rounded)"],["1969-07-21T15:46:43Z","21 July · 15:46:43","Luna 15 begins its descent","Luna 15","On its 52nd orbit, Luna 15 fires its descent engine towards Mare Crisium. By now Armstrong and Aldrin have finished their moonwalk and are preparing to depart.","Descending towards Mare Crisium","Eagle still on surface","descent","both","NASA’s Beyond Earth, Luna 15 entry"],["1969-07-21T15:50:40Z","21 July · 15:50:40","Luna 15 falls silent","Luna 15","After just under four minutes of descent-engine firing, the transmissions stop abruptly. Later analysis indicates that the probe crashed. Its sample-return attempt has failed.","Signal lost · impact inferred","Eagle still on surface","impact","both","NASA’s Beyond Earth; Jodrell Bank recording"],["1969-07-21T17:54:00Z","21 July · 17:54","Eagle lifts off","Apollo 11","The ascent stage leaves the Moon to rendezvous with Columbia. Luna 15’s transmission had ended about two hours and three minutes earlier.","Mission lost","Ascent to lunar orbit","ascent","both","NASA Apollo 11 mission timeline"],["1969-07-22T04:55:42Z","22 July · 04:55:42","Apollo 11 heads home","Apollo 11","After rendezvous, the crew departs lunar orbit in Columbia, bringing lunar rocks and soil back towards Earth.","Mission lost","Returning to Earth","return","apollo","NASA Apollo 11 mission timeline"],["1969-07-24T16:50:35Z","24 July · 16:50:35","Apollo 11 splashes down","Apollo 11","The command module splashes down in the Pacific Ocean. Apollo 11’s crew and samples return safely; Luna 15 has returned nothing.","Mission lost","Safe return to Earth","earth","apollo","NASA Apollo 11 mission summary"]];
const $=id=>document.getElementById(id),canvas=$('orbit-canvas'),g=canvas.getContext('2d'),W=900,H=520;
const moonImg=new Image();moonImg.src='https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a005000/a005001/moon_mosaic_print.jpg';
let idx=0,playing=false,timer=null,last=0,motionTime=0,moonReady=false;
const starts=Date.parse('1969-07-13T00:00:00Z'),ends=Date.parse('1969-07-25T00:00:00Z');
const pct=t=>(Date.parse(t)-starts)/(ends-starts)*100;
const timestamps=EVENTS.map(e=>e[0]);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;$('animate').checked=!reduce;
function ticks(){
 const days=[13,16,19,22,24];
 days.forEach((day,i)=>{let sp=document.createElement('span');sp.style.left=pct('1969-07-'+day+'T00:00:00Z')+'%';sp.textContent=day+' Jul';$('ticks').appendChild(sp)});
 function seg(id,kind,phase,start,end){
  const el=document.createElement('div');el.className='segment '+kind+' '+phase;el.style.left=pct(start)+'%';el.style.width=(pct(end)-pct(start))+'%';el.title=phase==='surface'?'Eagle on the Moon; Columbia remains in lunar orbit':phase.charAt(0).toUpperCase()+phase.slice(1);$(id).appendChild(el)
 }
 seg('luna-track','luna','travel',timestamps[0],timestamps[2]);seg('luna-track','luna','orbit',timestamps[2],timestamps[8]);seg('luna-track','luna','loss',timestamps[8],'1969-07-25T00:00:00Z');
 seg('apollo-track','apollo','travel',timestamps[1],timestamps[3]);seg('apollo-track','apollo','orbit',timestamps[3],timestamps[5]);seg('apollo-track','apollo','surface',timestamps[5],timestamps[9]);seg('apollo-track','apollo','orbit',timestamps[9],timestamps[10]);seg('apollo-track','apollo','travel',timestamps[10],timestamps[11]);
}
const buttons=EVENTS.map((e,i)=>{let b=document.createElement('button');let d=document.createElement('span');d.textContent=e[1].split(' · ')[0];b.append(d,document.createTextNode(e[2]));b.onclick=()=>{stop();set(i)};$('event-list').appendChild(b);return b});
function set(i){
 idx=Math.max(0,Math.min(EVENTS.length-1,Number(i)));let e=EVENTS[idx];
 $('clock').textContent=e[1];$('event-number').textContent=(idx+1)+' of '+EVENTS.length;$('scrubber').value=idx;
 $('event-mission').textContent=e[3];$('event-mission').className='event-mission '+(e[3]==='Apollo 11'?'apollo-event':'');$('event-title').textContent=e[2];$('event-copy').textContent=e[4];$('luna-status').textContent=e[5];$('apollo-status').textContent=e[6];$('event-source').textContent='Source: '+e[9];$('cursor').style.left=pct(e[0])+'%';$('prev').disabled=idx===0;$('next').disabled=idx===EVENTS.length-1;
 buttons.forEach((b,k)=>b.setAttribute('aria-current',k===idx?'true':'false'));canvas.setAttribute('aria-label','Illustrative mission phases. Luna 15: '+e[5]+'. Apollo 11: '+e[6]+'.');
 draw();if(idx===EVENTS.length-1&&playing)stop()
}
function stop(){playing=false;clearInterval(timer);timer=null;$('play').textContent='▶ Play';$('play').setAttribute('aria-pressed','false')}
function play(){if(playing){stop();return}if(idx===EVENTS.length-1)set(0);playing=true;$('play').textContent='❚❚ Pause';$('play').setAttribute('aria-pressed','true');timer=setInterval(()=>{if(idx<EVENTS.length-1)set(idx+1);else stop()},2300)}
$('play').onclick=play;$('prev').onclick=()=>{stop();set(idx-1)};$('next').onclick=()=>{stop();set(idx+1)};$('reset').onclick=()=>{stop();set(0)};
$('scrubber').oninput=()=>{stop();set($('scrubber').value)};$('animate').onchange=()=>draw();
$('jump-impact').onclick=()=>{stop();set(8);$('timeline').scrollIntoView({block:'start',behavior:reduce?'instant':'smooth'})};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});window.addEventListener('pagehide',stop);
document.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-answer]').forEach(x=>x.classList.remove('correct','incorrect'));const yes=b.dataset.answer==='yes';b.classList.add(yes?'correct':'incorrect');$('quiz-result').textContent=yes?'Correct. Between 19 and 20 July both Luna 15 and Apollo 11 were orbiting the Moon. Luna 15 did not return a sample.':'Not quite. Check the overlap on 19 July, and the final events on 21 July. Luna 15 never returned a sample.'});
const pL='#efa879',pA='#9bdcec',paper='#f4e2bb',dim='#a6c1c6';
function line(points,color,width=2,dash=[]){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.setLineDash(dash);g.stroke();g.setLineDash([])}
function circle(x,y,r,col,stroke=null,w=1){g.beginPath();g.arc(x,y,r,0,Math.PI*2);if(col){g.fillStyle=col;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function text(t,x,y,size=17,colour=paper,align='left',weight=600){g.fillStyle=colour;g.font=weight+' '+size+'px system-ui';g.textAlign=align;g.fillText(t,x,y)}
function backdrop(){
 const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#102535');bg.addColorStop(1,'#07151f');g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<150;i++){let x=(i*97.43+13)%W,y=(i*69.73+17)%H,r=i%13===0?1.7:.8;circle(x,y,r,i%4===0?'#adcbd57c':'#869eaa45')}
}
function moon(x,y,r){
 g.save();g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.clip();
 let grad=g.createRadialGradient(x-r*.33,y-r*.35,r*.06,x,y,r);grad.addColorStop(0,'#d5caba');grad.addColorStop(.7,'#9a9a8b');grad.addColorStop(1,'#656e6d');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
 if(moonReady){g.drawImage(moonImg,x-r,y-r,2*r,2*r)}else{
  for(let i=0;i<120;i++){let a=i*2.399963,b=r*Math.sqrt(((i*61)%121)/121),cx=x+b*Math.cos(a),cy=y+b*Math.sin(a),cr=r*(.02+(i%11)*.006);circle(cx,cy,cr,'#70797766','#dcd2b65c',Math.max(.7,r*.006))}
  const mare=(cx,cy,rx,ry)=>{g.beginPath();g.ellipse(cx,cy,rx,ry,-.4,0,Math.PI*2);g.fillStyle='#656f6d80';g.fill()};mare(x-r*.31,y-r*.25,r*.4,r*.3);mare(x+r*.35,y-r*.43,r*.28,r*.19);mare(x+r*.41,y+r*.09,r*.26,r*.2);
 }g.restore();circle(x,y,r,null,'#a4bdc389',1.2)
}
function earth(x,y,r){
 let v=g.createRadialGradient(x-r*.34,y-r*.37,r*.06,x,y,r);v.addColorStop(0,'#80bdda');v.addColorStop(.77,'#336b96');v.addColorStop(1,'#172f58');circle(x,y,r,v,'#6a9bbd',1.4);
 g.save();g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.clip();const land=pts=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(x+a*r,y+b*r):g.moveTo(x+a*r,y+b*r));g.closePath();g.fillStyle='#8daa83';g.fill()};
 land([[-.8,-.62],[-.38,-.83],[-.12,-.5],[-.3,-.27],[-.08,-.09],[-.36,.04],[-.54,-.08],[-.77,-.44]]);
 land([[-.41,.03],[-.14,.17],[.01,.43],[-.24,.78],[-.36,.55],[-.48,.27]]);
 land([[.15,-.61],[.58,-.75],[.94,-.35],[.65,-.15],[.49,.1],[.18,-.11],[.06,-.35]]);
 land([[.12,-.09],[.39,.01],[.42,.39],[.17,.58],[.05,.2]]);
 for(let i=0;i<5;i++)line([[x-r*.85,y+r*(i*.29-.67)],[x+r*.25,y+r*(i*.29-.73)]],'#daf1ed3f',r*.06);g.restore()
}
function tag(x,y,name,col,align='left'){g.font='650 16px system-ui';let tw=g.measureText(name).width+18;let bx=align==='right'?x-tw:x;g.fillStyle='#18313eea';g.fillRect(bx,y-21,tw,29);text(name,align==='right'?x-9:x+9,y,16,col,align)}
function craft(x,y,col,which){
 g.save();g.translate(x,y);g.strokeStyle=col;g.fillStyle=col;g.lineWidth=2;g.shadowBlur=10;g.shadowColor=col;
 if(which==='luna'){g.beginPath();g.moveTo(0,-11);g.lineTo(9,6);g.lineTo(-9,6);g.closePath();g.fill();g.shadowBlur=0;line([[-12,11],[12,11]],col,2)}
 else {g.beginPath();g.moveTo(-10,-5);g.lineTo(5,-8);g.lineTo(12,0);g.lineTo(5,8);g.lineTo(-10,5);g.closePath();g.fill();g.shadowBlur=0;line([[-14,-9],[-14,9]],col,3)}
 g.restore()
}
function site(lon,lat,cx,cy,r){let rad=Math.PI/180;return [cx+r*Math.sin(lon*rad)*Math.cos(lat*rad),cy-r*Math.sin(lat*rad)]}
function siteMarker(x,y,c,label,ty,kind){circle(x,y,5,c,'#102535',1.5);line([[x,y],[x+26,ty],[650,ty]],c,1.6);tag(650,ty+4,label,c)}
function draw(){let e=EVENTS[idx],phase=e[7],time=motionTime;backdrop();
 text('MISSION PHASES · '+e[1].split(' · ')[0].toUpperCase(),25,32,14,'#b8c8c4', 'left',700);text('Schematic · not to scale',875,32,13,dim,'right',500);
 if(['transfer','return','earth'].includes(phase)){
   earth(146,265,72);moon(744,246,91);text('EARTH',146,370,16,dim,'center');text('MOON',744,370,16,dim,'center');
   line([[222,220],[320,164],[448,144],[568,164],[661,218]],'#76949f8c',2,[7,7]);line([[220,297],[350,355],[480,359],[578,323],[661,278]],'#76949f8c',2,[7,7]);
   if(idx<=1){let x=idx===0?264:510,y=idx===0?202:153;craft(x,y,pL,'luna');tag(x+16,y-16,'Luna 15',pL);if(idx===1){craft(290,322,pA,'apollo');tag(305,340,'Apollo 11',pA)}else text('Apollo 11 awaits launch',146,408,15,pA,'center')}
   if(phase==='return'){craft(625,305,pA,'apollo');tag(610,337,'Columbia · homeward',pA,'right');text('Luna 15 mission lost',744,406,15,pL,'center')}
   if(phase==='earth'){craft(205,312,pA,'apollo');tag(244,334,'Apollo 11 returns',pA);text('Luna 15 remained on Moon',744,406,15,pL,'center')}
   text(phase==='transfer'?'Outbound journey (schematic)':phase==='return'?'Homeward journey (schematic)':'Mission completed',450,460,18,paper,'center')
 }else{
   const cx=420,cy=261,r=124;const lnX=246,lnY=169,apX=202,apY=151;
   const ellipse=(rx,ry,angle,col)=>{g.save();g.translate(cx,cy);g.rotate(angle);g.beginPath();g.ellipse(0,0,rx,ry,0,0,2*Math.PI);g.strokeStyle=col;g.lineWidth=2;g.setLineDash([7,5]);g.stroke();g.restore();g.setLineDash([])};
   // Orbits are projected teaching symbols, never ephemerides.
   if(idx<8)ellipse(lnX,lnY,-.23,'#e19a6dbd');if(idx>=3)ellipse(apX,apY,.27,'#83c8e2c2');
   moon(cx,cy,r);text('MOON',cx,cy+8,18,'#f0e1c4','center',700);
   function dotOrbit(rx,ry,angle,theta,col,craftKind){let a=rx*Math.cos(theta),b=ry*Math.sin(theta),x=cx+a*Math.cos(angle)-b*Math.sin(angle),y=cy+a*Math.sin(angle)+b*Math.cos(angle);craft(x,y,col,craftKind);return [x,y]}
   // Retain distinct markers without implying actual simultaneous positions.
   if(idx<=6||idx===4){let q=dotOrbit(lnX,lnY,-.23,3.6-time*.19+idx*.41,pL,'luna');tag(26,82,'Luna 15 · lunar orbit',pL)}
   if(idx===2){craft(90,383,pA,'apollo');tag(107,405,'Apollo 11 approaching',pA)}
   if(idx>=3){dotOrbit(apX,apY,.27,1.5+time*.24+idx*.43,pA,'apollo');tag(26,115,idx<5?'Columbia + Eagle · orbit':'Columbia · lunar orbit',pA)}
   const A=site(23.47,.67,cx,cy,r),L=site(60,17,cx,cy,r);
   if(idx>=5){siteMarker(A[0],A[1],pA,'Eagle · Mare Tranquillitatis',320,'apollo');if(idx<=8){craft(A[0]-5,A[1]-3,pA,'apollo')}else if(idx===9){line([[A[0],A[1]],[A[0]+25,A[1]-70]],pA,2,[4,4]);craft(A[0]+25,A[1]-70,pA,'apollo')}}
   if(idx===7){let dx=L[0]+61,dy=L[1]-91;line([[dx,dy],[L[0],L[1]]],pL,2,[5,4]);craft(dx,dy,pL,'luna');siteMarker(L[0],L[1],pL,'Mare Crisium · approach',196,'luna');tag(26,82,'Luna 15 · descending',pL)}
   if(idx>=8){line([[L[0]-6,L[1]-6],[L[0]+6,L[1]+6]],pL,3);line([[L[0]-6,L[1]+6],[L[0]+6,L[1]-6]],pL,3);siteMarker(L[0],L[1],pL,'Luna 15 · signal lost',196,'luna');tag(26,82,'Luna 15 · mission lost',pL)}
   text(idx>=5?'Sea of Tranquillity and Mare Crisium are on the near side.':'The orbital markers represent mission phases, not actual positions.',450,484,14,dim,'center',500)
 }
}
moonImg.onload=()=>{moonReady=true;draw()};if(moonImg.complete&&moonImg.naturalWidth){moonReady=true}
function frame(t){if(!$('animate').checked||document.hidden){last=t}else if(t-last>48){motionTime+=Math.min(.15,(t-last)/1000);last=t;if(['orbit','land','descent','impact','ascent'].includes(EVENTS[idx][7]))draw()}requestAnimationFrame(frame)}
ticks();set(0);requestAnimationFrame(frame);
})();
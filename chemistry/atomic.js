'use strict';
const masses=[1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40,45,48,51,52,55,56,59,58,63,64,69,74,75,80,79,84,85,88,89,90,93,98,98,102,103,106,107,114,115,120,121,130,127,132,133,138,139,140,141,142,145,152,153,158,159,164,165,166,169,174,175,180,181,184,187,192,193,195,197,202,205,208,209,209,210,222,223,226,227,232,231,238,237,244,243,247,247,251,252,257,258,259,266,267,268,269,270,269,278,281,282,285,286,289,290,293,294,294];
const lessons=[
['Build an atom','What makes carbon carbon?','The proton count identifies an element. A neutron changes its mass number. An electron changes its charge. Start with carbon-12 and try each control.',
'Add two neutrons to carbon-12. Next add one proton without changing the electrons. Which number changed the element?',
['Isotopes share a proton count but have different numbers of neutrons. Mass number counts the protons and neutrons together.','Write the mass number A above the atomic number Z on the left. For charge q in elementary units, the number of electrons is Z − q.','A counts nucleons. It is an integer, whereas an isotopic atomic mass reflects binding energy. The relative atomic mass on a periodic table usually includes an abundance-weighted mixture.'],
'Carbon-12 gains two neutrons. What have you made?',['Nitrogen-14','Carbon-14','A negative ion'],1,'The six protons still identify carbon. Six protons plus eight neutrons give a mass number of 14.'],
['Shells','Why does a new row start at sodium?','Each circle groups electrons with the same principal quantum number. Compare the last element of one period with the first of the next.',
'Choose Ne, then Na. Compare Ar, K and Ca. Now try Fe. Does the third shell always stop at eight?',
['The pattern 2, 8, 8, 2 works through calcium. Beyond that, inner shells can gain further electrons.','The third shell contains 3s, 3p and 3d. After argon, 4s becomes occupied before 3d in the neutral sequence.','A shell holds at most 2n² electrons, including spin. The order of occupation also depends on penetration, screening and electron interactions.'],
'Where does neutral sodium’s eleventh electron go?',['Second shell','Third shell','Fourth shell'],1,'Neon has 2,8. Sodium has 2,8,1 because the next occupied subshell is 3s.'],
['Configuration','How do we read an electron configuration?','Read 2p⁴ as four electrons in the p subshell of shell two. A box represents one orbital. Opposite arrows represent the two spin projections.',
'Step through nitrogen and oxygen one subshell at a time. Compare the 2p boxes. Then inspect Cr and Cu for departures from a simple filling order.',
['Count the arrows and check the total against the atomic number. A box can hold up to two electrons.','Pauli excludes two electrons with identical quantum numbers. Hund’s rule favours parallel spins in separate equal-energy orbitals before pairing.','These boxes represent a conventional occupation pattern. A many-electron state may mix configurations. Chromium and copper illustrate how close competing 3d and 4s arrangements can be.'],
'How many unpaired electrons are in the 2p⁴ boxes of oxygen?',['One','Two','Four'],1,'Place one arrow in each of three boxes, then pair the fourth. Two boxes still have a single arrow.'],
['Ions','What changes when an atom becomes an ion?','Keep the nucleus fixed. Losing a negative electron leaves positive charge. Gaining one gives negative charge. Only selected charge states have configurations in this exercise.',
'Compare Na⁺, Ne and Mg²⁺. Then compare neutral iron with Fe²⁺ and Fe³⁺. Look for the first subshell to empty.',
['Sodium loses one electron to make Na⁺. Chlorine gains one to make Cl⁻. The number of protons stays fixed.','An iron atom has 3d⁶ 4s² outside its argon core. Fe²⁺ loses both 4s electrons. Fe³⁺ also loses a 3d electron.','Equal electron counts do not imply equal sizes. In an isoelectronic series greater nuclear charge generally contracts the electron cloud. Ionic occupations depend on charge and environment.'],
'Which species has the same electron count as neon?',['Na⁺','Cl⁻','Mg⁺'],0,'Na⁺ has eleven protons and ten electrons. Neon has ten protons and ten electrons.'],
['3D orbitals','What does an orbital look like?','Drag the cloud to turn it in three dimensions. Each dot is a possible position measurement for one electron prepared in the same state. Dense regions are more probable.',
'Choose 2p and turn it sideways. Find the gap through the nucleus. Switch to 3d and 4f, then hide the phase colours. What remains unchanged?',
['The cloud tells us where an electron might be found. The dots do not trace an orbit.','An s orbital is spherical. The two p lobes have opposite wavefunction signs. A node is a region of zero probability density.','The samples follow |ψ|² for real hydrogen orbitals with n = ℓ + 1. The radial distribution is proportional to r^(2ℓ+2) exp(−2r/na₀). Each example has ℓ angular nodes and zero radial nodes. An overall sign reversal is unobservable.'],
'What do the two colours mean?',['Opposite electric charges','Two electrons','Opposite signs of the wavefunction'],2,'Squaring the wavefunction gives the probability density. Both signs describe the same negative electron charge.'],
['Light','Why does hydrogen emit only certain colours?','Select an excited hydrogen level. Follow the drop to level 2, then find the matching line. The four lines shown are part of the Balmer series.',
'Compare 3 → 2 with 6 → 2. Which photon carries more energy? Notice how the levels crowd together as n rises.',
['A falling electron state releases energy as a photon. A larger energy change gives a shorter wavelength.','Use ΔE = hf = hc/λ. The inverse relationship between energy and wavelength explains why violet photons carry more energy than red ones.','For hydrogen, Eₙ ≈ −13.6 eV/n². The Balmer limit approaches 364.6 nm in vacuum as the upper n tends to infinity. A principal-level diagram omits fine structure and angular momentum selection rules.'],
'Which transition gives the shortest wavelength here?',['3 → 2','4 → 2','6 → 2'],2,'The drop from level 6 to level 2 has the largest energy difference of these four.']
];
const $=id=>document.getElementById(id),put=(id,t)=>$(id).textContent=t,html=(id,s)=>$(id).innerHTML=s;
const btn=(label,fn,active)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;if(active!==undefined)b.setAttribute('aria-pressed',String(active));return b};
const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
let page=0,level=0,z=6,n=6,e=6,reveal=100;
function neutral(a){z=clamp(a,1,118);e=z;n=masses[z-1]-z;reveal=100}
const sign=q=>q?(Math.abs(q)===1?'':Math.abs(q))+(q>0?'+':'−'):'';
const parse=s=>s.split(' ').map(t=>[t[0],t[1],+t.slice(2)]);
function config(){
 if(z===e)return elements[z-1][2];
 if(z===26&&[24,23].includes(e))return elements[17][2]+' 3d'+(e-18);
 const known={1:[0,2],2:[1],3:[2],4:[2],7:[10],8:[10],9:[10],11:[10],12:[10],13:[10],16:[18],17:[18],19:[18],20:[18],35:[36],37:[36],38:[36],53:[54],55:[54],56:[54]};
 if(!e)return '';
 if((known[z]||[]).includes(e))return elements[e-1][2];
 return null;
}
function shells(s){const a=[];if(s)for(const [i,l,c] of parse(s))a[i-1]=(a[i-1]||0)+c;return a}
function notation(s){return s===null?'Configuration outside this model':s?s.replace(/([spdf])(\d+)/g,'$1<sup>$2</sup>'):'No electrons'}
function shellView(a){
 const size=158/Math.max(a.length,1);
 let g='<svg viewBox="0 0 440 440" role="img" aria-label="Shell populations '+a.join(', ')+'"><g transform="translate(220 220)">';
 a.forEach((c,i)=>{
  const r=43+(i+1)*size;
  g+='<circle r="'+r+'" fill="none" stroke="#91bdbc" stroke-width="1.4"/>';
  for(let j=0;j<c;j++){
   const ang=2*Math.PI*j/c+i*.31-1.57;
   g+='<circle cx="'+(r*Math.cos(ang))+'" cy="'+(r*Math.sin(ang))+'" r="'+(a.length>5?5.5:7)+'" fill="'+(i===a.length-1?'#ffbd70':'#85e4d7')+'"/>';
  }
 });
 return g+'<circle r="47" fill="#fdefcd"/><text y="1" fill="#153844" text-anchor="middle" font-family="Georgia" font-size="31">'+elements[z-1][0]+'</text><text y="24" fill="#153844" text-anchor="middle" font-family="Arial" font-size="15">'+z+'p '+n+'n</text></g></svg>';
}
function refresh(){
 const q=z-e,s=config(),a=shells(s);
 $('pick').value=z;$('prevZ').disabled=z===1;$('nextZ').disabled=z===118;
 for(const [key,v,max] of [['protons',z,118],['neutrons',n,200],['electrons',e,122]])if($(key)){
  $(key).value=v;$(key+'Less').disabled=v===(key==='protons'?1:0);$(key+'More').disabled=v===max;
 }
 html('atomInfo','<div class="big"><sup>'+(z+n)+'</sup><sub>'+z+'</sub>'+elements[z-1][0]+'<sup>'+sign(q)+'</sup> · '+elements[z-1][1]+'</div>Mass number '+(z+n)+' · Charge '+(q>0?'+':'')+q+'<br>'+z+' protons · '+n+' neutrons · '+e+' electrons');
 html('shells',s===null?'<div style="padding:40px 22px"><h3>Charge counting only</h3><p>This combination may not be bound. Its electrons are not assigned to orbitals here.</p><p>Choose Neutral or a named ion to see a shell diagram.</p></div>':shellView(a));
 put('counts',s===null?'Shell distribution unavailable.':'Shells from the inside out · '+(a.join(' · ')||'Empty'));
 html('notation',notation(s));
 put('outer',s===null?'The counters show particle arithmetic only.':page===1?'Shell capacities · '+a.map((_,i)=>2*(i+1)**2).join(' · '):q===0?'Neutral atom. Proton and electron counts agree.':q>0?'Positive ion · fewer electrons than protons.':'Negative ion · more electrons than protons.');
 if(page===2)boxes();
}
function boxes(){
 const terms=parse(config()),k=Math.min(reveal,terms.length);
 let total=0,u=0;
 html('boxes',terms.slice(0,k).map(([i,l,c])=>{
  const g=1+2*'spdf'.indexOf(l);total+=c;let b='';
  for(let j=0;j<g;j++){const arrows=j>=c?'':j+g<c?'↑↓':'↑';if(arrows==='↑')u++;b+='<span class="orb">'+(arrows||'&nbsp;')+'</span>'}
  return '<div class="sub"><b>'+i+l+'</b>'+b+'<em>'+c+'</em></div>'
 }).join(''));
 put('shown',total+' of '+z+' electrons shown · '+u+' unpaired in these boxes');
 $('fewer').disabled=k===1;$('more').disabled=k===terms.length;
 $('fewer').onclick=()=>{reveal=k-1;boxes()};$('more').onclick=()=>{reveal=k+1;boxes()};
 $('first').onclick=()=>{reveal=1;boxes()};$('full').onclick=()=>{reveal=100;boxes()};
}
function atoms(){
 const presets=[[6,7,8,11,14],[10,11,18,19,20,26],[7,8,14,24,29,46],[11,10,12,17,26]][page];
 html('presets','');
 presets.forEach(i=>$('presets').append(btn(elements[i-1][0],()=>{neutral(i);refresh()})));
 if(page===3)for(const [i,q] of [[11,1],[12,2],[17,-1],[26,2],[26,3]])$('presets').append(btn(elements[i-1][0]+sign(q),()=>{neutral(i);e-=q;refresh()}));
 html('work','<div class="grid"><figure><div id="shells" class="glass"></div><figcaption>Shells are a counting diagram. Electrons do not follow these circular paths. Gold marks the outer occupied shell.</figcaption></figure><div><div id="atomInfo" aria-live="polite"></div><div id="counters"></div><div class="card"><b id="counts"></b><div id="notation" class="config"></div><div id="outer"></div></div><p class="hint">The selector loads one example mass number. Changing the counters does not test nuclear stability or whether an ion exists. Some heavy-element configurations are predictions.</p></div></div>');
 if(page===0||page===3)for(const [key,label,low,high] of [['protons','Protons',1,118],['neutrons','Neutrons',0,200],['electrons','Electrons',0,122]]){
  if(page===3&&key!=='electrons')continue;
  const r=document.createElement('div');r.className='particle';
  r.innerHTML='<label for="'+key+'">'+label+'</label><button id="'+key+'Less" aria-label="Remove one from '+key+'">−</button><input type="number" inputmode="numeric" id="'+key+'" min="'+low+'" max="'+high+'"><button id="'+key+'More" aria-label="Add one to '+key+'">+</button>';
  $('counters').append(r);
  const update=v=>{const x=clamp(Math.round(v),low,high);if(key==='protons')z=x;else if(key==='neutrons')n=x;else e=x;refresh()};
  $(key).onchange=()=>update(+$(key).value);$(key+'Less').onclick=()=>update(+$(key).value-1);$(key+'More').onclick=()=>update(+$(key).value+1);
 }
 if(page===2)$('work').insertAdjacentHTML('beforeend','<h3>Reveal the orbital boxes</h3><div class="tools"><button id="first">Start at 1s</button><button id="fewer">− One</button><button id="more">+ One</button><button id="full">Show all</button></div><b id="shown"></b><div id="boxes"></div><p class="hint">Each step reveals part of the selected neutral configuration. Intermediate rows are not a sequence of ions.</p>');
 refresh();
}
const shapes=[
 ['1s',0,()=>1,'Spherical symmetry. No angular node.'],
 ['2p z',1,(x,y,z)=>z,'Two lobes separated by the xy nodal plane.'],
 ['2p x',1,x=>x,'Turn the cloud and compare this orientation with 2p z. The yz plane is a node.'],
 ['3d xy',2,(x,y)=>2*x*y,'Four lobes between the x and y axes. The xz and yz planes are nodes.'],
 ['3d z²',2,(x,y,z)=>(3*z*z-1)/2,'Two polar lobes and an equatorial ring. The angular nodes are two cones.'],
 ['4f xyz',3,(x,y,z)=>Math.sqrt(27)*x*y*z,'Eight lobes. Each coordinate plane is a node.'],
 ['4f z³',3,(x,y,z)=>z*(5*z*z-3)/2,'The equatorial plane and two cones separate alternating signs.']
];
function sample(idx){
 const [,l,shape]=shapes[idx],points=[],n=l+1;
 let seed=34001+idx;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+.5)/4294967296}
 while(points.length<20000){
  const z=rand()*2-1,phi=Math.PI*2*rand(),rho=Math.sqrt(1-z*z),x=rho*Math.cos(phi),y=rho*Math.sin(phi);
  const a=shape(x,y,z);
  if(rand()>a*a)continue;
  let r=0;for(let j=0;j<2*l+3;j++)r-=Math.log(rand());
  r*=n/2;
  points.push([r*x,r*y,r*z,a>0]);
 }
 return points;
}
function orbitals(){
 html('work','<div class="grid"><figure><div class="glass"><canvas width="760" height="680" id="cloud" aria-label="Three-dimensional probability cloud. Rotate with touch or the controls beside it."></canvas></div><figcaption id="cloudKey"></figcaption></figure><div><h3>Hydrogen orbital viewer</h3><div class="tools" id="shapes"></div><p id="shapeText"></p><label><input type="checkbox" id="phase" checked> Show wavefunction signs</label><div class="tools"><button id="rotate">Rotate slowly</button><button id="home">Reset view</button></div><label>Turn<input type="range" min="-180" max="180" id="yaw"></label><label>Tilt<input type="range" min="-90" max="90" id="tilt"></label><label>Magnification<input type="range" min="60" max="180" value="100" id="zoom"></label><p class="hint">Each view is scaled to fit. Compare shapes rather than apparent size. The radial scale is in Bohr radii (a₀). Faint outer tails extend beyond the frame.</p></div></div>');
 const cv=$('cloud'),ctx=cv.getContext('2d');
 let yaw=32,tilt=22,idx=-1,pts=[],moving=false,grab=null;
 function draw(){
  const a=yaw*Math.PI/180,b=tilt*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const n=shapes[idx][1]+1,limit=n*(2*n+1+2*Math.sqrt(2*n+1))/2,scale=294/limit*+$('zoom').value/100;
  const colour=$('phase').checked;
  const project=(x,y,z)=>[x*ca-y*sa,z*cb-(x*sa+y*ca)*sb,(x*sa+y*ca)*cb+z*sb];
  ctx.clearRect(0,0,760,680);ctx.save();ctx.translate(380,330);
  ctx.font='25px Arial';ctx.textAlign='center';
  [[1,0,0],[0,1,0],[0,0,1]].forEach((v,i)=>{
   const [x,y]=project(...v);ctx.beginPath();ctx.moveTo(-x*275,y*275);ctx.lineTo(x*275,-y*275);
   ctx.strokeStyle='#83afbb88';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#cce3ef';ctx.fillText('xyz'[i],x*301,-y*301+8);
  });
  ctx.globalCompositeOperation='lighter';
  for(const [x,y,z,pos] of pts){
   const [u,v,w]=project(x,y,z),size=clamp(2.7+w/limit,1.5,4.4);
   ctx.fillStyle=pos||!colour?'rgba(34,187,184,.24)':'rgba(245,119,45,.24)';
   ctx.fillRect(u*scale,-v*scale,size,size);
  }
  ctx.restore();ctx.fillStyle='#fff4dc';ctx.font='bold 30px Georgia';ctx.fillText(shapes[idx][0],23,40);
  const units=[1,2,5,10,20].find(i=>i*scale>52)||20;
  ctx.fillRect(25,635,units*scale,3);ctx.font='22px Arial';ctx.fillText(units+' a₀',25,664);
  $('yaw').value=yaw;$('tilt').value=tilt;
  put('cloudKey',colour?'Turquoise = positive sign · Orange = negative sign. A single colour is expected for 1s.':'Probability density only. The point positions are unchanged.');
 }
 function select(i){
  idx=i;pts=sample(i);put('shapeText',shapes[i][3]);$('zoom').value=100;
  [...$('shapes').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));draw();
 }
 shapes.forEach((s,i)=>$('shapes').append(btn(s[0],()=>select(i))));
 const wrap=v=>((v+540)%360)-180;
 let frame;
 function stop(){moving=false;cancelAnimationFrame(frame);put('rotate','Rotate slowly')}
 function spin(){if(!moving||!cv.isConnected)return;yaw=wrap(yaw+.55);draw();frame=requestAnimationFrame(spin)}
 $('rotate').onclick=()=>{if(moving)return stop();moving=true;put('rotate','Pause');spin()};
 $('home').onclick=()=>{stop();yaw=32;tilt=22;$('zoom').value=100;draw()};
 $('phase').onchange=draw;$('zoom').oninput=draw;
 $('yaw').oninput=()=>{stop();yaw=+$('yaw').value;draw()};$('tilt').oninput=()=>{stop();tilt=+$('tilt').value;draw()};
 cv.onpointerdown=ev=>{stop();cv.setPointerCapture(ev.pointerId);grab=[ev.clientX,ev.clientY,yaw,tilt,ev.pointerId]};
 cv.onpointermove=ev=>{if(!grab||ev.pointerId!==grab[4])return;yaw=wrap(grab[2]+.6*(ev.clientX-grab[0]));tilt=clamp(grab[3]+.6*(ev.clientY-grab[1]),-90,90);draw()};
 cv.onlostpointercapture=cv.onpointerup=cv.onpointercancel=()=>grab=null;
 select(3);
}
const lines=[[3,656.3,'red','#ff5949'],[4,486.1,'blue-green','#41dbea'],[5,434.0,'blue-violet','#8196ff'],[6,410.2,'violet','#b17cff']];
function spectrum(){
 html('work','<div class="tools" id="jumps"></div><div class="grid"><figure><div class="glass" id="energy"></div><figcaption>Hydrogen levels 2–6, spaced by the simple energy model. Level 1 is below this view.</figcaption></figure><div><h3 id="photon"></h3><div class="card" id="values"></div><p>Only certain electron energies are allowed. A photon carries away the difference when hydrogen drops to a lower level.</p><p class="hint">Line labels are approximate wavelengths in air. Energy uses the simple hydrogen formula. Colours are illustrative and line brightness is not a measure of intensity.</p></div></div><figure><div class="glass" id="spectrum"></div><figcaption>Visible emission · Wavelength in nanometres increases to the right. The pointer marks your selected line.</figcaption></figure>');
 const E=n=>-13.6/(n*n),y=n=>36+91*(-E(n)-.37778),X=w=>40+(w-380)*660/320;
 function show(k){
  const [m,w,name,col]=lines[k],gap=E(m)-E(2);
  [...$('jumps').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)));
  put('photon',name[0].toUpperCase()+name.slice(1)+' · '+w.toFixed(1)+' nm');
  html('values','Initial energy '+E(m).toFixed(3)+' eV<br>Final energy −3.400 eV<br><b>Photon energy '+gap.toFixed(3)+' eV</b><br>Frequency ≈ '+(gap*241.799).toFixed(1)+' THz');
  let a='<svg viewBox="0 0 440 347" role="img" aria-label="Energy transition from level '+m+' to level two" fill="#eff9fd" font-family="Arial" font-size="16">';
  for(let i=2;i<=6;i++){
   let t=y(i),label=({6:20,5:45,4:77,3:143,2:308})[i];
   a+='<path d="M72 '+t+'H301L326 '+label+'" stroke="'+(i===m||i===2?col:'#9dbabe')+'" stroke-width="2" fill="none"/><text x="330" y="'+(label+5)+'">n = '+i+'</text>';
  }
  a+='<path d="M190 '+y(m)+'V'+(y(2)-5)+'" stroke="'+col+'" stroke-width="5"/><path d="M178 290L190 310L202 290Z" fill="'+col+'"/><text x="210" y="236" fill="'+col+'" font-size="22">'+gap.toFixed(2)+' eV</text><text x="20" y="237" transform="rotate(-90 20 237)">Higher energy →</text></svg>';
  html('energy',a);
  let s='<svg viewBox="0 0 740 156" role="img" aria-label="Four Balmer emission lines" fill="#eff9fd" font-family="Arial" font-size="23" text-anchor="middle"><rect x="40" y="37" width="660" height="70" fill="#050e17"/>';
  for(const [,v,,c] of lines)s+='<rect x="'+(X(v)-2.5)+'" y="37" width="5" height="70" fill="'+c+'"/>';
  for(let j=400;j<=700;j+=50)s+='<text x="'+X(j)+'" y="137">'+j+'</text>';
  html('spectrum',s+'<path d="M'+X(w)+' 32l-11 -17h22Z" fill="white"/></svg>');
 }
 lines.forEach(([m,w,t,c],i)=>{const b=btn(m+' → 2',()=>show(i));b.className='linebtn';b.style.setProperty('--colour',c);$('jumps').append(b)});
 show(0);
}
const extension=[
 [
 ['An ion has 13 protons, 14 neutrons and 10 electrons. Which is it?',['Al³⁺, A = 27','Si³⁺, A = 27','Al³⁻, A = 27'],0,'Z = 13 fixes aluminium. The mass number is 13 + 14 and the charge is 13 − 10.'],
 ['Why can an element have a relative atomic mass of 35.45?',['It has fractional neutrons','Its isotopes occur in a mixture'],1,'Individual mass numbers are integers. A weighted mean of isotopic masses can lie between them.']
 ],
 [
 ['How many electrons can occupy the complete third shell?',['8','18','32'],1,'3s holds 2, 3p holds 6 and 3d holds 10.'],
 ['How many spatial orbitals belong to n = 4?',['4','16','32'],1,'Summing 1 + 3 + 5 + 7 gives 16 spatial orbitals. Including spin doubles the capacity to 32 electrons.']
 ],
 [
 ['Which ending describes the neutral chromium ground state?',['3d⁴ 4s²','3d⁵ 4s¹','3d⁶ 4s⁰'],1,'The 3d and 4s subshells are close in energy. The observed atom has a half-filled 3d set and a single 4s electron.'],
 ['For a free atom in the maximum-spin 2p⁴ arrangement, what is the spin multiplicity 2S + 1?',['1','2','3'],2,'Two parallel unpaired spins give S = 1. The paired spins cancel.']
 ],
 [
 ['What remains beyond the argon core of Fe³⁺?',['3d³ 4s²','3d⁵','3d⁶'],1,'Remove the two 4s electrons from neutral iron, then one 3d electron.'],
 ['Which ion is expected to be smaller at equal coordination?',['Na⁺','Mg²⁺'],1,'They both have ten electrons. Magnesium has an extra proton, giving stronger nuclear attraction.']
 ],
 [
 ['How many angular nodes are there in 3d xy?',['Zero','One','Two'],2,'The wavefunction changes sign across the xz and yz planes.'],
 ['Which orbital has zero radial nodes and three angular nodes?',['4f','4d','3p'],0,'For 4f, ℓ = 3. The radial node count n − ℓ − 1 is zero.']
 ],
 [
 ['A photon has energy 1.89 eV. Using hc ≈ 1240 eV nm, which line fits?',['410 nm','486 nm','656 nm'],2,'λ = hc / ΔE. Dividing 1240 by 1.89 gives about 656 nm.'],
 ['As the upper level tends to infinity, what does the Balmer photon energy approach?',['0 eV','3.4 eV','13.6 eV'],1,'The upper energy approaches zero, while n = 2 stays at −3.4 eV.']
 ]
];
function depth(){
 put('depth',$('level').options[level].text+' · '+lessons[page][4][level]);
 const [q,answers,correct,why]=level?extension[page][level-1]:lessons[page].slice(5);
 put('question',q);html('options','');put('answer','');
 answers.forEach((a,j)=>$('options').append(btn(a,()=>put('answer',j===correct?'Correct. '+why:'Have another look. '+why))));
}
function openLesson(i){
 page=i;const [name,title,intro,task]=lessons[i];
 [...$('topics').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 put('number','Investigation '+(i+1)+' of 6');put('heading',title);put('intro',intro);put('task','Try this · '+task);depth();
 $('elements').hidden=i>=4;
 if(i<4){neutral([6,10,8,11][i]);atoms()}else if(i===4)orbitals();else spectrum();
 $('previous').disabled=i===0;put('next',i===5?'Back to the atom builder':'Next · '+lessons[i+1][0]+' →');
}
const ids=['builder','shells','configuration','ions','orbitals','light'];
function go(i){if(location.protocol!=='file:')history.replaceState(null,'','#'+ids[i]);openLesson(i);$('topics').scrollIntoView()}
function init(){
 elements.forEach(([s,name],i)=>$('pick').add(new Option((i+1)+' · '+s+' · '+name,i+1)));
 lessons.forEach((s,i)=>$('topics').append(btn((i+1)+' · '+s[0],()=>go(i))));
 $('pick').onchange=()=>{neutral(+$('pick').value);refresh()};
 $('resetAtom').onclick=()=>{neutral(z);refresh()};
 $('restore').onclick=()=>{e=z;refresh()};
 $('prevZ').onclick=()=>{neutral(z-1);refresh()};$('nextZ').onclick=()=>{neutral(z+1);refresh()};
 $('level').onchange=()=>{level=$('level').selectedIndex;depth()};
 $('previous').onclick=()=>go(page-1);$('next').onclick=()=>go((page+1)%6);
 const route=()=>openLesson(Math.max(0,ids.indexOf(location.hash.slice(1))));
 window.addEventListener('hashchange',route);route();
}
if(typeof document!=='undefined')init();

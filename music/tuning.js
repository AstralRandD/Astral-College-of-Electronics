'use strict';
(() => {
const NS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const freq=m=>440*Math.pow(2,(m-69)/12);
const cents=(f,t)=>1200*Math.log2(f/t);
const pitch=f=>Math.round(69+12*Math.log2(f/440));
const note=m=>NS[((m%12)+12)%12]+(Math.floor(m/12)-1);
const instruments={guitar:[{num:6,m:40,label:'Low E'},{num:5,m:45,label:'A'},{num:4,m:50,label:'D'},{num:3,m:55,label:'G'},{num:2,m:59,label:'B'},{num:1,m:64,label:'High E'}],bass:[{num:4,m:28,label:'Low E'},{num:3,m:33,label:'A'},{num:2,m:38,label:'D'},{num:1,m:43,label:'G'}]};
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
/* YIN: average downsample, remove DC, normalized difference, first credible
   period, parabolic refinement. Does not force the selected target octave. */
function detectPitch(raw,sampleRate){
 const stride=Math.max(1,Math.floor(sampleRate/12000)),rate=sampleRate/stride,n=Math.floor(raw.length/stride),data=new Float32Array(n);
 if(n<500)return null;
 let sum=0;
 for(let i=0;i<n;i++){let v=0;for(let j=0;j<stride;j++)v+=raw[i*stride+j];data[i]=v/stride;sum+=data[i]}
 const mean=sum/n;let sq=0;for(let i=0;i<n;i++){data[i]-=mean;sq+=data[i]*data[i]}
 const rms=Math.sqrt(sq/n);if(rms<.0028)return {rms,hz:null,confidence:0};
 const maxLag=Math.min(Math.floor(rate/27),n-320),minLag=Math.max(2,Math.floor(rate/850)),win=Math.min(1150,n-maxLag-1);
 if(win<220||maxLag<=minLag+2)return {rms,hz:null,confidence:0};
 const d=new Float64Array(maxLag+1);let acc=0;
 for(let t=1;t<=maxLag;t++){let v=0;for(let i=0;i<win;i++){let z=data[i]-data[i+t];v+=z*z}acc+=v;d[t]=acc>1e-20?v*t/acc:1}
 let t=-1;for(let i=minLag;i<maxLag;i++){if(d[i]<.14){while(i+1<=maxLag&&d[i+1]<d[i])i++;t=i;break}}
 if(t<0||t<=1||t>=maxLag)return {rms,hz:null,confidence:0};
 // If a later near-double period is much more periodic, a strong harmonic
 // may have masked the fundamental. Prefer a significantly better valley.
 const twice=t*2;if(twice+3<maxLag&&d[t]>.045){
  let b=twice;for(let i=Math.max(t+3,twice-4);i<=twice+4;i++)if(d[i]<d[b])b=i;
  if(d[t]-d[b]>.06&&d[b]<.075)t=b;
 }
 const a=d[t-1],b=d[t],c=d[t+1],den=a-2*b+c;
 const period=t+(Math.abs(den)>1e-12?clamp(.5*(a-c)/den,-.5,.5):0);
 const hz=rate/period,confidence=1-b;
 return {rms,hz:confidence>=.86&&hz>=27&&hz<=850?hz:null,confidence};
}
if(typeof module!=='undefined'&&module.exports){module.exports={detectPitch,freq,cents,pitch,note,instruments};return}
const $=id=>document.getElementById(id);
const progress={guitar:new Set(),bass:new Set()};
let instrument='guitar',index=0,targetMidi=40,mode='reference',stream=null,analyser=null,input=null,frameTimer=null,ctx=null,master=null,voices=[],soundType='',beatVoices=[],beatStart=0,beatPhase=performance.now(),generation=0,audioGeneration=0,history=[],badFrames=0;
const micMessage=(s)=>{$('micMessage').textContent=s};
function target(){return freq(targetMidi)}
function selected(){return instruments[instrument]?.[index]}
function setMode(m){
 mode=m;$('modeIndicator').textContent=m==='live'?'MICROPHONE LIVE':m==='practice'?'PRACTICE MODE':'REFERENCE MODE';
 $('practiceControls').hidden=m!=='practice';$('practiceToggle').textContent=m==='practice'?'Exit practice mode':'Start practice mode';
 $('startMic').disabled=m==='live';$('stopMic').disabled=m!=='live';
}
function clearReading(label='Choose a reference or start the microphone',hint='One cent is 1/100 of a semitone. Aim for the centre when using the live tuner.'){
 $('meter').classList.remove('active','good');$('meter').setAttribute('aria-valuenow','0');$('meter').setAttribute('aria-valuetext','Waiting for pitch');
 $('needle').style.left='50%';$('tuneStatus').textContent=label;$('tuneStatus').className='';$('actualNote').textContent='Detected pitch —';$('actualHz').textContent='— Hz';$('actualCents').textContent='— cents';$('advice').textContent=hint;
}
function signal(rms,label){$('signalLevel').style.width=clamp(100*Math.sqrt(Math.max(0,rms)*3.2),0,100)+'%';$('signalLabel').textContent=label}
function reading(f,sim=false){
 const c=cents(f,target()),r=Math.round(c*10)/10,sign=r>0?'+':'',abs=Math.abs(c),out=abs>100;
 $('needle').style.left=(50+clamp(c,-50,50))+'%';$('meter').classList.add('active');$('meter').classList.toggle('good',abs<=5);
 $('meter').setAttribute('aria-valuenow',String(clamp(r,-50,50)));$('meter').setAttribute('aria-valuetext',sign+r.toFixed(1)+' cents relative to '+note(targetMidi));
 $('actualNote').textContent=(sim?'Virtual pitch ':'Detected pitch ')+note(pitch(f));$('actualHz').textContent=f.toFixed(2)+' Hz';$('actualCents').textContent=sign+r.toFixed(1)+' cents';
 const s=$('tuneStatus');s.className=out?'warn':abs<=5?'good':'';
 if(out){s.textContent='Not close to the selected target';$('advice').textContent='Check the selected string, the octave and your reference note. Do not keep tightening a string based on this reading.'}
 else if(abs<=5){s.textContent='In tune!';$('advice').textContent='Within five cents of the target. Check once more, then mark the string tuned if it is stable.'}
 else if(c<0){s.textContent='Flat · pitch is too low';$('advice').textContent=sim?'Move the virtual adjustment to the right.':'If you have confirmed the correct string and octave, tighten very slightly, then pluck again.'}
 else{s.textContent='Sharp · pitch is too high';$('advice').textContent=sim?'Move the virtual adjustment to the left.':'If this is the correct string, loosen very slightly, then pluck again.'}
}
function reRenderStrings(){
 const arr=instruments[instrument],list=$('stringList');list.replaceChildren();
 $('referenceControls').hidden=!!arr;$('progressWrap').hidden=!arr;$('keyboardNote').hidden=!!arr;$('octaveRef').hidden=instrument!=='bass';
 $('stringHeading').textContent=arr?'Choose a string':'Choose a reference note';$('stringDescription').textContent=arr?(instrument==='bass'?'Thickest to thinnest. An octave-up reference is only for listening; never tune the string up to that octave.':'Work from the thickest to the thinnest.'):'Select any chromatic pitch, from C2 to C6.';
 if(!arr)return;
 arr.forEach((s,i)=>{let b=document.createElement('button');b.className='string-choice'+(i===index?' current':'')+(progress[instrument].has(i)?' done':'');b.setAttribute('aria-pressed',String(i===index));b.innerHTML='<span class="num">'+(progress[instrument].has(i)?'✓ ': 'No. ')+s.num+'</span><b>'+note(s.m)+'</b><small>'+freq(s.m).toFixed(2)+' Hz</small>';b.addEventListener('click',()=>selectString(i));list.appendChild(b)});
 const count=progress[instrument].size;$('progressText').textContent=count+' of '+arr.length+' marked tuned';$('progressFill').style.width=100*count/arr.length+'%';
 $('markTuned').textContent=progress[instrument].has(index)?'Unmark this string':'Mark this string tuned';$('nextString').textContent=index===arr.length-1?'Back to first ↻':'Next string →';
}
function showTarget(){
 $('targetNote').textContent=note(targetMidi);$('targetHz').textContent=target().toFixed(2)+' Hz';$('selectedString').textContent=selected()?'STRING '+selected().num+' · '+selected().label.toUpperCase():'CHROMATIC REFERENCE';
 history=[];badFrames=0;reRenderStrings();if(mode==='practice')updatePractice();else clearReading(mode==='live'?'Pluck the selected string':'Choose a reference or start the microphone');
}
function selectString(i){stopSounds();index=i;targetMidi=instruments[instrument][i].m;showTarget()}
for(let m=36;m<=84;m++){const o=document.createElement('option');o.value=m;o.textContent=note(m)+' · '+freq(m).toFixed(2)+' Hz';$('referenceNote').appendChild(o)}$('referenceNote').value='69';
document.querySelectorAll('[data-instrument]').forEach(e=>e.addEventListener('click',()=>{stopSounds();instrument=e.dataset.instrument;index=0;targetMidi=instruments[instrument]?.[0].m??+$('referenceNote').value;document.querySelectorAll('[data-instrument]').forEach(b=>b.setAttribute('aria-pressed',String(b===e)));showTarget()}));
$('referenceNote').onchange=()=>{stopSounds();targetMidi=+$('referenceNote').value;showTarget()};
$('markTuned').onclick=()=>{if(!instruments[instrument])return;const s=progress[instrument];s.has(index)?s.delete(index):s.add(index);reRenderStrings()};
$('nextString').onclick=()=>{if(instruments[instrument])selectString((index+1)%instruments[instrument].length)};
$('resetProgress').onclick=()=>{progress[instrument]?.clear();reRenderStrings()};

async function initAudio(){
 if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is unavailable in this browser.');ctx=new AC();master=ctx.createGain();master.gain.value=.6;const limiter=ctx.createDynamicsCompressor();master.connect(limiter);limiter.connect(ctx.destination)}
 if(ctx.state!=='running')await ctx.resume();if(ctx.state!=='running')throw Error('Audio could not start; press the sound button again.');
 return ctx;
}
function stopSounds(){
 audioGeneration++;for(const o of voices){try{o.stop()}catch(_){}}voices=[];beatVoices=[];soundType='';$('stopAudio').disabled=true;$('beatStop').disabled=true;$('beatPlay').disabled=false;
}
function oscillator(f,amp,when,duration,shape='sine',pluck=false){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=shape;o.frequency.setValueAtTime(f,when);o.connect(g);g.connect(master);g.gain.setValueAtTime(.0001,when);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),when+.012);
 if(duration==null){o.start(when)}else{const end=when+duration;if(pluck)g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*.22),when+duration*.42);g.gain.exponentialRampToValueAtTime(.0001,end);o.start(when);o.stop(end+.025)}
 voices.push(o);o.onended=()=>{voices=voices.filter(v=>v!==o);try{o.disconnect();g.disconnect()}catch(_){}if(!voices.length){$('stopAudio').disabled=true;$('beatStop').disabled=true;$('beatPlay').disabled=false;soundType=''}};
 return o;
}
async function beginSound(type){
 if(mode==='live'||stream||$('startMic').disabled&&mode!=='practice')stopMic('Microphone stopped so it will not pick up the reference sound. Start it again after listening.');
 stopSounds();const g=++audioGeneration;try{await initAudio();if(g!==audioGeneration)return false;soundType=type;$('stopAudio').disabled=false;return true}catch(e){micMessage(e.message);return false}
}
async function playReference(f,pluck=$('refSound').value==='pluck'){
 if(!await beginSound('reference'))return;const t=ctx.currentTime+.03;
 (pluck?[[1,.19],[2,.058],[3,.026],[4,.015]]:[[1,.18]]).forEach(([n,a])=>oscillator(f*n,a,t,2.5,'sine',pluck));
}
$('playRef').onclick=()=>playReference(target());$('a440').onclick=()=>playReference(440,false);$('octaveRef').onclick=()=>{micMessage('This is the octave ABOVE the string, for small speakers. Never tune the string up to that octave.');playReference(target()*2,false)};$('stopAudio').onclick=stopSounds;

function stopMic(message='Microphone off. Use reference sounds or start it again when ready.'){
 generation++;clearInterval(frameTimer);frameTimer=null;
 if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
 try{input?.disconnect();analyser?.disconnect()}catch(_){}input=null;analyser=null;history=[];badFrames=0;
 if(mode==='live'||mode!=='practice'){setMode('reference');clearReading('Microphone off');signal(0,'Idle')}
 micMessage(message);
}
function pollMic(buffer){
 if(!analyser||!ctx||mode!=='live')return;analyser.getFloatTimeDomainData(buffer);const result=detectPitch(buffer,ctx.sampleRate);
 signal(result?.rms||0,result?.hz?'Good signal':result?.rms>.0028?'Unclear':'Quiet');
 if(!result?.hz){
  badFrames++;if(badFrames>=3){history=[];clearReading('Pluck a single string','No stable pitch yet. Pluck gently and let the string ring; avoid other noise.')}return;
 }
 badFrames=0;const hz=result.hz;if(history.length&&Math.abs(cents(hz,history[history.length-1]))>45)history=[];
 history.push(hz);if(history.length>5)history.shift();if(history.length<3){clearReading('Listening…','Let the string ring while we check that the pitch is stable.');return}
 const h=[...history].sort((a,b)=>a-b),median=h[Math.floor(h.length/2)];
 if(Math.abs(cents(h[0],h[h.length-1]))>20){clearReading('Pitch is moving','Pluck again, and allow the note to settle before adjusting.');return}
 reading(median);
}
async function startMic(){
 if(!navigator.mediaDevices?.getUserMedia){micMessage('Microphone access requires a supported browser and HTTPS. Use the reference notes or practice mode instead.');return}
 if(mode==='live')return;stopSounds();if(mode==='practice'){setMode('reference');clearReading()}const g=++generation;$('startMic').disabled=true;$('stopMic').disabled=false;micMessage('Waiting for microphone permission…');
 let captured;
 try{
  await initAudio();
  if(g!==generation)return;
  captured=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  if(g!==generation){captured.getTracks().forEach(t=>t.stop());return}
  stream=captured;input=ctx.createMediaStreamSource(stream);analyser=ctx.createAnalyser();analyser.fftSize=8192;analyser.smoothingTimeConstant=0;input.connect(analyser);
  const buf=new Float32Array(analyser.fftSize);
  captured.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(g===generation)stopMic('The microphone was disconnected or access was revoked.')}));
  setMode('live');signal(0,'Waiting');clearReading('Pluck the selected string','Hold the instrument close to the microphone and let one open string ring.');
  micMessage('Microphone is live. Only pitch is calculated locally; no audio is recorded or uploaded.');
  frameTimer=setInterval(()=>pollMic(buf),120);pollMic(buf);
 }catch(e){
  if(captured&&captured!==stream)captured.getTracks().forEach(t=>t.stop());
  if(g===generation)stopMic(e.name==='NotAllowedError'?'Microphone permission was not granted. Allow it in your browser settings or use the reference notes.':e.name==='NotFoundError'?'No microphone found. You can still use reference tones and practice mode.':'Microphone could not start ('+(e.message||e.name)+'). Use reference notes or check microphone permissions.');
 }
}
$('startMic').onclick=startMic;$('stopMic').onclick=()=>stopMic();
function updatePractice(){const v=+$('detune').value;$('simCents').textContent=(v>0?'+':'')+v+' cents';signal(.15,'Virtual');reading(target()*Math.pow(2,v/1200),true)}
$('practiceToggle').onclick=()=>{stopSounds();if(mode==='practice'){setMode('reference');clearReading();signal(0,'Idle');return}stopMic('Practice mode: no microphone is in use.');setMode('practice');updatePractice()};
$('detune').oninput=()=>{if(mode==='practice'){stopSounds();updatePractice()}};
$('newPractice').onclick=()=>{stopSounds();let v=0;while(Math.abs(v)<10)v=Math.floor(Math.random()*121)-60;$('detune').value=v;updatePractice()};
$('playSim').onclick=()=>playReference(target()*Math.pow(2,+$('detune').value/1200));
window.addEventListener('pagehide',()=>{stopMic();stopSounds()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(stream||mode==='live'||$('startMic').disabled)stopMic('Microphone stopped when the lesson was hidden.');stopSounds()}});

/* Beats: two independent oscillators, instantaneous animated envelope. */
let offset=3;
function updateBeats(){offset=+$('beatOffset').value;const df=Math.abs(offset);
 $('beatOffsetValue').textContent=(offset>0?'+':'')+offset.toFixed(1)+' Hz';$('beatFreq').textContent=(440+offset).toFixed(1)+' Hz';$('beatRate').textContent=df.toFixed(1);
 $('beatExplanation').textContent=df===0?'No beating: the pitches match.':df.toFixed(1)+' rises in loudness per second.';
 beatPhase=performance.now();if(beatVoices.length===2&&ctx){stopSounds();startBeatPair()}
 drawBeat();
}
$('beatOffset').oninput=updateBeats;$('beatMatch').onclick=()=>{$('beatOffset').value=0;updateBeats()};
function startBeatPair(){const t=ctx.currentTime+.03;soundType='beat';beatStart=t;beatPhase=performance.now();beatVoices=[oscillator(440,.13,t,null),oscillator(440+offset,.13,t,null)];$('stopAudio').disabled=false;$('beatPlay').disabled=true;$('beatStop').disabled=false}
$('beatPlay').onclick=async()=>{if(!await beginSound('beat'))return;startBeatPair()};
$('beatStop').onclick=stopSounds;
function canvas(id){
 const el=$(id),r=el.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2),w=Math.max(260,Math.floor(r.width)),h=Math.max(140,Math.floor(r.height));
 if(el.width!==Math.round(w*ratio)||el.height!==Math.round(h*ratio)){el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
 const g=el.getContext('2d');g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,w,h);return {g,w,h}
}
function line(g,points,color,width=1.4){g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)g.lineTo(x,y);else g.moveTo(x,y)}g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function drawBeat(){
 const {g,w,h}=canvas('beatCanvas'),pad=12,span=w-pad*2,mid1=h*.26,mid2=h*.73;
 g.font='11px system-ui';g.fillStyle='#d3e2d5';g.fillText('Two tones · 20 ms',pad,14);g.fillText('Amplitude envelope · 1 second',pad,h*.53);
 line(g,[[pad,mid1],[w-pad,mid1]],'#65817e',1);line(g,[[pad,mid2],[w-pad,mid2]],'#65817e',1);
 for(const [f,color] of [[440,'#f9cf81'],[440+offset,'#8ce4c4']]){
  const points=[];for(let x=0;x<=span;x++){const t=x/span*.02;points.push([pad+x,mid1+Math.sin(2*Math.PI*f*t)*h*.12])}line(g,points,color,1.3)
 }
 for(const sign of [-1,1]){const points=[];for(let x=0;x<=span;x++){let t=x/span;points.push([pad+x,mid2+sign*Math.abs(Math.cos(Math.PI*offset*t))*h*.18])}line(g,points,'#f4d28f',1.8)}
}
let harmonic=1,base=110,frozen=false,phaseOrigin=performance.now(),savedPhase=0;
function updatePhysical(){const L=+$('length').value,T=+$('tension').value;base=110*(65/L)*Math.sqrt(T/100);
 $('lengthValue').textContent=L+' cm';$('tensionValue').textContent=T+'%';$('physicalFreq').textContent=base.toFixed(1)+' Hz';updateHarmonic()}
function updateHarmonic(){$('harmonicReadout').textContent=harmonic+' × '+base.toFixed(1)+' Hz = '+(harmonic*base).toFixed(1)+' Hz';$('harmonicExplanation').textContent=harmonic===1?'The fundamental has no internal nodes; the string moves in one section.':'There '+(harmonic===2?'is one internal node':'are '+(harmonic-1)+' internal nodes')+'. The fixed ends are also nodes.'}
document.querySelectorAll('[data-harmonic]').forEach(e=>e.addEventListener('click',()=>{harmonic=+e.dataset.harmonic;document.querySelectorAll('[data-harmonic]').forEach(b=>b.setAttribute('aria-pressed',String(b===e)));updateHarmonic()}));
$('length').oninput=updatePhysical;$('tension').oninput=updatePhysical;$('physicsReset').onclick=()=>{$('length').value=65;$('tension').value=100;updatePhysical()};
$('freezeString').onclick=()=>{if(!frozen){savedPhase=(performance.now()-phaseOrigin)/1000;frozen=true;$('freezeString').textContent='Resume animation'}else{phaseOrigin=performance.now()-savedPhase*1000;frozen=false;$('freezeString').textContent='Pause animation'}};
$('harmonicPlay').onclick=()=>playReference(base*harmonic,false);$('pluckComplex').onclick=()=>playReference(base,true);
function drawString(now){
 const {g,w,h}=canvas('stringCanvas'),left=23,right=w-23,span=right-left,mid=h*.53,amp=h*.26;
 const time=frozen?savedPhase:(now-phaseOrigin)/1000,phase=Math.cos(2*Math.PI*.44*time);
 g.fillStyle='#a7bdb1';g.font='11px system-ui';g.fillText('NUT',7,17);g.fillText('BRIDGE',w-51,17);line(g,[[left,mid],[right,mid]],'#65817e',1);
 for(const x of [left,right]){g.fillStyle='#d9bd82';g.fillRect(x-3,mid-29,6,58)}
 const points=[];for(let x=0;x<=span;x++){const y=Math.sin(Math.PI*harmonic*x/span)*phase*amp;points.push([left+x,mid-y])}line(g,points,'#f3ce84',3);
 for(let i=0;i<=harmonic;i++){const x=left+i/harmonic*span;g.beginPath();g.arc(x,mid,3.5,0,Math.PI*2);g.fillStyle='#9ce0c1';g.fill()}
 g.fillStyle='#d8e3d6';g.fillText('●  nodes (fixed points)',left,h-13);
}
/* Two ideal interval systems. Root and upper tone have the same set of partials. */
const intervals={fifth:{ratio:1.5,steps:7,name:'fifth'},third:{ratio:1.25,steps:4,name:'major third'},octave:{ratio:2,steps:12,name:'octave'}};
function updateInterval(){const i=intervals[$('intervalKind').value],pure=440*i.ratio,et=440*Math.pow(2,i.steps/12),difference=cents(et,pure);
 $('pureFrequency').textContent=pure.toFixed(2)+' Hz';$('equalFrequency').textContent=et.toFixed(2)+' Hz';
 $('intervalDifference').textContent=Math.abs(difference)<.005?'Both ideal octaves have exactly the same ratio: 2:1.':'The tempered '+i.name+' is '+Math.abs(difference).toFixed(2)+' cents '+(difference>0?'wider':'narrower')+' than the pure '+i.name+'.';
}
$('intervalKind').onchange=updateInterval;
async function playInterval(pure){const i=intervals[$('intervalKind').value];if(!await beginSound('interval'))return;const t=ctx.currentTime+.03,upper=440*(pure?i.ratio:Math.pow(2,i.steps/12));
 for(const f of [440,upper])[[1,.095],[2,.042],[3,.024],[4,.015],[5,.01]].forEach(([n,a])=>oscillator(f*n,a,t,3.5))}
$('purePlay').onclick=()=>playInterval(true);$('equalPlay').onclick=()=>playInterval(false);
function animation(now){
 const t=beatVoices.length&&ctx?Math.max(0,ctx.currentTime-beatStart):(now-beatPhase)/1000;const envelope=Math.abs(Math.cos(Math.PI*offset*t));
 $('beatGlow').style.opacity=String(.12+.88*envelope);$('beatGlow').style.boxShadow='0 0 '+(4+25*envelope)+'px #eaca75';
 drawString(now);requestAnimationFrame(animation)
}
window.addEventListener('resize',drawBeat);
setMode('reference');showTarget();updateBeats();updatePhysical();updateInterval();requestAnimationFrame(animation);
})();

'use strict';
(() => {
const $ = id=>document.getElementById(id);
const tracks=[['drums','Drums',80],['bass','Bass',66],['piano','Piano',55],['lead','Guide phrase',70],['click','Count click',45]];
const bass=[[38,null,45,38,45],[33,null,40,43,40],[38,45,null,41,45],[33,40,43,40,null]];
// An original four-bar exercise, deliberately not the melody of Take Five.
const lead=[[62,null,65,67,null],[64,67,64,60,null],[65,62,null,57,60],[57,null,60,64,null]];
const chordVoices=[[53,57,60,65],[55,60,64,67],[53,57,60,65],[55,60,64,67]];
const chordNames=[['Dm7','Am7','Dm7','Am7'],['E♭m7','B♭m7','E♭m7','B♭m7']];
const noteNames=[['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B']];
const presets=[['drums','bass','piano','click'],['drums','bass','piano'],['drums','bass','piano','lead'],['drums','bass','piano']];
const descriptions=[
'<b>Stage 1 · Count aloud</b> — One, two, three | four, five. Give beats 1 and 4 a gentle emphasis. Try tapping the pulse and then mute the click.',
'<b>Stage 2 · Be the bass player</b> — Follow the bass chart; a dash means no new attack; let a long note ring. Play one note at each numbered beat. Listen to the guide, then untick Bass and play it yourself.',
'<b>Stage 3 · Play the original four-bar phrase</b> — The guide melody is a new exercise for this lesson. Play one note per numbered beat; dashes are rests. Practise with the guide, then mute it to play alone with the trio.',
'<b>Stage 4 · Make up your own music</b> — The chart suggests notes from D minor pentatonic (or E♭ minor pentatonic when transposed). Try short phrases over the chords, answer your own phrase, and leave gaps. The band will keep five for you.'
];
let level=0, ctx, master, noise, buses={}, timer=null, raf=null, running=false, startTime=0, nextStep=0, countBeats=0, beatSeconds=0, lastVisual=-999, generation=0;
let mix={}; const activeSources=new Set();
const mixer=$('mixer'); tracks.forEach(([id,label,vol])=>{
 mix[id]={on:true,vol:vol/100};
 const el=document.createElement('div');el.className='mixline';
 el.innerHTML='<label><input type="checkbox" id="on-'+id+'" checked>'+label+'</label><output id="value-'+id+'">'+vol+'%</output><input type="range" min="0" max="100" value="'+vol+'" id="vol-'+id+'" aria-label="'+label+' volume">';
 mixer.appendChild(el);
 $('on-'+id).addEventListener('change',e=>{mix[id].on=e.target.checked;applyMix(id)});
 $('vol-'+id).addEventListener('input',e=>{mix[id].vol=+e.target.value/100;$('value-'+id).textContent=e.target.value+'%';applyMix(id)});
});
function applyMix(id){if(ctx&&buses[id])buses[id].gain.setTargetAtTime(mix[id].on?mix[id].vol:0,ctx.currentTime,.015)}
function restore(){tracks.forEach(([id,,vol])=>{mix[id].on=presets[level].includes(id);mix[id].vol=vol/100;$('on-'+id).checked=mix[id].on;$('vol-'+id).value=vol;$('value-'+id).textContent=vol+'%';applyMix(id)})}
function key(){return +$('key').value}
function pitchName(n){return noteNames[key()][(n%12+12)%12]+(Math.floor(n/12)-1)}
function fingering(n,instrument){
 const tuning=instrument==='bass'?[[43,'G'],[38,'D'],[33,'A'],[28,'E']]:[[64,'e'],[59,'B'],[55,'G'],[50,'D'],[45,'A'],[40,'E']];
 const choices=tuning.map(([p,s])=>[n-p,s]).filter(([f])=>f>=0&&f<=19).sort((a,b)=>a[0]-b[0]);
 return choices.length?choices[0][1]+' string · '+choices[0][0]:'—';
}
function chord(bar){return chordNames[key()][bar%4]}
function renderChart(){
 $('stageTip').innerHTML=descriptions[level];
 $('chartTitle').textContent=['Count the pulse','Bass practice chart','Original lead phrase','Improvisation prompts'][level];
 $('chartCaption').textContent=[
 'Each cell is one quarter-note beat. Repeat the four bars without pausing.',
 'Each cell is one quarter-note beat. A dash means no new attack; let a long note ring. The fingerings use standard four-string bass tuning.',
 'Each cell is one quarter-note beat. A dash is a rest. String names and frets use standard guitar tuning.',
 'Ideas only; play any notes you like from the minor pentatonic scale, and leave some space.'
 ][level];
 const target=$('chart');target.textContent='';
 const instrument=$('chartInstrument').value==='keyboard'?'keyboard':level===1?'bass':'guitar';
 const impro=[[62,null,65,null,67],[57,null,60,null,62],[65,67,null,60,null],[57,null,60,null,null]];
 for(let b=0;b<4;b++){
  const bar=document.createElement('div');bar.className='bar-card';bar.dataset.bar=b;
  const head=document.createElement('div');head.className='barhead';head.innerHTML='<span>BAR '+(b+1)+'</span><span>'+chord(b)+'</span>';bar.appendChild(head);
  const cells=document.createElement('div');cells.className='cells';
  for(let i=0;i<5;i++){
   const cell=document.createElement('div');cell.className='cell'+(i===3?' split':'');cell.dataset.beat=i;
   if(level===0){cell.innerHTML='<b>'+(i+1)+'</b><small>'+(i===0||i===3?'Accent':'pulse')+'</small>'}
   else{
    const n=(level===1?bass:level===2?lead:impro)[b][i];
    if(n===null)cell.innerHTML='<b>—</b><small>rest</small>';
    else{const p=n+key();cell.innerHTML='<b>'+pitchName(p)+'</b><small>'+(instrument==='keyboard'?'Beat '+(i+1):fingering(p,instrument))+'</small>'}
   }
   cells.appendChild(cell);
  }
  bar.appendChild(cells);target.appendChild(bar);
 }
 paint(lastVisual<0?0:lastVisual,false);
}
function paint(step,sounding=true){
 const count=step<0, b=count?0:Math.floor(step/5)%4, i=((step%5)+5)%5;
 $('barLabel').textContent=count?'Count-in':'Bar '+(b+1)+' of 4';$('chordLabel').textContent=count?'Get ready':chord(b);
 [...$('beatstrip').children].forEach((e,j)=>e.classList.toggle('active',sounding&&j===i));
 document.querySelectorAll('.bar-card').forEach((e,j)=>{e.classList.toggle('current',j===b&&!count);[...e.querySelectorAll('.cell')].forEach((c,k)=>c.classList.toggle('playing',sounding&&!count&&j===b&&i===k))});
}
function events(bar,beat,transpose){
 const out=[],accent=beat===0||beat===3;
 const add=(track,n,at,len,velocity)=>out.push({track,n,at,len,velocity});
 // A new ride/brush pattern with a clear 3+2 division; not a transcription.
 add('drums',51,0,.18,accent?82:51);
 if(beat===1||beat===4)add('drums',51,2/3,.15,39);
 if(accent)add('drums',36,0,.17,70);
 if(beat===2||beat===4)add('drums',38,.02,.23,52);
 if(beat===1||beat===3)add('drums',42,0,.1,43);
 if(accent)add('click',76,0,.08,90);else add('click',77,0,.05,57);
 const n=bass[bar][beat];if(n!==null)add('bass',n+transpose,0,beat===0&&bass[bar][1]===null?1.65:.78,accent?95:77);
 if(beat===0||beat===2||beat===3){
  const notes=chordVoices[bar];
  // Add rootless minor-seventh piano comp in a fresh rhythmic pattern.
  notes.forEach((p,i)=>add('piano',p+transpose,beat===2?2/3:0,.52,accent?67:48));
 }
 const m=lead[bar][beat];if(m!==null)add('lead',m+transpose,0,.78,84);
 return out;
}
function initialise(){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio is not available in this browser.');
 ctx=new AC();master=ctx.createGain();master.gain.value=.62;
 const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
 tracks.forEach(([id])=>{buses[id]=ctx.createGain();buses[id].gain.value=mix[id].on?mix[id].vol:0;buses[id].connect(master)});
 noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.45),ctx.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
}
function voice(src,g,when,end,bus,filter){
 if(filter){src.connect(filter);filter.connect(g)}else src.connect(g);g.connect(buses[bus]);
 activeSources.add(src);src.onended=()=>{activeSources.delete(src);try{src.disconnect();g.disconnect();if(filter)filter.disconnect()}catch(_){}};
 src.start(when);src.stop(end);
}
function tonal(track,n,t,d,v){
 const base=440*Math.pow(2,(n-69)/12),vol=v/127;
 if(track==='click'){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=n===76?1100:780;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.15*vol,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.06);voice(o,g,t,t+.07,track);return}
 const partials=track==='bass'?[[1,1],[2,.28],[3,.11]]:track==='piano'?[[1,1],[2,.32],[3,.12],[4,.05]]:[[1,1],[2,.37],[3,.15]];
 const gain=track==='bass'?.26:track==='piano'?.073:.145, decay=track==='bass'?.27:track==='piano'?.30:.18;
 for(const [h,a] of partials){
  const o=ctx.createOscillator(),g=ctx.createGain(),end=t+d+.06;o.type='sine';o.frequency.value=base*h;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain*a*vol),t+.008);g.gain.exponentialRampToValueAtTime(Math.max(.00015,gain*a*vol*.27),Math.min(t+decay,t+d*.8+.008));g.gain.exponentialRampToValueAtTime(.0001,end);voice(o,g,t,end+.01,track);
 }
}
function drum(n,t,d,v){
 const amp=v/127;
 if(n===36){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(100,t);o.frequency.exponentialRampToValueAtTime(46,t+.09);g.gain.setValueAtTime(.29*amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+.18);voice(o,g,t,t+.19,'drums');return}
 const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();src.buffer=noise;f.type=n===38?'bandpass':'highpass';f.frequency.value=n===38?2200:n===42?7400:5200;f.Q.value=n===38?.7:1;
 const tail=n===51?.23:n===42?.065:.14;g.gain.setValueAtTime((n===38?.31:n===51?.20:.16)*amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+tail);voice(src,g,t,t+tail+.01,'drums',f);
}
function playEvent(e,t){if(e.track==='drums')drum(e.n,t,e.len*beatSeconds,e.velocity);else tonal(e.track,e.n,t,e.len*beatSeconds,e.velocity)}
function tick(){
 if(!running)return;const now=ctx.currentTime;
 if(startTime+nextStep*beatSeconds<now-.2)nextStep=Math.max(nextStep,Math.ceil((now-startTime)/beatSeconds));
 while(startTime+nextStep*beatSeconds<now+.16){
  const t=Math.max(now+.008,startTime+nextStep*beatSeconds), step=nextStep-countBeats, i=((step%5)+5)%5;
  if(step<0){playEvent({track:'click',n:i===0||i===3?76:77,len:.08,velocity:105},t);if(!mix.click.on)drum(i===0||i===3?36:42,t,.1,100)}
  else {const b=Math.floor(step/5)%4;for(const e of events(b,i,key()))if(e.track!=='lead'||level===2)playEvent(e,t+e.at*beatSeconds)}
  nextStep++;
 }
}
function animate(){
 if(!running)return;const elapsed=ctx.currentTime-startTime,step=Math.floor(elapsed/beatSeconds)-countBeats;
 if(elapsed>=0&&step!==lastVisual){lastVisual=step;paint(step,true);if(step===0)$('status').textContent='Playing · '+$('bpm').textContent+' · four-bar loop'}
 raf=requestAnimationFrame(animate);
}
function stop(message='Stopped · ready to start again.'){
 generation++;running=false;clearInterval(timer);cancelAnimationFrame(raf);timer=null;raf=null;
 for(const s of activeSources){try{s.stop()}catch(_){}}activeSources.clear();
 $('play').disabled=false;$('stop').disabled=true;$('status').textContent=message;lastVisual=-999;paint(0,false);
}
async function start(){
 if(running)return;const g=++generation;$('play').disabled=true;
 try{if(!ctx)initialise();await ctx.resume();if(g!==generation)return;
  if(ctx.state!=='running')throw Error('Audio could not start. Try pressing Start band again.');
  running=true;beatSeconds=60/(+$('tempo').value);countBeats=$('countin').checked?5:0;startTime=ctx.currentTime+.12;nextStep=0;lastVisual=-999;
  $('stop').disabled=false;$('status').textContent=countBeats?'Count-in · listen for five beats.':'Playing · '+$('bpm').textContent;
  tick();timer=setInterval(tick,25);animate();
 }catch(e){stop(e.message||'Could not start audio.')}
}
function tap(){
 if(!running){$('tapResult').textContent='Start the band first.';return}
 const x=(ctx.currentTime-startTime)/beatSeconds;
 const ms=Math.round((x-Math.round(x))*beatSeconds*1000);
 $('tapResult').textContent=Math.abs(ms)<65?'Nicely timed! ('+Math.abs(ms)+' ms)':Math.abs(ms)+' ms '+(ms<0?'early':'late')+' · keep listening';
}
function setLevel(n){stop('Ready · stage '+(n+1));level=n;document.querySelectorAll('[data-level]').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.level===n)));$('chartInstrument').value='guitar';restore();renderChart()}
document.querySelectorAll('[data-level]').forEach(e=>e.addEventListener('click',()=>setLevel(+e.dataset.level)));
$('play').onclick=start;$('stop').onclick=()=>stop();$('restart').onclick=()=>{stop();start()};$('tempo').oninput=()=>{$('bpm').textContent=$('tempo').value+' BPM';if(running)stop('Tempo changed · press Start band.')};
$('key').onchange=()=>{if(running)stop('Key changed · press Start band.');renderChart()};
$('chartInstrument').onchange=()=>{renderChart();if(running)paint(lastVisual,true)};
$('resetMix').onclick=restore;$('tap').onclick=tap;
document.addEventListener('keydown',e=>{if(e.code==='Space'&&running&&!/INPUT|SELECT|BUTTON|A|TEXTAREA/.test(document.activeElement?.tagName||'')){e.preventDefault();if(!e.repeat)tap()}});
function vl(n){const a=[n&127];while(n>>=7)a.unshift((n&127)|128);return a}
function be(n,len){return Array.from({length:len},(_,i)=>(n>>>((len-1-i)*8))&255)}
function midiData(){
 const ppq=480,tempo=Math.round(60000000/(+$('tempo').value)),ev=[];
 const add=(time,bytes,sort=1)=>ev.push({time,bytes,sort});
 add(0,[255,81,3,...be(tempo,3)],0);add(0,[255,88,4,5,2,24,8],0);
 const channels={piano:0,bass:1,lead:2,drums:9,click:9};
 add(0,[192,0],0);add(0,[193,32],0);add(0,[194,24],0);
 for(let b=0;b<8;b++)for(let i=0;i<5;i++)for(const e of events(b%4,i,key())){
  if(!mix[e.track].on||e.track==='lead'&&level!==2)continue;
  const v=Math.max(1,Math.round(e.velocity*mix[e.track].vol));if(mix[e.track].vol===0)continue;
  const at=Math.round((b*5+i+e.at)*ppq),end=at+Math.max(1,Math.round(e.len*ppq)),ch=channels[e.track];add(at,[144+ch,e.n,v],2);add(end,[128+ch,e.n,0],1);
 }
 add(8*5*ppq,[255,47,0],3);
 ev.sort((a,b)=>a.time-b.time||a.sort-b.sort);let pos=0,track=[];for(const e of ev){track.push(...vl(e.time-pos),...e.bytes);pos=e.time}
 return new Uint8Array([77,84,104,100,0,0,0,6,0,0,0,1,...be(ppq,2),77,84,114,107,...be(track.length,4),...track]);
}
$('midi').onclick=()=>{const blob=new Blob([midiData()],{type:'audio/midi'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Astral-Five-Beat-Practice-'+(key()?'E-flat-minor':'D-minor')+'-'+$('tempo').value+'bpm.mid';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};
restore();renderChart();
})();

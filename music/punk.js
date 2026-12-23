"use strict";
const $=id=>document.getElementById(id);
const ROOTS={E:{s:0,f:0},F:{s:0,f:1},"F♯":{s:0,f:2},G:{s:0,f:3},A:{s:1,f:0},B:{s:1,f:2},C:{s:1,f:3},D:{s:1,f:5}};
const makeBars=(names,pattern)=>names.map(n=>({chords:Array.isArray(n)?n:[n,n],hits:[...pattern]}));
const quarter=[1,0,1,0,1,0,1,0],eighth=[1,1,1,1,1,1,1,1];
const LEVELS=[
 {name:"1 · First notes",short:"One note / chord per bar",tempo:72,desc:"Play on beat one, hold the note or chord, and count the other three beats. Change only at the next bar. Aim for clean fretting.",bars:makeBars(["E","E","G","G","E","E","G","E"],[1,0,0,0,0,0,0,0])},
 {name:"2 · Four to the bar",short:"Quarter-note attacks",tempo:88,desc:"Strike one note or chord on each numbered beat. Release pressure slightly between guitar strokes to control ringing; keep bass attacks equal.",bars:makeBars(["E","G","D","F♯","G","D","F♯","E"],quarter)},
 {name:"3 · Eighth notes",short:"Even downstrokes",tempo:96,desc:"Play on the beat AND its offbeat. Count 1 & 2 & 3 & 4 &. Keep the motion small, rather than forcing the pick through the strings.",bars:makeBars(["G","G","F♯","E","D","D","G","E"],eighth)},
 {name:"4 · Quick changes",short:"Mid-bar movement",tempo:112,desc:"Change notes and power chords halfway through each bar, on beat three. The second chord appears in the progression and the next-change display.",bars:makeBars([["E","G"],["C","D"],["F♯","G"],["D","E"],["G","A"],["F♯","D"],["C","G"],["D","E"]],eighth)},
 {name:"5 · Full rehearsal",short:"Fast changes and gaps",tempo:132,desc:"An original eight-bar practice piece. Most bars have eighth-note strokes; bars 4 and 8 have deliberate gaps. Count through the gaps and reunite exactly on beat one.",bars:[...makeBars([["E","C"],["G","D"],["F♯","E"]],eighth),...makeBars([["D","G"]],[1,1,1,1,1,0,0,0]),...makeBars([["A","C"],["G","F♯"],["D","G"]],eighth),...makeBars([["F♯","E"]],[1,1,1,1,1,0,0,0])]},
 {name:"Practice drummer",short:"Bring your own song tab",tempo:90,desc:"A generic punk 4/4 drum groove. Use the external arrangements to learn the actual song. The virtual instruments are turned off, and no song sequence is implied.",bars:makeBars(Array(8).fill("E"),eighth),drummer:true}
];
function position(root,kind,oct=true){const {s,f}=ROOTS[root];if(kind==="bass")return [{s,f,role:"root",midi:[28,33,38,43][s]+f}];const guitar=[40,45,50,55,59,64],arr=[{s,f,role:"root",midi:guitar[s]+f},{s:s+1,f:f+2,role:"fifth",midi:guitar[s+1]+f+2}];if(oct)arr.push({s:s+2,f:f+2,role:"octave",midi:guitar[s+2]+f+2});return arr;}
function stepAt(level,bar,step){const b=LEVELS[level].bars[bar];return {root:b.chords[step<4?0:1],hit:!!b.hits[step],beat:Math.floor(step/2),off:step%2===1};}
function boundary(level,bar,start,barOnly,loop){if(barOnly)return loop?{bar:start,looped:true}:null;if(bar===LEVELS[level].bars.length-1)return loop?{bar:start,looped:true}:null;return {bar:bar+1,looped:false};}
function nextChange(level,bar,step,start,barOnly,loop){const root=stepAt(level,bar,step).root;for(let n=0;n<80;n++){step++;if(step===8){const next=boundary(level,bar,start,barOnly,loop);if(!next)return "—";bar=next.bar;step=0;}const p=stepAt(level,bar,step);if(p.root!==root)return p.root;}return "—";}
function noteFreq(m){return 440*Math.pow(2,(m-69)/12);}
const initialVol={drums:80,bass:65,guitar:50,metro:35};
let level=0,tempo=72,mode="band",muted={drums:false,bass:false,guitar:false,metro:false},vol={...initialVol},master=45,overdrive=true,octave=true,selectedBar=0,barLoop=false,loop=true,countIn=true,click=false,playing=false,starting=false,playToken=0,curBar=0,curStep=0,progress={},loops=0,clean=0;
let ctx=null,buses={},masterGain=null,dry=null,wet=null,countBus=null,noise=null,liveNodes=new Set(),timer=null,raf=null,audioReady=false,queue=[],nextTime=0,sBar=0,sStep=0,countLeft=0,ending=false,finishedAt=0;
function getLevel(){return LEVELS[level]}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function loadLog(){try{const p=JSON.parse(localStorage.getItem("astral-punk-practice-v1")||"{}");if(p&&typeof p==="object")progress=p;}catch{};}
function saveLog(){try{localStorage.setItem("astral-punk-practice-v1",JSON.stringify(progress))}catch{}}
function readLog(){let v=progress[level];if(!v||!Number.isFinite(v.count))return {count:0,best:0};return v;}
function renderProgress(){let p=readLog();$("practiceProgress").textContent="Clean loops recorded: "+p.count+(p.best?" · best marked tempo: "+p.best+" BPM":"");$("practiceText").textContent=getLevel().drummer?"Practise with your own tabs. Pick a short passage and repeat until both players are comfortable.":"Try four clean loops, then increase by 5 BPM. "+(p.count>0&&p.count%4===0?"Four more marked — ready to try +5?":"Keep your wrist relaxed.");}
function setTempo(v){tempo=Math.max(50,Math.min(200,Math.round(Number(v)||getLevel().tempo)));$("tempo").value=tempo;$("tempoSlider").value=tempo;}
function renderMode(){document.querySelectorAll("[data-mode]").forEach(b=>{let active=b.dataset.mode===mode;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active));b.disabled=getLevel().drummer;});$("modeText").textContent=getLevel().drummer?"Drums only · song arrangement not supplied":{band:"Both virtual players and drums",bass:"Bass muted · you play it",guitar:"Guitar muted · you play it",duo:"Both parts muted · play together"}[mode];renderMixer();}
function setMode(m){if(getLevel().drummer)return;mode=m;muted.bass=m==="bass"||m==="duo";muted.guitar=m==="guitar"||m==="duo";muted.drums=false;renderMode();}
function renderMixer(){document.querySelectorAll("[data-mute]").forEach(b=>{const k=b.dataset.mute;const off=muted[k]||(getLevel().drummer&&(k==="bass"||k==="guitar"))||(k==="metro"&&!click);b.textContent=off?"Muted":"On";b.classList.toggle("muted",off);b.setAttribute("aria-pressed",String(off));b.disabled=getLevel().drummer&&(k==="bass"||k==="guitar");});$("masterVal").textContent=master+"%";$("click").checked=click;applyMix();}
function applyMix(){if(!ctx)return;const now=ctx.currentTime;
 for(const k of Object.keys(buses)){let off=muted[k]||(getLevel().drummer&&(k==="bass"||k==="guitar"))||(k==="metro"&&!click);buses[k].gain.setTargetAtTime(off?0:vol[k]/100,now,.012);}
 masterGain.gain.setTargetAtTime(master/100*.7,now,.015);dry.gain.setTargetAtTime(overdrive?0:1,now,.01);wet.gain.setTargetAtTime(overdrive?1:0,now,.01);
}
function buildNeck(id,kind){const neck=$(id),strings=kind==="bass"?["E","A","D","G"]:["E","A","D","G","B","e"];neck.replaceChildren();
 neck.append(node("span","rowlabel","Fret"));for(let i=0;i<=9;i++)neck.append(node("span","fretlabel"+([3,5,7,9].includes(i)?" dot":""),String(i)));
 for(let s=strings.length-1;s>=0;s--){neck.append(node("span","rowlabel",strings[s]));for(let f=0;f<=9;f++){const d=node("span","cell"+(f===0?" open":""));d.dataset.s=s;d.dataset.f=f;d.style.setProperty("--weight",(1+(strings.length-1-s)*.36)+"px");neck.append(d);}}
}
function paintNeck(id,kind,root){const marks=position(root,kind,octave),neck=$(id);for(const cell of neck.querySelectorAll(".cell")){const s=+cell.dataset.s,f=+cell.dataset.f,m=marks.find(p=>p.s===s&&p.f===f);cell.replaceChildren();cell.classList.toggle("muted",kind==="guitar"&&f===0&&!marks.some(p=>p.s===s));if(m){let el=node("span","marker "+m.role,m.role==="root"?(root.length>1?root:"R"):m.role==="fifth"?"5":"8");el.title=(m.role==="root"?"Root "+root:m.role==="fifth"?"Perfect fifth":"Octave")+" · fret "+f;cell.append(el);}}
 const desc=marks.map(p=>["E","A","D","G","B","e"][p.s]+" string fret "+p.f).join(", ");neck.setAttribute("aria-label",kind+" "+root+(kind==="guitar"?" power chord":"")+" — "+desc);}
function renderTimeline(){const el=$("timeline");el.replaceChildren();if(getLevel().drummer){$("timelineTitle").textContent="Generic drummer";$("timelineHelp").textContent="Continuous 4/4 pulse when looping.";return;}$("timelineTitle").textContent="Practice progression";$("timelineHelp").textContent="Select a bar to start there.";getLevel().bars.forEach((bar,i)=>{const b=node("button","bar"+(i===selectedBar?" start":""));b.dataset.bar=i;b.setAttribute("aria-label","Start at bar "+(i+1)+" "+bar.chords.join(" to "));b.append(node("small","","BAR "+(i+1)),node("b","",bar.chords[0]+(bar.chords[1]===bar.chords[0]?"":" → "+bar.chords[1])));b.addEventListener("click",()=>{stopTransport(false);selectedBar=i;curBar=i;curStep=0;renderTimeline();showStep(i,0,false);status("Ready · starting at bar "+(i+1));});el.append(b);});}
let lastRoot=null;
function showStep(bar,step,active=true,count=null){curBar=bar;curStep=step;const p=stepAt(level,bar,step);$("barRead").textContent=count!==null?"COUNT IN":getLevel().drummer?"DRUMMER · BAR "+(bar+1):"BAR "+(bar+1)+" / "+getLevel().bars.length;
 const beat=count!==null?count:Math.floor(step/2);$("beatLights").querySelectorAll("span").forEach((e,i)=>{e.classList.toggle("active",active&&i===beat);e.classList.toggle("offbeat",active&&i===beat&&count===null&&p.off);});
 $("subBeat").textContent=!active?"READY":count!==null?String(count+1):p.off?"&":String(beat+1);
 document.querySelectorAll(".bar").forEach(b=>b.classList.toggle("active",active&&count===null&&+b.dataset.bar===bar));
 if(getLevel().drummer)return;
 $("bassNote").textContent=p.root;$("guitarChord").textContent=p.root+"5";const change=nextChange(level,bar,step,selectedBar,barLoop,loop);
 $("bassNext").textContent=change;$("guitarNext").textContent=change==="—"?"—":change+"5";
 const notes=position(p.root,"bass"),g=position(p.root,"guitar",octave);
 $("bassInstruction").textContent=["E","A","D","G"][notes[0].s]+" string · fret "+notes[0].f+" · "+(active&&count===null?(p.hit?"PICK ↓":level===0?"HOLD":"REST"):"prepare");
 $("guitarInstruction").textContent=g.length+" strings · "+g.map(n=>["E","A","D","G","B","e"][n.s]+n.f).join("–")+" · "+(active&&count===null?(p.hit?"STRUM ↓":level===0?"HOLD":"REST"):"prepare");
 $("bassTip").textContent=active&&count===null?(p.hit?"Pick the root on this subdivision.":level===0?"Let the note ring; keep counting.":"No new attack — count through."): "Pick the highlighted note.";
 if(p.root!==lastRoot||!active){paintNeck("bassNeck","bass",p.root);paintNeck("guitarNeck","guitar",p.root);lastRoot=p.root;}
}
function status(s){$("liveStatus").textContent=s;}
function renderLevel(){const l=getLevel();document.querySelectorAll("[data-level]").forEach(b=>{const a=+b.dataset.level===level;b.classList.toggle("selected",a);b.setAttribute("aria-pressed",String(a));});$("exerciseTitle").textContent=l.name;$("exerciseDesc").textContent=l.desc;$("fretboards").hidden=!!l.drummer;$("songModeNote").hidden=!l.drummer;$("barLoop").disabled=!!l.drummer;renderTimeline();lastRoot=null;showStep(selectedBar,0,false);renderMode();renderProgress();}
function setLevel(i){stopTransport(false);level=i;selectedBar=0;curBar=0;curStep=0;loops=0;setTempo(getLevel().tempo);barLoop=false;$("barLoop").checked=false;if(!getLevel().drummer){mode="band";muted.bass=false;muted.guitar=false;muted.drums=false;}else{muted.drums=false;}
 renderLevel();status("Ready · "+getLevel().name+" · "+tempo+" BPM");}
function ensureAudio(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio is unavailable in this browser.");ctx=new AC();
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-14;limiter.knee.value=18;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.12;
 masterGain=ctx.createGain();masterGain.gain.value=0;masterGain.connect(limiter);limiter.connect(ctx.destination);countBus=ctx.createGain();countBus.gain.value=.8;countBus.connect(masterGain);
 for(const k of ["drums","bass","guitar","metro"])buses[k]=ctx.createGain(),buses[k].gain.value=0;
 for(const k of ["drums","bass","metro"])buses[k].connect(masterGain);
 dry=ctx.createGain();wet=ctx.createGain();const shaper=ctx.createWaveShaper();const curve=new Float32Array(4096);for(let i=0;i<curve.length;i++){const x=2*i/(curve.length-1)-1;curve[i]=Math.tanh(4*x)/Math.tanh(4)*.57;}shaper.curve=curve;shaper.oversample="2x";
 const tone=ctx.createBiquadFilter();tone.type="lowpass";tone.frequency.value=3200;tone.Q.value=.65;
 buses.guitar.connect(dry);dry.connect(masterGain);buses.guitar.connect(shaper);shaper.connect(tone);tone.connect(wet);wet.connect(masterGain);
 noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;applyMix();
}
function track(source,nodes,t,end){liveNodes.add(source);source.onended=()=>{liveNodes.delete(source);for(const n of nodes)try{n.disconnect()}catch{}};source.start(t);source.stop(end);}
function osc(bus,t,dur,freq,type,volume,filterFreq=0,endFreq=0){const o=ctx.createOscillator(),e=ctx.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(endFreq)o.frequency.exponentialRampToValueAtTime(endFreq,t+Math.min(.09,dur*.75));
 e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.007);e.gain.exponentialRampToValueAtTime(.0001,t+dur);
 const nodes=[o,e];if(filterFreq){const f=ctx.createBiquadFilter();f.type="lowpass";f.frequency.value=filterFreq;f.Q.value=.6;o.connect(f);f.connect(e);nodes.push(f);}else o.connect(e);e.connect(bus);track(o,nodes,t,t+dur+.008);}
function noiseHit(bus,t,duration,volume,type,freq,q=.7){const source=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();source.buffer=noise;source.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.setValueAtTime(Math.max(.0002,volume),t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);source.connect(f);f.connect(g);g.connect(bus);track(source,[source,f,g],t,t+duration+.008);}
function drums(t,step){const beat=Math.floor(step/2),off=step%2;
 if(!off&&(beat===0||beat===2))osc(buses.drums,t,.17,125,"sine",.78,0,48);
 if(!off&&(beat===1||beat===3)){noiseHit(buses.drums,t,.14,.55,"bandpass",2700,.7);osc(buses.drums,t,.10,175,"triangle",.17,1200,130);}
 noiseHit(buses.drums,t,off?.041:.065,off?.23:.32,"highpass",6900,.8);
}
function metronome(t,accent,toDrums=false){osc(toDrums?countBus:buses.metro,t,.08,accent?1500:1050,"sine",.26);}
function playBass(root,t,dur,accent){const hz=noteFreq(position(root,"bass")[0].midi);osc(buses.bass,t,dur,hz,"triangle",accent?.32:.25,1550);osc(buses.bass,t,dur,hz,"sine",accent?.14:.1);noiseHit(buses.bass,t,.019,.075,"highpass",1900);}
function playGuitar(root,t,dur,accent){const notes=position(root,"guitar",octave);notes.forEach((n,i)=>{const at=t+i*.006,hz=noteFreq(n.midi);osc(buses.guitar,at,dur,hz,"sawtooth",(accent?.17:.135)/Math.sqrt(notes.length),2150);osc(buses.guitar,at,dur,hz,"triangle",.04,1700);});noiseHit(buses.guitar,t,.035,.055,"bandpass",2500,1);}
function schedule(){if(!playing||!ctx)return;
 while(!ending&&nextTime<ctx.currentTime+.11){
  const dt=30/tempo,t=nextTime;
  if(countLeft>0){const n=4-countLeft;metronome(t,n===0,true);queue.push({t,count:n,bar:sBar,step:0});countLeft--;nextTime+=dt*2;continue;}
  const p=stepAt(level,sBar,sStep);drums(t,sStep);if(!p.off)metronome(t,p.beat===0);
  if(p.hit&&!getLevel().drummer){let future=sStep+1;while(future<8&&!stepAt(level,sBar,future).hit)future++;let dur=Math.min(level===0?5:1.4,Math.max(.045,(future-sStep)*dt*(level===0?.92:.74)));playBass(p.root,t,dur,p.beat===0&&!p.off);playGuitar(p.root,t,Math.max(.045,dur*.85),!p.off);}
  queue.push({t,bar:sBar,step:sStep,count:null});nextTime+=dt;sStep++;
  if(sStep===8){sStep=0;const n=boundary(level,sBar,selectedBar,barLoop,loop);if(!n){ending=true;finishedAt=nextTime;}else{sBar=n.bar;if(n.looped)queue.push({t:nextTime,looped:true});}}
 }
}
function animate(){if(!playing)return;const at=ctx.currentTime;while(queue.length&&queue[0].t<=at+.012){const v=queue.shift();if(v.looped){loops++;status("Playing · "+tempo+" BPM · "+loops+" completed loop"+(loops===1?"":"s"));continue;}
 if(v.count!==null){showStep(v.bar,0,true,v.count);status("Count-in · "+(v.count+1)+" of 4");}else{showStep(v.bar,v.step,true);if(v.step===0)status("Playing · "+tempo+" BPM · "+(loops?"loops completed: "+loops:"bar "+(v.bar+1)));}}
 if(ending&&at>=finishedAt){stopTransport(false);status("Practice complete · mark it clean if you played every beat.");return;}raf=requestAnimationFrame(animate);}
async function startTransport(){if(playing||starting)return;starting=true;const token=++playToken;$("play").disabled=true;try{ensureAudio();await ctx.resume();if(token!==playToken)return;if(ctx.state!=="running")throw Error("Audio is not running. Try pressing Play again.");audioReady=true;playing=true;starting=false;$("play").disabled=false;$("play").textContent="Ⅱ Pause";masterGain.gain.setValueAtTime(0,ctx.currentTime);applyMix();sBar=selectedBar;sStep=0;countLeft=countIn?4:0;ending=false;queue=[];nextTime=ctx.currentTime+.075;status(countIn?"Count-in ready":"Playing");schedule();timer=setInterval(schedule,25);raf=requestAnimationFrame(animate);}catch(e){if(token===playToken){starting=false;$("play").disabled=false;status("Audio could not start: "+e.message);}}}
function stopTransport(pause=false){playToken++;starting=false;
 if(playing&&pause&&!getLevel().drummer)selectedBar=curBar;playing=false;if(timer)clearInterval(timer);if(raf)cancelAnimationFrame(raf);timer=null;raf=null;queue=[];ending=false;
 if(ctx){for(const src of liveNodes)try{src.stop()}catch{} liveNodes.clear();masterGain.gain.cancelScheduledValues(ctx.currentTime);masterGain.gain.setValueAtTime(0,ctx.currentTime);}
 $("play").textContent="▶ Play";$("play").disabled=false;if(document.querySelector(".bar"))renderTimeline();showStep(selectedBar,0,false);status(pause?"Paused · resume from bar "+(selectedBar+1):"Stopped · ready to play.");
}
function init(){
 loadLog();buildNeck("bassNeck","bass");buildNeck("guitarNeck","guitar");
 LEVELS.forEach((l,i)=>{const b=node("button","",undefined);b.dataset.level=i;b.setAttribute("aria-pressed","false");b.append(node("b","",l.name),node("span","",l.short));b.addEventListener("click",()=>setLevel(i));$("levels").append(b);});
 const label={drums:"Drums",bass:"Virtual bass",guitar:"Virtual guitar",metro:"Click"};
 for(const k of Object.keys(initialVol)){let d=node("div","mix"),h=node("div","mix-head"),b=node("button","","On"),r=node("input"),o=node("output","",vol[k]+"%");b.dataset.mute=k;b.setAttribute("aria-label","Mute "+label[k]);b.addEventListener("click",()=>{if(k==="metro"){click=!click;muted.metro=false;}else muted[k]=!muted[k];renderMixer();});h.append(node("span","",label[k]),b);r.type="range";r.min=0;r.max=100;r.value=vol[k];r.setAttribute("aria-label",label[k]+" volume");r.addEventListener("input",()=>{vol[k]=+r.value;o.value=vol[k]+"%";applyMix();});d.append(h,r,o);$("mixers").append(d);}
 document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
 $("play").addEventListener("click",()=>playing?stopTransport(true):startTransport());$("stop").addEventListener("click",()=>{selectedBar=0;loops=0;stopTransport(false);});
 $("tempo").addEventListener("change",()=>setTempo($("tempo").value));$("tempoSlider").addEventListener("input",()=>setTempo($("tempoSlider").value));$("minus").addEventListener("click",()=>setTempo(tempo-5));$("plus").addEventListener("click",()=>setTempo(tempo+5));
 $("countIn").addEventListener("change",()=>countIn=$("countIn").checked);$("loop").addEventListener("change",()=>{loop=$("loop").checked;if(playing)stopTransport(true);showStep(selectedBar,0,false);});$("barLoop").addEventListener("change",()=>{barLoop=$("barLoop").checked;if(playing)stopTransport(true);showStep(selectedBar,0,false);});$("click").addEventListener("change",()=>{click=$("click").checked;muted.metro=false;renderMixer();});
 $("master").addEventListener("input",()=>{master=+$("master").value;renderMixer();});$("drive").addEventListener("change",()=>{overdrive=$("drive").checked;applyMix();});$("octave").addEventListener("change",()=>{octave=$("octave").checked;lastRoot=null;showStep(curBar,curStep,playing);});
 $("clean").addEventListener("click",()=>{const p=readLog();progress[level]={count:p.count+1,best:Math.max(p.best||0,tempo)};saveLog();renderProgress();});$("clearProgress").addEventListener("click",()=>{delete progress[level];saveLog();renderProgress();status("Practice log reset for this level.");});
 $("drummerShortcut").addEventListener("click",()=>{setLevel(5);$("rehearsal").scrollIntoView();});
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&playing)stopTransport(true);});window.addEventListener("pagehide",()=>stopTransport(false));
 renderLevel();setTempo(getLevel().tempo);
}
if(typeof module!=="undefined"&&module.exports)module.exports={ROOTS,LEVELS,position,stepAt,boundary,nextChange,noteFreq};else init();

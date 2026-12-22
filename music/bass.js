'use strict'
const $=id=>document.getElementById(id),el=(tag,host,txt)=>{let a=document.createElement(tag);a.textContent=txt;host.append(a);return a}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const kits=['Kick','Snare','Hi-hat','Cymbals'],defaults=[9,8,7,6]
let drumLevel=88,drumTracks=new Set(),drumBuses=new Map(),noiseBuffer
kits.forEach((title,i)=>{
 const row=el('label',$('kitLevels'),title),slider=el('input',row),out=el('output',row)
 slider.type='range';slider.id='kit'+i;slider.min=0;slider.max=11;slider.value=defaults[i]
 slider.setAttribute('aria-label',title);out.textContent=defaults[i]
 slider.oninput=()=>{out.textContent=slider.value;kitVolume()}
})
function kitVolume(){
 for(const buses of drumBuses.values())buses.forEach((g,i)=>g.gain.setTargetAtTime(+$('kit'+i).value/8,ctx.currentTime,.01))
}
$('resetKit').onclick=()=>{
 drumLevel=88
 for(let i of drumTracks){const f=$('v'+i);f.value=drumLevel;f.oninput()}
 defaults.forEach((v,i)=>{let a=$('kit'+i);a.value=v;a.oninput()})
}
let lesson=0,song,bass=[],bands=[],mode=0,imported,userSong,played=new Set(),current=0,view=-1,old=-2,place=0,chosen=-1
let ctx,master,groups=[],voices=[],clock=0,seconds=1,base=0,cursor=0,running=false,paused=false,frame,timer,token=0,queue=[],span=0
const first=()=>4*(+$('from').value-1),end=()=>4*+$('to').value
const label=n=>!n?'Rest':!n.loc?pitchName(n.p)+' · out of range':pitchName(n.p)+' · '+strings[n.loc.s]+' '+(n.loc.f?'fret '+n.loc.f:'open')
function line(x,y,x2,y2,c,w=1){return '<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="'+c+'" stroke-width="'+w+'"/>'}
function text(x,y,t,c,size=15,weight=500){return '<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+size+'" font-weight="'+weight+'">'+t+'</text>'}
function dot(x,y,r,c,stroke='none'){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="3"/>'}
const svg=(w,h,stuff)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+stuff+'</svg>'
function neck(n,next){
 let f=n?.loc?.f||0,start=Math.max(0,f-6),finger=f?(lesson===3?(f===3?1:4):f<=2?f:f===3?2:f===4?3:f===5?4:((f-6)%4)+1):0
 let img='<rect x="73" y="25" width="650" height="143" rx="6" fill="#573c2c"/>'
 for(let i=0;i<=8;i++){
 let x=74+i*80
 img+=line(x,25,x,168,i===0&&!start?'#fff6d8':'#c6ae8d',!i&&!start?8:3)
 if(i<8){
 let num=start+i+1
 img+=text(x+40,19,num,'#f6ddb7',19)
 if([3,5,7,9,15,17,19].includes(num))img+=dot(x+40,97,5,'#cbb796')
 if(num===12)img+=dot(x+40,56,5,'#cbb796')+dot(x+40,138,5,'#cbb796')
 }}
 for(let s=0;s<4;s++){
 let y=157-s*40
 img+=text(14,y+6,strings[s],'#ffedc7',20,700)+line(31,y,722,y,'#211c19',7-s)+line(31,y-1,722,y-1,'#e4dacc',5-s)
 }
 for(let a of [next,n]){
 if(!a?.loc||!$('show').checked)continue
 let {s,f}=a.loc
 if(f&&(f<=start||f>start+8))continue
 let x=f?74+(f-start)*80-23:49,y=156-40*s
 if(a===n)img+=dot(x,y,17,'#ffca70','#132f34')+text(x,y+7,f?finger:'0','#143237',21,750)
 else img+=dot(x,y,16,'none','#75eed2')
 }
 $('wood').innerHTML=svg(740,175,img)
 $('read').textContent=label(n)
 $('finger').textContent=n?.loc&&$('show').checked?(f?'Finger '+finger+' · '+['','index','middle','ring','little'][finger]:'No finger needed'):''
 $('coming').textContent=next?'Next · '+label(next):'End of phrase'
}
function strip(bar){
 view=bar
 let ns=bands[bar]||[],w=Math.max(730,ns.length*46+88),x=t=>68+(w-94)*(t-4*bar)/4
 let a='',b='',c='#1a4342'
 for(let i=0;i<=4;i++){
 let u=x(4*bar+i)
 a+=line(u,27,u,138,'#a7b6ac',i===0||i===4?2:1)
 if(i<4)a+=text(u,17,i+1,'#805127',16,700)
 if(i<4&&lesson>=2&&lesson<=6)for(let k=1;k<3;k++)a+=line(u+k*(w-94)/12,28,u+k*(w-94)/12,137,'#e5e0cf')
 }
 for(let j=0;j<4;j++)a+=text(23,42+30*j,strings[3-j],c,18,700)+line(42,36+30*j,w-10,36+30*j,c,1+j*.45)
 for(let j=0;j<5;j++)b+=line(5,34+j*11,w-10,34+j*11,'#647574')
 b+='<path d="M15 49 C9 31 43 27 37 50 Q34 65 12 74 Q40 54 29 41 Q21 34 15 49" fill="#153638"/>'+dot(17,47,4,c)+dot(44,40,2,c)+dot(44,51,2,c)
 for(let n of ns){
 let u=x(n.t),loc=n.loc
 if(loc){
 let v=126-30*loc.s
 a+=line(u,v,Math.min(w-26,x(n.t+n.d)),v,'#91cbbb',5)+dot(u,v,13,'#fffdf3')+text(u,v+6,loc.f,c,18,750)
 }else a+=text(u,84,'×','#ad421b',22)
 let pc=n.p%12,degree=Math.floor(n.p/12)*7+[0,0,1,1,2,3,3,4,4,5,6,6][pc]
 let y=78-(degree-18)*5.5
 if(y>=10&&y<=108){
 for(let z=89;z<=y;z+=11)b+=line(u-10,z,u+10,z,c)
 for(let z=23;z>=y;z-=11)b+=line(u-10,z,u+10,z,c)
 b+='<ellipse cx="'+u+'" cy="'+y+'" rx="6.7" ry="4.8" fill="'+c+'" transform="rotate(-18 '+u+' '+y+')"/>'
 if([1,3,6,8,10].includes(pc))b+=text(u-14,y+6,pc===10?'♭':'♯',c,18)
 else b+=text(u-14,y+6,'♮',c,15)
 }
 b+=text(u,125,pitchName(n.p),c,13)
 }
 let cursor='<rect id="runner" x="0" y="23" width="26" height="118" rx="5" fill="#edaa28" opacity=".41"/>'
 $('notation').style.width=Math.max(580,w*.84)+'px';$('notation').style.minWidth='100%'
 $('notation').innerHTML=svg(w,148,a+cursor)
 $('pitches').innerHTML=svg(w,134,b)
 $('barText').textContent='Bar '+(bar+1)+' / '+song.bars+(song.labels[bar]?' · '+song.labels[bar]:'')
 $('tabWindow').scrollLeft=0
}
function lower(a,t){let lo=0,hi=a.length;while(lo<hi){let m=(lo+hi)>>1;if(a[m].t<t)lo=m+1;else hi=m}return lo}
function show(t,force=false,manual=-1){
 let bar=Math.floor(t/4)
 if(view!==bar)strip(bar)
 let i=manual>=0?manual:lower(bass,t+.00001)-1
 let n=bass[i],on=n&&n.t>=first()&&t<n.t+n.d
 current=i;place=t
 let k=bass[i+1],next=k&&k.t<end()?k:$('repeat').checked&&bass[lower(bass,first())]?.t<end()?bass[lower(bass,first())]:null
 let code=on?i:-i-10
 if(force||old!==code){neck(on?n:null,next);old=code}
 let w=Math.max(730,(bands[bar]||[]).length*46+88),px=68+(w-94)*(t%4)/4
 $('runner').setAttribute('x',px-13)
 let win=$('tabWindow'),u=px/w*win.scrollWidth
 if(u>win.scrollLeft+win.clientWidth-40||u<win.scrollLeft+25)win.scrollLeft=Math.max(0,u-win.clientWidth*.35)
}
function dots(beat){
 Array.from($('dots').children).forEach((e,i)=>e.className=i===beat?'on':'')
}
function volume(){
 groups.forEach((g,i)=>{if(!$('v'+i))return;let muted=mode===1&&i!==0||mode===2&&!i||mode===3&&i!==0&&!drumTracks.has(i)
 g.gain.setTargetAtTime(muted?0:+$('v'+i).value/100,ctx.currentTime,.012)})
}
function mix(m){
 mode=m
 ;['full','solo','take','rhythm'].forEach((id,i)=>$(id).setAttribute('aria-pressed',m===i))
 volume()
}
function setupAudio(){
 if(!ctx){
 ctx=new AudioContext()
 master=ctx.createDynamicsCompressor();master.connect(ctx.destination)
 }
 if(!noiseBuffer){
 noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
 const samples=noiseBuffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 if(groups.length!==song.parts.length){
 groups.forEach(g=>g.disconnect());groups=song.parts.map(()=>{let g=ctx.createGain();g.connect(master);return g})
 }
 for(let k of drumTracks)if(!drumBuses.has(k)){
 drumBuses.set(k,kits.map((_,i)=>{
 let bus=ctx.createGain();bus.gain.value=+$('kit'+i).value/8;bus.connect(groups[k]);return bus
 }))
 }
 volume();return ctx.resume()
}
function kitIndex(p){
 if(p===35||p===36)return 0
 if([42,44,46].includes(p))return 2
 if([49,51,52,53,55,57,59].includes(p))return 3
 return 1
}
function drumHit(n,t){
 const part=kitIndex(n.p),bus=drumBuses.get(n.k)[part]
 function layer(source,amp,duration,attack=.002,filter=null){
  const env=ctx.createGain(),peak=Math.max(.0001,amp*n.v)
  env.gain.setValueAtTime(0,t)
  env.gain.linearRampToValueAtTime(peak,t+attack)
  env.gain.exponentialRampToValueAtTime(peak*.32,t+duration*.25)
  env.gain.exponentialRampToValueAtTime(.0001,t+duration)
  if(filter){source.connect(filter);filter.connect(env)}else source.connect(env)
  env.connect(bus);source.start(t);source.stop(t+duration+.005)
  voices.push({o:source,end:t+duration+.01})
 }
 function body(hz,end,amp,duration){
  const o=ctx.createOscillator()
  o.frequency.setValueAtTime(hz,t)
  o.frequency.exponentialRampToValueAtTime(end,t+duration*.28)
  layer(o,amp,duration)
 }
 function noise(hz,amp,duration){
  const b=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  b.buffer=noiseBuffer;f.type='highpass';f.frequency.value=Math.min(hz,ctx.sampleRate*.39);f.Q.value=.6
  layer(b,amp,duration,.001,f)
 }
 if(part===0){
  body(145,53,.46,.31);body(235,108,.18,.155);noise(1700,.12,.036)
 }else if(part===1){
  body(245,168,.24,.16);noise(1100,.45,.235)
 }else if(part===2){
  noise(6200,.27,n.p===46?.28:.09)
 }else{
  noise(3800,.28,.86);body(3170,3090,.037,.36);body(4750,4720,.027,.54)
 }
}
function note(n,t,len,preview=false){
 if(n.drum){if(!n.fill||$('fills').checked)drumHit(n,t);return}
 const k=n.k,click=k<0,vol=(n.v||.7)*(click?.16:!k?.24:.066)
 let g=ctx.createGain();g.connect(preview||k<0?master:groups[k])
 len=click?.085:clamp(len,.048,6)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006)
 g.gain.exponentialRampToValueAtTime(click?.0001:Math.max(.0001,vol*.46),t+len*.8)
 g.gain.exponentialRampToValueAtTime(.0001,t+len)
 function sound(o,gain){
 let v=ctx.createGain();v.gain.value=gain;o.connect(v);v.connect(g);o.start(t);o.stop(t+len+.015);voices.push({o,end:t+len+.02})
 }
 let o=ctx.createOscillator()
 if(click){o.frequency.value=n.p;sound(o,1);return}
 let f=440*2**((n.p-69)/12)
 o.frequency.value=f;o.type=k?'triangle':'sine';sound(o,1)
 if(!k)for(let h of [2,3,4]){let a=ctx.createOscillator();a.frequency.value=f*h;sound(a,.8/h)}
}
function stop(keep=false){
 token++;clearInterval(timer);cancelAnimationFrame(frame);running=false;paused=keep
 for(let v of voices)try{v.o.stop()}catch{}
 voices=[];dots(-1);$('pause').textContent=keep?'Resume':'Pause';$('pause').disabled=!keep
 $('countdown').textContent=keep?'Paused':'Ready'
 if(!keep&&song)show(first(),true)
}
function schedule(){
 if(!running)return
 const now=ctx.currentTime
 voices=voices.filter(v=>v.end>now)
 while(queue.length){
 let q=queue[cursor],t=clock+(q.t-base)*seconds
 if(t>now+.11)break
 if(voices.length<180&&t>=now-.08&&(!q.click||$('click').checked))note(q,Math.max(t,now),q.d*seconds)
 if(++cursor===queue.length){
 if(!$('repeat').checked){cursor=0;queue=[];break}
 cursor=0;clock+=(endTick-base)*seconds;base=startTick
 }
 }
}
let startTick,endTick,origin,begin,stopAt
async function play(resuming=false){
 let at=resuming?clamp(place,first(),end()-.001):first()
 stop();let id=token
 try{await setupAudio()}catch{$('notice').textContent='Audio could not start. Check the browser sound settings.';return}
 if(token!==id)return
 startTick=first();endTick=end();seconds=60/+$('tempo').value;begin=at
 let count=!resuming&&$('count').checked?4:0
 origin=ctx.currentTime+.06+count*seconds;clock=origin;base=begin
 queue=song.events.filter(n=>n.t>=startTick&&n.t<endTick).map(n=>({...n,d:Math.min(n.d,endTick-n.t)}))
 for(let t=startTick;t<endTick;t++)queue.push({t,p:t%4?830:1250,d:.09,k:-1,v:.7,click:true})
 queue.sort((x,y)=>x.t-y.t);cursor=lower(queue,begin-.000001)
 if(cursor===queue.length){cursor=0;clock+=(endTick-base)*seconds;base=startTick;if(!$('repeat').checked)queue=[]}
 stopAt=origin+(endTick-begin)*seconds
 if(count)for(let i=0;i<4;i++)note({p:i?830:1250,k:-1,v:.9},origin-(4-i)*seconds,.09)
 show(begin,true);running=true;$('pause').disabled=false;schedule();timer=setInterval(schedule,25)
 function animate(){
 if(!running)return
 let t=(ctx.currentTime-origin)/seconds
 if(t<0){let b=Math.max(0,Math.floor(t+4));dots(b);$('countdown').textContent=count?'Count in · '+(b+1):'Ready'}
 else{
 if(ctx.currentTime>=stopAt&&!$('repeat').checked){stop();$('countdown').textContent='Finished';return}
 let beat=startTick+(t+begin-startTick)%(endTick-startTick)
 dots(Math.floor(beat%4));$('countdown').textContent='Beat '+(Math.floor(beat%4)+1);show(beat)
 }
 frame=requestAnimationFrame(animate)
 }
 animate()
}
function tempo(n){
 $('tempo').value=n;$('speed').textContent=$('tempo').value+' BPM'
 $('slower').textContent=+$('tempo').value===song.bpm?'Half speed':'Original speed'
}
function range(a,b){
 if(!song)return
 $('from').value=clamp(Math.round(+a)||1,1,song.bars)
 $('to').value=clamp(Math.round(+b)||1,+$('from').value,song.bars)
 stop()
}
function loadTune(data){
 if(song)stop()
 for(const buses of drumBuses.values())buses.forEach(g=>g.disconnect())
 drumBuses.clear()
 drumTracks=new Set(data?data.events.filter(n=>n.drum).map(n=>n.k):[])
 $('kit').hidden=!drumTracks.size
 $('fillLabel').hidden=!data?.events.some(n=>n.fill)
 song=data;view=-1;old=-2
 $('player').hidden=!song
 $('mix').replaceChildren()
 for(let id of ['full','take','solo','rhythm'])$(id).disabled=!song
 $('rhythm').disabled=!drumTracks.size
 if(!song)return
 bass=song.events.filter(x=>x.k===0)
 bands=Array.from({length:song.bars},()=>[])
 bass.forEach(n=>bands[Math.floor(n.t/4)].push(n))
 $('from').max=$('to').max=song.bars
 $('dots').innerHTML='<i></i>'.repeat(4)
 song.parts.forEach((part,i)=>{
 let l=el('label',$('mix'),part),input=el('input',l),out=el('output',l)
 input.type='range';input.id='v'+i;input.min=0;input.max=100;input.value=drumTracks.has(i)?drumLevel:i?64:89;out.textContent=input.value+'%'
 input.oninput=()=>{if(drumTracks.has(i)&&drumTracks.size===1)drumLevel=+input.value;out.textContent=input.value+'%';volume()}
 })
 mix(0);tempo(song.bpm)
 let bar=lesson===7?Math.floor(bass[0].t/4)+1:1
 range(bar,lesson===7?bar+1:song.bars)
}
function ticks(){
 $('completed').textContent=played.size+' / 8 practised'
 $('done').textContent=played.has(lesson)?'✓ Practised · undo':'Mark as practised'
 Array.from($('course').children).forEach((b,i)=>{
 b.textContent=(played.has(i)?'✓ ':i+1+' · ')+course[i][0]
 if(i===lesson)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 })
}
function openLesson(i){
 lesson=i
 $('notice').textContent=''
 let row=course[i]
 $('number').textContent='MUS–02.'+(i+1)+' · '+(i===7?'Your arrangement':'Original exercise')
 $('title').textContent=row[1];$('goal').textContent=row[2]
 $('tasks').replaceChildren();row[4].split('|').forEach(t=>el('li',$('tasks'),t))
 $('reason').textContent=row[5];$('test').textContent=row[6]
 $('song').hidden=i!==7;$('advance').textContent=i===7?'Back to lesson one':'Next lesson →'
 $('why').open=false;ticks()
 loadTune(i===7?userSong:exercise(i))
}
function go(i){
 history.replaceState(null,'','#lesson-'+(i+1));openLesson(i);$('course').scrollIntoView()
}
function chooseTrack(){
 let data=arrangement(imported,+$('track').value)
 let ns=data.events.filter(n=>!n.k),outside=ns.filter(n=>!n.loc).length
 $('fileInfo').textContent=data.bars+' bars · '+ns.length+' notes · starts at bar '+(1+Math.floor(ns[0].t/4))+'. '+(outside?outside+' notes outside E1–E♭4 are marked ×. Check the part or octave. ':'')+'Check the selected part by ear. The first two bars from its entrance are ready.'
 $('notice').textContent='';userSong=data;loadTune(data)
}
$('file').onchange=async()=>{
 let file=$('file').files[0];if(!file)return
 $('notice').textContent='';$('fileInfo').textContent='';$('trackLabel').hidden=true;userSong=null;loadTune(null)
 try{
 if(file.size>4000000)throw Error('Please choose a MIDI file under 4 MB.')
 let buf=await file.arrayBuffer()
 if(lesson!==7||file!==$('file').files[0])return
 imported=midi(buf);$('track').replaceChildren()
 imported.lanes.forEach((g,i)=>{if(!g.drum)$('track').add(new Option(g.label+' · '+g.notes.length+' notes',i))})
 $('trackLabel').hidden=false;chooseTrack()
 }catch(e){$('notice').textContent=e.message;$('file').value=''}
}
$('demo').onclick=()=>{
 $('file').value='';$('notice').textContent=''
 $('fileInfo').textContent='Demo · The Walderton Shuffle, an original study. Choose a MIDI file to replace this example.'
 let data=exercise(6)
 imported={bars:data.bars,bpm:data.bpm,lanes:data.parts.map((label,i)=>({label,drum:i===1,notes:data.events.filter(e=>e.k===i)}))}
 $('track').replaceChildren(new Option('Guide bass',0),new Option('Piano',2));$('trackLabel').hidden=false
 userSong=data;loadTune(data);$('player').scrollIntoView()
}
$('track').onchange=chooseTrack
$('enter').onclick=()=>{
 try{
 userSong=phrase($('phrase').value);$('trackLabel').hidden=true;$('file').value=''
 $('fileInfo').textContent='Your entered phrase · '+userSong.bars+' bars.'
 $('notice').textContent='';loadTune(userSong);$('player').scrollIntoView()
 }catch(e){$('notice').textContent=e.message;$('notice').scrollIntoView()}
}
$('from').onchange=()=>range($('from').value,$('to').value)
$('to').onchange=()=>range(Math.min(+$('from').value,+$('to').value),$('to').value)
$('all').onclick=()=>range(1,song.bars)
$('show').onchange=()=>show(place,true)
$('repeat').onchange=()=>{if(running)play(true);else show(place,true)}
$('play').onclick=()=>play()
$('stop').onclick=()=>stop()
$('pause').onclick=()=>paused?play(true):stop(true)
function speed(v){
 let resume=running;tempo(v)
 if(resume){place=Math.floor(place);play(true)}
}
$('tempo').oninput=()=>speed(+$('tempo').value)
$('slower').onclick=()=>speed(+$('tempo').value===song.bpm?Math.round(song.bpm/2):song.bpm)
;['full','solo','take','rhythm'].forEach((id,i)=>$(id).onclick=()=>mix(i))
async function walk(dir){
 let a=lower(bass,first()),b=lower(bass,end())
 if(a>=b){$('countdown').textContent='No bass in range';return}
 let x=clamp(current+dir,a,b-1)
 if(current>=a&&dir&&current+dir>=b)x=a
 if(current===a&&dir<0)x=b-1
 stop(true);show(bass[x].t,true,x)
 $('countdown').textContent='Note '+(x-a+1)+' / '+(b-a)
 let id=token
 try{await setupAudio();if(id===token)note(bass[x],ctx.currentTime+.01,.68,true)}
 catch{$('notice').textContent='Audio unavailable. You can still follow the tab.'}
}
$('prev').onclick=()=>walk(-1);$('next').onclick=()=>walk(1);$('pluck').onclick=()=>walk(0)
$('advance').onclick=()=>go((lesson+1)%8)
$('done').onclick=()=>{
 if(played.has(lesson))played.delete(lesson);else played.add(lesson)
 ticks();try{localStorage.setItem('astral-bass-progress',JSON.stringify([...played]))}catch{}
}
try{played=new Set(JSON.parse(localStorage.getItem('astral-bass-progress')||'[]').filter(n=>Number.isInteger(n)&&n>=0&&n<8))}catch{}
course.forEach((r,i)=>el('button',$('course'),r[0]).onclick=()=>go(i))
function route(){openLesson(Number(location.hash.match(/^#lesson-([1-8])$/)?.[1]||1)-1)}
window.addEventListener('hashchange',()=>{if(/^#lesson-[1-8]$/.test(location.hash))route()})
window.addEventListener('pagehide',()=>stop())
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
route()

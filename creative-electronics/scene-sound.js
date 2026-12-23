/* Astral College CE-02 — original browser-only sonification of the display state.
   No recordings, no generated FPGA audio, no sound before a user gesture. */
const SceneSound=(()=>{
 const TAU=2*Math.PI, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mod=(x,n)=>((x%n)+n)%n;
 const wave=t=>Math.round(96*Math.sin(t*TAU/256));
 const V=(hz,amp,wave='sine')=>({hz,amp,wave});
 const P=(hz,to,duration,amp,wave='sine',delay=0)=>({hz,to,duration,amp,wave,delay});
 const names={scope:'Dual trace',radar:'Radar sweep',xy:'Lissajous',hex:'Hex terminal',memory:'Core memory',bars:'Spectrum',cube:'Wireframe',test:'Alignment card',earth:'Rotating Earth',matrix:'Activity matrix',dial:'Analogue clock',led:'Digital LED',tube:'Nixie clock',bird:'Cuckoo mechanism',warning:'Simulated warning'};
 const waveNames={Sine:'sine',Triangle:'triangle',Saw:'sawtooth'};
 function plan(mode,s,old){
  const key=mode+(mode==='matrix'?':'+s.state:mode==='warning'?':'+s.acked:'');
  const changed=!old||old.key!==key, prev=changed?{}:old.s;
  const t=s.t||0, step=s.step||0, voices=[],pulses=[];
  let detail='';
  const edge=(a,b)=>changed||a!==b;
  const tick=(h,z,d,a,w,delay)=>pulses.push(P(h,z,d,a,w,delay));
  switch(mode){
   case 'matrix':{
    const a=clamp(s.activity||0,0,1),density=(s.density||0)/100;
    const col=mod(step,Math.max(1,s.columns||16));
    switch(s.state){
     case 'Standby':
      detail='Quiet relay pulse';
      if(edge(s.serial,prev.serial))tick(185+120*a,115,.075,.22,'triangle');
      break;
     case 'Computing':
      detail='Data chatter';
      if(edge(s.serial,prev.serial)){
       tick(420+800*a+40*(step%5),260+500*a,.07,.38,'square');
       tick(260+400*a,180,.035,.15,'triangle',.09);
      }break;
     case 'Searching':
      detail='Scanning chirps';
      if(edge(s.serial,prev.serial))tick(310+38*col,500+38*col,.12,.43,'sine');
      break;
     case 'Overload':
      detail='Dense, strained processor buzz';
      voices.push(V(98+85*a,.20+density*.16,'sawtooth'),V(153+100*a,.13,'triangle'));
      if(edge(s.serial,prev.serial))tick(700+470*a,270,.09,.28,'square');
      break;
     case 'Malfunction':
      detail='Irregular, falling fault tones';
      if(edge(s.serial,prev.serial)&&(changed||step%5!==2)){
       tick(560+(step%3)*110,82,.19,.34,'sawtooth');
       if(step%3===0)tick(210,115,.08,.19,'triangle',.13);
      }break;
     default:
      detail='Custom · '+s.pattern;
      if(edge(s.serial,prev.serial)){
       const h=s.pattern==='Sweep'?260+39*col:250+900*a;
       tick(h,s.pattern==='Fault'?92:h*(s.pattern==='Cascade'?1.5:.78),.085,.15+density*.32,s.pattern==='Clusters'?'triangle':s.pattern==='Fault'?'sawtooth':'sine');
      }
    }
    detail+=' · '+s.speed+' updates/s';break;
   }
   case 'scope':
    detail='Two changing test tones';
    voices.push(V(185+35*Math.sin(t*TAU/256),.23),V(295+42*Math.cos(t*TAU/256),.17,'triangle'));
    break;
   case 'xy':{
    const [x,y]=s.ratio||[1,1],c=s.xy||{};
    detail='X:Y '+x+':'+y+' · two oscillator voices';
    voices.push(V(90*x,.30*clamp((c.ax||0)/155,0,1),waveNames[c.wx]||'sine'),
                V(90*y,.26*clamp((c.ay||0)/115,0,1),waveNames[c.wy]||'sine'));
    break;
   }
   case 'radar':{
    detail='Sweep and four target echoes';
    voices.push(V(126+32*Math.sin(t*TAU/256),.085,'sine'));
    if(!changed&&prev.t!==t){
     const travel=mod(t-prev.t,256);
     for(const [x,y] of [[46,-60],[-76,34],[19,27],[-32,52]]){
      const target=mod(Math.atan2(x,-y)*256/TAU,256),distance=mod(target-prev.t,256);
      if(distance>0&&distance<=travel)tick(850-3*Math.hypot(x,y),400,.20,.47);
     }
    }break;
   }
   case 'hex':{
    detail='Hexadecimal data clicks';const row=(t>>4)&15,col=4,digit=((col*13+row*7)^((col*row)>>1)^row)&15;
    if(edge(row,(prev.t>>4)&15))tick(340+digit*49,240+digit*30,.055,.37,'square');break;
   }
   case 'memory':{
    detail='Address scan · short read pulses';const head=((t<<2)+96)&1023;
    if(edge(head>>5,(((prev.t<<2)+96)&1023)>>5))tick(280+(head>>5)*20,140,.05,.37,'triangle');break;
   }
   case 'bars':{
    detail='Three tones follow animated bar heights';
    for(const [i,col] of [2,7,12].entries()){
     const height=220-(118+(wave(t+col*23)>>1)+(wave(2*t-col*11)>>2));
     voices.push(V([147,220,330][i],clamp(height/180,0,1)*.23,i===1?'triangle':'sine'));
    }break;
   }
   case 'cube':
    detail='Rotating mechanical sweep';
    voices.push(V(110+38*Math.sin(t*TAU/256),.18,'triangle'));
    if(edge(t>>6,(prev.t||0)>>6))tick(360,180,.14,.24,'triangle');break;
   case 'test':
    detail='Steady reference tone';
    voices.push(V(440,.14));break;
   case 'earth':{
    detail=s.satellite?'Orbit drone and satellite beacon':'Gentle globe rotation';
    voices.push(V(91+12*Math.sin(s.theta||0),.13,'sine'));
    const orbit=Math.floor((s.elapsed||0)*.85/(Math.PI/2));
    if(s.satellite&&edge(orbit,Math.floor((prev.elapsed||0)*.85/(Math.PI/2))))tick(760,590,.15,.22);break;
   }
   case 'dial':case 'led':case 'tube':
    detail=mode==='dial'?'Pendulum tick':mode==='led'?'Digital second pip':'Nixie clock pulse';
    if(edge(s.second,prev.second))tick(mode==='dial'?125:mode==='led'?920:430,mode==='dial'?55:mode==='led'?760:260,mode==='dial'?.055:.045,.24,mode==='dial'?'triangle':'sine');
    break;
   case 'bird':detail='Original cuckoo call synthesiser';break;
   case 'warning':
    detail=s.acked?'Acknowledged · silent':'Simulated warning tone';
    if(!s.acked&&edge(Math.floor(s.frame/32),Math.floor((prev.frame||0)/32)))
      tick(590,380,.23,.36,'triangle');
    break;
  }
  return {key,detail,names:names[mode]||mode,voices,pulses,s};
 }
 const el=id=>document.getElementById('scene-'+id),snap={},boards={};
 let ctx,master,compressor,hum,enabled=false,paused=false,pending=false,ready=false;
 const controls=()=>({volume:+el('volume').value/100,complexity:+el('complexity').value/100,pitch:2**(+el('pitch').value/12),wave:el('wave').value,source:el('source').value,hum:el('hum').checked});
 const active=()=>enabled&&!paused&&!document.hidden&&ctx?.state==='running';
 function setText(node,txt){if(node&&node.textContent!==txt)node.textContent=txt}
 function status(){
  if(!ready)return;
  el('enable').textContent=pending?'Starting audio…':enabled?'Mute scene sounds':'Enable scene sounds';
  el('enable').setAttribute('aria-pressed',String(enabled));
  setText(el('status'),pending?'Waiting for the audio engine.':!enabled?'Sound off — enable to listen.':paused?'Sound paused with previews.':document.hidden?'Muted in background.':ctx?.state==='running'?'Sound engine running · browser only':'Audio suspended — toggle sound to resume.');
 }
 function graph(){
  if(ctx)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)throw new Error('Web Audio is not supported in this browser.');
  ctx=new Audio();
  master=ctx.createGain();master.gain.value=0;
  compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-14;compressor.ratio.value=6;
  master.connect(compressor);compressor.connect(ctx.destination);
  for(const [name,pan] of [['A',-.40],['B',.40]]){
   const gain=ctx.createGain();gain.gain.value=1;
   if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;gain.connect(p);p.connect(master)}else gain.connect(master);
   boards[name]={gain,voices:[],pulses:new Set(),last:null};
  }
 }
 function release(node,quick=.035){
  if(!node||node.done)return;node.done=true;
  const now=ctx.currentTime;
  const g=node.g.gain;
  if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(now);else{g.cancelScheduledValues(now);g.setValueAtTime(Math.max(0,g.value),now)}
  g.setTargetAtTime(0,now,quick/4);
  try{node.o.stop(now+quick)}catch(_){}
 }
 function clear(b){
  for(const v of b.voices)release(v);b.voices=[];
  for(const v of b.pulses)release(v);b.pulses.clear();b.last=null;
 }
 function oscillator(bus,type,hz){
  const o=ctx.createOscillator(),g=ctx.createGain(),n={o,g,type,done:false};
  o.type=type;o.frequency.value=clamp(hz,45,3500);g.gain.value=0;
  o.connect(g);g.connect(bus);
  o.onended=()=>{o.disconnect();g.disconnect();if(n.onEnd)n.onEnd()};
  o.start();return n;
 }
 function levels(){
  if(!ctx)return;
  const c=controls(),now=ctx.currentTime,go=active();
  master.gain.setTargetAtTime(go?c.volume*.38:0,now,.025);
  if(go&&c.hum){
   if(!hum)hum=oscillator(master,'triangle',50);
   hum.g.gain.setTargetAtTime(.14,now,.05);
  }else if(hum){release(hum);hum=null}
  for(const name of ['A','B']){
   const b=boards[name],on=go&&(c.source==='Both'||c.source===name);
   b.gain.gain.setTargetAtTime(on?1:0,now,.025);
   if(!on)clear(b);
  }
 }
 function render(name,replay=false){
  const a=snap[name];if(!a||!ready)return;
  const b=boards[name],p=plan(a.mode,a.state,b?.last);
  setText(el(name.toLowerCase()),name+' · '+p.names+(a.mode==='matrix'?' / '+a.state.state:'')+' — '+p.detail);
  if(!active()||!b)return;
  const c=controls();if(c.source!=='Both'&&c.source!==name)return;
  if(b.last&&b.last.key!==p.key)clear(b);
  const now=ctx.currentTime;
  const type=w=>c.wave==='Auto'?w:c.wave;
  const amount=(i,a)=>a*(i===0?1:.12+.88*c.complexity);
  for(let i=0;i<p.voices.length;i++){
   const spec=p.voices[i],w=type(spec.wave),hz=clamp(spec.hz*c.pitch,45,3500);
   if(!b.voices[i]||b.voices[i].type!==w){release(b.voices[i]);b.voices[i]=oscillator(b.gain,w,hz)}
   const n=b.voices[i];n.o.frequency.setTargetAtTime(hz,now,.04);n.g.gain.setTargetAtTime(amount(i,spec.amp),now,.045);
  }
  while(b.voices.length>p.voices.length)release(b.voices.pop());
  if(!replay||!b.last)for(let i=0;i<p.pulses.length;i++){
   const v=p.pulses[i];if(b.pulses.size>=12)break;
   const n=oscillator(b.gain,type(v.wave),v.hz*c.pitch),start=now+v.delay,end=start+v.duration,amp=amount(i,v.amp);
   n.o.frequency.setValueAtTime(clamp(v.hz*c.pitch,45,3500),start);
   n.o.frequency.exponentialRampToValueAtTime(clamp(v.to*c.pitch,45,3500),end);
   n.g.gain.setValueAtTime(0,start);n.g.gain.linearRampToValueAtTime(amp,start+.009);
   n.g.gain.exponentialRampToValueAtTime(.0001,end);
   n.o.stop(end+.015);b.pulses.add(n);n.onEnd=()=>b.pulses.delete(n);
  }
  b.last=p;
 }
 function refresh(){levels();for(const name of ['A','B'])render(name,true);status()}
 function init(){
  ready=true;el('enable').onclick=async()=>{
   if(pending)return;
   if(enabled){enabled=false;refresh();return}
   pending=true;status();
   try{graph();await ctx.resume();enabled=true}
   catch(e){enabled=false;pending=false;refresh();setText(el('status'),'Could not start audio. '+e.message);return}
   pending=false;refresh();
  };
  for(const k of ['volume','complexity','pitch','wave','source','hum'])el(k).addEventListener('input',()=>{
   for(const x of ['volume','complexity','pitch'])setText(el(x+'-value'),el(x).value+(x==='pitch'?' st':'%'));
   refresh();
  });
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pagehide',()=>{enabled=false;refresh()});
  refresh();
 }
 return {plan,init,update(name,mode,state){snap[name]={mode,state};render(name)},setPaused(value){paused=value;if(ready)refresh()}};
})();

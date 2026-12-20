'use strict';
// One user-triggered pair. Never boost the stronger sample or loop playback.
let context,serial=0,voices=[];
function stopPair(){
 serial++;
 for(const oscillator of voices){
  oscillator.onended=null;
  oscillator.disconnect();
  oscillator.stop();
 }
 voices=[];
 get('status').textContent='Sound off.';
}
async function playPair(){
 stopPair();
 const token=serial;
 try{
  context??=new (window.AudioContext||window.webkitAudioContext)();
  await context.resume();
  if(token!==serial||document.hidden)return;
  const watts=lesson===3?powerPair():[1,1];
  const frequencies=lesson===3?[440,440]:[1000,read('pitch')];
  const start=context.currentTime+0.06;
  get('status').textContent='Playing A, then B.';
  frequencies.forEach((f,i)=>{
   const osc=context.createOscillator(),gain=context.createGain(),t=start+1.1*i;
   osc.frequency.value=f;
   const peak=.018*Math.sqrt(watts[i]/Math.max(...watts));
   gain.gain.setValueAtTime(0,t);
   gain.gain.linearRampToValueAtTime(peak,t+.04);
   gain.gain.setValueAtTime(peak,t+.69);
   gain.gain.linearRampToValueAtTime(0,t+.74);
   osc.connect(gain);gain.connect(context.destination);
   voices.push(osc);
   osc.onended=()=>{
    gain.disconnect();
    if(token===serial)get('status').textContent=i?'Finished. Sound off.':'Now B.';
   };
   osc.start(t);osc.stop(t+.75);
  });
 }catch{
  stopPair();
  get('status').textContent='Audio unavailable here. You can still compare the displayed values.';
 }
}
get('play').onclick=playPair;
get('stop').onclick=stopPair;
document.querySelector('select').addEventListener('input',stopPair);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPair()});
window.addEventListener('pagehide',stopPair);

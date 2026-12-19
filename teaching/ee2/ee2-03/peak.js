(()=>{
'use strict';
const el=id=>document.getElementById(id), value=id=>Number(el(id).value);
const put=(id,t)=>el(id).textContent=t;
const tau=2*Math.PI,L=218.1e-6,Rs=47000,gold='#ffce79',green='#83f4bf';
const readings=new Map();
let revealed=false;
function model(){
 const C=((el('cap').value==='?'?150:value('cap'))+20+value('probe'))*1e-12;
 const a=1+Rs/(1000*value('loss')), drive=value('amp');
 const peak=1/(tau*Math.sqrt(L*C))/1000,bw=a/(tau*Rs*C)/1000;
 function response(k){
  const w=tau*k*1000,b=Rs*(w*C-1/(w*L));
  return {v:drive/Math.hypot(a,b),phase:-Math.atan2(b,a)};
 }
 return {peak,bw,drive,response};
}
function line(x,y,u,v){return '<path stroke="#315060" d="M'+x+' '+y+'L'+u+' '+v+'"/>'}
function label(x,y,t){return '<text fill="#e3ecef" text-anchor="middle" font-size="12" x="'+x+'" y="'+y+'">'+t+'</text>'}
function trace(n,fn,col){
 let d='';
 for(let i=0;i<=n;i++)d+=(i?' L':'M')+fn(i).map(x=>x.toFixed(2)).join(' ');
 return '<path stroke="'+col+'" fill="none" stroke-width="2" d="'+d+'"/>';
}
function dot(x,y,c){return '<circle cx="'+x+'" cy="'+y+'" r="4" fill="'+c+'"/>'}
function draw(){
 const {peak,bw,drive,response}=model(),f=value('freq'),{v,phase}=response(f);
 put('dial',f+' kHz');put('meter',v.toFixed(5)+' Vpp');
 put('scale',(drive/6).toFixed(3)+' V/div · both traces');
 let s='';
 for(let i=0;i<=10;i++)s+=line(20+i*32,4,20+i*32,196);
 for(let i=0;i<=8;i++)s+=line(20,4+i*24,340,4+i*24);
 const wave=(amp,p,c)=>trace(400,i=>[20+.8*i,100-72*amp/drive*Math.sin(tau*f*.0025*i/400+p)],c);
 el('scope').innerHTML=s+wave(drive,0,gold)+wave(v,phase,green);
 const x=k=>40+(k-500)*.19,y=u=>173-150*u/drive;
 let g='';
 for(let i=500;i<=2100;i+=400)g+=line(x(i),23,x(i),173)+label(x(i),191,i);
 for(let i=0;i<=4;i++){let u=i*drive/4;g+=line(40,y(u),344,y(u))+label(18,y(u)+4,u)}
 if(revealed)g+=trace(800,i=>[x(500+i*2),y(response(500+i*2).v)],green);
 for(const [k,u] of readings)g+=dot(x(k),y(u),'#fff');
 el('graph').innerHTML=g+dot(x(f),y(v),gold);
 const list=[...readings].sort((a,b)=>a[0]-b[0]);
 const best=list.reduce((a,b)=>a[1]>b[1]?a:b,[0,0]);
 put('book',list.length?'Highest logged reading · '+best[1].toFixed(5)+' Vpp at '+best[0]+' kHz ('+list.length+' points)':'No readings logged yet.');
 put('points',list.map(([k,u])=>k+' kHz / '+u.toFixed(5)+' Vpp').join(' · '));
 const mid=Math.hypot(peak,bw/2);
 put('results',revealed?'Peak '+peak.toFixed(2)+' kHz · Half power at '+(mid-bw/2).toFixed(2)+' and '+(mid+bw/2).toFixed(2)+' kHz · Bandwidth '+bw.toFixed(2)+' kHz · Loaded Q '+(peak/bw).toFixed(1):'Select Show curve to see the predicted values.');
 put('show',revealed?'Hide curve':'Show curve');
}
function move(d){
 el('freq').value=Math.min(2100,Math.max(500,value('freq')+d));
 put('hint','Try a reading on either side of your highest point.');draw();
}
for(const b of document.querySelectorAll('#peak [data-d]'))b.onclick=()=>move(Number(b.dataset.d));
el('freq').oninput=()=>move(0);
el('log').onclick=()=>{
 const k=value('freq');readings.set(k,model().response(k).v);draw();put('hint',el('book').textContent);
};
el('show').onclick=()=>{revealed=!revealed;draw();put('hint',el('results').textContent)};
el('check').onclick=()=>{
 const f=value('freq'),{response}=model();
 const ok=response(f).v>=Math.max(response(f-1).v,response(f+1).v);
 put('hint',ok?'Peak found! '+f+' kHz. Log it and copy it to your notebook.':'There’s a higher reading nearby. Try 1 kHz either side.');
};
function clear(){
 readings.clear();revealed=false;put('answer','');el('guess').value='';put('hint','Ready for a fresh sweep.');draw();
}
for(const id of ['amp','cap','loss','probe'])el(id).onchange=clear;
el('reset').onclick=()=>{
 for(const [id,v] of Object.entries({freq:800,amp:1,cap:100,loss:47,probe:0}))el(id).value=v;
 clear();
};
function infer(){
 const u=1e12/(tau*tau*value('meas')**2*value('total'));
 put('ind',value('meas')>0&&value('total')>0&&Number.isFinite(u)?'Inferred inductance · '+u.toFixed(1)+' µH':'Enter a positive frequency and capacitance.');
}
el('total').oninput=el('meas').oninput=infer;
el('test').onclick=()=>put('answer',el('cap').value!=='?'?'Select Mystery on the bench first.':Math.abs(value('guess')-150)<=2?'Yes, within 2 pF. The hidden capacitor is 150 pF.':'Check the peak and subtract the stray and probe capacitances.');
el("printPeak").onclick=()=>window.print();
let closed=[];
window.addEventListener("beforeprint",()=>{closed=Array.from(document.querySelectorAll("#peak details:not([open])"));closed.forEach(d=>d.open=true)});
window.addEventListener("afterprint",()=>closed.forEach(d=>d.open=false));
draw();
})();

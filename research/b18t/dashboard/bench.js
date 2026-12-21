'use strict';
const $=id=>document.getElementById(id);
function node(tag,text=''){const e=document.createElement(tag);e.textContent=text;return e}
const stages=[
['Construction audit','Chassis views, heater routing, fitted parts and departures from the drawing.'],
['Thermistor investigation','Identify the original specification and document evidence for any replacement.'],
['Heater chain','Warm-up time, chain current and individual heater voltages.'],
['HT supply','Record high tension, load conditions and ripple against the service data.'],
['Field oscillator','Vertical timing, nominally 50 Hz. Record waveform and stability.'],
['Line oscillator','Horizontal timing, nominally 10,125 Hz. Record frequency and drift.'],
['Field output','Scan amplitude, linearity and waveform.'],
['Line output and EHT','Record specialist assessment of the line stage and extra-high-tension supply.'],
['First raster','Record brightness, geometry, focus and scan coverage.'],
['Video amplifier','Vision gain, polarity and frequency response.'],
['Synchronisation','Line and field lock, signal conditions and stability.'],
['First picture','Identify the signal source and path. This milestone depends on an available video input or the receiver stage below.'],
['RF and vision receiver','Channel, signal level and picture quality through the receiver.'],
['Sound channel','Audio output, hum, distortion and reception conditions.'],
['Final comparison','Compare both B18Ts under equivalent conditions. Record differences and substitutions.']
];
const definitions={
 candidates:['candidate',['Part and maker','Markings / supplier','Datasheet URL or document','Pye requirement and page*','Cold Ω and ambient °C','Rated limits and warm behaviour*','Run conditions, evidence and decision*']],
 samples:['reading',['Run name','Elapsed time (s)','Resistance (Ω)','Current (mA)']],
 inventory:['part',['Component','Value / reference','Workshop (North or South)','Cupboard','Drawer','Quantity','Condition','Supplier / notes*']],
 gallery:['photograph',['Caption','Date','View / wiring details*','Photograph']],
 journal:['diary entry',['Date','Work, findings and setbacks*','Decision*','Next task*']]
};
const key='astral.scratch-b18t.v1', views={};
const today=()=>new Date().toLocaleDateString('sv-SE');
let db={},snapshot=null,blocked=false;
const numeric=s=>typeof s==='string'&&s.trim()!==''&&Number.isFinite(Number(s))&&Number(s)>=0;
function valid(id,row){
 if(!Array.isArray(row)||row.length!==definitions[id][1].length||!row.every(x=>typeof x==='string')||!row[0].trim())return false;
 if(id==='gallery')return /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(row[3]);
 if(id==='samples')return numeric(row[1])&&row.slice(2).some(numeric)&&row.slice(2).every(x=>!x||numeric(x));
 return true;
}
function parse(raw){
 const data=JSON.parse(raw);
 if(data.project!==key||!data.records||!Object.keys(definitions).every(id=>Array.isArray(data.records[id])&&data.records[id].every(r=>valid(id,r))))throw Error();
 return Object.fromEntries(Object.keys(definitions).map(id=>[id,data.records[id]]));
}
const serial=data=>JSON.stringify({project:key,records:data});
function commit(next){
 if(blocked){alert('Storage unavailable. Your changes have not been saved.');return false}
 try{
  if(localStorage.getItem(key)!==snapshot){alert('This notebook changed in another tab. Reload to read the latest copy before editing.');return false}
  const raw=serial(next);
  localStorage.setItem(key,raw);snapshot=raw;db=next;
  $('status').textContent='Saved in this browser. Download a backup to keep a separate copy.';
  return true;
 }catch{alert('Could not save. Check browser storage space and permissions. Your existing records are unchanged.');return false}
}
async function thumbnail(file){
 const image=await createImageBitmap(file);
 const canvas=node('canvas'),scale=Math.min(1,1200/Math.max(image.width,image.height));
 canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
 canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);image.close();
 return canvas.toDataURL('image/jpeg',.78);
}
function action(label,fn){const b=node('button',label);b.type='button';b.onclick=fn;return b}
function mount(id,host,kind,labels){
 definitions[id]=[kind,labels];db[id]=[];
 const list=node('div'),editor=node('form');editor.hidden=true;
 let editing=-1;
 const inputs=labels.map((s,i)=>{
  const label=node('label',s.replace('*','')),input=node(s.endsWith('*')?'textarea':'input');
  if(s==='Date')input.type='date';
  if(s==='Photograph'){input.type='file';input.accept='image/*'}
  if(id==='samples'&&i){input.type='number';input.min=0;input.step='any'}
  input.required=!i||(id==='samples'&&i===1);
  label.append(input);editor.append(label);return input;
 });
 function open(index){
  if(!editor.hidden)return alert("Save or cancel the current entry first.");
  editing=index;
  inputs.forEach((el,i)=>{el.value=el.type==='file'?'':db[id][index]?.[i]??(el.type==='date'?today():'')});
  editor.hidden=false;add.hidden=true;inputs[0].focus();
 }
 function close(){editor.hidden=true;add.hidden=false;editor.reset()}
 const add=action('＋ Add '+kind,()=>open(-1)),save=node('button','Save '+kind);
 editor.append(save,action('Cancel',close));host.append(list,editor,add);
 editor.onsubmit=async e=>{
  e.preventDefault();
  const row=inputs.map(el=>el.value.trim());
  if(id==='gallery'){
   const file=inputs[3].files[0];
   try{row[3]=file?await thumbnail(file):db[id][editing]?.[3]}catch{return alert('Choose a readable image.')}
  }
  if(!valid(id,row))return alert(id==='samples'?'Include a run, time and resistance or current.':'Please complete the first field and include a photograph if required.');
  const rows=db[id].slice();
  if(id==='samples'&&rows.some((r,i)=>i!==editing&&r[0]===row[0]&&+r[1]===+row[1]))return alert('Edit the existing reading for that run and time.');
  rows[editing<0?rows.length:editing]=row;
  if(commit({...db,[id]:rows})){
   close();if(id==='inventory')$('search').value='';
   views[id]();if(id==='samples')plot(row[0]);if(id==='journal')latest();
  }
 };
 views[id]=()=>{
  list.replaceChildren();
  db[id].forEach((row,i)=>{
   if(id==='inventory'&&!row.join(' ').toLowerCase().includes($('search').value.trim().toLowerCase()))return;
   const card=node('article');
   if(id==='samples')card.append(node('b',row[0]+' · '+row[1]+' s · '+(row[2]||'—')+' Ω · '+(row[3]||'—')+' mA'));
   else row.forEach((value,j)=>{
    if(!value)return;
    if(!j)card.append(node('strong',value));
    else if(labels[j]==='Photograph'){const img=node('img');img.src=value;img.alt=row[0];card.append(img)}
    else{
     const line=node('div');line.append(node('b',labels[j].replace('*','')+' · '));
     if(labels[j].startsWith('Datasheet')&&/^https?:\/\//i.test(value)){const a=node('a',value);a.href=value;a.target='_blank';a.rel='noopener noreferrer';line.append(a)}
     else line.append(value);
     card.append(line)
    }
   });
   card.append(action('Edit',()=>open(i)),action('Delete',()=>{
    if(!editor.hidden)return alert('Finish or cancel the open entry first.');
    if(confirm('Delete this '+kind+' from this browser?')&&commit({...db,[id]:db[id].filter((_,j)=>j!==i)})){views[id]();plot();latest()}
   }));
   list.append(card)
  });
  if(!list.children.length)list.append(node('p',db[id].length?'No matches.':'No '+kind+' recorded yet.'));
  if(host.tagName==='DETAILS')host.querySelector('summary').dataset.count=db[id].length+' records';
 };
}
stages.forEach(([title,detail],i)=>{
 const host=node('details'),num=String(i+1).padStart(2,'0');
 host.append(node('summary',num+'   '+title),node('p',detail));$('stages').append(host);
 mount('stage'+num,host,'stage record',['Date','Instrument and conditions*','Expected value, units and source*','Measurement and units*','Assessment and outstanding work*']);
});
for(const [id,[kind,fields]] of Object.entries(definitions))if($(id))mount(id,$(id),kind,fields);
function latest(){
 const last=db.journal.at(-1);$('latest').replaceChildren();
 if(last)$('latest').append(node('h3','Last diary entry added · '+last[0]),node('p',last[1]),node('strong','Next task · '+(last[3]||'See diary')));
}
function plot(run=$('run').value){
 const runs=[...new Set(db.samples.map(r=>r[0]))],menu=$('run'),plots=$('plots');
 menu.replaceChildren(...runs.map(r=>new Option(r,r)));if(runs.includes(run))menu.value=run;
 menu.disabled=!runs.length;plots.replaceChildren();
 const rows=db.samples.filter(r=>r[0]===menu.value).sort((a,b)=>a[1]-b[1]);
 for(const j of [2,3]){
  const points=rows.filter(r=>numeric(r[j])),title=j===2?'Resistance (Ω)':'Current (mA)';
  plots.append(node('h3',title+' against elapsed time'));
  if(points.length<2){plots.append(node('p','Add two readings at different times in one run to draw this curve.'));continue}
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 540 210');svg.setAttribute('role','img');svg.setAttribute('aria-label',title+' by time in seconds. Values listed above.');
  function draw(tag,attrs,text=''){const e=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);e.textContent=text;svg.append(e)}
  const xmax=+points.at(-1)[1],ymax=Math.max(...points.map(r=>+r[j]))||1;
  for(let i=0;i<=4;i++){
   draw('path',{d:'M80 '+(170-i*38)+'h424',stroke:'#d5cbb5'});
   draw('text',{x:73,y:175-i*38,'text-anchor':'end'},+((ymax*i/4).toPrecision(3)));
   draw('text',{x:80+i*106,y:195,'text-anchor':'middle'},+((xmax*i/4).toPrecision(3))+' s')
  }
  const xy=points.map(r=>[80+424*(r[1]/xmax),170-152*(r[j]/ymax)]);
  draw('polyline',{points:xy.join(' '),fill:'none',stroke:'#175e62','stroke-width':2});
  for(const [cx,cy] of xy)draw('circle',{cx,cy,r:4,fill:'#8b3245'});
  plots.append(svg);
 }
}
function render(){Object.values(views).forEach(fn=>fn());latest();plot()}
try{snapshot=localStorage.getItem(key);if(snapshot!==null)db=parse(snapshot)}
catch{blocked=true;$('status').textContent='Unable to open browser storage. Records cannot be saved here.'}
render();
$('run').onchange=()=>plot();$('search').oninput=views.inventory;
$('print').onclick=()=>{$('search').value='';views.inventory();window.print()};
let closed=[];
window.onbeforeprint=()=>{closed=[...document.querySelectorAll('details:not([open])')];closed.forEach(d=>d.open=true)};
window.onafterprint=()=>closed.forEach(d=>d.open=false);
$('export').onclick=()=>{
 const a=node('a');a.download='B18T-scratch-'+today()+'.json';a.href=URL.createObjectURL(new Blob([serial(db)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
$('import').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';
 if(document.querySelector('form:not([hidden])'))return alert('Save or cancel open entries first.');
 let data;try{data=parse(await file.text())}catch{return alert('Invalid scratch-build notebook. No changes made.')}
 if(confirm('Replace this browser’s scratch-build records with the backup? Download your current records first if needed.')&&commit(data)){ $('search').value='';render() }
};
let url;
$('pdf').onchange=e=>{
 if(url)URL.revokeObjectURL(url);
 const file=e.target.files[0];url=file?URL.createObjectURL(file):null;
 for(const li of $('pages').children){
  const a=node('a',li.textContent);a.href=url+'#page='+li.dataset.p;a.target='_blank';a.rel='noopener';
  li.replaceChildren(url?a:li.textContent)
 }
};

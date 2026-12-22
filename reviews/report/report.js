'use strict';
const el=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const lesson=catalogue.lessons.find(l=>l.id===params.get('lesson'));
const address='principal@astralcollege.org.uk';
const prompts={
 r:'Which explanation, step or diagram helped or puzzled you?',
 c:'Check one example independently. Include your numbers and units.',
 w:'Try the controls. Note the settings and what you saw.',
 s:'Identify the circuit or step you ran, and include any warnings.',
 b:'Give readings from your own build and note component substitutions.',
 u:'Which board and sketch did you use? What happened after upload?'
};
function email(subject,report){
 const base='mailto:'+address+'?subject='+encodeURIComponent(subject);
 const full=base+'&body='+encodeURIComponent(report.replace(/\r?\n/g,'\r\n'));
 return full.length<=1800?full:base;
}
function initialise(l){
 const source=el('source');
 if(l.path){source.href=l.path.startsWith('https://')?l.path:'../../'+l.path.replace(/index.html$/,'');source.hidden=false}
 el('heading').textContent=l.id+' · '+l.title;
 document.title=l.id+' review | Astral College';
 el('edition').textContent='Edition '+l.version+(l.path?'':' · For readers with EE1-12-Offline.html');
 if(params.get('v')!==l.version){
  el('warning').textContent='This link has a missing or older edition number. Check the current edition in the review register before reporting, or email the Principal with your older edition number.';
  return;
 }
 el('work').hidden=false;
 el('question').textContent=l.question;
 el('gearLabel').hidden=!/[wsbu]/.test(l.checks);
 const controls=[];
 for(const k of l.checks){
  const label=document.createElement('label'),select=document.createElement('select'),tip=document.createElement('small');
  label.textContent=catalogue.labels[k];tip.textContent=prompts[k];
  for(const [value,title] of [['','Not tried'],['ok','Checked · no problem found'],['issue','Found a problem'],['unsure','Unsure or unable to finish']])select.add(new Option(title,value));
  select.id='result-'+k;label.append(tip,select);el('checks').append(label);controls.push([k,select]);
 }
 const consent=el('credit'),name=el('name');
 function sync(){
  el('nameLabel').hidden=name.disabled=!consent.checked;
  name.required=consent.checked;
  if(!consent.checked)name.value='';
 }
 consent.checked=false;consent.onchange=sync;sync();
 const field=id=>el(id).value.trim();
 const form=el('form');
 const remember=el('remember'),status=el('storageStatus');
 const key='astral.review.v1.'+l.id+'.'+l.version;
 const fields=[...controls.map(([,select])=>select),...['diagrams','diagramNotes','where','notes','idea','gear','level'].map(el)];
 let previous;
 function saveProgress(){
  try{
   if(localStorage.getItem(key)!==previous){
    remember.checked=false;
    status.textContent='The saved copy changed in another window. Saving paused. Keep a text copy of your work.';
    return;
   }
   if(remember.checked){
    const data=JSON.stringify(Object.fromEntries(fields.map(f=>[f.id,f.value])));
    if(data===previous)return;
    localStorage.setItem(key,data);
    previous=data;
    status.textContent='Progress saved for this edition.';
   }else{
    localStorage.removeItem(key);
    previous=null;
    status.textContent='Saved copy deleted. Your answers are still here until you leave.';
   }
  }catch{
   remember.checked=previous!=null;
   status.textContent='Could not update browser storage. An older copy may remain. Save a text copy before leaving.';
  }
 }
 remember.checked=false;
 try{
  previous=localStorage.getItem(key);
  if(previous!==null){
   const data=JSON.parse(previous);
   for(const f of fields)if(typeof data?.[f.id]==='string')f.value=data[f.id];
   remember.checked=true;
   status.textContent='Saved answers restored. Choose public credit again if you wish.';
  }
 }catch{
  status.textContent='Could not read saved answers. Save a text copy before leaving.';
  if(previous===undefined)remember.disabled=true;
 }
 remember.onchange=saveProgress;
 for(const f of fields)for(const type of ['input','change'])f.addEventListener(type,()=>{if(remember.checked)saveProgress()});
 function fail(msg,target){el('error').textContent=msg;target.focus()}
 function edit(){
  el('draft').hidden=true;form.hidden=false;
  el('preview').textContent=el('feedback').textContent='';
  el('mail').removeAttribute('href');el('notes').focus()
 }
 el('edit').onclick=edit;
 form.onsubmit=e=>{
  e.preventDefault();el('error').textContent='';
  const results=controls.filter(([,s])=>s.value).map(([k,s])=>catalogue.labels[k]+' — '+s.selectedOptions[0].textContent);
  const diagramFeedback=field('diagrams')||field('diagramNotes');
  if(!results.length&&!diagramFeedback)return fail('Choose a check or give feedback on the diagrams.',controls[0][1]);
  if(!field('notes')&&!diagramFeedback)return fail('Please add a brief observation.',el('notes'));
  if(consent.checked&&!field('name'))return fail('Enter a public name or untick the permission box.',name);
  const subject='Volunteer review · '+l.id+' · '+l.version;
  const lines=[subject,l.title,l.path?source.href:'EE1-12-Offline.html','',...results,''];
  for(const [key,title] of [['where','Location'],['diagrams','Diagram assessment'],['diagramNotes','Diagram suggestions'],['notes','Findings'],['idea','Suggestion'],['gear','Equipment or software'],['level','Experience']]){
   if(field(key)&&!(key==='gear'&&el('gearLabel').hidden))lines.push(title+': '+field(key))
  }
  lines.push('',consent.checked?'Public name approved for lesson and register with work, edition and date: '+field('name'):'No public name permitted.');
  const report=lines.join('\n'),url=email(subject,report),complete=url.includes('&body=');
  el('preview').textContent=report;el('mail').href=url;
  el('mail').textContent=complete?'Open email draft':'Open addressed email (empty body)';
  el('instructions').textContent=complete?'Check the text below in your email app before sending.':'This report is long. Copy it or save the text file first, then paste or attach it to the addressed email.';
  form.hidden=true;el('draft').hidden=false;el('draftHeading').focus();
 };
 el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(el('preview').textContent);el('feedback').textContent='Copied. Paste the report into your email.'}
  catch{const range=document.createRange();range.selectNodeContents(el('preview'));const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);el('feedback').textContent='Report selected. Use Copy on your device or save the text file.'}
 };
 el('save').onclick=()=>{
  const a=document.createElement('a');a.download=l.id+'-'+l.version+'-review.txt';
  a.href=URL.createObjectURL(new Blob([el('preview').textContent],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 };
}
if(lesson)initialise(lesson);else el('warning').textContent='Choose a lesson from the review register above.';

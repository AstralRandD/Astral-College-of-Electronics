/* Astral College ENG-01. Original commentary and interactive teaching tools. */
(()=>{'use strict';
const {scenes,characters,links,themes,context}=TEMPEST_DATA,$=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function get(k,def){try{return JSON.parse(localStorage.getItem('astral-eng01-'+k))??def}catch(_){return def}}
function put(k,v){try{localStorage.setItem('astral-eng01-'+k,JSON.stringify(v));return true}catch(_){return false}}
let theatre=null;let scene=0,beat=0,view='compare',whole=false,tab='study',visited=new Set(get('visited',[])),bank=get('quotes',[]),answers={},currentTheme=0;
const opts=(values)=>values.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
function drawStage(){theatre?.draw()}function muteStage(){theatre?.mute()}
function switchTab(id){if(!document.getElementById(id)?.classList.contains('tab-pane'))return;tab=id;document.querySelectorAll('.tab-pane').forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===id));if(id==='characters')renderCharacters();if(id==='themes')renderTheme();if(id==='essay')renderBank();if(id==='director')drawStage();if(id!=='director')muteStage()}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));
const info=()=>scenes[scene],pass=()=>info().beats[beat];
function choose(s,b=0){const changed=tab!=='study';scene=Math.max(0,Math.min(scenes.length-1,s));beat=Math.max(0,Math.min(info().beats.length-1,b));whole=false;switchTab('study');renderReader();if(changed)$('study').scrollIntoView({block:'start'})}
function quoteMarkup(txt,gloss){
 const keys=Object.keys(gloss).sort((a,b)=>b.length-a.length);if(!keys.length)return esc(txt);
 const rx=new RegExp('(^|[^A-Za-z])('+keys.map(k=>k.replace(/[.*+?^$\x7B\x7D()|[\]\\]/g,'\\$&')).join('|')+')(?=$|[^A-Za-z])','gi');let out='',index=0;
 for(const m of txt.matchAll(rx)){const start=m.index+m[1].length;out+=esc(txt.slice(index,start));const word=m[2];out+='<button type="button" class="word" data-word="'+esc(word.toLowerCase())+'">'+esc(word)+'</button>';index=start+word.length}
 return out+esc(txt.slice(index));
}
function original(paras,gloss){return paras.map(p=>{
 const match=p.match(/^([A-Z][A-Z ,.'&-]{1,30})\.\n([\s\S]*)$/);
 return match?'<p><span class="speaker">'+esc(match[1])+'</span>'+quoteMarkup(match[2],gloss)+'</p>':'<p'+(p.trim().startsWith('[')?' class="stage-direction"':'')+'>'+quoteMarkup(p,gloss)+'</p>'
}).join('')}
function passageHTML(i){const s=info(),b=s.beats[i],p=s.paras.slice(b[0],s.beats[i+1]?.[0]??s.paras.length);return '<article class="passage"><h3>'+esc(s.ref+' · '+(i+1)+'  '+b[1])+'</h3><div class="panes '+(view==='compare'?'compare':'')+'">'+(['compare','original'].includes(view)?'<div class="original"><h4>Shakespeare · original text</h4>'+original(p,s.gloss)+'</div>':'')+(['compare','modern'].includes(view)?'<div class="interpretation"><h4>Modern English · what happens</h4><p>'+esc(b[2])+'</p></div>':'')+'</div>'+(['compare','critical'].includes(view)?'<div class="critique"><h4>Close reading · one interpretation</h4><blockquote>'+esc(b[4])+'</blockquote><p>'+esc(b[3])+'</p><button data-save="'+i+'">+ Save this quotation</button></div>':'')+'</article>'}
function renderReader(){
 theatre?.sync(scene);const s=info();$('advanced-box').hidden=$('study-depth').value!=='advanced';$('advanced-text').textContent=s.advanced;$('bookmark').textContent=bank.some(q=>q.ref===s.ref&&q.beat===beat)?'✓ Quotation saved':'+ Save quotation';visited.add(scene);put('visited',[...visited]);$('visited').textContent=visited.size+' of 10 sections visited';
 $('scene-list').innerHTML=scenes.map((q,i)=>'<button data-scene="'+i+'" aria-current="'+(scene===i)+'"><b>'+esc(q.ref)+'</b><span>'+esc(q.title)+'</span></button>').join('');
 $('scene-ref').textContent=s.ref==='Epilogue'?'Epilogue':'Act '+s.ref.split('.')[0]+' · Scene '+s.ref.split('.')[1];$('scene-title').textContent=s.title;$('scene-setting').textContent=s.setting;$('scene-overview').textContent=s.overview;
 $('beat-select').innerHTML=opts(s.beats.map((b,i)=>[i,(i+1)+'. '+b[1]]));$('beat-select').value=beat;
 $('full-scene').textContent=whole?'Show selected passage':'Show whole scene';$('full-scene').setAttribute('aria-pressed',whole);
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view));
 $('readings').innerHTML=(whole?s.beats.map((_,i)=>i):[beat]).map(passageHTML).join('');
 $('glossary').innerHTML=Object.entries(s.gloss).map(([w])=>'<button data-word="'+esc(w)+'">'+esc(w)+'</button>').join('');
 $('word-box').innerHTML='<b>Word notes</b> · Select a highlighted word in the original or a word below.';
 $('reading-position').textContent=whole?s.beats.length+' passages displayed':'Passage '+(beat+1)+' of '+s.beats.length;
 $('prev-beat').disabled=!beat;$('next-beat').disabled=beat===s.beats.length-1;$('prev-scene').disabled=!scene;$('next-scene').disabled=scene===scenes.length-1;
 $('quiz-question').textContent=s.question[0];
 $('quiz-options').innerHTML=s.question[1].map((q,i)=>'<button data-answer="'+i+'" class="'+(answers[scene]===i?(i===s.question[2]?'correct':'incorrect'):'')+'">'+esc(q)+'</button>').join('');
 $('quiz-feedback').textContent=answers[scene]===undefined?'':(answers[scene]===s.question[2]?'Correct. ':'Consider the scene again. ')+s.question[3];
}
function explain(w){const key=Object.keys(info().gloss).find(k=>k.toLowerCase()===w.toLowerCase());if(key){$('word-box').innerHTML='<b>'+esc(key)+'</b> · '+esc(info().gloss[key]);$('word-box').scrollIntoView({block:'nearest',behavior:'instant'})}}
function saveQuote(i){let s=info(),b=s.beats[i],item={ref:s.ref,beat:i,quote:b[4]};if(!bank.some(x=>x.ref===item.ref&&x.beat===item.beat)){bank.push(item);put('quotes',bank)}$('bookmark').textContent='✓ Quotation saved';renderBank()}
$('scene-list').onclick=e=>{let b=e.target.closest('[data-scene]');if(b)choose(+b.dataset.scene)};
$('study-depth').value=get('depth','alevel');$('study-depth').onchange=()=>{put('depth',$('study-depth').value);renderReader()};
$('beat-select').onchange=()=>{beat=+$('beat-select').value;whole=false;renderReader()};
$('full-scene').onclick=()=>{whole=!whole;renderReader()};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;renderReader()});
$('readings').onclick=e=>{let w=e.target.closest('[data-word]'),q=e.target.closest('[data-save]');if(w)explain(w.dataset.word);if(q)saveQuote(+q.dataset.save)};
$('glossary').onclick=e=>{let w=e.target.closest('[data-word]');if(w)explain(w.dataset.word)};
$('bookmark').onclick=()=>saveQuote(beat);
$('prev-beat').onclick=()=>{if(beat>0){beat--;whole=false;renderReader();$('reading-controls')?.scrollIntoView({block:'start'})}};
$('next-beat').onclick=()=>{if(beat<info().beats.length-1){beat++;whole=false;renderReader();$('readings').scrollIntoView({block:'start'})}};
$('prev-scene').onclick=()=>choose(scene-1);$('next-scene').onclick=()=>choose(scene+1);
$('quiz-options').onclick=e=>{let a=e.target.closest('[data-answer]');if(a){answers[scene]=+a.dataset.answer;renderReader()}};
$('character-scene').innerHTML=opts(scenes.map((s,i)=>[i,s.ref+' · '+s.title]));$('character-scene').value=1;
$('character-focus').innerHTML=opts(characters.map(c=>[c[0],c[0]]));
$('character-scene').onchange=$('character-focus').onchange=renderCharacters;
$('cast-list').innerHTML=characters.map(c=>'<button data-character="'+esc(c[0])+'"><b>'+esc(c[0])+'</b><br>'+esc(c[1])+'</button>').join('');
$('cast-list').onclick=e=>{const t=e.target.closest('[data-character]');if(t){$('character-focus').value=t.dataset.character;renderCharacters()}};
function relationData(n,limit){const map=new Map();for(const l of links){if(l[0]<=limit&&(l[1]===n||l[2]===n)){let other=l[1]===n?l[2]:l[1];map.set(other,{other,ref:l[0],label:l[3],evidence:l[4]})}}return [...map.values()]}
function renderCharacters(){let n=$('character-focus').value,limit=+$('character-scene').value,c=characters.find(x=>x[0]===n),d=relationData(n,limit);$('char-name').textContent=n;$('char-role').textContent=c[1];$('char-concern').textContent=c[2];
 $('char-links').innerHTML=d.length?d.map(r=>'<div class="char-link"><button data-character="'+esc(r.other)+'">'+esc(r.other)+'</button><b> · '+esc(r.label)+'</b><p>'+esc(r.evidence)+'</p><button data-ref="'+r.ref+'">Read '+esc(scenes[r.ref].ref)+' →</button></div>').join(''):'<p>No specific relationship is established in this chart by the selected scene. Advance the scene selector.</p>';
 const can=$('char-map'),ctx=can.getContext('2d'),w=740,h=430,cx=370,cy=207;
 const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#102832');bg.addColorStop(.56,'#1c4a4d');bg.addColorStop(1,'#102b37');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 const halo=ctx.createRadialGradient(cx,cy,4,cx,cy,285);halo.addColorStop(0,'#e4c77b25');halo.addColorStop(1,'#0b202900');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
 for(let k=0;k<38;k++){let x=(k*127)%w,y=(k*71)%h;ctx.beginPath();ctx.arc(x,y,k%5===0?1.5:1,0,Math.PI*2);ctx.fillStyle=k%3?'#cddbc82b':'#edd79a57';ctx.fill()}
 for(const rr of [90,174,257]){ctx.beginPath();ctx.ellipse(cx,cy,rr,rr*.56,0,0,Math.PI*2);ctx.strokeStyle=rr===257?'#d8c28b38':'#9fc7b72b';ctx.lineWidth=1;ctx.stroke()}
 const points=d.map((r,i)=>{let a=(i/Math.max(1,d.length))*Math.PI*2-Math.PI/2;return {r,x:cx+252*Math.cos(a),y:cy+144*Math.sin(a),a}});
 for(let i=0;i<points.length;i++){const p=points[i],bend=(i%2?1:-1)*24;ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo((cx+p.x)/2+bend*Math.cos(p.a+Math.PI/2),(cy+p.y)/2+bend*Math.sin(p.a+Math.PI/2),p.x,p.y);ctx.strokeStyle=i%2?'#8db9a78e':'#dec580a0';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fillStyle='#f3dba1';ctx.fill()}
 function node(label,relation,x,y,center){const ww=center?176:144,hh=center?62:58;ctx.shadowColor=center?'#e5c77b52':'#06161b88';ctx.shadowBlur=center?15:8;ctx.beginPath();ctx.roundRect(x-ww/2,y-hh/2,ww,hh,12);ctx.fillStyle=center?'#ead8ad':'#214f54';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=center?'#fff0c6':'#7db3a3';ctx.stroke();ctx.shadowBlur=0;ctx.textAlign='center';ctx.fillStyle=center?'#18393c':'#f6efdf';ctx.font='750 15px system-ui';ctx.fillText(label,x,y-2);if(!center&&relation){ctx.fillStyle='#dcc793';ctx.font='600 10px system-ui';ctx.fillText(relation.length>22?relation.slice(0,21)+'…':relation,x,y+16)}if(center){ctx.fillStyle='#57736b';ctx.font='700 10px system-ui';ctx.fillText('FOCUS CHARACTER',x,y+17)}}
 for(const p of points)node(p.r.other,p.r.label,p.x,p.y,false);node(n,'',cx,cy,true);
 if(!d.length){ctx.textAlign='center';ctx.fillStyle='#e8dec4';ctx.font='600 14px system-ui';ctx.fillText('No relationship is established by this scene.',cx,cy+69)}
 ctx.fillStyle='#cfddcb';ctx.textAlign='left';ctx.font='650 11px system-ui';ctx.fillText('RELATIONSHIPS VISIBLE IN THE PLAY SO FAR',20,401);ctx.textAlign='right';ctx.fillStyle='#dcc795';ctx.fillText(String(d.length).padStart(2,'0')+' CONNECTION'+(d.length===1?'':'S'),720,401);
 $('char-caption').textContent='Relationships visible by '+scenes[limit].ref+' · '+d.length+' connections. The side panel supplies evidence.';can.setAttribute('aria-label',n+' connected with '+d.map(x=>x.other).join(', '));
}
$('char-links').onclick=e=>{let b=e.target.closest('[data-character],[data-ref]');if(!b)return;if(b.dataset.character){$('character-focus').value=b.dataset.character;renderCharacters()}else choose(+b.dataset.ref)};
$('theme-picker').innerHTML=themes.map((t,i)=>'<button data-theme="'+i+'">'+esc(t[0])+'</button>').join('');
$('theme-picker').onclick=e=>{let t=e.target.closest('[data-theme]');if(t){currentTheme=+t.dataset.theme;renderTheme()}};
function renderTheme(){const t=themes[currentTheme];document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.theme===currentTheme));$('theme-detail').innerHTML='<article class="theme-detail"><h2>'+esc(t[1])+'</h2><div class="opposing"><article><h3>One reading</h3><p>'+esc(t[2])+'</p></article><article><h3>Another reading</h3><p>'+esc(t[3])+'</p></article></div><h3>Test both against the text</h3><div class="theme-links">'+t[4].map(([s,b])=>'<button data-s="'+s+'" data-b="'+b+'"><b>'+esc(scenes[s].ref+' · '+scenes[s].beats[b][1])+'</b><br>'+esc(scenes[s].beats[b][4])+'</button>').join('')+'</div><p class="note"><b>Your investigation:</b> '+esc(t[5])+'</p></article>'}
$('theme-detail').onclick=e=>{let b=e.target.closest('[data-s]');if(b)choose(+b.dataset.s,+b.dataset.b)};
$('context-grid').innerHTML=context.map(c=>'<article class="context-card"><h3>'+esc(c[0])+'</h3><p>'+esc(c[1])+'</p><a href="'+esc(c[3])+'">'+esc(c[2])+' ↗</a></article>').join('');
const questions=["How does Shakespeare explore the difference between authority and power?","To what extent is Prospero a sympathetic character?","Explore the representation of freedom in The Tempest.","How does Shakespeare use music and magic to influence the audience?","Explore Shakespeare's presentation of Caliban.","How far does the ending resolve the play's conflicts?","Explore the relationship between love and political reconciliation."];
$('essay-prompt').innerHTML=opts(questions.map((q,i)=>[i,q]));const fields=['essay-prompt','essay-claim','essay-evidence','essay-counter','essay-judgement'];for(const k of fields){$(k).value=get(k,$(k).value);$(k).addEventListener('input',()=>put(k,$(k).value))}
const coreQuotes=[[0,1],[1,4],[1,5],[2,4],[5,2],[7,2],[8,0],[8,5],[9,0]].map(([s,b])=>({ref:scenes[s].ref,beat:b,quote:scenes[s].beats[b][4]}));
function renderBank(){let list=[...bank,...coreQuotes.filter(x=>!bank.some(y=>y.ref===x.ref&&y.beat===x.beat))];$('quote-bank').innerHTML=list.map((q,i)=>'<div class="quote-row"><q>'+esc(q.quote)+'</q><span class="small">'+esc(q.ref)+' · study passage '+(q.beat+1)+'</span><div class="row"><button data-add="'+i+'">Use in evidence</button><button data-read="'+i+'">Read context</button></div></div>').join('');$('quote-bank').onclick=e=>{let b=e.target.closest('[data-add],[data-read]');if(!b)return;let q=list[+(b.dataset.add??b.dataset.read)];if(b.dataset.add!==undefined){$('essay-evidence').value+=($('essay-evidence').value?'\n':'')+'“'+q.quote.replace(/\n/g,' / ')+'” ('+q.ref+'). ';put('essay-evidence',$('essay-evidence').value);$('essay-evidence').focus()}else choose(scenes.findIndex(s=>s.ref===q.ref),q.beat)}}
$('essay-check').onclick=()=>{let names=[['essay-claim','a direct argument'],['essay-evidence','specific evidence and analysis'],['essay-counter','a credible counter-reading'],['essay-judgement','a reasoned judgement']],missing=names.filter(([id])=>!$(id).value.trim()).map(x=>x[1]);$('essay-feedback').textContent=missing.length?'Add '+missing.join(', ')+'. This is a structure check, not an assessment of your interpretation.':'All four structural elements are present. Now check that each quotation is accurate, your analysis explains the language and dramatic method, and your judgement answers the question. This is not an automated grade.'};
$('essay-export').onclick=()=>{let text='Astral College · ENG-01\n'+questions[+$('essay-prompt').value]+'\n\n'+[['Argument','essay-claim'],['Evidence','essay-evidence'],['Counter-reading','essay-counter'],['Judgement','essay-judgement']].map(([name,id])=>name+'\n'+$(id).value).join('\n\n')+'\n\n'+(theatre?.notes()||'');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='Tempest-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};

// The illustrated journey and the Director's Laboratory track the reader's scene.
theatre=createTempestTheatre({scenes,$,get,put,isDirector:()=>tab==='director',onNavigate:(i,direct,scroll=false,b=0)=>{
 scene=Math.max(0,Math.min(scenes.length-1,i));beat=Math.max(0,Math.min(info().beats.length-1,b));whole=false;renderReader();switchTab(direct?'director':'study');if(scroll)$(direct?'director':'study').scrollIntoView({block:'start'});
}});
$('film').addEventListener('click',e=>{const b=e.target.closest('[data-film-scene]');if(b)choose(+b.dataset.filmScene,+b.dataset.filmBeat)});
$('film-direct-sound').onclick=()=>{scene=5;beat=2;whole=false;renderReader();switchTab('director');$('director').scrollIntoView({block:'start'})};
renderReader();renderCharacters();renderTheme();renderBank();drawStage();
})();
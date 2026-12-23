/* Astral College ENG-01. Original commentary and interactive teaching tools. */
(()=>{'use strict';
const {scenes,characters,links,themes,context}=TEMPEST_DATA,$=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function get(k,def){try{return JSON.parse(localStorage.getItem('astral-eng01-'+k))??def}catch(_){return def}}
function put(k,v){try{localStorage.setItem('astral-eng01-'+k,JSON.stringify(v));return true}catch(_){return false}}
let scene=0,beat=0,view='compare',whole=false,tab='study',visited=new Set(get('visited',[])),bank=get('quotes',[]),answers={},currentTheme=0;
const opts=(values)=>values.map(([value,label])=>'<option value="'+esc(value)+'">'+esc(label)+'</option>').join('');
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
 const s=info();$('advanced-box').hidden=$('study-depth').value!=='advanced';$('advanced-text').textContent=s.advanced;$('bookmark').textContent=bank.some(q=>q.ref===s.ref&&q.beat===beat)?'✓ Quotation saved':'+ Save quotation';visited.add(scene);put('visited',[...visited]);$('visited').textContent=visited.size+' of 10 sections visited';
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
 const can=$('char-map'),ctx=can.getContext('2d');ctx.fillStyle='#102e39';ctx.fillRect(0,0,740,430);
 const points=d.map((r,i)=>{let a=(i/Math.max(1,d.length))*Math.PI*2-Math.PI/2;return {r,x:370+260*Math.cos(a),y:215+153*Math.sin(a)}});
 ctx.strokeStyle='#9dbbaa';ctx.lineWidth=2;for(const p of points){ctx.beginPath();ctx.moveTo(370,215);ctx.lineTo(p.x,p.y);ctx.stroke()}
 function node(label,x,y,center){ctx.fillStyle=center?'#e6c582':'#27615e';ctx.strokeStyle=center?'#ffdea0':'#76a99d';ctx.beginPath();ctx.roundRect(x-70,y-23,140,46,10);ctx.fill();ctx.stroke();ctx.fillStyle=center?'#183e40':'#f7efdf';ctx.font='600 15px system-ui';ctx.textAlign='center';ctx.fillText(label,x,y+5)}
 for(const p of points)node(p.r.other,p.x,p.y,false);node(n,370,215,true);$('char-caption').textContent='Relationships visible by '+scenes[limit].ref+' · '+d.length+' connections. The side panel supplies evidence.';can.setAttribute('aria-label',n+' connected with '+d.map(x=>x.other).join(', '));
}
$('char-links').onclick=e=>{let b=e.target.closest('[data-character],[data-ref]');if(!b)return;if(b.dataset.character){$('character-focus').value=b.dataset.character;renderCharacters()}else choose(+b.dataset.ref)};
$('theme-picker').innerHTML=themes.map((t,i)=>'<button data-theme="'+i+'">'+esc(t[0])+'</button>').join('');
$('theme-picker').onclick=e=>{let t=e.target.closest('[data-theme]');if(t){currentTheme=+t.dataset.theme;renderTheme()}};
function renderTheme(){const t=themes[currentTheme];document.querySelectorAll('[data-theme]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.theme===currentTheme));$('theme-detail').innerHTML='<article class="theme-detail"><h2>'+esc(t[1])+'</h2><div class="opposing"><article><h3>One reading</h3><p>'+esc(t[2])+'</p></article><article><h3>Another reading</h3><p>'+esc(t[3])+'</p></article></div><h3>Test both against the text</h3><div class="theme-links">'+t[4].map(([s,b])=>'<button data-s="'+s+'" data-b="'+b+'"><b>'+esc(scenes[s].ref+' · '+scenes[s].beats[b][1])+'</b><br>'+esc(scenes[s].beats[b][4])+'</button>').join('')+'</div><p class="note"><b>Your investigation:</b> '+esc(t[5])+'</p></article>'}
$('theme-detail').onclick=e=>{let b=e.target.closest('[data-s]');if(b)choose(+b.dataset.s,+b.dataset.b)};
$('context-grid').innerHTML=context.map(c=>'<article class="context-card"><h3>'+esc(c[0])+'</h3><p>'+esc(c[1])+'</p><a href="'+esc(c[3])+'">'+esc(c[2])+' ↗</a></article>').join('');
const questions=["How does Shakespeare explore the difference between authority and power?","To what extent is Prospero a sympathetic character?","Explore the representation of freedom in The Tempest.","How does Shakespeare use music and magic to influence the audience?","Explore Shakespeare's presentation of Caliban.","How far does the ending resolve the play's conflicts?","Explore the relationship between love and political reconciliation."];
$('essay-prompt').innerHTML=opts(questions.map((q,i)=>[i,q]));const fields=['essay-prompt','essay-claim','essay-evidence','essay-counter','essay-judgement','director-notes'];for(const k of fields){$(k).value=get(k,$(k).value);$(k).addEventListener('input',()=>put(k,$(k).value))}
const coreQuotes=[[0,1],[1,4],[1,5],[2,4],[5,2],[7,2],[8,0],[8,5],[9,0]].map(([s,b])=>({ref:scenes[s].ref,beat:b,quote:scenes[s].beats[b][4]}));
function renderBank(){let list=[...bank,...coreQuotes.filter(x=>!bank.some(y=>y.ref===x.ref&&y.beat===x.beat))];$('quote-bank').innerHTML=list.map((q,i)=>'<div class="quote-row"><q>'+esc(q.quote)+'</q><span class="small">'+esc(q.ref)+' · study passage '+(q.beat+1)+'</span><div class="row"><button data-add="'+i+'">Use in evidence</button><button data-read="'+i+'">Read context</button></div></div>').join('');$('quote-bank').onclick=e=>{let b=e.target.closest('[data-add],[data-read]');if(!b)return;let q=list[+(b.dataset.add??b.dataset.read)];if(b.dataset.add!==undefined){$('essay-evidence').value+=($('essay-evidence').value?'\n':'')+'“'+q.quote.replace(/\n/g,' / ')+'” ('+q.ref+'). ';put('essay-evidence',$('essay-evidence').value);$('essay-evidence').focus()}else choose(scenes.findIndex(s=>s.ref===q.ref),q.beat)}}
$('essay-check').onclick=()=>{let names=[['essay-claim','a direct argument'],['essay-evidence','specific evidence and analysis'],['essay-counter','a credible counter-reading'],['essay-judgement','a reasoned judgement']],missing=names.filter(([id])=>!$(id).value.trim()).map(x=>x[1]);$('essay-feedback').textContent=missing.length?'Add '+missing.join(', ')+'. This is a structure check, not an assessment of your interpretation.':'All four structural elements are present. Now check that each quotation is accurate, your analysis explains the language and dramatic method, and your judgement answers the question. This is not an automated grade.'};
$('essay-export').onclick=()=>{let text='Astral College · ENG-01\n'+questions[+$('essay-prompt').value]+'\n\n'+[['Argument','essay-claim'],['Evidence','essay-evidence'],['Counter-reading','essay-counter'],['Judgement','essay-judgement'],['Production note','director-notes']].map(([name,id])=>name+'\n'+$(id).value).join('\n\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='Tempest-study-notes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
$('save-director').onclick=()=>{$('director-feedback').textContent=put('director-notes',$('director-notes').value)?'Production note saved in this browser.':'Local storage is unavailable; use Export in the essay workshop to keep your work.'};

// Theatre workshop: original canvas set and browser-only sound synthesis.
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;$('stage-motion').checked=!reduce;
function paintSea(c,w,h,storm,time,light='cold',blocking='crew',focus=.85,costume='period',hero=false){
 const poly=(pts,color)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill()};
 const line=(pts,color,th=2)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=th;c.lineCap='round';c.stroke()};
 const ell=(x,y,rx,ry,col)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const text=(txt,x,y,size=18,col='#fff9de')=>{c.fillStyle=col;c.textAlign='center';c.font='600 '+size+'px system-ui';c.fillText(txt,x,y)};
 c.save();c.scale(w/900,h/510);let sky=c.createLinearGradient(0,0,0,510);sky.addColorStop(0,light==='warm'?'#493933':light==='neutral'?'#324951':'#101f35');sky.addColorStop(1,light==='warm'?'#ac7752':'#437c89');c.fillStyle=sky;c.fillRect(0,0,900,510);
 // Backdrop, distant island, stage water.
 ell(735,103,40,40,'#d9e7db');for(let i=0;i<8;i++)ell(50+i*114,88+(i%3)*31,120,36,'#263c4b99');
 poly([[490,292],[560,248],[610,266],[676,205],[737,246],[794,228],[900,284],[900,386],[490,386]],'#142f38');
 for(let k=0;k<7;k++){const y=269+k*41;let points=[[0,510]];for(let x=-10;x<=910;x+=13)points.push([x,y+Math.sin(x*.018+time*(.5+k*.09)+k*1.14)*(5+storm*(12+k*1.7))]);points.push([900,510]);poly(points,['#1a485c','#1d5160','#245d6c','#1b4255','#275e70','#184052','#0b303d'][k]);for(let i=0;i<4;i++){let x=(i*247+k*75+time*18)%940-20;line([[x,y+12],[x+70,y+12+Math.sin(i+k)*7]],'#d7e9df66',3)}}
 if(hero){
  c.save();c.translate(345,305);c.rotate(-.13);poly([[-203,-5],[205,-18],[155,58],[-123,72]],'#493a37');poly([[-184,7],[173,-7],[155,15],[-154,22]],'#b09469');
  line([[0,-10],[0,-233]],'#c1a075',11);line([[-104,-168],[106,-168]],'#ae926d',7);
  poly([[-8,-225],[-128,-169],[-82,-56],[-8,-45]],'#ddd0b2');poly([[8,-221],[120,-169],[81,-62],[8,-46]],'#b9c3b7');line([[-176,0],[0,-228],[180,-10]],'#baa88a',2);line([[-100,-169],[-151,0]],'#baa88a',2);
  c.restore();for(let i=0;i<90;i++){let x=(i*97.31)%900,y=(i*53.91)%510;line([[x,y],[x-18,y+34]],'#dbeae248',1.2)}c.restore();return;
 }
 // Proscenium arch and ship's raised deck, deliberately stage-like.
 poly([[0,0],[900,0],[900,44],[0,44]],'#341e29');poly([[0,0],[71,0],[46,322],[0,412]],'#6a343c');poly([[900,0],[829,0],[854,322],[900,412]],'#6a343c');
 for(let i=0;i<6;i++){line([[9+i*8,0],[9+i*5,340]],'#a0575355',4);line([[890-i*8,0],[891-i*5,340]],'#a0575355',4)}
 c.save();const sway=(Math.sin(time*.9)*.025)*storm;c.translate(450,298);c.rotate(sway);c.translate(-450,-298);
 poly([[77,331],[823,322],[878,421],[24,421]],'#805e45');for(let i=0;i<8;i++)line([[70-i*5,341+i*10],[829+i*5,331+i*10]],'#b48b5d',2);poly([[25,423],[876,423],[900,510],[0,510]],'#39312e');line([[70,311],[830,303]],'#987957',9);for(let x=85;x<835;x+=68)line([[x,308],[x,331]],'#a9835f',5);
 line([[460,324],[460,61]],'#a28a6a',12);line([[290,135],[642,135]],'#a28a6a',7);poly([[304,139],[452,76],[452,236],[348,252]],'#c2bda888');poly([[468,76],[627,139],[595,245],[468,233]],'#b8b8a288');line([[118,312],[460,66],[780,312]],'#e3cba274',2);
 const positions=blocking==='crew'?[['Boatswain',390,391,1.1],['Alonso',580,365,.85],['Antonio',656,369,.78],['Gonzalo',733,374,.78]]:blocking==='court'?[['Boatswain',215,374,.78],['Alonso',470,398,1.09],['Antonio',568,371,.83],['Gonzalo',638,368,.78]]:[['Boatswain',275,392,1],['Alonso',580,390,1],['Antonio',667,373,.83],['Gonzalo',746,368,.78]];
 const spotX=positions[0][1]*focus+positions[1][1]*(1-focus),g=c.createRadialGradient(spotX,307,10,spotX,307,175);g.addColorStop(0,light==='warm'?'#ffcd7955':'#e5f3ff55');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(40,150,820,270);
 function actor(name,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);let sailor=name==='Boatswain',king=name==='Alonso',color=costume==='modern'?(sailor?'#d59043':'#23343c'):(sailor?'#a2a281':king?'#a74c48':'#497986');let face='#cfa486';
  line([[-10,-38],[-17,0],[0,0]],'#26353a',10);line([[10,-38],[20,0],[34,0]],'#26353a',10);
  poly([[-24,-96],[24,-96],[28,-31],[-28,-31]],color);ell(0,-113,14,17,face);poly([[-16,-126],[16,-126],[20,-133],[-19,-133]],sailor?'#626e67':king&&costume==='period'?'#e9c478':'#3d3840');if(king&&costume==='period')poly([[-16,-128],[-19,-145],[-7,-137],[0,-151],[8,-137],[18,-145],[16,-128]],'#e8b85f');
  line([[-20,-93],[-40,-73],[-48,-88]],color,12);line([[20,-93],[41,-80],[sailor?69:42,sailor?-105:-63]],color,12);if(sailor)line([[68,-105],[89,-111]],'#d2b88e',6);if(!sailor&&costume==='period')line([[-17,-88],[15,-88]],'#d1b27b',4);c.restore();text(name,x,y+27,15)
 }
 positions.forEach(x=>actor(...x));c.restore();
 for(let i=0;i<Math.round(storm*75);i++){let x=(i*97.31+time*62)%900,y=(i*53.91+time*53)%405;line([[x,y],[x-13-storm*14,y+22]],'#dbeae24a',1.2)}
 text('ACT I · SCENE I',450,29,15,'#e5d0b3');c.restore()
}
const hero=$('hero-art');paintSea(hero.getContext('2d'),hero.width,hero.height,.78,0,'cold','crew',.85,'period',true);
let stageTime=0,lastFrame=0,audioCtx=null,master=null,windGain=null,windNode=null,windFilter=null,soundOn=false,thunders=new Set(),audioPending=false;
function controls(){return {storm:+$('stage-storm').value/100,focus:+$('stage-focus').value/100,light:$('stage-light').value,block:$('stage-block').value,costume:$('stage-costume').value,volume:+$('stage-volume').value/100}}
function drawStage(){const s=controls(),ca=$('stage-canvas');paintSea(ca.getContext('2d'),ca.width,ca.height,s.storm,stageTime,s.light,s.block,s.focus,s.costume);
 $('storm-out').textContent=Math.round(s.storm*100)+'%';$('focus-out').textContent=Math.round(s.focus*100)+'%';$('vol-out').textContent=Math.round(s.volume*100)+'%';
 const t={crew:'The Boatswain occupies the foreground. Is his command reassuring, insolent, or both?',court:'The king has visual prominence. Does this reinforce his rank or make his practical helplessness more striking?',split:'The working crew and court face one another. Does the division suggest conflict between rank and expertise?'}[s.block];$('stage-description').textContent=t;$('stage-question').textContent=t+' What effect do the light and storm have on the audience’s sympathy?';
}
function animate(t){if(tab==='director'&&$('stage-motion').checked&&t-lastFrame>33){stageTime+=Math.min(.1,(t-lastFrame)/1000);drawStage();lastFrame=t}requestAnimationFrame(animate)}
for(const k of ['stage-storm','stage-focus','stage-light','stage-block','stage-costume','stage-volume','stage-motion'])$(k).addEventListener('input',()=>{drawStage();audioLevels()});
const presets={crew:['cold',65,85,'crew','period'],court:['warm',25,20,'court','period'],chaos:['neutral',95,45,'split','modern']};
document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{let p=presets[b.dataset.preset];['stage-light','stage-storm','stage-focus','stage-block','stage-costume'].forEach((k,i)=>$(k).value=p[i]);drawStage();audioLevels()});
function noiseBuffer(seconds){let b=audioCtx.createBuffer(1,Math.floor(audioCtx.sampleRate*seconds),audioCtx.sampleRate),d=b.getChannelData(0),prev=0;for(let i=0;i<d.length;i++){prev=.96*prev+.04*(Math.random()*2-1);d[i]=prev*4}return b}
function audioLevels(){if(!audioCtx)return;let s=controls(),now=audioCtx.currentTime;master.gain.setTargetAtTime(soundOn&&tab==='director'&&!document.hidden?s.volume*.28:0,now,.04);windGain.gain.setTargetAtTime(.02+s.storm*.32,now,.15);windFilter.frequency.setTargetAtTime(100+s.storm*450,now,.15)}
function muteStage(){soundOn=false;if(audioCtx)audioLevels();$('stage-sound').textContent='Enable sound';$('stage-sound').setAttribute('aria-pressed','false');$('stage-thunder').disabled=true;$('stage-status').textContent='Sound off. No flashing lights.'}
$('stage-sound').onclick=async()=>{if(audioPending)return;if(soundOn){muteStage();return}audioPending=true;try{if(!audioCtx){let Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Web Audio unavailable');audioCtx=new Audio();master=audioCtx.createGain();master.gain.value=0;master.connect(audioCtx.destination);windGain=audioCtx.createGain();windFilter=audioCtx.createBiquadFilter();windFilter.type='lowpass';windNode=audioCtx.createBufferSource();windNode.buffer=noiseBuffer(4);windNode.loop=true;windNode.connect(windFilter);windFilter.connect(windGain);windGain.connect(master);windNode.start()}await audioCtx.resume();if(tab!=='director'){muteStage();return}soundOn=true;$('stage-sound').textContent='Mute sound';$('stage-sound').setAttribute('aria-pressed','true');$('stage-thunder').disabled=false;$('stage-status').textContent='Wind sound running. Thunder is optional.';audioLevels()}catch(e){muteStage();$('stage-status').textContent='Sound unavailable in this browser.'}finally{audioPending=false}};
$('stage-thunder').onclick=()=>{if(!soundOn||!audioCtx||thunders.size>=3)return;const n=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter(),g=audioCtx.createGain(),now=audioCtx.currentTime;n.buffer=noiseBuffer(2.4);f.type='lowpass';f.frequency.value=170;g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.8,now+.15);g.gain.exponentialRampToValueAtTime(.001,now+2.3);n.connect(f);f.connect(g);g.connect(master);n.start();n.stop(now+2.4);thunders.add(n);n.onended=()=>{thunders.delete(n);n.disconnect();f.disconnect();g.disconnect()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)muteStage()});window.addEventListener('pagehide',muteStage);
renderReader();renderCharacters();renderTheme();renderBank();drawStage();requestAnimationFrame(animate);
})();
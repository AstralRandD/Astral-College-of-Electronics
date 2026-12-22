'use strict'
const $=id=>document.getElementById(id)
const tunes=[
 {beats:4,credit:'Beethoven · Ode to Joy · eight-bar arrangement',
 bars:['3345','5432','1123','322','3345','5432','1123','211'],chords:['1155','1515','1151','1555','1155','1515','1151','5111']},
 {beats:3,credit:'Astral College · The Walderton Waltz',
 bars:['135','643','235','42','135','641','254','1'],chords:['111','444','555','555','111','444','555','111']}]
const keys={C:[60,0,0],G:[55,-3,1],D:[62,1,2],F:[65,3,-1],'B♭':[58,-1,-2]}
const pitch=d=>keys[$('key').value][0]+[0,2,4,5,7,9,11][d-1]
function noteName(n){return (keys[$('key').value][2]<0?'C D♭ D E♭ E F G♭ G A♭ A B♭':'C C♯ D D♯ E F F♯ G G♯ A A♯ B').split(' ')[n%12]}
const voices=[['Piano',0],['Flute',73],['Guitar',24],['Strings',48],['Acoustic bass',32],['Clarinet',71]]
const parts=['Melody','Chords','Bass']
parts.forEach((label,i)=>{
 $('parts').insertAdjacentHTML('beforeend','<div class="part"><div class="row"><label><input type="checkbox" checked id="on'+i+'">'+label+'</label><output id="vol'+i+'"></output></div><select aria-label="'+label+' instrument" id="voice'+i+'"></select><input aria-label="'+label+' volume" type="range" min="0" max="100" value="'+[78,48,60][i]+'" id="level'+i+'"></div>')
 voices.forEach(([v])=>$('voice'+i).add(new Option(v)))
 $('voice'+i).selectedIndex=[1,0,4][i]
 $('level'+i).oninput=()=>{$('vol'+i).textContent=$('level'+i).value+'%';volume(i)}
 $('voice'+i).onchange=()=>{silence(i);program(i)}
 $('on'+i).onchange=()=>{if(!$('on'+i).checked)silence(i)}
})
for(let i=1;i<=8;i++)for(let k of ['first','last'])$(k).add(new Option(i,i))
$('last').value=8
let song,notes=[],tick=0,playing=false,paused=false,timer,ctx,access,out=null,next=0,active=[],shown=-1
const startTick=()=>2*song.beats*($('first').value-1),endTick=()=>2*song.beats*$('last').value
function arrange(){
 song=tunes[$('piece').selectedIndex];notes=[]
 song.bars.forEach((bar,i)=>{
 let t=0
 let lens=bar.length===song.beats?[...bar].map(()=>2):song.beats===4?[3,1,4]:bar.length===2?[2,4]:[6]
 ;[...bar].forEach((v,j)=>{notes.push({bar:i,t,len:lens[j],d:+v,n:pitch(+v),at:2*song.beats*i+t});t+=lens[j]})
 })
 $('dots').innerHTML='<i></i>'.repeat(song.beats)
 $('credit').textContent=song.credit
 drawScore();keyboard();idle()
}
function text(x,y,s,size=13,c='#263e3c'){return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+s+'</text>'}
const path=(d,style='')=>'<path d="'+d+'" fill="none" '+style+'/>'
function system(start,num){
 const [root,offset,sig]=keys[$('key').value],w=170,base=94
 let html='',right=base+w*num
 for(let y=42;y<=82;y+=10)html+=path('M4 '+y+'H'+right,'class="staff"')
 html+='<g stroke="#183a3b" stroke-width="2.6">'+path('M24 76 C10 68 30 50 36 67 C42 88 9 90 10 69 C11 54 38 43 26 22 C11 36 32 76 29 91 C27 101 15 99 17 91')+'<circle cx="18" cy="92" r="2.5"/></g>'
 for(let k=0;k<Math.abs(sig);k++)html+=text(46+10*k,(sig>0?[49,64]:[69,54])[k],sig>0?'♯':'♭',22)
 html+=text(76,59,song.beats,20)+text(76,79,4,20)
 for(let i=start;i<start+num;i++){
 let x=base+(i-start)*w
 html+='<g data-bar="'+i+'"><rect class="tint" x="'+x+'" y="2" width="'+w+'" height="123" rx="5" fill="transparent" opacity=".48"/>'+text(x+6,16,i+1,11,'#856446')+path('M'+x+' 42v40','class="staff"')
 let xx=t=>x+16+t*(w-12)/(song.beats*2)
 ;[...song.chords[i]].forEach((v,j)=>{if(!j||v!==song.chords[i][j-1])html+=text(xx(j*2)+4,29,noteName(pitch(+v)),15,'#106553')})
 for(let n of notes.filter(n=>n.bar===i)){
 let X=xx(n.t),Y=92-5*(offset+n.d-1),up=Y>62
 html+='<g class="note" data-note="'+n.at+'" transform="translate('+X+' '+Y+')" fill="#193537" stroke="#193537">'
 for(let y=92;y<=Y;y+=10)html+=path('M-10 '+(y-Y)+'h20')
 for(let y=32;y>=Y;y-=10)html+=path('M-10 '+(y-Y)+'h20')
 html+='<ellipse rx="5.8" ry="4" transform="rotate(-19)" stroke-width="1.6" '+(n.len>=4?'fill="#fffdf4"':'')+'/>'
 html+='<g transform="scale('+(up?1:-1)+')">'+path('M5 -1V-29','stroke-width="1.6"')+(n.len===1?path('M5 -29q13 9 7 19','stroke-width="2.4"'):'')+'</g>'
 if(n.len===3||n.len===6)html+='<circle cx="11" cy="'+(Y%10===2?-4:0)+'" r="1.6"/>'
 html+='</g>'
 if($('names').checked)html+=text(X,121,noteName(n.n),12,'#42605a')
 }
 html+='</g>'
 }
 html+=path('M'+right+' 42v40'+(start+num===8?'m-4 0v-40':''),'stroke="#1b4541" stroke-width="1.6"')
 return '<svg viewBox="0 0 '+(right+3)+' 128" aria-hidden="true">'+html+'<path class="cursor" stroke="#bf5b2b" stroke-width="2"/></svg>'
}
function drawScore(){
 $('score').innerHTML=[2,4].map(num=>'<div class="system">'+Array.from({length:8/num},(_,i)=>system(i*num,num)).join('')+'</div>').join('')
 $('score').setAttribute('aria-label',song.bars.map((_,i)=>'Bar '+(i+1)+' '+notes.filter(n=>n.bar===i).map(n=>noteName(n.n)).join(' ')).join('. '))
 $('score').setAttribute('role','img');shown=-1
}
$('score').onclick=e=>{
 let g=e.target.closest('[data-bar]');if(!g)return
 $('first').value=+g.dataset.bar+1;$('first').onchange()
}
function keyboard(){
 let white='',black='',k=0
 for(let n=36;n<=84;n++){
 let dark=[1,3,6,8,10].includes(n%12),x=k*24-(dark?7:0)
 let r='<rect data-key="'+n+'" x="'+x+'" y="0" width="'+(dark?14:23)+'" height="'+(dark?43:70)+'" rx="2" fill="'+(dark?'#112832':'#faf5e7')+'" stroke="#0e3436" stroke-width=".7"/>'
 if(dark)black+=r
 else{white+=r+(n%12===0?text(x+11,63,'C'+(n/12-1),9):'');k++}
 }
 $('keys').innerHTML='<svg viewBox="0 0 '+(24*k)+' 71" role="img" aria-label="Keyboard from C2 to C6">'+white+black+'</svg>'
}
function harmony(t){
 let bar=Math.floor(t/(2*song.beats)),beat=Math.floor(t/2)%song.beats
 let d=+song.chords[bar][beat],root=pitch(d)
 let triad=[root,root+4,root+7].map(n=>n>=pitch(1)+10?n-12:n).map(n=>n-12)
 let bass=root-24;if(bass<36)bass+=12
 if(triad.includes(bass))triad=triad.map(n=>n+12)
 return {bar,beat,d,root,triad,bass}
}
function paint(t){
 let {bar,beat,root,triad,bass}=harmony(t),n=notes.find(z=>z.at<=t&&t<z.at+z.len)
 $('status').textContent='Bar '+(bar+1)+' / 8 · Beat '+(beat+1)
 $('chord').textContent='Chord '+noteName(root)
 $('note').textContent='Melody '+noteName(n.n)+(Math.floor(n.n/12)-1)
 for(let el of $('score').querySelectorAll('[data-note]'))el.classList.toggle('now',+el.dataset.note===n.at)
 for(let el of $('score').querySelectorAll('[data-bar]')){
 let on=+el.dataset.bar===bar;el.classList.toggle('active',on)
 if(on){let x=+el.firstChild.getAttribute('x')+8+(t%(song.beats*2))*158/(song.beats*2)
 el.ownerSVGElement.querySelector('.cursor').setAttribute('d','M'+x+' 34V107')}
 }
 for(let el of $('score').querySelectorAll('svg'))if(!el.querySelector('.active'))el.querySelector('.cursor').removeAttribute('d')
 for(let el of $('keys').querySelectorAll('rect')){
 let v=+el.dataset.key
 el.style.fill=v===n.n?'#ffc15f':($('on1').checked&&triad.includes(v)&&(song.beats===4||beat>0)||$('on2').checked&&v===bass)?'#57c8b3':''
 }
 shown=t
}
const level=i=>+$('level'+i).value/100
const voice=i=>$('voice'+i).selectedIndex
function send(data){
 if(out&&out.state==='connected')try{out.send(data)}catch(e){$('message').textContent='MIDI send failed. Stop and check the selected interface.'}
}
function program(i){send([192+i,voices[voice(i)][1]]);volume(i)}
function volume(i){send([176+i,7,Math.round(109*level(i))])}
function release(v){
 if(v.midi)send([128+v.i,v.n,0])
 else if(ctx){
 let t=ctx.currentTime
 v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(0,t,.009)
 v.oscs.forEach(o=>o.stop(t+.06))
 }
}
function silence(i){
 active=active.filter(v=>{if(i!==undefined&&v.i!==i)return true;release(v);return false})
}
function tone(i,n,len,amp=1){
 if(i>=0&&(!$('on'+i).checked||!level(i)))return
 let v={i,n,len,midi:i>=0&&!!out}
 if(v.midi)send([144+i,n,Math.round(92*amp)])
 else{
 const k=i<0?-1:voice(i),t=ctx.currentTime,frequency=440*2**((n-69)/12)
 const harmonics=k<0?[1]:[[1,.43,.2,.09],[1,.08,.025],[1,.55,.25,.13],[1,.5,.28,.18,.08],[1,.5,.17],[1,.04,.41,.03,.16]][k]
 let g=ctx.createGain(),a=k<0?.093:level(i)*amp*[.13,.09,.1][i],attack=k===3?.055:k===1?.026:.005
 v.g=g;v.oscs=[];g.connect(ctx.destination);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+attack)
 g.gain.setTargetAtTime([1,3,5].includes(k)?a*.76:0,t+attack,k<0?.018:k===2?.21:.44)
 harmonics.forEach((h,j)=>{
 let o=ctx.createOscillator(),blend=ctx.createGain()
 o.frequency.value=frequency*(j+1);blend.gain.value=h;o.connect(blend);blend.connect(g);o.start();v.oscs.push(o)
 })
 if(k<0){v.oscs.forEach(o=>o.stop(t+.11));return}
 }
 active.push(v)
}
function idle(){
 $('status').textContent='Ready · bar '+$('first').value;$('chord').textContent=song.beats+'/4 time';$('note').textContent=''
 for(let el of $('dots').children)el.className=''
 for(let el of $('score').querySelectorAll('.active,.now'))el.classList.remove('active','now')
 for(let el of $('score').querySelectorAll('.cursor'))el.removeAttribute('d')
 for(let el of $('keys').querySelectorAll('rect'))el.style.fill=''
 shown=-1
}
let request=0
function halt(hold=false){
 request++;clearTimeout(timer);playing=false;paused=hold;silence()
 $('pause').disabled=!hold;$('pause').textContent=hold?'Resume':'Pause'
 if(hold)$('status').textContent='Paused'
 else idle()
}
function step(){
 if(!playing)return
 active=active.filter(v=>{if(--v.len>0)return true;release(v);return false})
 if(tick>=endTick()){
 if(!$('loop').checked){halt();$('status').textContent='Finished';return}
 tick=startTick()
 }
 let beat=Math.floor(tick/2)%song.beats
 if(beat<0)beat+=song.beats
 Array.from($('dots').children).forEach((e,i)=>e.className=beat===i?'on':'')
 if(!(tick%2)&&(tick<0||$('click').checked))tone(-1,beat===0?87:80,1)
 if(tick<0){$('status').textContent='Count in · '+(beat+1);tick++;if(!tick)tick=startTick()}
 else{
 let n=notes.find(z=>z.at<=tick&&tick<z.at+z.len)
 let {triad,bass}=harmony(tick)
 if(n.at===tick||!active.some(v=>v.i===0))tone(0,n.n,n.at+n.len-tick)
 if(!(tick%2)){
 if(song.beats===4||beat>0)triad.forEach(p=>tone(1,p,2,.64))
 if(song.beats===4||beat===0||!active.some(v=>v.i===2))tone(2,bass,song.beats===4?2:6-beat*2,.92)
 }else if(!active.some(v=>v.i===2))tone(2,bass,1)
 paint(tick);tick++
 }
 next=Math.max(next+30000/+$('tempo').value,performance.now()+12)
 timer=setTimeout(step,next-performance.now())
}
async function audio(){
 if(!ctx)ctx=new AudioContext()
 if(ctx.state!=='running')await ctx.resume()
}
async function start(melody,resume=false){
 if(!resume){halt();$('on0').checked=melody;tick=$('count').checked?-2*song.beats:startTick()}
 else silence()
 let token=++request
 try{await audio()}catch(e){$('message').textContent='Audio unavailable. Check your browser sound settings.';return}
 if(token!==request)return
 parts.forEach((_,i)=>program(i))
 playing=true;paused=false;$('pause').disabled=false;$('pause').textContent='Pause'
 next=performance.now();step()
}
$('listen').onclick=()=>start(true);$('along').onclick=()=>start(false)
$('pause').onclick=()=>paused?start(false,true):halt(true)
$('stop').onclick=()=>halt()
$('first').onchange=()=>{if(+$('first').value>+$('last').value)$('last').value=$('first').value;halt()}
$('last').onchange=()=>{if(+$('first').value>+$('last').value)$('first').value=$('last').value;halt()}
$('all').onclick=()=>{$('first').value=1;$('last').value=8;halt()}
$('piece').onchange=()=>{$('all').click();arrange()}
$('key').onchange=()=>{halt();arrange()}
$('tempo').oninput=()=>{$('speed').textContent=$('tempo').value+' BPM'}
$('names').onchange=()=>{let t=shown;drawScore();if(t>=0)paint(t)}
$('slow').onclick=()=>{
 halt();$('piece').selectedIndex=0;$('key').value='C';$('first').value=3;$('last').value=4
 $('tempo').value=60;$('tempo').oninput();$('click').checked=$('loop').checked=$('count').checked=true
 parts.forEach((_,i)=>{$('on'+i).checked=true;if(!level(i))$('level'+i).value=55;$('level'+i).oninput()})
 arrange();$('room').scrollIntoView();$('listen').focus({preventScroll:true})
}
$('port').onchange=()=>{
 halt();out=access?.outputs.get($('port').value)||null
 $('message').textContent=out?'Selected '+out.name+'. Test middle C before playing.':'Using browser speakers.'
}
function ports(){
 let id=out?.id
 $('port').replaceChildren(new Option('Browser speakers',''))
 for(let p of access.outputs.values())if(p.state==='connected')$('port').add(new Option(p.name||'MIDI output',p.id))
 if(id){
 $('port').value=id
 if($('port').value!==id){halt();out=null;$('port').selectedIndex=0;$('message').textContent='Interface disconnected. Playback stopped. Browser speakers selected.'}
 }else $('message').textContent=$('port').options.length>1?'Choose your MIDI interface above.':'No MIDI output found. Check the USB interface or continue with browser sound.'
}
$('connect').onclick=async()=>{
 if(!navigator.requestMIDIAccess){$('message').textContent='Web MIDI is unavailable here. Try desktop Chrome or Edge over HTTPS, or use browser sound.';return}
 try{access=await navigator.requestMIDIAccess({sysex:false});ports();access.onstatechange=ports}
 catch(e){$('message').textContent='MIDI access unavailable. Check browser permissions or use browser sound.'}
}
$('test').onclick=async()=>{
 halt();let token=++request
 try{await audio()}catch(e){$('message').textContent='Unable to start audio.';return}
 if(token!==request)return
 const enabled=$('on0').checked,vol=$('level0').value
 $('on0').checked=true;$('level0').value=60;program(0);tone(0,60,2);$('level0').value=vol;$('on0').checked=enabled
 timer=setTimeout(()=>{silence();volume(0)},720)
}
window.addEventListener('pagehide',()=>halt())
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
parts.forEach((_,i)=>$('level'+i).oninput());$('tempo').oninput();arrange()

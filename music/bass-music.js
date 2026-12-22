'use strict'
const course=[
['Strings','Find your way round the bass','Play each open string twice, then find G on the E string and C on the A string.',60,
 'Pluck E, A, D and G in turn.|Watch for fret 3 in bar 3. Shift your hand before the note arrives.|Play the last bar with your eyes on the next marker.',
 'A moving line is easier when you know where to land. Practise moving between strings without leaving the previous string ringing.',
 'Can you find all four open strings and both fretted notes without pausing?'],
['Pulse','Lock in with the drummer','Play four even notes per bar. Match the first note to the kick drum.',68,
 'Listen to the low kick on 1 and 3.|Count aloud and hear the snare on 2 and 4.|Turn off HAL’s bass. Keep playing when the chord changes.',
 'The pulse is what holds a shuffle together. Learning to hear the kit gives you a way back into the song if you lose your place.',
 'Can you play the whole loop twice with the bass muted?'],
['Shuffle','Long, short, long, short','Count each beat as ONE-trip-LET. Play on ONE and LET. Leave the middle subdivision alone.',60,
 'Clap all three subdivisions of a beat.|On G, play the first and third. Let the first ring for two subdivisions.|Alternate index and middle fingers on your plucking hand.',
 'The offbeat comes later than an even eighth note. This triplet exercise is a starting point. Listen to the original performance for the subtler timing of Lido Shuffle.',
 'Can you keep the long–short pattern while counting four steady beats?'],
['Shapes','Root, fifth and octave','Begin on fret 3 of E. Find the fifth two frets higher on A, then the octave at the same fret on D.',66,
 'Play G, D and the higher G one note at a time.|Use the same shape from C on A.|Listen for the return to the low root.',
 'These shapes let you hear the harmony and cross strings without searching for every note separately. Look for familiar shapes in your own arrangement.',
 'Can you move the shape to C without losing the beat?'],
['Passing','Walk into the next chord','Approach a new root by a semitone. Hear the pull of B towards C and F♯ towards G.',72,
 'Play bars 1–2 and notice B leading to C.|Compare bars 3–4. Find F♯ one fret below G.|Keep the approach note lighter than the arrival.',
 'A passing note leads somewhere. Finding the destination first helps you learn a busy recorded phrase in smaller steps.',
 'Can you name the next root before the change?'],
['Changes','Change chords on time','Move from G to C and D. Read the next bar before your hand has to move.',76,
 'Play the roots alone on each first beat.|Add the fifths and late offbeats.|Loop the last two bars, then return to the full exercise.',
 'When the harmony moves, the right note on beat one matters more than squeezing in a fill. Learn the landmarks of the song first.',
 'Can you simplify a fill and still arrive on the next downbeat?'],
['Walderton','The Walderton Shuffle','Put the pulse, shapes and passing notes together in an original twelve-bar study.',92,
 'Start at half speed with bars 1–2.|Practise bars 9–12 separately. Land on G as the loop returns.|Play the whole piece without HAL’s bass, then raise the tempo by 4 BPM.',
 'This original study prepares your hands and ears for Lido Shuffle. The next step is to learn the particular notes and timing of your own arrangement.',
 'Can you play three complete choruses at your chosen speed?'],
['Lido Shuffle','Lido Shuffle · private rehearsal','Bring in an arrangement, identify the bass, then learn it in two-bar phrases.',84,
 'Solo the bass. Find its first entrance and compare it with the recording.|Loop two bars at half speed. Step through the notes and choose comfortable fingerings.|Add the other parts. Take over the bass and raise the tempo a little at a time.',
 'A MIDI arrangement may simplify fills, articulation and timing. Check each phrase against the version you want to play. Mark the tricky bars and practise the joins too.',
 'Can you play through your chosen section without the guide bass?']]
const opens=[28,33,38,43],strings='EADG'
function pitchName(p){return ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B'][p%12]+(Math.floor(p/12)-1)}
function locate(p){
 let opts=opens.map((n,s)=>({s,f:p-n})).filter(a=>a.f>=0&&a.f<=20)
 return opts.sort((x,y)=>Math.abs(x.f-3)-Math.abs(y.f-3))[0]||null
}
function exercise(i){
 const seq=['E A D G','G G C G','G G G G','G C G C','G C D G','G C D G C D G D','G G G G C C G G D C G D'][i].split(' ')
 const ev=[],add=(t,p,d,k,v=.8,loc=null)=>ev.push({t,p,d,k,v,loc,drum:k===1})
 seq.forEach((c,j)=>{
 let start=j*4,root={G:31,C:36,D:38,E:28,A:33}[c],last=seq[(j+1)%seq.length]
 const chord={G:[55,59,62],C:[52,55,60],D:[54,57,62],A:[52,57,61],E:[52,56,59]}[c]
 const b=(time,p,d,s)=>add(start+time,p,d,0,.87,s===undefined?locate(p):{s,f:p-opens[s]})
 if(i===0){
 let a=[['E0','E0','A0','A0'],['D0','D0','G0','G0'],['E3','A3','E3','A3'],['E0','E3','A0','A3']][j]
 a.forEach((z,k)=>{let s=strings.indexOf(z[0]);b(k,opens[s]+Number(z[1]),.8,s)})
 }
 for(let beat=0;beat<4;beat++){
 let t=start+beat
 // Keep the downbeat and backbeat intact even during a fill.
 add(t,beat%2?38:36,.15,1,beat===0?.99:beat%2?.91:.85)
 add(t,42,.08,1,beat%2?.58:.72)
 if(i>=2)add(t+2/3,42,.08,1,.43)
 if(i>=5){
  const extra=(time,p,v)=>ev.push({t:time,p,d:.2,k:1,v,drum:true,fill:true})
  if(beat===0&&j%4===0)extra(t,49,.68)
  if(beat===3&&j%4===3){
   extra(t+1/3,38,.46)
   extra(t+2/3,38,.72)
  }else if(i===6&&j%2&&beat===2)extra(t+2/3,36,.64)
 }
 if(i>0&&beat%2)chord.forEach(n=>add(t,n,.55,2,.5))
 if(!i)continue
 if(i===1)b(beat,root,.8)
 if(i===2){b(beat,root,.6);b(beat+2/3,root,.24)}
 if(i===3){let s=c==='G'?0:1;b(beat,root+[0,7,12,7][beat],.84,s+[0,1,2,1][beat])}
 if(i===4)b(beat,[[31,33,34,35],[36,40,38,37],[38,36,33,30],[31,38,35,31]][j][beat],.86)
 if(i>=5){
 let target={G:31,C:36,D:38}[last]
 let pattern=i===6&&j%2?[0,4,7,9]:[0,7,12,7]
 b(beat,root+pattern[beat],.58)
 let p=beat===3?target-1:root+(i===6?[2,7,10][beat]:pattern[beat])
 b(beat+2/3,p,.24)
 }
 }
 })
 return {events:ev.sort((a,b)=>a.t-b.t),bars:seq.length,labels:i?seq:[],parts:i?['Guide bass','Drums','Piano']:['Guide bass','Drums'],bpm:course[i][3]}
}
function phrase(src){
 let rows=src.trim().split(/\r?\n/).filter(s=>s.trim()),ev=[]
 if(!rows.length||rows.length>128)throw Error('Enter 1 to 128 bars.')
 rows.forEach((row,j)=>{
 let cells=row.trim().toUpperCase().split(/\s+/),prev
 if(cells.length!==12)throw Error('Bar '+(j+1)+' needs 12 spaces. Separate entries with a space.')
 cells.forEach((c,k)=>{
 let t=j*4+k/3
 if(k%3===0)ev.push({k:1,drum:true,p:k%6?38:36,t,d:.12,v:.8})
 if(c==='.'){prev=null;return}
 if(c==='-'&&prev){prev.d+=1/3;return}
 if(!/^[EADG]\d{1,2}$/.test(c)||+c.slice(1)>20)throw Error('Check bar '+(j+1)+', position '+(k+1)+'. Use E0 to G20, a dot, or a dash after a note.')
 let s=strings.indexOf(c[0]),f=+c.slice(1)
 prev={t,p:opens[s]+f,d:1/3,k:0,v:.9,loc:{s,f}};ev.push(prev)
 })
 })
 if(!ev.some(n=>!n.k))throw Error('Add at least one bass note.')
 return {events:ev,bars:rows.length,labels:[],parts:['Guide bass','Drums'],bpm:70}
}
// Standard MIDI files with metrical timing. Keep channel and track separate.
function midi(bytes){
 let a=new Uint8Array(bytes),pos=0,end=a.length
 function fail(msg='Incomplete or invalid MIDI file.'){throw Error(msg)}
 function read(){if(pos>=end)fail();return a[pos++]}
 function num(n){let x=0;while(n--)x=x*256+read();return x}
 function str(n){if(n>end-pos)fail();let s=new TextDecoder().decode(a.subarray(pos,pos+Math.min(n,80)));pos+=n;return s}
 function vl(){let x=0;for(let k=0;k<4;k++){let b=read();x=x*128+(b&127);if(b<128)return x}fail()}
 if(str(4)!=='MThd')fail('Choose a standard .mid file, not audio or a PDF.')
 let h=num(4),fmt=num(2),tracks=num(2),ppq=num(2)
 if(fmt>1||!tracks||tracks>256||!ppq||ppq>=32768||h<6)fail('Use MIDI format 0 or 1 with ticks per quarter note.')
 pos=8+h
 let lanes=[],tempo=0,meter=4,total=0,tempoChanges=0
 for(let tr=0;tr<tracks;tr++){
 end=a.length;if(str(4)!=='MTrk')fail();let size=num(4);end=pos+size;if(end>a.length)fail()
 let title='',tick=0,run=0,groups={},programs={},held={}
 while(pos<end){
 tick+=vl()
 let cmd=read()
 if(cmd<128){if(!run)fail();cmd=run;pos--}else run=cmd<240?cmd:0
 if(cmd===255){
 let kind=read(),len=vl()
 if(kind===3)title=str(len).trim().slice(0,28)
 else if(kind===81&&len===3){let u=num(3);if(u&&!tempo)tempo=60000000/u;tempoChanges++}
 else if(kind===88&&len>=2){let n=read(),d=read(),m=n===4&&d===2?4:n===12&&d===3?12:0
 if(!m||tick&&m!==meter)fail('This edition supports steady 4/4 or 12/8 only.')
 meter=m;pos+=len-2}
 else pos+=len
 if(pos>end)fail();continue
 }
 if(cmd===240||cmd===247){let l=vl();pos+=l;if(pos>end)fail();continue}
 if(cmd>=240)fail()
 let ch=cmd&15,op=cmd>>4,p=read(),v=op===12||op===13?0:read()
 if(p>127||v>127)fail()
 if(op===12)programs[ch]=p
 if(op!==8&&op!==9)continue
 let id=ch*128+p
 if(held[id]){held[id].d=Math.max(1,tick-held[id].t);delete held[id]}
 if(op===9&&v){
 if(++total>90000)fail('Please use a smaller arrangement.')
 let g=groups[ch]??={ch,notes:[],bass:false,drum:ch===9}
 if(programs[ch]>=32&&programs[ch]<=39)g.bass=true
 let n={t:tick,p,d:ppq/2,v:v/127};g.notes.push(n);held[id]=n
 }
 }
 for(let g of Object.values(groups)){
 g.label=(title||'Track '+(tr+1))+' · ch '+(g.ch+1)+(g.drum?' · drums':g.bass?' · bass':'')
 g.rank=(g.bass?100:0)+(/bass/i.test(title)?60:0)+g.notes.filter(n=>n.p>=28&&n.p<46).length/g.notes.length
 lanes.push(g)
 }
 }
 if(!lanes.some(g=>!g.drum)||lanes.length>64)fail('Choose an arrangement with a pitched bass part and no more than 64 parts.')
 let unit=ppq*(meter===12?1.5:1)
 lanes.sort((x,y)=>Number(x.drum)-Number(y.drum)||y.rank-x.rank)
 let max=0
 for(let g of lanes)for(let n of g.notes){n.t/=unit;n.d/=unit;max=Math.max(max,n.t+n.d)}
 if(max>16000)fail('Please use a shorter arrangement.')
 return {lanes,bars:Math.ceil(max/4),bpm:Math.min(240,Math.max(20,Math.round((tempo||120)*ppq/unit))),tempoChanges}
}
function arrangement(data,k){
 let order=[data.lanes[k],...data.lanes.filter((g,i)=>i!==k)]
 let events=order.flatMap((g,j)=>g.notes.map(n=>({...n,k:j,drum:g.drum,loc:j?null:locate(n.p)}))).sort((a,b)=>a.t-b.t)
 return {events,bars:data.bars,labels:[],parts:order.map(g=>g.label),bpm:data.bpm}
}

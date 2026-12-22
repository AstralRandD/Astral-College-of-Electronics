'use strict'
const $=id=>document.getElementById(id)
function button(host,text,fn){let b=document.createElement('button');b.textContent=text;b.onclick=fn;host.append(b);return b}
const shapes={
p:'M18 38Q18 31 25 25A10 10 0 1 1 39 25Q46 31 46 38L50 47H14Z',
r:'M17 47L20 26L13 21V9H21V15H28V9H36V15H43V9H51V21L44 26L47 47Z M20 26H44',
b:'M15 47Q24 40 21 35Q10 24 32 9Q54 24 43 35Q40 40 49 47Z M21 35H43M37 17L28 28',
n:'M13 47Q15 38 29 28L18 33L10 27L21 11L19 5L29 10Q54 8 50 47Z M23 18L25 18M35 16Q45 23 44 37',
q:'M19 47L10 18L23 29L24 13L32 27L40 13L41 29L54 18L45 47Z M18 40H46',
k:'M18 47Q19 42 14 34C3 15 23 14 32 25C41 14 61 15 50 34Q45 42 46 47Z M32 6V35M25 12H39M17 39Q32 33 47 39'
}
function icon(p){
 let k=type(p),w=side(p)>0
 return '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="'+(w?'#fffcf1':'#142c35')+'" stroke="'+(w?'#192f35':'#091c24')+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="'+shapes[k]+'"/><path d="M16 47H48L53 55H11Z"/>'+(k==='q'?[ [10,17],[24,12],[40,12],[54,17] ].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3"/>').join(''):k==='b'?'<circle cx="32" cy="8" r="3"/>':'')+(!w?'<path stroke="#9abaa9" stroke-width="2" d="'+({b:'M37 17L28 28',n:'M23 18H25',r:'M21 26H43',k:'M19 39Q32 34 45 39'}[k]||'M20 42H44')+'"/>':'')+'</g></svg>'
}
const lessons=[
 ['Pawn','8/7k/8/8/8/8/4P3/K7','e2e4','Move the pawn from e2 two squares towards Black.','A pawn can advance two squares on its first move if both are empty. After that it advances one.'],
 ['Pawn capture','7k/8/8/3p4/4P3/8/8/K7','e4d5','Take the black pawn on d5.','Pawns capture one square diagonally forwards. They cannot capture straight ahead.'],
 ['Rook','7k/8/8/3n4/8/8/8/K2R4','d1d5','Capture the knight on d5 with the rook.','Rooks follow ranks and files. A piece in the way would stop the rook.'],
 ['Bishop','7k/8/8/8/2r5/8/8/K4B2','f1c4','Find the diagonal from f1 to the rook.','The bishop stays on one colour throughout the game.'],
 ['Knight',initial,'g1f3','Jump over the pawn line. Bring the knight on g1 towards the centre to f3.','Count two squares along one direction and one at right angles. Only the landing square needs to be clear of friendly pieces.'],
 ['Queen','6k1/8/8/7r/8/8/8/K2Q4','d1h5','Take the rook with the queen.','A queen combines a rook’s straight moves and a bishop’s diagonal moves.'],
 ['King','7k/8/8/8/8/8/4r3/4K3','e1e2','You are in check. Capture the undefended rook.','A king normally steps one square. If Black defended e2, your king could not take the rook.'],
 ['First checkmate','6k1/5ppp/8/8/8/8/8/R5K1','a1a8','The black king is trapped behind three pawns. Give check along the back rank.','The rook controls the eighth rank. Black cannot block or capture, and the pawns prevent escape. Checkmate!']]
const tactics=[
 ['Knight fork','r3k3/8/8/1N6/8/8/8/6K1','b5c7','Attack the king and the rook with one knight move.','The king must answer check. The rook on a8 is left for your knight.'],
 ['Absolute pin','4k3/8/2n5/8/8/8/8/4KB2','f1b5','Move the bishop to attack the knight along the diagonal to the king.','The knight on c6 cannot move. Doing so would expose its king on e8.'],
 ['Skewer','4q3/8/4k3/8/8/8/6K1/R7','a1e1','Check the king along the file that also holds the queen.','The king must move off the e-file. Your rook can then take the queen on e8.'],
 ['Discovered check','4k3/1r6/8/8/4B3/8/8/4R1K1','e4b7','Take a rook while uncovering a check from your own rook.','The bishop takes on b7. Moving it opened the e-file, so the rook on e1 gives check.'],
 ['Attack f7','rnbqkbnr/pppp1ppp/8/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR','f3f7','Black has left f7 vulnerable. Find mate in one.','The queen attacks the king and the bishop on c4 protects the queen. The king cannot take it.']]
const historic=[['The Opera Game · 1858',initial,'','Predict the next move for either side. Use Forward to reveal the move or Back to revisit it.','']]
const commentary={0:'Morphy opens lines for his queen and king’s bishop.',2:'Which knight move develops a piece and attacks e5?',6:'The knight is pinned to the queen. Can White still take on e5?',12:'Look for a queen move that attacks b7 and f7.',16:'Pin the knight on f6 to the queen.',18:'Black attacks the bishop. Can you open a line instead of retreating?',22:'Which side can White castle on to bring a rook to d1?',24:'Remove the defender on d7 with the rook.',30:'Can the queen lure the knight away from d7 with check?',32:'The d-file is clear. Find the final rook move.'}
function session(fen){return {hist:[position(fen)],ms:[],at:0}}
const game=session(),past=session()
for(let u of opera){let s=past.hist.at(-1),m=moves(s).find(x=>code(x)===u);past.ms.push(m);past.hist.push(play(s,m))}
let mode=0,index=0,run,selected=-1,flipped=false,arrow=null,timer=null,pending=[],end='',legal=[],focus=12
const current=()=>run.hist[run.at],group=()=>[lessons,tactics,[],historic][mode],exercise=()=>group()[index],piece=p=>nameOf[type(p)]
function reply(msg){$('reply').textContent=msg;$('mobile').textContent=msg}
function advice(msg){$('advice').hidden=!msg;$('advice').textContent=msg}
const describe=(s,m)=>piece(s.b[m.i])+' '+sq(m.i)+' → '+sq(m.j)
function board(){
 let s=current(),root=$('board');root.replaceChildren()
 let threatened=check(s)?king(s.b,s.t):-1,prev=run.ms[run.at-1]
 for(let z=0;z<64;z++){
 let i=flipped?z^7:z^56,p=s.b[i],r=rank(i),f=file(i)
 let b=button(root,'',()=>clickSquare(i))
 let dest=legal.some(m=>m.i===selected&&m.j===i)
 b.className='cell'+((r+f)%2?'':' dark')+(prev&&(i===prev.i||i===prev.j)?' last':'')+(selected===i?' chosen':'')+(dest?' target'+(p?' take':''):'')+(threatened===i?' danger':'')
 b.id='s'+i;b.tabIndex=i===focus?0:-1
 b.setAttribute('aria-label',sq(i)+(p?(side(p)>0?' white ':' black ')+piece(p):' empty')+(dest?' legal destination':''))
 b.innerHTML=(p?icon(p):'')+(z%8===0?'<small>'+(r+1)+'</small>':'')+(z>=56?'<small class="file">'+sq(i)[0]+'</small>':'')
 b.onkeydown=e=>{
 let delta={ArrowUp:-8,ArrowDown:8,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(!delta)return;e.preventDefault()
 let n=z+delta;if(n<0||n>63||Math.abs(delta)===1&&rank(z)!==rank(n))return
 b.tabIndex=-1;focus=flipped?n^7:n^56;let target=$('s'+focus);target.tabIndex=0;target.focus()
 }
 }
 if(arrow){
 let point=i=>[50+100*(flipped?7-file(i):file(i)),50+100*(flipped?rank(i):7-rank(i))]
 let [x,y]=point(arrow.i),[a,b]=point(arrow.j),len=Math.hypot(a-x,b-y)
 root.insertAdjacentHTML('beforeend','<svg class="overlay" viewBox="0 0 800 800" aria-hidden="true"><g opacity=".9" transform="translate('+x+' '+y+') rotate('+Math.atan2(b-y,a-x)*180/Math.PI+')"><path d="M18 0H'+(len-32)+'" stroke="#ba4328" stroke-width="12"/><path fill="#ba4328" d="M'+(len-6)+' 0l-35 -21v42Z"/></g></svg>')
 }
}
function record(){
 $('log').replaceChildren()
 run.ms.forEach((m,i)=>{
 let text=(i%2?'':(i/2+1)+'. ')+notation(run.hist[i],m)
 let b=button($('log'),text,()=>jump(i+1));b.setAttribute('aria-pressed',run.at===i+1)
 if(run.at===i+1)$('log').scrollTop=b.offsetTop-$('log').offsetTop-55
 })
}
function render(){
 selected=-1;arrow=null;pending=[];$('promo').hidden=true;advice('')
 let s=current();legal=moves(s);end=outcome(run.hist.slice(0,run.at+1),legal)
 $('turn').textContent=end||((s.t===1?'White':'Black')+' to move'+(check(s)?' · in check':''))
 $('caption').textContent=run.at?notation(run.hist[run.at-1],run.ms[run.at-1]):mode===2?'You play White':'Start here'
 $('back').disabled=!run.at;$('forward').disabled=run.at===run.ms.length
 $('next').hidden=mode>=2;$('next').textContent=index===group().length-1?'Continue →':'Next exercise →'
 $('hint').disabled=!!end||mode<2&&!!run.at
 $('think').disabled=!!end
 if(mode===3)$('intro').textContent=commentary[run.at]||'Predict the next move, or use Forward to reveal it.'
 if(mode>=2)record()
 board()
}
function jump(n){
 clearTimeout(timer);timer=null;run.at=n;render()
 reply(end||(mode<2?n?exercise()[4]:exercise()[3]:mode===3?'Move '+(Math.floor(n/2)+1)+' · '+(n%2?'Black':'White')+' to play.':n<run.ms.length?'Replay · use Forward to see what followed.':n%2?'HAL is considering the position…':'Your move. Look for checks, captures and threats.'))
 if(mode===2&&n===run.ms.length&&n%2&&!end)timer=setTimeout(()=>{
 timer=null;let m=choose(current(),+$('level').value),s=current()
 apply(m)
 if(!end)reply('HAL played '+describe(s,m)+'. '+(check(current())?'Your king is in check.':'What changed? Look at the squares this piece now attacks.'))
 },380)
}
function apply(m){
 let s=current()
 if(mode!==3){run.hist.length=run.at+1;run.ms.length=run.at;run.ms.push(m);run.hist.push(play(s,m))}
 jump(run.at+1)
}
function attempt(m){
 let s=current(),u=code(m)
 if(mode!==2){
 let expected=mode===3?opera[run.at]:exercise()[2]
 if(u!==expected){
 let actual=play(s,m)
 reply('That is legal. '+(mode===3?'The players chose another move. Try again or reveal it with Forward.':(check(actual)?'It gives check. ':'')+exercise()[3]))
 selected=-1;board();return
 }
 apply(m)
 if(mode<2)reply('Correct! '+exercise()[4])
 else reply(end||'That matches the game. Now predict the reply.')
 }else apply(m)
}
function clickSquare(i){
 if(end||pending.length||mode<2&&run.at||mode===2&&current().t===-1)return
 let s=current(),p=s.b[i];focus=i;arrow=null;advice('')
 let options=legal.filter(m=>m.i===selected&&m.j===i)
 if(options.length>1){
 pending=options;$('promo').hidden=false;$('promo').textContent='Promote to '
 options.forEach(m=>button($('promo'),piece(m.prom),()=>attempt(m)))
 button($('promo'),'Cancel',()=>{pending=[];$('promo').hidden=true;board()});return
 }
 if(options.length){attempt(options[0])}
 else if(side(p)===s.t){
 selected=selected===i?-1:i
 let count=legal.filter(m=>m.i===i).length
 reply(selected<0?'Selection cleared.':piece(p)+' on '+sq(i)+(count?' · choose a highlighted square.':' has no legal move. Check for blocked lines or danger to your king.'))
 board()
 }else if(selected<0)reply('Select a '+(s.t===1?'white':'black')+' piece first.')
 else{
 let k=type(s.b[selected])
 reply('That move is unavailable. '+(check(s)?'You must get out of check.':({p:'Pawns advance into empty squares and take diagonally.',n:'A knight moves two squares one way and one across.',k:'A king cannot step into an attack.',r:'Rooks need a clear rank or file.',b:'Bishops need a clear diagonal.',q:'Queens need a clear straight line or diagonal.'})[k])+' Your king must stay safe.')
 }
 if(document.activeElement===document.body)$('s'+focus)?.focus({preventScroll:true})
}
function coach(hint){
 let s=current();if(end)return
 if(mode<2&&run.at){advice(exercise()[4]);return}
 if(mode!==2){
 let m=legal.find(x=>code(x)===(mode===3?opera[run.at]:exercise()[2]))
 if(hint){arrow=m;advice('Try the '+describe(s,m)+'. The arrow connects start and finish.');board()}
 else advice(mode===3?(commentary[run.at]||'Find the checks and captures. Which piece could join the attack with a threat?'):(mode===1?['Which two targets could a knight attack from the same square?','Trace a diagonal from the enemy king through the knight.','Can a more valuable piece be forced off a line?','Which of your pieces is blocking the rook?','Which pawn near the king is attacked twice?'][index]:exercise()[3]+' '+exercise()[4]))
 return
 }
 if(!hint&&selected===-1&&run.at<run.ms.length){
 let m=run.ms[run.at],z=play(s,m),replyMove=run.ms[run.at+1]
 let take=moves(z).find(x=>x.j===m.j)
 let alt=choose(s,1)
 arrow=m;board()
 advice('In the game, '+describe(s,m)+'. '+(check(z)?'This gave check. ':'')+(take?'The '+piece(z.b[take.i])+' on '+sq(take.i)+' could take the moved piece. Check whether you can recapture. ':'')+(replyMove?'The actual reply was '+describe(z,replyMove)+'. ':'')+(code(alt)!==code(m)?'Compare '+describe(s,alt)+' in a short search. What reply would you expect?':'Consider which squares this move stopped defending.'));return
 }
 let enemy={...s,t:-s.t,ep:-1},threats=moves(enemy).filter(m=>captured(enemy,m)).sort((a,b)=>value[type(captured(enemy,b))]-value[type(captured(enemy,a))])
 if(!hint&&selected===-1&&!check(s)&&threats.length){
 let m=threats[0];arrow=m;board()
 advice('If you passed, the opposing '+piece(s.b[m.i])+' on '+sq(m.i)+' could take your '+piece(s.b[m.j])+' on '+sq(m.j)+'. Is it defended? Compare a retreat, a defence and a stronger threat. A possible capture need not win material.');return
 }
 let list=legal.filter(m=>selected===-1||m.i===selected)
 if(!list.length){advice('That piece cannot move legally. Try another.');return}
 let m=list.map(m=>[m,-score(play(s,m),1)]).sort((a,b)=>b[1]-a[1])[0][0],z=play(s,m)
 let takes=moves(z).find(x=>x.j===m.j)
 arrow=m;board()
 advice((check(s)?'First get out of check. ':'')+'Consider '+describe(s,m)+'. '+(captured(s,m)?'It takes a '+piece(captured(s,m))+'. ':'')+(check(z)?moves(z).length?'It gives check. ':'Checkmate. ':'')+(takes?'Watch for the reply '+describe(z,takes)+'.':'No immediate legal capture lands on that square.')+' This is a short search. Check the opponent’s best reply yourself.')
}
function openMode(i,j=0){
 clearTimeout(timer);timer=null;mode=i;index=j
 Array.from($('tabs').children).forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 $('levelBox').hidden=i!==2;$('lesson').hidden=i>=2;$('record').hidden=i<2
 $('lesson').replaceChildren();group().forEach(([title],k)=>$('lesson').add(new Option((k+1)+' · '+title)))
 $('lesson').selectedIndex=j
 $('label').textContent=['First moves','Tactical training','Practice game','Paris · 1858'][i]
 $('title').textContent=i===2?'Play against HAL':exercise()[0]
 $('intro').textContent=i===2?'You play White. HAL calculates locally and can make mistakes. To take a move back after HAL replies, go Back twice and try another move.':i===3?'':'White to move · '+(j+1)+' of '+group().length
 run=i===2?game:i===3?past:session(exercise()[1]);jump(run.at)
}
;['Learn the pieces','Your turn · tactics','Play HAL & replay','The Opera Game'].forEach((t,i)=>button($('tabs'),t,()=>openMode(i)))
$('lesson').onchange=()=>openMode(mode,$('lesson').selectedIndex)
$('next').onclick=()=>index===group().length-1?openMode(mode+1):openMode(mode,index+1)
$('back').onclick=()=>jump(run.at-1);$('forward').onclick=()=>jump(run.at+1);$('resume').onclick=()=>jump(run.ms.length)
$('reset').onclick=()=>{if(mode===2&&game.ms.length){if(!confirm('Start a new game and clear this move record?'))return;Object.assign(game,session())}jump(0)}
$('flip').onclick=()=>{flipped=!flipped;$('board').setAttribute('aria-label','Chessboard, '+(flipped?'Black':'White')+' at bottom');board()}
$('think').onclick=()=>coach(false);$('hint').onclick=()=>coach(true)
openMode(0)

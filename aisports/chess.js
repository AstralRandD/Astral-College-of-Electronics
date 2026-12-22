'use strict';
// a1 is 0. Upper case pieces play towards increasing ranks.
const file=i=>i&7,rank=i=>i>>3,sq=i=>'abcdefgh'[file(i)]+(rank(i)+1),idx=s=>'abcdefgh'.indexOf(s[0])+8*(Number(s[1])-1)
const side=p=>!p?0:p===p.toUpperCase()?1:-1,type=p=>p.toLowerCase()
const nameOf={k:'king',q:'queen',r:'rook',b:'bishop',n:'knight',p:'pawn'},value={p:100,n:320,b:330,r:500,q:900,k:20000}
const initial='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR'
function position(fen=initial){
 return {b:fen.split('/').reverse().join('').replace(/[1-8]/g,n=>' '.repeat(+n)).split('').map(x=>x.trim()),t:1,c:fen===initial?'KQkq':'',ep:-1,h:0}
}
const straight=[[1,0],[-1,0],[0,1],[0,-1]],diag=[[1,1],[-1,1],[1,-1],[-1,-1]],all=straight.concat(diag),horse=[[1,2],[2,1],[2,-1],[1,-2],[-1,-2],[-2,-1],[-2,1],[-1,2]]
function step(i,x,y){let f=file(i)+x,r=rank(i)+y;return f<0||f>7||r<0||r>7?-1:r*8+f}
function attacks(b,i,j){
 const p=b[i],k=type(p),x=file(j)-file(i),y=rank(j)-rank(i),a=Math.abs(x),d=Math.abs(y)
 if(!p||i===j)return false
 if(k==='p')return a===1&&y===side(p)
 if(k==='n')return a*d===2
 if(k==='k')return Math.max(a,d)===1
 if(!((a===d&&k!=='r')||((!a||!d)&&k!=='b')))return false
 let inc=Math.sign(x)+8*Math.sign(y)
 for(let z=i+inc;z!==j;z+=inc)if(b[z])return false
 return true
}
function hit(b,j,t){for(let i=0;i<64;i++)if(side(b[i])===t&&attacks(b,i,j))return true;return false}
const king=(b,t)=>b.indexOf(t===1?'K':'k'),check=(s,t=s.t)=>hit(s.b,king(s.b,t),-t)
function play(s,m){
 let {i,j,prom}=m,{t,c}=s,b=s.b.slice(),p=b[i],k=type(p),pawn=k==='p',h=pawn||b[j]?0:s.h+1
 if(pawn&&j===s.ep)b[j-8*t]=''
 b[j]=prom?(t===1?prom.toUpperCase():prom):p;b[i]=''
 if(k==='k'){
 c=c.replace(t===1?/[KQ]/g:/[kq]/g,'')
 if(Math.abs(i-j)===2){let a=j>i?i+3:i-4;b[(i+j)/2]=b[a];b[a]=''}
 }
 for(let z of [i,j])if(z===0||z===7||z===56||z===63)c=c.replace(({0:'Q',7:'K',56:'q',63:'k'})[z],'')
 return {b,t:-t,c,ep:pawn&&Math.abs(i-j)===16?(i+j)/2:-1,h}
}
function moves(s){
 let {b,t}=s,out=[]
 for(let i=0;i<64;i++){
 if(side(b[i])!==t)continue
 let k=type(b[i])
 function add(j){
 for(let prom of k==='p'&&(rank(j)===7||!rank(j))?['q','r','b','n']:['']){
 let m={i,j,prom};if(!check(play(s,m),t))out.push(m)
 }}
 if(k==='p'){
 let j=i+8*t
 if(!b[j]){add(j);if(rank(i)===(t===1?1:6)&&!b[j+8*t])add(j+8*t)}
 for(let x of [-1,1]){j=step(i,x,t);if(j>=0&&(side(b[j])===-t||j===s.ep))add(j)}
 continue}
 for(let [x,y] of k==='n'?horse:k==='b'?diag:k==='r'?straight:all){
 for(let j=step(i,x,y);j>=0&&side(b[j])!==t;j=step(j,x,y)){
 add(j);if(b[j]||k==='k'||k==='n')break
 }}
 if(k==='k'&&s.c&&!check(s))for(let d of [1,-1]){
 let right=d===1?'K':'Q'
 if(s.c.includes(t===1?right:right.toLowerCase())&&!b[i+d]&&!b[i+2*d]&&(d===1||!b[i-3])&&!check(play(s,{i,j:i+d}),t))add(i+2*d)
 }
 }
 return out
}
const code=m=>sq(m.i)+sq(m.j)+m.prom,captured=(s,m)=>s.b[m.j]||(type(s.b[m.i])==='p'&&m.j===s.ep?'p':'')
const key=s=>s.b.map(p=>p||'.').join('')+s.t+s.c+(s.ep>=0&&moves(s).some(m=>m.j===s.ep&&type(s.b[m.i])==='p')?s.ep:'')
function outcome(hist,ms){
 let s=hist.at(-1),pieces=s.b.filter(p=>p&&type(p)!=='k')
 if(!ms.length)return check(s)?'Checkmate · '+(s.t===1?'Black':'White')+' wins':'Stalemate · draw'
 if(!pieces.length||pieces.length===1&&/[bn]/i.test(pieces[0])||pieces.every(p=>type(p)==='b')&&new Set(s.b.flatMap((p,i)=>type(p)==='b'?[(file(i)+rank(i))%2]:[])).size===1)return 'Draw · insufficient material'
 if(s.h>=100)return 'Draw · fifty-move rule'
 let id=key(s);if(hist.filter(z=>key(z)===id).length>=3)return 'Draw · repeated position'
 return ''
}
function notation(s,m){
 let p=type(s.b[m.i]),take=captured(s,m),z=play(s,m),amb=moves(s).filter(a=>a.j===m.j&&a.i!==m.i&&s.b[a.i]===s.b[m.i])
 let extra=!amb.length?'':!amb.some(a=>file(a.i)===file(m.i))?sq(m.i)[0]:!amb.some(a=>rank(a.i)===rank(m.i))?sq(m.i)[1]:sq(m.i)
 return (p==='k'&&Math.abs(m.i-m.j)===2?(m.i<m.j?'O-O':'O-O-O'):(p==='p'?(take?sq(m.i)[0]:''):p.toUpperCase()+extra)+(take?'x':'')+sq(m.j)+(m.prom?'='+m.prom.toUpperCase():''))+(check(z)?moves(z).length?'+':'#':'')
}
function evaluate(s){
 return s.b.reduce((v,p,i)=>{
 if(!p)return v
 let k=type(p),centre=7-Math.abs(file(i)-3.5)-Math.abs(rank(i)-3.5)
 return v+side(p)*(value[k]+(k==='k'?-centre*3:k==='p'?centre*3+2*(side(p)>0?rank(i):7-rank(i)):centre*5))
 },0)*s.t
}
function score(s,d,a=-1e6,b=1e6){
 if(!d&&!check(s))return evaluate(s)
 let ms=moves(s)
 if(!ms.length)return check(s)?-90000-d:0
 if(!d)return evaluate(s)
 ms.sort((x,y)=>Number(!!s.b[y.j])-Number(!!s.b[x.j]))
 for(let m of ms){a=Math.max(a,-score(play(s,m),d-1,-b,-a));if(a>=b)break}
 return a
}
function choose(s,level){
 let ms=moves(s),best=-Infinity,move
 for(let m of ms){
 let n=play(s,m),v=-score(n,level)+Math.random()*(level===0?220:level===1?20:4)
 if(v>best){best=v;move=m}
 }
 return move
}
const opera='e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8 d1d7 d8d7 h1d1 e7e6 b5d7 f6d7 b3b8 d7b8 d1d8'.split(' ')

const {step,response,lessons}=require('./poles.js'),assert=require('assert');
function near(x,y){assert(Math.abs(x-y)<1e-7,[x,y])}
const a={r:-1,b:0,z:0,g:1};
near(response(a,1)[0],-3.0102999566);near(response(a,1)[1],-45);
near(step(a,1),1-Math.exp(-1));
for(let x of [.01,.1,1,10,100]){
 const m={...a,z:1};near(step(m,x),1);near(response(m,x)[0],0);near(response(m,x)[1],0);
 const p={...a,b:1,r:-.25}; near(response(p,x)[0],response({...p,r:.25},x)[0]);
}
near(step({...a,b:1},Math.PI),1+Math.exp(-Math.PI));near(step({...a,b:1,r:0},Math.PI),2);
assert(!isFinite(response({...a,b:1,r:0},1)[0]));
near(response({...a,b:1,g:25},0)[0],20*Math.log10(25));
for(let [_,r,b,z,x] of lessons)for(let f=.01;f<100;f*=1.01){const m={r,b,z,g:1};assert(response(m,f).every(Number.isFinite));assert(Number.isFinite(step(m,f)))}
console.log('Analytical checks passed')

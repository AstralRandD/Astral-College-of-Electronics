'use strict';
const get=id=>document.getElementById(id);
const lesson=Number(document.body.dataset.lesson);
const read=(id,unit='')=>{
 const value=Number(get(id).value);
 if(get(id+'Val'))get(id+'Val').textContent=value+unit;
 return value;
};
const result=text=>get('result').textContent=text;
function bars(a,b,max){
 [a,b].forEach((x,i)=>get('bar'+i).style.width=(100*x/max)+'%');
}
const powerPair=()=>get('pair').value.split(',').map(Number);
function refresh(){
 switch(lesson){
 case 1:{
  const mass=read('mass',' g'),extra=read('extra',' g'),k=read('fraction','%'),j=mass*k/100;
  bars(j,extra,100);
  result('Model JND = '+j+' g. The addition is '+(extra/j).toFixed(2)+' model steps at this starting mass ('+(extra*100/mass).toFixed(1)+'%).');
  break;
 }
 case 2:{
  const r=read('ratio','×'),n=read('steps'),x=r**n;
  bars(x/r**8,n/8,1);
  result('1 unit × '+r+' raised to power '+n+' = '+Number(x.toFixed(3))+(x===1?' unit':' units')+'. Last increase = '+(n?Number((x-x/r).toFixed(3)):'—')+'.');
  break;
 }
 case 3:{
  const [a,b]=powerPair(),db=10*Math.log10(b/a);
  bars(a,b,100);
  result('A = '+a+' W · B = '+b+' W · B/A power ratio '+(b/a).toFixed(3)+' · voltage ratio '+Math.sqrt(b/a).toFixed(3)+' · change '+(db>0?'+':'')+db.toFixed(2)+' dB');
  break;
 }
 case 4:{
  const a=read('surround'),b=256-a;
  get('left').style.background='rgb('+[a,a,a]+')';
  get('right').style.background='rgb('+[b,b,b]+')';
  result('Surrounds '+a+' and '+b+' on a 0–255 scale. Both central squares remain at 128.');
  break;
 }
 case 5:{
  const f=read('pitch');
  bars(1000,f,4000);
  result('A = 1 cycle per ms · B = '+f/1000+(f===1000?' cycle':' cycles')+' per ms. Equal digital amplitudes (0 dB difference).');
  break;
 }
 case 6:{
  const x=read('stim'),e=read('exponent');
  const log=v=>Math.log10(v)/2,power=v=>(v**e-1)/(100**e-1);
  const px=v=>35+(v-1)*300/99;
  for(const [id,fn] of [['logLine',log],['powerLine',power]]){
   get(id).setAttribute('d',Array.from({length:100},(_,i)=>(i?'L':'M')+px(i+1).toFixed(2)+' '+(185-170*fn(i+1)).toFixed(2)).join(' '));
  }
  get('cursor').setAttribute('d','M'+px(x)+' 15V185');
  result('At '+x+'× input · solid log curve '+(100*log(x)).toFixed(1)+'% · dashed power curve '+(100*power(x)).toFixed(1)+'% of plotted range.');
 }
 }
}
document.querySelectorAll('input,select').forEach(el=>el.addEventListener('input',refresh));
if(get('reset'))get('reset').onclick=()=>{
 document.querySelectorAll('input').forEach(el=>el.value=el.defaultValue);
 refresh();
};
if(lesson===4){
 get('match').onclick=()=>{get('surround').value=128;refresh()};
 get('swap').onclick=()=>{get('surround').value=256-read('surround');refresh()};
}
refresh();

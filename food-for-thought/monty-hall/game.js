'use strict';
const doors = [0,1,2];
const randomDoor = () => Math.floor(Math.random()*3);

function deal(first, car=randomDoor(), toss=Math.random()){
  const goats = doors.filter(i=>i!==first && i!==car);
  const shown = goats[Math.floor(toss*goats.length)];
  return {first, car, shown, other:3-first-shown};
}

function simulate(count){
  const wins = [0,0];
  for(let i=0;i<count;i++){
    const round=deal(randomDoor());
    if(round.first===round.car) wins[0]++;
    if(round.other===round.car) wins[1]++;
  }
  return wins;
}

function studio(){
  const byId=id=>document.getElementById(id);
  const buttons=Array.from(document.querySelectorAll('.door'));
  const labels=document.querySelectorAll('.label');
  let round=null, finished=false, cars=0, goats=0;
  const score=()=>{
    byId('score').textContent='Your score · '+cars+(cars===1?' car':' cars')+' · '+goats+(goats===1?' goat':' goats');
  };
  function reveal(i){
    const prize=i===round.car?'car':'goat';
    buttons[i].querySelector('use').setAttribute('href','#'+prize);
    buttons[i].classList.add('open');
    buttons[i].setAttribute('aria-label','Door '+(i+1)+' · '+prize);
    labels[i].textContent='Door '+(i+1)+' · '+prize;
  }
  function pick(i){
    if(round)return;
    round=deal(i);
    buttons.forEach(b=>b.disabled=true);
    buttons[i].classList.add('picked');
    labels[i].textContent='Your pick · '+(i+1);
    reveal(round.shown);
    byId('prompt').textContent='You chose door '+(i+1)+'. Behind door '+(round.shown+1)+' we have a goat. Would you like to change your mind?';
    byId('stick').textContent='Stick with '+(i+1);
    byId('switch').textContent='Switch to '+(round.other+1);
    byId('options').hidden=false;
    byId('stick').focus({preventScroll:true});
  }
  function decide(swap){
    if(!round||finished)return;
    finished=true;
    const final=swap?round.other:round.first;
    const won=final===round.car;
    if(won)cars++;else goats++;
    score();
    for(const i of doors){
      reveal(i);
      buttons[i].classList.toggle('picked',i===final);
    }
    labels[final].textContent='Yours · '+(won?'car':'goat');
    byId('prompt').textContent=(swap?'You switched to ':'You stuck with ')+'door '+(final+1)+'. '+(won?'You’ve won the car!':'A goat! The car was behind door '+(round.car+1)+'.');
    byId('options').hidden=true;
    byId('again').hidden=false;
    byId('again').focus({preventScroll:true});
  }
  buttons.forEach((b,i)=>b.onclick=()=>pick(i));
  byId('stick').onclick=()=>decide(false);
  byId('switch').onclick=()=>decide(true);
  byId('again').onclick=()=>{
    round=null;finished=false;
    buttons.forEach((b,i)=>{
      b.classList.remove('picked','open');
      b.querySelector('use').removeAttribute('href');
      b.disabled=false;
      b.setAttribute('aria-label','Choose door '+(i+1));
      labels[i].textContent='Door '+(i+1);
    });
    byId('again').hidden=true;
    byId('prompt').textContent='The prizes have been shuffled. Choose a door.';
    buttons[0].focus({preventScroll:true});
  };
  byId('clear').onclick=()=>{cars=goats=0;score()};
  for(const button of document.querySelectorAll('[data-count]')){
    button.onclick=()=>{
      const n=Number(button.dataset.count);
      const wins=simulate(n);
      byId('total').textContent='Results for '+n.toLocaleString('en-GB')+' new games';
      wins.forEach((w,i)=>{
        const pct=100*w/n;
        byId('value'+i).textContent=w.toLocaleString('en-GB')+' wins · '+pct.toFixed(n===10000?2:1)+'%';
        byId('bar'+i).style.width=pct+'%';
      });
    };
  }
}
studio();

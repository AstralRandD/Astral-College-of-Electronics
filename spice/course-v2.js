/* Astral College · optional right-hand student helpers */
(function () {
  'use strict';
  const dataNode = document.getElementById('astral-help');
  if (!dataNode) return;
  let data;
  try { data = JSON.parse(dataNode.textContent); } catch (e) { return; }
  if (!Array.isArray(data.helpers)) return;
  const rail = document.createElement('aside');
  rail.className = 'astral-helper-rail';
  rail.setAttribute('aria-label','Optional help for this SPICE experiment');
  const heading = document.createElement('h2');
  heading.textContent = '🧭 Need a hand?';
  rail.appendChild(heading);
  const intro = document.createElement('p');
  intro.textContent = 'Click any button without leaving the lesson.';
  rail.appendChild(intro);
  const dialog = document.createElement('dialog');
  dialog.className = 'astral-helper-dialog';
  dialog.setAttribute('aria-labelledby','astral-helper-title');
  const closeForm = document.createElement('form');
  closeForm.setAttribute('method','dialog');
  const closeBtn = document.createElement('button');
  closeBtn.type='submit'; closeBtn.className='helper-close'; closeBtn.textContent='✕ Close';
  closeForm.appendChild(closeBtn); dialog.appendChild(closeForm);
  const title = document.createElement('h2'); title.id='astral-helper-title'; dialog.appendChild(title);
  const copy = document.createElement('div'); dialog.appendChild(copy);
  data.helpers.forEach(function (helper) {
    const btn = document.createElement('button');
    btn.type='button'; btn.textContent=helper.label;
    btn.setAttribute('aria-haspopup','dialog');
    btn.addEventListener('click',function () {
      title.textContent=helper.title;
      copy.innerHTML=helper.html;
      if (typeof dialog.showModal==='function') dialog.showModal();
      else dialog.setAttribute('open','');
    });
    rail.appendChild(btn);
  });
  const main = document.querySelector('main');
  if (main) main.before(rail); else document.body.appendChild(rail);
  document.body.appendChild(dialog);
  dialog.addEventListener('click',function (ev) { if(ev.target===dialog) dialog.close(); });
}());

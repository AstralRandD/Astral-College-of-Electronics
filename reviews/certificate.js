// Print only a Credit accepted by the Principal. No report data is used.
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-credit]');
 if(!button)return;
 const card=button.closest('article');
 const cert=document.getElementById('certificate');
 cert.querySelector('h2').textContent=button.dataset.credit;
 cert.querySelector('h3').textContent=card.querySelector('h2').textContent;
 cert.querySelector('small').textContent=button.dataset.detail;
 cert.hidden=false;document.body.classList.add('certificate-mode');
 window.print();
});
window.addEventListener('afterprint',()=>{
 document.body.classList.remove('certificate-mode');
 document.getElementById('certificate').hidden=true;
});
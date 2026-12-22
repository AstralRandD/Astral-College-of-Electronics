// Run with Node from anywhere in this checkout. Only public information belongs here.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
process.chdir(path.resolve(__dirname,'..'));
const lessons=require('./lessons.json'),approved=require('./approved.json');
const read=p=>fs.readFileSync(p,'utf8'),save=(p,s)=>fs.writeFileSync(p,s);
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labels={r:'Explanation',c:'Calculations',w:'Browser experiment',s:'LTspice',b:'Practical measurements',u:'Arduino hardware'};
const clean=s=>s.replace(/<!-- review:start -->[\s\S]*?<!-- review:end -->/g,'');
const pages=new Map(),ids=new Set();
for(const l of lessons){
 if(!/^[A-Z0-9-]+$/.test(l.id)||ids.has(l.id)||!l.question||!l.title||/[^cwsbu]/.test(l.checks))throw Error(l.id);
 ids.add(l.id);
 l.checks='r'+l.checks;
 if(!l.path)continue;
 // The amplifier course is published from its own repository. Pin its edition here.
 if(l.path.startsWith('https://')){
  if(!/^[0-9a-f]{12}$/.test(l.version))throw Error(l.id);
  continue;
 }
 if(!pages.has(l.path))pages.set(l.path,clean(read(l.path)));
 const html=pages.get(l.path);
 const hash=crypto.createHash('sha256').update(html);
 for(const m of html.matchAll(/<script[^>]* src="([^"]+)"/g))if(!m[1].includes(':'))hash.update(read(path.join(path.dirname(l.path),m[1])));
 l.version=hash.digest('hex').slice(0,12);
}
const states={checked:'Checked',issue:'Issue reported',retest:'Retest needed'};
for(const a of approved){
 const l=lessons.find(x=>x.id===a.id);
 if(!l||!l.checks.includes(a.check)||a.check.length!==1||!Object.hasOwn(states,a.status)||!/^\d{4}-\d\d-\d\d$/.test(a.date)||!/^[0-9a-f]{12}$/.test(a.version)||a.name&&a.consent!==true||Object.keys(a).some(k=>!['id','version','check','status','date','name','consent'].includes(k)))throw Error('Invalid public review for '+a.id);
}
const link=l=>'report/?lesson='+l.id+'&amp;v='+l.version;
function status(l){
 const current=approved.filter(a=>a.id===l.id&&a.version===l.version);
 return [...l.checks].map(k=>{
 const a=current.filter(x=>x.check===k).sort((a,b)=>a.date.localeCompare(b.date)).at(-1);
 return '<span>'+labels[k]+' · '+(a?states[a.status]:'Awaiting review')+'</span>'
 }).join('');}
function amendment(l){
 if(l.id!=='ARD-01')return '';
 const original=approved.find(a=>a.id===l.id&&a.version==='515d092425de'&&a.name&&a.consent);
 if(!original)return '';
 return '<aside class="callout" style="text-align:left;margin:1rem 0;padding:.8rem 1rem;background:#fffaf0;color:#14283f;border-left:4px solid #b99a59"><strong>Amended following volunteer review</strong><br>Thank you to <strong>'+escape(original.name)+'</strong> for reviewing the explanation and Arduino hardware instructions on 21 December 2026 (edition 515d092425de). We added board identification, separate board and port checks, and help for failed uploads.<br><strong>Edition '+l.version+' · '+(l.checks.split('').every(k=>approved.filter(a=>a.id===l.id&&a.version===l.version&&a.check===k).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.status==='checked')?'See review results below':'Awaiting fresh checks')+'</strong></aside>';
}
function credit(l,printable=false){
 const named=approved.filter(a=>a.id===l.id&&a.name&&a.consent===true);
 const first=named.find(a=>a.version==='515d092425de');
 const combined=amendment(l)&&['r','u'].every(k=>named.some(a=>a.version===first?.version&&a.name===first.name&&a.date===first.date&&a.check===k&&a.status==='issue'));
 const history=combined?'<p><strong>'+escape(first.name)+'</strong> · Explanation and Arduino hardware · 21 December 2026 · Edition 515d092425de · Issues reported</p>'+(printable?'<button data-credit="'+escape(first.name)+'" data-detail="ARD-01 · Explanation and Arduino hardware · 21 December 2026 · Edition 515d092425de">Print acknowledgement</button>':''):'';
 return history+named.filter(a=>!combined||a.version!==first.version||a.name!==first.name||a.date!==first.date||a.status!=='issue').map(a=>'<p>With thanks to <strong>'+escape(a.name)+'</strong> for reviewing '+labels[a.check].toLowerCase()+' · '+a.date+' · edition '+a.version+' · '+states[a.status]+'</p>'+(printable?'<button data-credit="'+escape(a.name)+'" data-detail="'+escape(l.id+' · '+labels[a.check]+' · '+a.date+' · Edition '+a.version)+'">Print acknowledgement</button>':'')).join('');
}
for(const [p,src] of pages){
 const rel='../'.repeat(p.split('/').length-1)+'reviews/';
 const ls=lessons.filter(l=>l.path===p);
 const wrap=s=>'<!-- review:start -->'+s+'<!-- review:end -->';
 let html=src;
 const css='<link rel="stylesheet" href="'+rel+'invite.css"><script defer src="'+rel+'window.js"></script>';
 const target=html.includes('</head>')?'</head>':html.includes('<header>')?'<header>':'<main';
 if(!html.includes(target)||!html.includes('</main>'))throw Error(p);
 html=html.replace(target,wrap(css)+target);
 const prompt=l=>'<a class="ar-ask" href="'+rel+link(l)+'" target="_blank" rel="noopener">Could YOU help test '+l.id+'? ↗</a>';
 for(const l of ls){
 if(l.part){
 const marker='<h3>Lesson '+l.part+' ';
 if(!html.includes(marker))throw Error(l.id);
 const idx=html.indexOf('</h3>',html.indexOf(marker))+5;
 html=html.slice(0,idx)+wrap(prompt(l))+html.slice(idx);
 }}
 if(ls.length===1&&html.includes('</nav>')&&html.indexOf('</nav>')>html.indexOf('<main')&&html.indexOf('</nav>')<html.indexOf('<main')+1800){
 html=html.replace('</nav>','</nav>'+wrap(amendment(ls[0])+'<div class="ar-short"><a href="'+rel+link(ls[0])+'" target="_blank" rel="noopener">Review this lesson in a new window or tab ↗</a></div>'));
 }
 const record='<div class="ar-invite" role="region" aria-label="Volunteer reviews"><strong class="ar-kicker">Astral College · Volunteer reviews</strong><p>One observation is enough. Tell us where you got stuck or what you measured. Beginners are welcome. The review form opens in a separate window or tab so you can make notes as you work through the lesson.</p>'+ls.map(l=>prompt(l)+'<details><summary>Review record · '+l.id+' · '+l.version+'</summary><div class="ar-checks">'+status(l)+'</div>'+credit(l)+'</details>').join('')+'<a class="ar-more" href="'+rel+'">All lessons awaiting review →</a></div>';
 const place=html.indexOf('<footer')>=0&&html.indexOf('<footer')<html.indexOf('</main>')?'<footer':'</main>';
 html=html.replace(place,wrap(record)+place);
 if(clean(html)!==src)throw Error(p);
 save(p,html);
}
const list=lessons.map(l=>{
 const url=l.path?.startsWith('https://')?escape(l.path):l.path?'../'+l.path.replace(/index.html$/,''):'';
 const pending=[...l.checks].filter(k=>approved.filter(a=>a.id===l.id&&a.version===l.version&&a.check===k).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.status!=='checked').join('');
 return '<article data-pending="'+pending+'"><div class="ref">'+l.id+' · '+l.version+'</div><h2>'+(url?'<a href="'+url+'">'+escape(l.title)+'</a>':escape(l.title))+'</h2><p>'+escape(l.question)+'</p><div class="ar-checks">'+status(l)+'</div>'+amendment(l)+credit(l,true)+'<a class="review-link" target="_blank" rel="noopener" href="'+link(l)+'">Review '+l.id+' →</a></article>';
}).join('\n');
const opts=Object.entries(labels).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('');
save('reviews/index.html',read('maintenance/register.template').replace('@@LIST@@',list).replace('@@OPTIONS@@',opts).replaceAll('@@COUNT@@',lessons.length));
save('reviews/report/catalogue.js','const catalogue = '+JSON.stringify({lessons,labels},null,1)+';\n');
console.log(lessons.length+' questionnaires across '+pages.size+' live pages plus offline editions.');

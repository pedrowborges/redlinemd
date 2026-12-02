const C=[
 {t:'8.4 Tail insurance',n:'Tail insurance',h:'Upon termination for any reason, <del>Physician</del> <ins>Employer</ins> shall purchase and pay for extended reporting (“tail”) coverage.',r:'High risk',w:'As written, you pay for this when you leave. It can cost $10,000+.',m:'$10,000+'},
 {t:'9.1 Termination',n:'Termination',h:'Employer may terminate this Agreement without cause upon <del>thirty (30)</del> <ins>ninety (90)</ins> days’ written notice.',r:'High risk',w:'Thirty days is little time to find a new position.',m:'60 more days of pay'},
 {t:'11.2 Non-compete',n:'Non-compete',h:'Physician shall not practice within <del>fifty (50)</del> <ins>ten (10)</ins> miles for <del>two (2) years</del> <ins>one (1) year</ins> after termination.',r:'Medium risk',w:'A radius this wide could force you to move to keep working.',m:'Depends on your market'},
 {t:'4.3 Sign-on bonus',n:'Sign-on bonus',h:'If Physician leaves within three years, Physician shall repay <del>the full</del> <ins>a prorated portion of the</ins> sign-on bonus.',r:'Medium risk',w:'You’d owe the whole bonus even after two years of work.',m:'Depends on your bonus'}];
const P=[{id:'both',n:'Financial Analysis + Redline Report',p:199,d:'Everything. $230 if bought separately.'},{id:'redline',n:'Redline Report',p:180,d:'Suggested edits, with the reason for each.'},{id:'fin',n:'Financial Analysis',p:50,d:'What each risky clause could cost you.'}];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const r=document.documentElement;$('#live').classList.add('anim');r.classList.add('enter');setTimeout(()=>r.classList.remove('enter'),2200)}

// Sample review: every clause shows its redline. Scrolling plays each edit (motion.js on wide screens,
// an observer on phones); with reduced motion the finished redlines simply show.
$('#picker').innerHTML=C.map((c,i)=>`<button data-i="${i}" tabindex="-1">${c.n}</button>`).join('');
$('#sample-paper').innerHTML=C.map((c,i)=>`<article class="paper card" data-i="${i}"><h3>${c.t}</h3><p class="clause">${c.h}</p><div class="risk"><b>Why we changed it</b>${c.w}</div></article>`).join('');
// Phones: the cards are a swipe carousel, with dots that follow and can be tapped.
{const cs=$('#sample-paper'),cards=$$('.sample .card'),dots=document.createElement('div');dots.className='dots';
 dots.innerHTML=C.map((c,i)=>`<button aria-label="${c.n}" data-i="${i}"></button>`).join('');cs.after(dots);
 const at=()=>{const i=Math.round(cs.scrollLeft/(cards[1].offsetLeft-cards[0].offsetLeft||1));dots.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-current',k===i))};
 cs.addEventListener('scroll',at,{passive:true});at();
 dots.onclick=e=>{const i=e.target.dataset.i;if(i!=null)cs.scrollTo({left:cards[+i].offsetLeft-cards[0].offsetLeft,behavior:'smooth'})}}
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.replace('pending','play');io.unobserve(e.target)}}),{threshold:.7});
 $$('.sample .card').forEach(c=>{c.classList.add('pending');io.observe(c)})}
$('#plans').innerHTML=P.map(p=>`<div class="plan ${p.id==='both'?'best':''}"><b>${p.n}</b><span class="price">$${p.p}</span><p>${p.d}</p><button class="btn small" data-start="${p.id}">Start free scan</button></div>`).join('');

const S={files:[],email:'',plan:'both'},dlg=$('#flow'),box=$('#step');let timer;
const plan=()=>P.find(p=>p.id===S.plan);
const show=h=>{clearTimeout(timer);dlg.classList.remove('full');box.innerHTML=h;box.scrollTop=0;const t=box.querySelector('h2');t.id='flow-title';t.tabIndex=-1;t.focus({preventScroll:true})};
function open(id){if(P.some(p=>p.id===id))S.plan=id;if(!dlg.open)dlg.showModal();form()}
function form(){show(`<h2>Upload your contract</h2><p class="sub">Your scan is free and takes seconds.</p><form novalidate>
 <div class="field"><label for="em">Email</label><input id="em" type="email" autocomplete="email" inputmode="email" value="${esc(S.email)}"><p class="err" id="e1" role="alert"></p></div>
 <fieldset class="field"><legend>Your contract</legend><div class="drop"><label><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Choose file<input type="file" id="f1" multiple accept=".pdf,.doc,.docx,image/*"></label><label>Take photos<input type="file" id="f2" accept="image/*" capture="environment"></label></div><p class="hint">Up to 5 files. PDF, Word or images, 100 MB each.</p><ul class="files"></ul><p class="err" id="e2" role="alert"></p></fieldset>
 <fieldset class="field"><legend>What would you like to unlock?</legend>${P.map(p=>`<label class="opt ${p.id==='both'?'best':''}"><input type="radio" name="plan" value="${p.id}" ${p.id===S.plan?'checked':''}><b>${p.n}</b><b>$${p.p}</b><small>${p.d}</small></label>`).join('')}</fieldset>
 <button class="btn">Scan my contract free</button><p class="hint">On your phone without the file? <button type="button" class="link" data-share>Continue on another device</button></p></form>`);
 const q=s=>box.querySelector(s),list=()=>{q('.files').innerHTML=S.files.map((f,i)=>`<li><span>${esc(f.name)}</span><button type="button" class="link" data-rm="${i}" aria-label="Remove ${esc(f.name)}">Remove</button></li>`).join('')};
 const add=fs=>{let m='';for(const f of fs){if(!/\.(pdf|docx?)$/i.test(f.name)&&!f.type.startsWith('image/'))m='Use a PDF, Word file or image.';else if(f.size>100*1024*1024)m='Each file must be 100 MB or smaller.';else if(S.files.length>=5){m='You can add up to 5 files.';break}else S.files.push(f)}q('#e2').textContent=m;list()};
 ['#f1','#f2'].forEach(s=>q(s).onchange=e=>{add([...e.target.files]);e.target.value=''});
 const d=q('.drop');d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');d.ondrop=e=>{e.preventDefault();d.classList.remove('over');add([...e.dataTransfer.files])};
 q('.files').onclick=e=>{if(e.target.dataset.rm){S.files.splice(+e.target.dataset.rm,1);list()}};q('#em').oninput=e=>{S.email=e.target.value};
 const fo=q('.opt.best');fo.onpointermove=e=>{if(e.pointerType==='mouse'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const b=fo.getBoundingClientRect();fo.style.setProperty('--foil',(e.clientX-b.left)/b.width)}};
 q('form').onchange=e=>{if(e.target.name==='plan')S.plan=e.target.value};
 q('form').onsubmit=e=>{e.preventDefault();const a=/^\S+@\S+\.\S+$/.test(S.email.trim()),b=S.files.length;q('#e1').textContent=a?'':'Enter your email so we can save your scan.';q('#e2').textContent=b?'':'Add your contract to start the scan.';if(!a)q('#em').focus();else if(!b)q('#f1').focus();else scan()};list()}
function scan(){show(`<h2>Reading your contract</h2><p class="sub">Checking tail coverage, termination, non-compete and pay.</p><div class="bar"><i></i></div>`);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=box.querySelector('.bar i');if(b)b.style.width='100%'}));timer=setTimeout(preview,2200)}
const item=c=>`<article class="found"><h3>${c.t}</h3><p class="clause">${c.h}</p><p class="why">${c.w}</p></article>`;
function preview(){show(`<h2>We found ${C.length} risks.</h2><p class="sub">Here’s the biggest one, free.</p>${item(C[0])}${C.slice(1).map(c=>`<div class="locked"><span><b>${c.n}</b></span><span>${c.r}, locked</span></div>`).join('')}<br><button class="btn" id="go">Unlock for $${plan().p}</button><p class="hint">${plan().n}. <button class="link" id="chg">Change</button></p>`);$('#go').onclick=pay;$('#chg').onclick=form}
function pay(){show(`<h2>Unlock your review</h2><p class="sub">Opens on screen as soon as you pay.</p><div class="sum"><span>${plan().n}</span><span>$${plan().p}</span></div><fieldset class="field"><legend>Pay with</legend>${['Apple Pay','Google Pay','Card'].map((m,i)=>`<label class="opt"><input type="radio" name="m" ${i?'':'checked'}><b>${m}</b></label>`).join('')}</fieldset><p class="slot">[Secure payment fields load here]</p><button class="btn" id="go">Pay $${plan().p}</button><button class="link" id="bk">Back to my scan</button>`);$('#go').onclick=results;$('#bk').onclick=preview}
const docName=()=>{const f=S.files;return f.length?f[0].name+(f.length>1?` and ${f.length-1} more`:''):'Document_name_2026.pdf'};
function results(){const r=S.plan!=='fin',m=S.plan!=='redline';show(`<div class="r-head"><h2>Your review is ready.</h2><p class="sub file">${esc(docName())}</p>${m?`<h3>What each risk could cost</h3>${C.map(c=>`<div class="money"><span>${c.n}</span><b>${c.m}</b></div>`).join('')}`:''}</div>
 <div class="r-list" role="region" aria-label="Results" tabindex="0">${r?C.map(item).join(''):C.map(c=>`<article class="found desk"><h3>${c.t}</h3><p class="why">${c.w}</p></article>`).join('')}</div>
 <div class="r-actions"><div class="r-btns"><button class="btn" id="dl">Download my review</button><button class="btn line" id="db">Go to dashboard</button></div></div>`);dlg.classList.add('full');
 $('#db').onclick=()=>toast('The dashboard isn’t part of this prototype yet.');
 $('#dl').onclick=()=>{const tx=h=>h.replace(/<del>(.*?)<\/del>/g,'[remove: $1]').replace(/<ins>(.*?)<\/ins>/g,'[add: $1]');const body='SAMPLE REVIEW (PROTOTYPE, NOT YOUR CONTRACT)\n\n'+C.map(c=>`${c.t}\n${r?tx(c.h)+'\n'+c.w+'\n':''}${m?'Potential cost: '+c.m+'\n':''}`).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/plain'}));a.download='redlinemd-sample-review.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}
$('#close').onclick=()=>dlg.close();dlg.addEventListener('close',()=>clearTimeout(timer));
function toast(m){const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=m;(dlg.open?dlg:document.body).append(t);setTimeout(()=>t.remove(),2500)}
document.addEventListener('click',async e=>{const s=e.target.closest('[data-start]');if(s)open(s.dataset.start);if(e.target.closest('[data-share]')){const url=location.href.split('#')[0];try{if(navigator.share)await navigator.share({title:'RedlineMD',url});else{await navigator.clipboard.writeText(url);toast('Link copied')}}catch(x){if(x.name!=='AbortError')toast('Copy this page’s address to continue')}}});
// Phone upload bar: on after the hero button, off once the closing section or footer is on screen.
{let past=false;const end=new Set(),bar=()=>{const on=past&&!end.size;$('#sticky').classList.toggle('on',on)};
new IntersectionObserver(([e])=>{past=!e.isIntersecting&&e.boundingClientRect.top<0;bar()}).observe($('#hero-cta'));
const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?end.add(e.target):end.delete(e.target));bar()},{rootMargin:'0px 0px -30% 0px'});io.observe($('.final'));io.observe($('footer'))}

// Questions open and close smoothly; a quick second click reverses from where it is.
$$('.faq details').forEach(d => {
  const s = d.querySelector('summary'), p = d.querySelector('p');
  let a, f, want = d.open;
  s.addEventListener('click', e => {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    e.preventDefault();
    const from = d.offsetHeight, o = d.open ? getComputedStyle(p).opacity : 0;
    if (a) { a.cancel(); f.cancel(); }
    want = !want; d.open = true; d.classList.toggle('on', want);
    const to = d.offsetHeight - (want ? 0 : p.offsetHeight);
    const t = { duration: 360, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' };
    d.style.overflow = 'hidden';
    f = p.animate({ opacity: [o, want ? 1 : 0] }, t);
    const run = a = d.animate({ height: [from + 'px', to + 'px'] }, t);
    run.onfinish = () => { d.open = want; d.style.overflow = ''; run.cancel(); f.cancel(); a = f = null; };
  });
  d.addEventListener('toggle', () => { if (!a) { want = d.open; d.classList.toggle('on', want); } });
});

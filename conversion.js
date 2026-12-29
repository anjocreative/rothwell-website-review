import {initCoverflows} from './featured-flow.js';
document.documentElement.classList.add('js');
const $=(s,root=document)=>root.querySelector(s);
const all=(s,root=document)=>[...root.querySelectorAll(s)];
const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const configPromise=fetch('site.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Configuration unavailable');return r.json()}).catch(()=>null);
const menu=$('.menu-toggle'),nav=$('#main-nav'),mobile=matchMedia('(max-width:900px)');
let menuOpen=false, savedScroll={x:0,y:0};
function setMenu(open,returnFocus=false){
 open=Boolean(open&&mobile.matches);
 if(open&&!menuOpen){
  savedScroll={x:window.scrollX,y:window.scrollY};
  document.body.style.setProperty('--menu-scroll-top',-(savedScroll.y)+'px');
  document.body.classList.add('menu-open');
  document.documentElement.classList.add('menu-scroll-locked');
 }else if(!open&&menuOpen){
  document.body.classList.remove('menu-open');
  document.body.style.removeProperty('--menu-scroll-top');
  document.documentElement.classList.remove('menu-scroll-locked');
  // The fixed body is restored to precisely the previous reading position.
  window.scrollTo({left:savedScroll.x,top:savedScroll.y,behavior:'instant'});
 }
 menuOpen=open;
 nav?.classList.toggle('is-open',open);menu?.setAttribute('aria-expanded',String(open));
 if(menu)$('.menu-label',menu).textContent=open?'Close':'Menu';
 for(const region of all('main,.site-footer'))region.inert=open;
 if(returnFocus)menu?.focus({preventScroll:true});
}
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav?.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
mobile.addEventListener('change',()=>setMenu(false));
document.addEventListener('keydown',e=>{if(menu?.getAttribute('aria-expanded')!=='true')return;if(e.key==='Escape'){e.preventDefault();setMenu(false,true);}if(e.key==='Tab'){const controls=[menu,...all('a',nav)],first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
initCoverflows();
const dialog=$('#book-dialog'),content=$('#book-dialog-content');let last=null,seq=0;
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-book]');if(!dialog||!button)return;last=button;const my=++seq;
 content.innerHTML='<h2 id="dialog-title">Book details</h2><p role="status">Loading…</p>';if(!dialog.open)dialog.showModal();
 const cfg=await configPromise;if(!dialog.open||my!==seq)return;const b=cfg?.books.find(x=>x.id===button.dataset.book);
 if(!b){content.innerHTML='<h2 id="dialog-title">Explore this book</h2><p><a class="text-link" href="books.html">Browse fiction</a> · <a class="text-link" href="nonfiction.html">Browse nonfiction</a></p>';return}
 const page='book-'+encodeURIComponent(b.id)+'.html';
 content.innerHTML='<div class="dialog-book"><img src="'+escapeHtml(b.image)+'" alt="'+escapeHtml(b.title)+' book cover" width="350" height="500"><div><p class="eyebrow">'+escapeHtml(b.categoryLabel)+'</p><h2 id="dialog-title">'+escapeHtml(b.title)+'</h2><p class="dialog-subtitle">'+escapeHtml(b.author)+'</p><p class="dialog-description">'+escapeHtml(b.description)+'</p><a class="button" href="'+page+'">Explore book &amp; buying options</a></div></div>';
});
$('.dialog-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()}});
dialog?.addEventListener('close',()=>{seq++;last?.focus()});
const search=$('#book-search'),filters=all('[data-filter]'),cards=all('.catalogue-grid > .book-card'),count=$('#book-count'),empty=$('#catalogue-empty');
if(search){
 const initial=new URL(location.href).searchParams;let category=initial.get('category')||'all';if(!filters.some(x=>x.dataset.filter===category))category='all';search.value=initial.get('q')||'';
 function filter(){const q=search.value.trim().toLowerCase();let visible=0;for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&card.dataset.search.includes(q);card.hidden=!match;visible+=Number(match)}for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===category));count.textContent=visible===cards.length&&category==='all'&&!q?visible+' books in the collection':visible+' '+(visible===1?'book':'books')+' found';empty.hidden=visible>0;const url=new URL(location.href);q?url.searchParams.set('q',search.value.trim()):url.searchParams.delete('q');category==='all'?url.searchParams.delete('category'):url.searchParams.set('category',category);history.replaceState(null,'',url)}
 filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filter()}));search.addEventListener('input',filter);$('#reset-books')?.addEventListener('click',()=>{category='all';search.value='';filter();search.focus()});filter();
}
const contact=$('#contact-form');if(contact){const topic=new URL(location.href).searchParams.get('topic');const select=$('[name=topic]',contact);if([...select.options].some(x=>x.value===topic))select.value=topic;}
for(const form of all('[data-form]')){
 const status=$('.form-feedback',form),submit=$('[type=submit]',form);
 configPromise.then(cfg=>{if(cfg?.integrations?.[form.dataset.form])$('[data-preview-notice]',form).hidden=true});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  const cfg=await configPromise;const dest=cfg?.integrations?.[form.dataset.form];status.hidden=false;
  if(!dest){status.textContent=form.dataset.form==='newsletter'?'Preview only. Your signup was validated, but no email was sent and no address was stored.':'Preview only. Your message was validated, but it has not been sent.';return;}
  submit.disabled=true;status.textContent='Submitting…';
  try{const url=new URL(dest);if(url.protocol!=='https:')throw Error();const res=await fetch(url,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!res.ok)throw Error();status.textContent=form.dataset.form==='newsletter'?'Thank you. Your signup was submitted.':'Thank you. Your inquiry was submitted.';form.reset();}catch{status.textContent='We could not submit your request. Please try again.'}finally{submit.disabled=false;}
 });
}
for(const button of all('[data-copy]'))button.addEventListener('click',async()=>{const target=$(button.dataset.copy),status=$('[data-copy-status]',button.parentElement);try{await navigator.clipboard.writeText(target.textContent);status.textContent='Bio copied.';}catch{status.textContent='Select the biography text and copy it manually.'}});
configPromise.then(cfg=>{if(!cfg)return;for(const area of all('[data-channel]')){const url=cfg.author.youtube?.[area.dataset.channel];if(url&&/^https:\/\//.test(url)){const a=document.createElement('a');a.href=url;a.textContent='Watch on YouTube';a.className='button button-outline';a.target='_blank';a.rel='noopener noreferrer';area.replaceChildren(a);area.closest('[data-video-card]')?.removeAttribute('hidden');area.closest('[data-video-section]')?.removeAttribute('hidden');}}});

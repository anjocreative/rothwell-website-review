import {startMotion} from './motion.js';
document.documentElement.classList.add('js');
const motion=startMotion();
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let config;
async function getConfig(){
 if(!config){const response=await fetch('site.json');if(!response.ok)throw Error('The book information could not be loaded. Please reload this page.');config=await response.json();}
 return config;
}
const menu=$('.menu-toggle'),nav=$('#main-nav');
const mobileMenu=matchMedia('(max-width:640px)');
const menuLabel=menu?.querySelector('.menu-label');
const pageRegions=[document.querySelector('main'),document.querySelector('.site-footer')];
function setMenu(open,returnFocus=false){
 open=open&&mobileMenu.matches;
 nav?.classList.toggle('is-open',open);
 menu?.setAttribute('aria-expanded',String(open));
 if(menuLabel)menuLabel.textContent=open?'Close':'Menu';
 document.body.classList.toggle('menu-open',open);
 for(const region of pageRegions)if(region)region.inert=open;
 if(returnFocus)menu?.focus();
}
function closeMenu(returnFocus=false){setMenu(false,returnFocus);}
menu?.addEventListener('click',()=>setMenu(menu.getAttribute('aria-expanded')!=='true'));
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>closeMenu()));
mobileMenu.addEventListener('change',()=>closeMenu());
document.addEventListener('keydown',event=>{
 if(menu?.getAttribute('aria-expanded')!=='true')return;
 if(event.key==='Escape'){event.preventDefault();closeMenu(true);}
 if(event.key==='Tab'){
  const controls=[menu,...nav.querySelectorAll('a')],first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
});

// Book details use the same centralized content as the static cards.
const dialog=$('#book-dialog'),content=$('#book-dialog-content');
let lastBookButton=null,bookRequest=0;
function showBookShell(){content.innerHTML='<h2 id="dialog-title">Book details</h2><p role="status">Opening book details…</p>';if(!dialog.open)dialog.showModal();}
for(const button of document.querySelectorAll('[data-book]')){
 button.addEventListener('click',async()=>{
  lastBookButton=button;const request=++bookRequest;showBookShell();
  try{
   const data=await getConfig();if(!dialog.open||request!==bookRequest)return;
   const book=data.books.find(item=>item.id===button.dataset.book);if(!book)throw Error('This title is unavailable. Explore the author’s Amazon store for the complete catalogue.');
   content.innerHTML=`<div class="dialog-book"><img src="${escapeHtml(book.image)}" alt="${escapeHtml(book.alt)}" width="350" height="500"><div><p class="eyebrow">${escapeHtml(book.categoryLabel)}</p><h2 id="dialog-title">${escapeHtml(book.title)}</h2><p class="dialog-subtitle">${escapeHtml(book.subtitle)}</p><p class="dialog-description">${escapeHtml(book.detail)}</p><a class="button" href="${escapeHtml(data.author.amazon)}" target="_blank" rel="noopener noreferrer">Amazon store<span class="sr-only"> (opens in a new tab)</span></a></div></div>`;
  }catch(error){if(dialog.open&&request===bookRequest)content.innerHTML=`<h2 id="dialog-title">Book details unavailable</h2><p class="dialog-description" role="alert">${escapeHtml(error.message)}</p><p><a class="text-link" href="books.html">Browse books</a></p>`;}
 });
}
$('.dialog-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog?.addEventListener('close',()=>{bookRequest++;lastBookButton?.focus();});

// Filters preserve keyboard focus and expose result counts to assistive technology.
const search=$('#book-search'),filters=[...document.querySelectorAll('[data-filter]')];
if(search){
 const cards=[...document.querySelectorAll('.book-card')],count=$('#book-count'),empty=$('#catalogue-empty');
 const initial=new URL(location.href).searchParams;let category=initial.get('category')||'all';if(!filters.some(button=>button.dataset.filter===category))category='all';search.value=initial.get('q')||'';
 function filterBooks(animate=false){
  const query=search.value.trim().toLocaleLowerCase();let visible=0;
  for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&card.dataset.search.includes(query);card.hidden=!match;if(match)visible++;}
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.filter===category));
  count.textContent=visible===cards.length&&!query&&category==='all'?`${visible} books in the collection`:`${visible} ${visible===1?'book':'books'} found`;
  empty.hidden=visible>0;
  if(animate)motion.showResults(cards.filter(card=>!card.hidden));
  const url=new URL(location.href);query?url.searchParams.set('q',search.value.trim()):url.searchParams.delete('q');category==='all'?url.searchParams.delete('category'):url.searchParams.set('category',category);history.replaceState(null,'',url);
 }
 filters.forEach(button=>button.addEventListener('click',()=>{category=button.dataset.filter;filterBooks(true);}));search.addEventListener('input',()=>filterBooks(false));
 $('#reset-books')?.addEventListener('click',()=>{category='all';search.value='';filterBooks(true);search.focus();});filterBooks();
}

$('#copy-email')?.addEventListener('click',async()=>{
 const status=$('#copy-status');
 try{const data=await getConfig();await navigator.clipboard.writeText(data.author.email);status.textContent='Email address copied.';}
 catch{status.textContent='Copy is unavailable in this browser. Select the email address above to copy it.';}
});
const form=$('#contact-form');
form?.addEventListener('submit',async event=>{
 event.preventDefault();if(!form.reportValidity())return;
 const error=$('#contact-error'),button=form.querySelector('[type=submit]');error.hidden=true;button.disabled=true;
 try{
  const values=new FormData(form),name=String(values.get('name')).trim(),email=String(values.get('email')).trim(),message=String(values.get('message')).trim(),topic=String(values.get('topic'));
  if(!name||message.length<10)throw Error('Add your name and a message of at least 10 characters.');
  const data=await getConfig(),subject=`${topic} - ${name}`,body=`Hello Dr. Rothwell,\n\n${message}\n\nBest regards,\n${name}\n${email}`;
  $('#draft-text').textContent=`To: ${data.author.email}\nSubject: ${subject}\n\n${body}`;
  $('#open-email').href=`mailto:${data.author.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#email-draft').hidden=false;$('#email-draft').setAttribute('tabindex','-1');$('#email-draft').focus();$('#email-draft').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
 }catch(problem){error.textContent=problem.message;error.hidden=false;}
 finally{button.disabled=false;}
});


// An edited message must be prepared again before its draft can be opened.
form?.addEventListener('input',()=>{const draft=document.querySelector('#email-draft');if(draft)draft.hidden=true;});

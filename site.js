import {startMotion} from './motion.js';
import {initCoverflows} from './coverflow.js?v=20261227-catalogue';
document.documentElement.classList.add('js');

const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let config;
async function getConfig(){
 if(!config){const response=await fetch('site.json',{cache:'no-cache'});if(!response.ok)throw Error('The book information could not be loaded. Please reload this page.');config=await response.json();}
 return config;
}

// Render catalogues from one editable source. Existing static cards remain a fallback.
const safeUrl = (value) => {if(!value)return '';try {const u=new URL(value,location.href);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
function bookCard(book,heading){
 const image=safeUrl(book.image),title=escapeHtml(book.title),id=escapeHtml(book.id),category=escapeHtml(book.category||'fiction');
 return `<article class="book-card" id="${id}" data-category="${category}" data-author="${escapeHtml(book.author||config?.author?.name||'William J. Rothwell')}" data-search="${escapeHtml([book.title,book.subtitle,book.categoryLabel,book.author,book.description].filter(Boolean).join(' ').toLowerCase())}"><button class="book-stage" type="button" data-book="${id}" aria-label="View details for ${title}">${image?`<img src="${escapeHtml(image)}" alt="${escapeHtml(book.alt||book.title+' book cover')}" width="350" height="500" loading="lazy">`:`<span class="cover-placeholder">${title}</span>`}</button><div class="book-info"><p class="eyebrow">${escapeHtml(book.categoryLabel||book.collection||'Book')}</p><${heading}>${title}</${heading}>${book.subtitle?`<p class="book-subtitle">${escapeHtml(book.subtitle)}</p>`:''}<button class="book-detail-link" type="button" data-book="${id}">About this book<span class="sr-only">: ${title}</span></button></div></article>`;
}
try{
 const data=await getConfig();
 for(const grid of document.querySelectorAll('[data-collection]')){
  const books=data.books.filter(book=>(book.collection||'fiction')===grid.dataset.collection);
  const limit=Number(grid.dataset.limit)||books.length;
  grid.innerHTML=books.slice(0,limit).map(book=>bookCard(book,grid.dataset.heading==='h2'?'h2':'h3')).join('');
  grid.hidden=books.length===0;
  const fallback=document.querySelector('[data-empty-collection="'+grid.dataset.collection+'"]');
  if(fallback)fallback.hidden=books.length>0;
 }
 const availableChannels=new Set();
 for(const area of document.querySelectorAll('[data-channel]')){
  const link=safeUrl(data.author.youtube?.[area.dataset.channel]||'');
  if(link){const a=document.createElement('a');a.className='button button-outline';a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Watch on YouTube';area.replaceChildren(a);availableChannels.add(area.dataset.channel);}
  const card=area.closest('[data-video-card]');if(card)card.hidden=!link;
 }
 const hasVideo=Boolean(safeUrl(data.author.youtube?.fiction)||safeUrl(data.author.youtube?.nonfiction));
 for(const navLink of document.querySelectorAll('[data-video-nav]'))navLink.hidden=!hasVideo;
 for(const section of document.querySelectorAll('[data-video-section]'))section.hidden=![...section.querySelectorAll('[data-channel]')].some(a=>availableChannels.has(a.dataset.channel));
 for(const fallback of document.querySelectorAll('[data-video-fallback]'))fallback.hidden=hasVideo;
}catch(error){console.warn('Catalogue data could not be refreshed:',error);}

const coverflows=initCoverflows(config?.author?.name);
const motion=startMotion();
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
  const controls=[menu,...nav.querySelectorAll('a:not([hidden])')],first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
 }
});

// Book details use the same centralized content as the static cards.
const dialog=$('#book-dialog'),content=$('#book-dialog-content');
let lastBookButton=null,bookRequest=0;
function showBookShell(){content.innerHTML='<h2 id="dialog-title">Book details</h2><p role="status">Opening book details…</p>';if(!dialog.open)dialog.showModal();}
document.addEventListener('click',async event=>{
 const button=event.target.closest('[data-book]');
 if(!button||!dialog)return;
  lastBookButton=button;const request=++bookRequest;showBookShell();
  try{
   const data=await getConfig();if(!dialog.open||request!==bookRequest)return;
   const book=data.books.find(item=>item.id===button.dataset.book);if(!book)throw Error('This title is unavailable. Explore the author’s Amazon store for the complete catalogue.');
   content.innerHTML=`<div class="dialog-book">${safeUrl(book.image)?`<img src="${escapeHtml(safeUrl(book.image))}" alt="${escapeHtml(book.alt||book.title+' book cover')}" width="350" height="500">`:'<span class="cover-placeholder">Cover not available</span>'}<div><p class="eyebrow">${escapeHtml(book.categoryLabel)}</p><h2 id="dialog-title">${escapeHtml(book.title)}</h2><p class="dialog-subtitle">${escapeHtml(book.author||data.author.name)}</p>${book.subtitle?`<p class="dialog-subtitle">${escapeHtml(book.subtitle)}</p>`:''}<p class="dialog-description">${escapeHtml(book.detail||book.description||'')}</p><a class="button" href="${escapeHtml(safeUrl(book.url||data.author.amazon))}" target="_blank" rel="noopener noreferrer">Amazon store<span class="sr-only"> (opens in a new tab)</span></a></div></div>`;
  }catch(error){if(dialog.open&&request===bookRequest)content.innerHTML=`<h2 id="dialog-title">Book details unavailable</h2><p class="dialog-description" role="alert">${escapeHtml(error.message)}</p><p><a class="text-link" href="books.html">Browse books</a></p>`;}
});
$('.dialog-close')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}});
dialog?.addEventListener('close',()=>{bookRequest++;lastBookButton?.focus();});

// Filters preserve keyboard focus and expose result counts to assistive technology.
const search=$('#book-search');
const filterGroup=$('.book-filters');
if(filterGroup&&config?.books){const labels={series:'Series',stories:'Short stories',fiction:'Fiction / novels',poetry:'Poetry',plays:'Stage plays',scripts:'TV scripts',professional:'Professional books',leadership:'Leadership & management',talent:'Talent & succession',performance:'Performance',hr:'Human resources',learning:'Learning & development',od:'Organization development',workforce:'Workforce development',other:'Other'};const collection=document.querySelector('[data-collection]')?.dataset.collection||'fiction';const categories=[...new Set(config.books.filter(b=>(b.collection||'fiction')===collection).map(b=>b.category||'fiction'))];filterGroup.replaceChildren(...['all',...categories].map(category=>{const button=document.createElement('button');button.type='button';button.dataset.filter=category;button.setAttribute('aria-pressed',String(category==='all'));button.textContent=category==='all'?'All books':labels[category]||category;return button;}));}
const filters=[...document.querySelectorAll('[data-filter]')];
if(search){
 const cards=[...document.querySelectorAll('.book-card')],count=$('#book-count'),empty=$('#catalogue-empty');
 const initial=new URL(location.href).searchParams;let category=initial.get('category')||'all';if(!filters.some(button=>button.dataset.filter===category))category='all';search.value=initial.get('q')||'';
 function filterBooks(animate=false){
  const query=search.value.trim().toLocaleLowerCase();let visible=0;
  for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&card.dataset.search.includes(query);card.hidden=!match;if(match)visible++;}
  for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.filter===category));
  count.textContent=visible===cards.length&&!query&&category==='all'?`${visible} books in the collection`:`${visible} ${visible===1?'book':'books'} found`;
  empty.hidden=visible>0;
  const carousel=coverflows.get(document.querySelector('.catalogue-grid'));
  if(carousel)carousel.refresh();else if(animate)motion.showResults(cards.filter(card=>!card.hidden));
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


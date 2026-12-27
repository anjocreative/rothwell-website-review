/** Native, independently scrollable 3D book collections. */
export function initCoverflows(author = 'William J. Rothwell'){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const controllers=new Map();
 for(const grid of document.querySelectorAll('main .catalogue-grid[data-collection]')){
  const cards=[...grid.querySelectorAll(':scope > .book-card')];
  if(!cards.length||!['books','nonfiction'].includes(document.body.dataset.page))continue;
  const label=grid.dataset.collection==='nonfiction'?'Nonfiction':'Fiction';
  const root=document.createElement('section');
  root.className='coverflow';
  root.setAttribute('aria-label',label+' book carousel');
  root.setAttribute('aria-roledescription','carousel');
  root.innerHTML='<div class="coverflow-scene"><div class="coverflow-viewport" tabindex="0" role="group" aria-label="Scroll through books with the arrow keys"></div></div><div class="coverflow-caption"><h2 class="coverflow-title"></h2><p class="coverflow-author"></p><button class="book-detail-link coverflow-detail" type="button">About this book</button></div><div class="coverflow-controls"><button class="coverflow-arrow" type="button" data-direction="-1" aria-label="Previous book">‹</button><input class="coverflow-range" type="range" min="0" max="0" value="0" aria-label="Select a book"><button class="coverflow-arrow" type="button" data-direction="1" aria-label="Next book">›</button><span class="coverflow-count" aria-live="polite"></span></div>';
  const viewport=root.querySelector('.coverflow-viewport'),title=root.querySelector('.coverflow-title'),byline=root.querySelector('.coverflow-author'),detail=root.querySelector('.coverflow-detail'),range=root.querySelector('.coverflow-range'),count=root.querySelector('.coverflow-count'),prev=root.querySelector('[data-direction="-1"]'),next=root.querySelector('[data-direction="1"]');
  grid.before(root);viewport.append(grid);grid.classList.add('coverflow-track');grid.hidden=false;
  const books=cards.map(card=>{
   const button=card.querySelector('.book-stage');
   const book={card,button,id:button.dataset.book,author:card.dataset.author,title:card.querySelector('.book-info :is(h2,h3)').textContent.trim()};
   button.querySelector('img')?.setAttribute('draggable','false');
   return book;
  });
  let visible=[],selected=null,step=1,frame=0,drag=null,suppressClick=false,resizeFrame=0,wheelDelta=0,wheelTime=0,wheelLock=0;
  function setSelection(index){
   const book=visible[index];
   if(!book||book===selected)return;
   selected=book;
   title.textContent=book.title;
   byline.textContent=book.author||author;
   detail.dataset.book=book.id;
   detail.setAttribute('aria-label','About this book: '+book.title);
   count.textContent=(index+1)+' / '+visible.length;
   range.value=String(index);range.setAttribute('aria-valuetext',book.title+' ('+(index+1)+' of '+visible.length+')');
   prev.disabled=index===0;next.disabled=index===visible.length-1;
   for(const item of visible){
    const active=item===book;
    item.card.classList.toggle('is-selected',active);
    item.button.tabIndex=active?0:-1;
    if(active)item.button.setAttribute('aria-current','true');else item.button.removeAttribute('aria-current');
   }
  }
  function paint(){
   if(!visible.length)return;
   const position=Math.max(0,Math.min(visible.length-1,viewport.scrollLeft/step));
   const index=Math.round(position);
   for(const [i,book] of visible.entries()){
    const distance=i-position,depth=Math.min(Math.abs(distance),4);
    book.card.style.zIndex=String(100-Math.round(depth*20));
    book.button.style.setProperty('--flow-angle',Math.max(-48,Math.min(48,-distance*34))+'deg');
    book.button.style.setProperty('--flow-scale',String(Math.max(.68,1-depth*.11)));
    book.button.style.setProperty('--flow-drop',(depth*12)+'px');
    book.button.style.setProperty('--flow-shade',String(Math.min(.25,depth*.075)));
   }
   setSelection(index);
  }
  function schedulePaint(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint();});}
  function measure(){
   if(!visible.length)return;
   step=visible[0].card.getBoundingClientRect().width||1;
   grid.style.setProperty('--flow-edge',Math.max(0,(viewport.clientWidth-step)/2)+'px');
  }
  function go(index,instant=false,focus=false){
   if(!visible.length)return;
   const i=Math.max(0,Math.min(visible.length-1,index));
   viewport.scrollTo({left:i*step,behavior:instant||reduced.matches?'instant':'smooth'});
   if(instant)paint();
   if(focus)visible[i].button.focus({preventScroll:true});
  }
  function refresh(){
   const previous=selected;
   visible=books.filter(book=>!book.card.hidden);
   root.hidden=!visible.length;
   if(!visible.length){selected=null;return;}
   selected=null;
   range.max=String(visible.length-1);range.disabled=visible.length<2;
   prev.disabled=next.disabled=visible.length<2;
   measure();
   let index=visible.indexOf(previous);
   if(index<0)index=visible.length>2?1:0;
   go(index,true);
  }
  const current=()=>Math.max(0,visible.indexOf(selected));
  prev.addEventListener('click',()=>go(current()-1));
  next.addEventListener('click',()=>go(current()+1));
  range.addEventListener('input',()=>go(Number(range.value),true));
  viewport.addEventListener('scroll',schedulePaint,{passive:true});
  root.addEventListener('keydown',event=>{
   if(event.target===range||event.altKey||event.ctrlKey||event.metaKey)return;
   const to={ArrowLeft:current()-1,ArrowRight:current()+1,Home:0,End:visible.length-1}[event.key];
   if(to===undefined)return;
   event.preventDefault();go(to,false,event.target.matches('.book-stage'));
  });
  viewport.addEventListener('wheel',event=>{
   // Preserve native horizontal trackpad scrolling, and let vertical page scrolling continue at the ends.
   if(event.ctrlKey||Math.abs(event.deltaX)>Math.abs(event.deltaY)||!event.deltaY||visible.length<2)return;
   const index=current(),direction=Math.sign(event.deltaY);
   if((direction<0&&index===0)||(direction>0&&index===visible.length-1))return;
   event.preventDefault();
   const now=performance.now();
   if(now-wheelTime>180||Math.sign(wheelDelta)!==direction)wheelDelta=0;
   wheelTime=now;
   if(now<wheelLock)return;
   wheelDelta+=event.deltaY*(event.deltaMode===1?18:event.deltaMode===2?step:1);
   if(Math.abs(wheelDelta)>=24){
    go(index+direction);wheelDelta=0;wheelLock=now+320;
   }
  },{passive:false});
  viewport.addEventListener('pointerdown',event=>{
   if(event.pointerType!=='mouse'||event.button!==0)return;
   suppressClick=false;
   drag={id:event.pointerId,x:event.clientX,left:viewport.scrollLeft,moved:false};
  });
  viewport.addEventListener('pointermove',event=>{
   if(!drag||drag.id!==event.pointerId)return;
   if(!drag.moved&&Math.abs(event.clientX-drag.x)<6)return;
   if(!drag.moved){drag.moved=true;viewport.setPointerCapture(event.pointerId);viewport.classList.add('is-dragging');}
   viewport.scrollLeft=drag.left+drag.x-event.clientX;
  });
  function stopDrag(event){
   if(!drag||event.pointerId!==drag.id)return;
   if(drag.moved){
    suppressClick=true;
    viewport.classList.remove('is-dragging');
    if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);
    go(Math.round(viewport.scrollLeft/step));
    setTimeout(()=>{suppressClick=false;},0);
   }
   drag=null;
  }
  viewport.addEventListener('pointerup',stopDrag);viewport.addEventListener('pointercancel',stopDrag);
  viewport.addEventListener('pointerleave',event=>{if(drag&&!drag.moved)stopDrag(event);});
  viewport.addEventListener('click',event=>{
   if(suppressClick){event.preventDefault();event.stopImmediatePropagation();return;}
   const button=event.target.closest('.book-stage'),index=visible.findIndex(book=>book.button===button);
   if(index>=0&&visible[index]!==selected){event.preventDefault();event.stopImmediatePropagation();go(index);}
  },true);
  const resize=()=>{
   cancelAnimationFrame(resizeFrame);
   resizeFrame=requestAnimationFrame(()=>{if(root.hidden)return;const index=current();measure();go(index,true);});
  };
  if('ResizeObserver' in window)new ResizeObserver(resize).observe(viewport);else window.addEventListener('resize',resize);
  controllers.set(grid,{refresh});
  refresh();
 }
 return controllers;
}

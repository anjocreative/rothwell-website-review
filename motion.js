/** Content-led motion. Everything remains readable if animation is unavailable. */
export function startMotion(){
 const preference=matchMedia('(prefers-reduced-motion: reduce)');
 const active=new Set(),revealed=new WeakSet();let observer;
 const enabled=()=>!preference.matches&&typeof Element.prototype.animate==='function';
 function play(element,frames,options={}){
  if(!element||!enabled())return;
  const animation=element.animate(frames,{duration:650,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards',...options});
  active.add(animation);animation.finished.then(()=>active.delete(animation),()=>active.delete(animation));
 }
 function entrance(element,delay=0,distance=18){
  play(element,[{opacity:0,transform:`translateY(${distance}px)`},{opacity:1,transform:'translateY(0)'}],{delay});
 }
 function boot(){
  if(!enabled())return;
  const hero=document.querySelector('.hero-copy,.legacy-hero-copy');
  if(hero){
   [...hero.children].forEach((element,index)=>entrance(element,index*90,14));
   const shelf=document.querySelector('.hero-shelf');entrance(shelf,100,12);
   document.querySelectorAll('.hero-book').forEach((book,index)=>{
    const side=book.classList.contains('hero-book-left')?65:book.classList.contains('hero-book-right')?-65:0;
    play(book,[{opacity:0,transform:`translateX(${side}px) translateY(24px) rotate(0deg) scale(.94)`},{opacity:1,transform:getComputedStyle(book).transform}],{duration:950,delay:220+index*85});
   });
  }
  const opening=document.querySelector('.page-opening');
  if(opening)[...opening.children].forEach((element,index)=>entrance(element,index*80,14));
  if(!('IntersectionObserver' in window))return;
  const targets=document.querySelectorAll('.section-heading,.legacy-areas article,.book-card,.portrait-frame,.author-copy,.feature-row,.biography-grid>div,.milestones>li,.profile-link,.reading-note-inner,.contact-details,.contact-form,.closing-copy');
  observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const element=entry.target;
    observer.unobserve(element);
    if(revealed.has(element))continue;
    revealed.add(element);
    // Never turn already painted content transparent as it enters the viewport.
    // A small translation keeps scrolling continuous without a visible flash.
    play(element,[{transform:'translateY(10px)'},{transform:'translateY(0)'}],{duration:850});
   }
  },{threshold:0,rootMargin:'0px 0px 96px 0px'});
  targets.forEach(element=>{
   const rect=element.getBoundingClientRect();
   // Restored scroll positions and initially visible sections stay settled.
   if(rect.top<innerHeight+96){revealed.add(element);return;}
   if(!revealed.has(element))observer.observe(element);
  });
 }
 function stop(){observer?.disconnect();for(const animation of active)animation.cancel();active.clear();}
 preference.addEventListener('change',()=>{stop();if(enabled())boot();});
 boot();
 return {
  showResults(cards){if(!enabled())return;cards.forEach((card,index)=>entrance(card,index*45,10));},
  stop
 };
}
